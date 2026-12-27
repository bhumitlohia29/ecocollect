from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.config import settings

client = AsyncIOMotorClient(settings.MONGODB_URL)
db = client[settings.DATABASE_NAME]


async def get_db() -> AsyncIOMotorDatabase:
    """FastAPI dependency — override in tests with an in-memory mock."""
    return db


async def ensure_indexes() -> None:
    await db["users"].create_index("email", unique=True)
    await db["pickups"].create_index([("status", 1), ("created_at", -1)])
    await db["pickups"].create_index("user_id")
    await db["rewards"].create_index("user_id")
