import os
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles

from ..dependencies import get_current_user

router = APIRouter(prefix="/uploads", tags=["uploads"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "..", "uploads")
UPLOAD_DIR = os.path.abspath(UPLOAD_DIR)
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp"}
MAX_BYTES = 5 * 1024 * 1024  # 5 MB


def mount_static(app) -> None:
    app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@router.post("", response_model=dict, status_code=201)
async def upload_photo(file: UploadFile, _user: dict = Depends(get_current_user)):
    """Waste photo upload — sirf images (5MB tak). Returns public URL path."""
    ext = os.path.splitext(file.filename or "")[1].lower()
    if (file.content_type or "") and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files allowed")
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail="Use jpg, jpeg, png or webp")
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty file")
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")
    name = f"{uuid.uuid4().hex}{ext}"
    with open(os.path.join(UPLOAD_DIR, name), "wb") as f:
        f.write(data)
    return {"url": f"/uploads/{name}"}
