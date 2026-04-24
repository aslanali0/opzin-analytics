from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client = AsyncIOMotorClient(settings.MONGO_URL)
db = client[settings.MONGO_DB]
collection = db.sentiments


async def save_sentiment_result(data: dict):
    return await collection.insert_one(data)
