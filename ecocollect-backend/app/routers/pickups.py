from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..config import settings
from ..database import get_db
from ..dependencies import get_current_collector, get_current_user
from ..models.pickup import PICKUP_STATUSES, PICKUPS_COLLECTION, new_pickup_doc, pickup_out
from ..models.reward import REWARDS_COLLECTION, new_reward_doc
from ..schemas.pickup import PickupComplete, PickupCreate, PickupOut, PickupStatusUpdate

router = APIRouter(prefix="/pickups", tags=["pickups"])


def _oid(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=404, detail="Pickup not found")


def _estimate_points(waste_type: str, weight_kg: float) -> int:
    rate = settings.points_per_kg.get(waste_type, 30)
    return int(round(rate * weight_kg))


@router.post("", response_model=PickupOut, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=PickupOut, status_code=status.HTTP_201_CREATED, include_in_schema=False)
async def create_pickup(
    payload: PickupCreate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    try:
        data = payload.normalized()
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    doc = new_pickup_doc(
        user_id=user["_id"],  # ObjectId per collection spec
        waste_type=payload.waste_type,
        estimated_weight=data["estimated_weight"],
        location=data["location"],
        preferred_date=data["preferred_date"],
        preferred_time=data["preferred_time"],
        photo_url=data["photo_url"],
    )
    result = await db[PICKUPS_COLLECTION].insert_one(doc)
    saved = await db[PICKUPS_COLLECTION].find_one({"_id": result.inserted_id})
    return PickupOut(**pickup_out(saved))


@router.get("", response_model=list[PickupOut])
async def list_pickups(
    status: str | None = Query(default=None, pattern="^(pending|accepted|completed|cancelled)$"),
    db: AsyncIOMotorDatabase = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """Users see their own pickups; collectors/admins see everything (optional status filter)."""
    query: dict = {}
    if user.get("role") not in ("collector", "admin"):
        query["user_id"] = user["_id"]
    if status:
        query["status"] = status
    cursor = db[PICKUPS_COLLECTION].find(query).sort("created_at", -1).limit(200)
    return [PickupOut(**pickup_out(doc)) for doc in await cursor.to_list(length=200)]


@router.get("/my", response_model=list[PickupOut])
async def my_pickups(
    status: str | None = Query(default=None, pattern="^(pending|accepted|completed|cancelled)$"),
    db: AsyncIOMotorDatabase = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """User ke saare requests (optional status filter)."""
    query: dict = {"user_id": user["_id"]}
    if status:
        query["status"] = status
    cursor = db[PICKUPS_COLLECTION].find(query).sort("created_at", -1).limit(200)
    return [PickupOut(**pickup_out(doc)) for doc in await cursor.to_list(length=200)]


@router.get("/available", response_model=list[PickupOut])
async def available_pickups(
    db: AsyncIOMotorDatabase = Depends(get_db),
    _collector: dict = Depends(get_current_collector),
):
    """Collector ke liye nearby pending requests."""
    cursor = db[PICKUPS_COLLECTION].find({"status": "pending"}).sort("created_at", -1).limit(100)
    return [PickupOut(**pickup_out(doc)) for doc in await cursor.to_list(length=100)]


@router.get("/collector/nearby", response_model=list[PickupOut])
async def nearby_pending(
    db: AsyncIOMotorDatabase = Depends(get_db),
    _collector: dict = Depends(get_current_collector),
):
    """Legacy alias of /available."""
    cursor = db[PICKUPS_COLLECTION].find({"status": "pending"}).sort("created_at", -1).limit(100)
    return [PickupOut(**pickup_out(doc)) for doc in await cursor.to_list(length=100)]


@router.get("/{pickup_id}", response_model=PickupOut)
async def get_pickup(
    pickup_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    doc = await db[PICKUPS_COLLECTION].find_one({"_id": _oid(pickup_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Pickup not found")
    if user.get("role") not in ("collector", "admin") and doc.get("user_id") != user["_id"]:
        raise HTTPException(status_code=403, detail="Not allowed")
    return PickupOut(**pickup_out(doc))


@router.patch("/{pickup_id}/status", response_model=PickupOut)
async def update_status(
    pickup_id: str,
    payload: PickupStatusUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    actor: dict = Depends(get_current_user),
):
    if payload.status not in PICKUP_STATUSES:
        raise HTTPException(status_code=400, detail="Invalid status")
    doc = await db[PICKUPS_COLLECTION].find_one({"_id": _oid(pickup_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Pickup not found")

    is_owner = doc.get("user_id") == actor["_id"]
    is_staff = actor.get("role") in ("collector", "admin")

    # Owners may only cancel their own pending requests
    if not is_staff:
        if not (is_owner and doc.get("status") == "pending" and payload.status == "cancelled"):
            raise HTTPException(status_code=403, detail="Only collectors can change this status")

    update: dict = {"status": payload.status}
    if is_staff and payload.status == "accepted":
        update["collector_id"] = actor["_id"]
    if payload.status == "completed":
        # Cross-user security: only the assigned collector (or admin) may complete
        assigned = doc.get("collector_id")
        if actor.get("role") != "admin" and assigned is not None and assigned != actor["_id"]:
            raise HTTPException(status_code=403, detail="Only the assigned collector can complete this pickup")
    if payload.status == "completed":
        if payload.actual_weight is not None:
            update["actual_weight"] = payload.actual_weight
        if doc.get("status") != "completed":
            final_weight = payload.actual_weight or doc.get("estimated_weight", 0)
            final_pts = _estimate_points(doc.get("waste_type", "plastic"), final_weight)
            update["points_earned"] = final_pts
            update["completed_at"] = datetime.now(timezone.utc)
            # credit points once
            await db["users"].update_one({"_id": doc["user_id"]}, {"$inc": {"points": final_pts}})
            await db[REWARDS_COLLECTION].insert_one(
                new_reward_doc(doc["user_id"], final_pts, "earn", f"Pickup #{doc['_id']} completed")
            )
    else:
        update["completed_at"] = None if payload.status == "pending" else doc.get("completed_at")

    await db[PICKUPS_COLLECTION].update_one({"_id": doc["_id"]}, {"$set": update})
    saved = await db[PICKUPS_COLLECTION].find_one({"_id": doc["_id"]})
    return PickupOut(**pickup_out(saved))


@router.put("/{pickup_id}/accept", response_model=PickupOut)
async def accept_pickup(
    pickup_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    collector: dict = Depends(get_current_collector),
):
    """Request accept (collector only, pending requests)."""
    doc = await db[PICKUPS_COLLECTION].find_one({"_id": _oid(pickup_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Pickup not found")
    if doc.get("status") == "accepted" and doc.get("collector_id") == collector["_id"]:
        return PickupOut(**pickup_out(doc))  # idempotent retry
    if doc.get("status") != "pending":
        raise HTTPException(status_code=400, detail=f"Cannot accept a {doc.get('status')} request")
    await db[PICKUPS_COLLECTION].update_one(
        {"_id": doc["_id"]},
        {"$set": {"status": "accepted", "collector_id": collector["_id"]}},
    )
    saved = await db[PICKUPS_COLLECTION].find_one({"_id": doc["_id"]})
    return PickupOut(**pickup_out(saved))


@router.put("/{pickup_id}/complete", response_model=PickupOut)
async def complete_pickup(
    pickup_id: str,
    payload: PickupComplete,
    db: AsyncIOMotorDatabase = Depends(get_db),
    collector: dict = Depends(get_current_collector),
):
    """Complete + actual weight — credits points to the user."""
    doc = await db[PICKUPS_COLLECTION].find_one({"_id": _oid(pickup_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Pickup not found")
    if doc.get("status") != "accepted":
        raise HTTPException(status_code=400, detail="Only accepted requests can be completed")
    # Cross-user security: only the assigned collector (or an admin) may complete
    assigned = doc.get("collector_id")
    if collector.get("role") != "admin" and assigned is not None and assigned != collector["_id"]:
        raise HTTPException(status_code=403, detail="Only the assigned collector can complete this pickup")
    final_pts = _estimate_points(doc.get("waste_type", "plastic"), payload.actual_weight)
    now = datetime.now(timezone.utc)
    await db[PICKUPS_COLLECTION].update_one(
        {"_id": doc["_id"]},
        {
            "$set": {
                "status": "completed",
                "actual_weight": payload.actual_weight,
                "points_earned": final_pts,
                "completed_at": now,
                "collector_id": doc.get("collector_id") or collector["_id"],
            }
        },
    )
    await db["users"].update_one({"_id": doc["user_id"]}, {"$inc": {"points": final_pts}})
    await db[REWARDS_COLLECTION].insert_one(
        new_reward_doc(doc["user_id"], final_pts, "earn", f"Pickup #{doc['_id']} completed")
    )
    saved = await db[PICKUPS_COLLECTION].find_one({"_id": doc["_id"]})
    return PickupOut(**pickup_out(saved))
