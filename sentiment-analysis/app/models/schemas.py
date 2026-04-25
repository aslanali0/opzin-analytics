from pydantic import BaseModel
from typing import Optional


class SentimentRequest(BaseModel):
    sale_id: int
    product_id: int
    review_text: str


class SentimentResponse(BaseModel):
    sale_id: int
    product_id: int
    sentiment: str  # positive, negative, neutral
    confidence: float
