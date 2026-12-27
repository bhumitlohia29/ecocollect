from datetime import datetime, timezone

PICKUPS_COLLECTION = "pickups"

# pending -> accepted -> completed | cancelled
PICKUP_STATUSES = ("pending", "accepted", "completed", "cancelled")
WASTE_TYPES = ("plastic", "paper", "glass", "metal", "ewaste", "organic")


def _oid_str(value) -> str | None:
    return str(value) if value is not None else None


def new_pickup_doc(
    user_id,
    waste_type: str,
    estimated_weight: float,
    location: dict,
    preferred_date: str,
    preferred_time: str,
    photo_url: str = "",
) -> dict:
    """Document shape matches the Pickup Request collection spec."""
    return {
        "user_id": user_id,  # ObjectId
        "collector_id": None,
        "waste_type": waste_type,
        "estimated_weight": estimated_weight,
        "actual_weight": None,
        "photo_url": photo_url,
        "location": {
            "address": location.get("address", ""),
            "lat": location.get("lat"),
            "lng": location.get("lng"),
        },
        "preferred_date": preferred_date,
        "preferred_time": preferred_time,
        "status": "pending",
        "points_earned": 0,
        "created_at": datetime.now(timezone.utc),
        "completed_at": None,
    }


def pickup_out(doc: dict) -> dict:
    loc = doc.get("location") or {}
    if isinstance(loc, str):  # tolerate legacy flat-address docs
        loc = {"address": loc, "lat": None, "lng": None}
    return {
        "id": str(doc["_id"]),
        "user_id": _oid_str(doc.get("user_id")),
        "collector_id": _oid_str(doc.get("collector_id")),
        "waste_type": doc.get("waste_type", "plastic"),
        "estimated_weight": doc.get("estimated_weight", doc.get("weight_kg", 1.0)),
        "actual_weight": doc.get("actual_weight"),
        "photo_url": doc.get("photo_url", ""),
        "location": {
            "address": loc.get("address", ""),
            "lat": loc.get("lat"),
            "lng": loc.get("lng"),
        },
        "preferred_date": doc.get("preferred_date", doc.get("date", "")),
        "preferred_time": doc.get("preferred_time", doc.get("time_slot", "")),
        "status": doc.get("status", "pending"),
        "points_earned": doc.get("points_earned", 0),
        "created_at": doc.get("created_at"),
        "completed_at": doc.get("completed_at"),
    }
