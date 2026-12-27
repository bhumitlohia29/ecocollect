from fastapi import APIRouter, Depends

from ..dependencies import get_current_user
from ..models.user import user_out
from ..schemas.user import UserOut

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return UserOut(**user_out(user))
