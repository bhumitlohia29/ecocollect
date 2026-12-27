from datetime import datetime, timezone

NOTIFICATIONS_COLLECTION = "notifications"


def new_notification_doc(user_id, kind: str, title: str, message: str, pickup_id=None) -> dict:
    return {
        "user_id": user_id,  # ObjectId of the recipient (collector)
        "kind": kind,  # dispatch | info | reward
        "title": title,
        "message": message,
        "pickup_id": pickup_id,  # ObjectId | None
        "read": False,
        "created_at": datetime.now(timezone.utc),
    }


def notification_out(doc: dict) -> dict:
    pid = doc.get("pickup_id")
    return {
        "id": str(doc["_id"]),
        "kind": doc.get("kind", "info"),
        "title": doc.get("title", ""),
        "message": doc.get("message", ""),
        "pickup_id": str(pid) if pid is not None else None,
        "read": bool(doc.get("read", False)),
        "created_at": doc.get("created_at"),
    }
