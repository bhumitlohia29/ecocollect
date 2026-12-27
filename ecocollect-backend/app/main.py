from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import admin, auth, users, pickups, rewards, notifications, uploads
from app.routers.uploads import mount_static
from app.database import client, ensure_indexes
from app.config import settings

app = FastAPI(title="EcoCollect API", version="1.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(pickups.router, prefix="/api")
app.include_router(rewards.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")
app.include_router(uploads.router, prefix="/api")
mount_static(app)

@app.on_event("startup")
async def startup_db_client():
    try:
        # Connection test
        await client.admin.command('ping')
        print("MongoDB connected successfully!")
        await ensure_indexes()
    except Exception as e:
        print("MongoDB connection failed:", e)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
    print("MongoDB connection closed.")

@app.get("/")
async def root():
    return {"message": "EcoCollect API is running 🚀"}

@app.get("/api/health")
async def api_health():
    try:
        await client.admin.command("ping")
        return {"status": "ok", "database": "connected"}
    except Exception:
        return {"status": "degraded", "database": "unreachable"}
