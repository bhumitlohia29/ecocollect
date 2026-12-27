from datetime import datetime

from pydantic import BaseModel, Field


class UserRoleUpdate(BaseModel):
    role: str | None = Field(default=None, pattern="^(user|collector|admin)$")
    points_delta: int | None = Field(default=None, ge=-100000, le=100000)


class AdminUserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    points: int
    created_at: datetime


class DispatchRequest(BaseModel):
    pickup_id: str = Field(min_length=10, max_length=30)
    collector_id: str = Field(min_length=10, max_length=30)
    message: str = Field(default="", max_length=300)


class NotificationOut(BaseModel):
    id: str
    kind: str
    title: str
    message: str
    pickup_id: str | None
    read: bool
    created_at: datetime


class AdminStats(BaseModel):
    total_users: int
    total_collectors: int
    pending_pickups: int
    accepted_pickups: int
    completed_pickups: int
    total_points: int
