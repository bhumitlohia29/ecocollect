from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "EcoCollect API"
    secret_key: str = "change-me-to-a-long-random-string-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 10080  # 7 days
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "ecocollect"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Points per kg by waste type (must match frontend rates)
    points_per_kg: dict = {
        "plastic": 30,
        "paper": 20,
        "glass": 25,
        "metal": 50,
        "ewaste": 80,
        "organic": 15,
    }

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    # Uppercase aliases so `settings.MONGODB_URL` / `settings.DATABASE_NAME`
    # (as used in app/database.py) work alongside the lowercase fields.
    @property
    def MONGODB_URL(self) -> str:
        return self.mongodb_url

    @property
    def DATABASE_NAME(self) -> str:
        return self.database_name

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
