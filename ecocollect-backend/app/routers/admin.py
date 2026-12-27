from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..database import get_db
from ..dependencies import get_current_admin
from ..models.notification import NOTIFICATIONS_COLLECTION, new_notification_doc
from ..models.pickup import PICKUPS_COLLECTION, pickup_out
from ..schemas.admin import AdminStats, AdminUserOut, DispatchRequest, UserRoleUpdate
from ..schemas.pickup import PickupOut

router = APIRouter(prefix="/admin", tags=["admin"])


def _oid(value: str, label: str = "Invalid id") -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=400, detail=label)


@router.get("/stats", response_model=AdminStats)
async def stats(db: AsyncIOMotorDatabase = Depends(get_db), _admin: dict = Depends(get_current_admin)):
    total_users = await db["users"].count_documents({"role": "user"})
    total_collectors = await db["users"].count_documents({"role": {"$in": ["collector", "admin"]}})
    pending = await db["pickups"].count_documents({"status": "pending"})
    accepted = await db["pickups"].count_documents({"status": "accepted"})
    completed = await db["pickups"].count_documents({"status": "completed"})
    total_points = 0
    async for u in db["users"].find({}, {"points": 1}):
        total_points += u.get("points", 0) or 0
    return AdminStats(
        total_users=total_users,
        total_collectors=total_collectors,
        pending_pickups=pending,
        accepted_pickups=accepted,
        completed_pickups=completed,
        total_points=total_points,
    )


@router.get("/users", response_model=list[AdminUserOut])
async def list_users(
    role: str | None = Query(default=None, pattern="^(user|collector|admin)$"),
    q: str | None = Query(default=None, max_length=100),
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin: dict = Depends(get_current_admin),
):
    """Saare users/collectors — role filter + name/email search. Password hash kabhi expose nahi hota."""
    query: dict = {}
    if role:
        query["role"] = role
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"email": {"$regex": q, "$options": "i"}},
        ]
    cursor = db["users"].find(query, {"hashed_password": 0}).sort("created_at", -1).limit(200)
    return [
        AdminUserOut(
            id=str(d["_id"]),
            name=d.get("name", ""),
            email=d.get("email", ""),
            role=d.get("role", "user"),
            points=d.get("points", 0),
            created_at=d.get("created_at"),
        )
        for d in await cursor.to_list(length=200)
    ]


@router.patch("/users/{user_id}", response_model=AdminUserOut)
async def manage_user(
    user_id: str,
    payload: UserRoleUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin: dict = Depends(get_current_admin),
):
    """User manage karo: role badlo / points adjust karo."""
    oid = _oid(user_id, "Invalid user id")
    if not payload.role and not payload.points_delta:
        raise HTTPException(status_code=400, detail="Nothing to update")
    # Anti-lockout: an admin cannot demote/remove their own admin role
    if oid == _admin["_id"] and payload.role and payload.role != _admin.get("role"):
        raise HTTPException(status_code=400, detail="You cannot change your own role")
    if payload.role:
        await db["users"].update_one({"_id": oid}, {"$set": {"role": payload.role}})
    if payload.points_delta:
        await db["users"].update_one({"_id": oid}, {"$inc": {"points": payload.points_delta}})
    doc = await db["users"].find_one({"_id": oid}, {"hashed_password": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="User not found")
    return AdminUserOut(
        id=str(doc["_id"]),
        name=doc.get("name", ""),
        email=doc.get("email", ""),
        role=doc.get("role", "user"),
        points=doc.get("points", 0),
        created_at=doc.get("created_at"),
    )


@router.get("/pickups", response_model=list[PickupOut])
async def all_pickups(
    status: str | None = Query(default=None, pattern="^(pending|accepted|completed|cancelled)$"),
    db: AsyncIOMotorDatabase = Depends(get_db),
    _admin: dict = Depends(get_current_admin),
):
    query: dict = {}
    if status:
        query["status"] = status
    cursor = db[PICKUPS_COLLECTION].find(query).sort("created_at", -1).limit(200)
    return [PickupOut(**pickup_out(d)) for d in await cursor.to_list(length=200)]


@router.post("/dispatch", response_model=PickupOut)
async def dispatch_pickup(
    payload: DispatchRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    admin: dict = Depends(get_current_admin),
):
    """Pickup kisi collector ko assign karo + use notify karo (kaha se collect karna hai)."""
    pickup = await db[PICKUPS_COLLECTION].find_one({"_id": _oid(payload.pickup_id, "Invalid pickup id")})
    if not pickup:
        raise HTTPException(status_code=404, detail="Pickup not found")
    if pickup.get("status") != "pending":
        raise HTTPException(status_code=400, detail=f"Cannot dispatch a {pickup.get('status')} request")
    collector = await db["users"].find_one({"_id": _oid(payload.collector_id, "Invalid collector id")})
    if not collector or collector.get("role") not in ("collector", "admin"):
        raise HTTPException(status_code=400, detail="Collector not found")

    loc = pickup.get("location") or {}
    address = loc.get("address", "") if isinstance(loc, dict) else str(loc)
    message = payload.message or (
        f"New collection assigned: {pickup.get('waste_type')} ~{pickup.get('estimated_weight')}kg "
        f"at {address} ({pickup.get('preferred_date')} {pickup.get('preferred_time')})"
    )

    await db[PICKUPS_COLLECTION].update_one(
        {"_id": pickup["_id"]},
        {"$set": {"status": "accepted", "collector_id": collector["_id"]}},
    )
    await db[NOTIFICATIONS_COLLECTION].insert_one(
        new_notification_doc(
            user_id=collector["_id"],
            kind="dispatch",
            title="New pickup assigned 📢",
            message=message,
            pickup_id=pickup["_id"],
        )
    )
    _ = admin  # assigned-by audit trail can be added here
    saved = await db[PICKUPS_COLLECTION].find_one({"_id": pickup["_id"]})
    return PickupOut(**pickup_out(saved))
