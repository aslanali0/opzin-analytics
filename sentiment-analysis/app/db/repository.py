from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client = AsyncIOMotorClient(settings.MONGO_URL)
db = client[settings.MONGO_DB]
collection = db.sentiments


_LIST_FIELDS = {"_id": 1, "sale_id": 1, "product_id": 1, "sentiment": 1, "confidence": 1, "model": 1, "raw_text": 1}


def _serialize(doc: dict) -> dict:
    doc["id"] = str(doc.pop("_id"))
    return doc


async def save_sentiment_result(data: dict):
    return await collection.insert_one(data)


async def get_all_sentiments(limit: int = 100, skip: int = 0) -> list[dict]:
    cursor = collection.find({}, _LIST_FIELDS).skip(skip).limit(limit)
    return [_serialize(doc) async for doc in cursor]


async def get_sentiments_by_product(product_id: int) -> list[dict]:
    cursor = collection.find({"product_id": product_id}, _LIST_FIELDS)
    return [_serialize(doc) async for doc in cursor]


async def get_sentiments_by_sale(sale_id: int) -> list[dict]:
    cursor = collection.find({"sale_id": sale_id}, _LIST_FIELDS)
    return [_serialize(doc) async for doc in cursor]
