from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..database import get_db
from ..dependencies import get_current_user
from ..models.notification import NOTIFICATIONS_COLLECTION, notification_out
from ..schemas.admin import NotificationOut

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("/my", response_model=list[NotificationOut])
async def my_notifications(
    db: AsyncIOMotorDatabase = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    """Collector/user ke apne notifications (dispatch alerts samet)."""
    cursor = (
        db[NOTIFICATIONS_COLLECTION]
        .find({"user_id": user["_id"]})
        .sort("created_at", -1)
        .limit(100)
    )
    return [NotificationOut(**notification_out(d)) for d in await cursor.to_list(length=100)]


@router.patch("/{notif_id}/read", response_model=NotificationOut)
async def mark_read(
    notif_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    try:
        oid = ObjectId(notif_id)
    except (InvalidId, TypeError):
        raise HTTPException(status_code=404, detail="Notification not found")
    doc = await db[NOTIFICATIONS_COLLECTION].find_one({"_id": oid, "user_id": user["_id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Notification not found")
    await db[NOTIFICATIONS_COLLECTION].update_one({"_id": oid}, {"$set": {"read": True}})
    doc["read"] = True
    return NotificationOut(**notification_out(doc))
