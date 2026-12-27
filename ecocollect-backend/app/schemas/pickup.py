from datetime import datetime, timezone

from pydantic import BaseModel, Field


class LocationIn(BaseModel):
    address: str = Field(min_length=5, max_length=500)
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)


class LocationOut(BaseModel):
    address: str = ""
    lat: float | None = None
    lng: float | None = None


class PickupCreate(BaseModel):
    waste_type: str = Field(default="plastic", pattern="^(plastic|paper|glass|metal|ewaste|organic)$")
    estimated_weight: float | None = Field(default=None, ge=0.5, le=200)
    location: LocationIn | None = None
    preferred_date: str = Field(default="", max_length=20)  # YYYY-MM-DD
    preferred_time: str = Field(default="", max_length=10)  # HH:MM
    photo_url: str = Field(default="", max_length=500)

    # Legacy aliases (old frontend payload) — still accepted
    weight_kg: float | None = Field(default=None, ge=0.5, le=200)
    address: str | None = Field(default=None, max_length=500)
    date: str = Field(default="", max_length=20)
    time_slot: str = Field(default="", max_length=40)
    photo_urls: list[str] = Field(default_factory=list)

    def normalized(self) -> dict:
        weight = self.estimated_weight or self.weight_kg or 1.0
        loc = self.location
        if loc is None and self.address:
            loc = LocationIn(address=self.address)
        if loc is None:
            raise ValueError("location (or legacy address) is required")
        photo = self.photo_url or (self.photo_urls[0] if self.photo_urls else "")
        return {
            "estimated_weight": weight,
            "location": {"address": loc.address, "lat": loc.lat, "lng": loc.lng},
            "preferred_date": self.preferred_date or self.date,
            "preferred_time": self.preferred_time or self.time_slot,
            "photo_url": photo,
        }


class PickupStatusUpdate(BaseModel):
    status: str = Field(pattern="^(pending|accepted|completed|cancelled)$")
    actual_weight: float | None = Field(default=None, ge=0.5, le=200)


class PickupComplete(BaseModel):
    actual_weight: float = Field(ge=0.5, le=200)


class PickupOut(BaseModel):
    id: str
    user_id: str
    collector_id: str | None
    waste_type: str
    estimated_weight: float
    actual_weight: float | None
    photo_url: str
    location: LocationOut
    preferred_date: str
    preferred_time: str
    status: str
    points_earned: int
    created_at: datetime
    completed_at: datetime | None
