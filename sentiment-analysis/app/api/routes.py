from fastapi import APIRouter, HTTPException
from app.models.schemas import SentimentRequest, SentimentResponse
from app.core.analyzer import analyze_text
from app.db.repository import save_sentiment_result

router = APIRouter()


@router.post("/analyze")
async def analyze_endpoint(request: SentimentRequest):
    analysis_result = await analyze_text(request.review_text)

    result_data = {
        "product_id": request.product_id,
        "sentiment": analysis_result.get("sentiment"),
        "confidence": analysis_result.get("confidence"),
        "raw_text": request.review_text,
        "model": "llama3.2:1b",
    }

    await save_sentiment_result(result_data)

    result_data.pop("_id", None)
    return {"status": "success", "data": result_data}
