from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..database import get_db
from ..dependencies import get_current_user
from ..models.reward import REWARDS_COLLECTION, new_reward_doc, reward_out
from ..schemas.reward import CatalogOut, RedeemRequest, RewardOut, RewardsSummary, RewardTier

router = APIRouter(prefix="/rewards", tags=["rewards"])

# Redeemable catalog — "upcoming" rewards users unlock with points
CATALOG: list[RewardTier] = [
    RewardTier(id="tree", title="Plant a Tree", description="We plant a native sapling in your name", points_required=300, category="donation", icon="Sprout"),
    RewardTier(id="v50", title="₹50 Green Voucher", description="Off at 50+ eco partner brands", points_required=500, category="voucher", icon="Ticket"),
    RewardTier(id="v100", title="₹100 Shopping Voucher", description="Redeemable on eco marketplaces", points_required=950, category="voucher", icon="Gift"),
    RewardTier(id="compost", title="Home Compost Kit", description="Starter kit delivered to your door", points_required=1200, category="goodie", icon="Package"),
    RewardTier(id="hamper", title="Eco Hamper", description="Bamboo essentials + organic goodies", points_required=2000, category="goodie", icon="ShoppingBag"),
    RewardTier(id="v500", title="₹500 Mega Voucher", description="Top-tier reward for eco champions", points_required=4500, category="voucher", icon="Crown"),
]


@router.get("/catalog", response_model=CatalogOut)
async def catalog(db: AsyncIOMotorDatabase = Depends(get_db), user: dict = Depends(get_current_user)):
    """Saare rewards — upcoming (locked) + redeemable, user balance ke saath."""
    fresh = await db["users"].find_one({"_id": user["_id"]}, {"points": 1})
    return CatalogOut(balance=fresh.get("points", 0) if fresh else 0, tiers=CATALOG)


@router.get("", response_model=RewardsSummary)
@router.get("/", response_model=RewardsSummary, include_in_schema=False)
async def summary(db: AsyncIOMotorDatabase = Depends(get_db), user: dict = Depends(get_current_user)):
    cursor = db[REWARDS_COLLECTION].find({"user_id": user["_id"]}).sort("created_at", -1).limit(200)
    docs = await cursor.to_list(length=200)
    earned = sum(d.get("points", 0) for d in docs if d.get("points", 0) > 0)
    redeemed = -sum(d.get("points", 0) for d in docs if d.get("points", 0) < 0)
    fresh = await db["users"].find_one({"_id": user["_id"]})
    return RewardsSummary(
        balance=fresh.get("points", 0) if fresh else 0,
        earned=earned,
        redeemed=redeemed,
        ledger=[RewardOut(**reward_out(d)) for d in docs],
    )


@router.post("/redeem", response_model=RewardOut)
async def redeem(
    payload: RedeemRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    # Atomic balance check + debit so concurrent redeems can't overdraw
    updated = await db["users"].find_one_and_update(
        {"_id": user["_id"], "points": {"$gte": payload.points}},
        {"$inc": {"points": -payload.points}},
        return_document=True,
    )
    if updated is None:
        raise HTTPException(status_code=400, detail="Not enough points")
    doc = new_reward_doc(user["_id"], -payload.points, "redeem", payload.description)
    result = await db[REWARDS_COLLECTION].insert_one(doc)
    saved = await db[REWARDS_COLLECTION].find_one({"_id": result.inserted_id})
    return RewardOut(**reward_out(saved))
