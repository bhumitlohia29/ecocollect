from motor.motor_asyncio import AsyncIOMotorDatabase
from passlib.context import CryptContext

from ..models.user import USERS_COLLECTION

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


async def get_user_by_email(db: AsyncIOMotorDatabase, email: str) -> dict | None:
    return await db[USERS_COLLECTION].find_one({"email": email.lower().strip()})


async def authenticate_user(db: AsyncIOMotorDatabase, email: str, password: str) -> dict | None:
    user = await get_user_by_email(db, email)
    if not user or not verify_password(password, user["hashed_password"]):
        return None
    return user
