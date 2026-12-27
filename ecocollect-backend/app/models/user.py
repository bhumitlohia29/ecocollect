from datetime import datetime, timezone

USERS_COLLECTION = "users"


def new_user_doc(name: str, email: str, hashed_password: str, role: str = "user") -> dict:
    now = datetime.now(timezone.utc)
    return {
        "name": name or email.split("@")[0],
        "email": email.lower().strip(),
        "hashed_password": hashed_password,
        "role": role,
        "points": 0,
        "created_at": now,
    }


def user_out(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "name": doc.get("name", ""),
        "email": doc.get("email", ""),
        "role": doc.get("role", "user"),
        "points": doc.get("points", 0),
        "created_at": doc.get("created_at"),
    }
