from datetime import datetime, timezone

REWARDS_COLLECTION = "rewards"


def new_reward_doc(user_id: str, points: int, kind: str, description: str = "") -> dict:
    return {
        "user_id": user_id,
        "points": points,  # signed: earn > 0, redeem < 0
        "kind": kind,  # earn | redeem
        "description": description,
        "created_at": datetime.now(timezone.utc),
    }


def reward_out(doc: dict) -> dict:
    uid = doc.get("user_id")
    return {
        "id": str(doc["_id"]),
        "user_id": str(uid) if uid is not None else None,
        "points": doc.get("points", 0),
        "kind": doc.get("kind", "earn"),
        "description": doc.get("description", ""),
        "created_at": doc.get("created_at"),
    }
