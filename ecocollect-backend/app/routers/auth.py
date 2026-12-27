from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..database import get_db
from ..models.user import new_user_doc, user_out
from ..schemas.user import Token, UserCreate, UserLogin, UserOut
from ..utils.auth import authenticate_user, get_password_hash, get_user_by_email
from ..utils.security import create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])


def _token_for(user: dict) -> Token:
    return Token(
        access_token=create_access_token(user["email"]),
        token_type="bearer",
        user=UserOut(**user_out(user)),
    )


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(payload: UserCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    if await get_user_by_email(db, payload.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    # Role security: public signup can only create user/collector.
    # The very first admin (empty admins collection) may bootstrap itself;
    # afterwards admin role is granted only via PATCH /api/admin/users/{id}.
    requested = payload.role or "user"
    if requested == "admin":
        if await db["users"].count_documents({"role": "admin"}) > 0:
            raise HTTPException(status_code=400, detail="Admin role cannot be self-assigned")
        role = "admin"
    elif requested == "collector":
        role = "collector"
    else:
        role = "user"
    doc = new_user_doc(payload.name, payload.email, get_password_hash(payload.password), role)
    result = await db["users"].insert_one(doc)
    user = await db["users"].find_one({"_id": result.inserted_id})
    return _token_for(user)


@router.post("/login", response_model=Token)
async def login(payload: UserLogin, db: AsyncIOMotorDatabase = Depends(get_db)):
    user = await authenticate_user(db, payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return _token_for(user)


@router.post("/token", response_model=Token)
async def oauth_token(
    form: OAuth2PasswordRequestForm = Depends(),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """OAuth2 form variant (Swagger 'Authorize' button support)."""
    user = await authenticate_user(db, form.username, form.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return _token_for(user)
