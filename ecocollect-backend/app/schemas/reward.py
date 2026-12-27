from datetime import datetime

from pydantic import BaseModel, Field


class RedeemRequest(BaseModel):
    points: int = Field(gt=0, le=100000)
    description: str = Field(default="Voucher redemption", max_length=255)


class RewardOut(BaseModel):
    id: str
    user_id: str
    points: int
    kind: str
    description: str
    created_at: datetime


class RewardsSummary(BaseModel):
    balance: int
    earned: int
    redeemed: int
    ledger: list[RewardOut]


class RewardTier(BaseModel):
    id: str
    title: str
    description: str
    points_required: int
    category: str  # voucher | goodie | donation
    icon: str  # lucide icon name for the frontend


class CatalogOut(BaseModel):
    balance: int
    tiers: list[RewardTier]
