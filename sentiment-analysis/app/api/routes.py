from fastapi import APIRouter, HTTPException
from app.models.schemas import SentimentRequest, SentimentResponse
from app.core.analyzer import analyze_text
from app.db.repository import save_sentiment_result, get_all_sentiments, get_sentiments_by_product, get_sentiments_by_sale

router = APIRouter()


@router.post("/analyze")
async def analyze_endpoint(request: SentimentRequest):
    analysis_result = await analyze_text(request.review_text)

    result_data = {
        "sale_id": request.sale_id,
        "product_id": request.product_id,
        "sentiment": analysis_result.get("sentiment"),
        "confidence": analysis_result.get("confidence"),
        "raw_text": request.review_text,
        "model": "llama3.2:1b",
    }

    await save_sentiment_result(result_data)

    result_data.pop("_id", None)
    return {"status": "success", "data": result_data}


@router.get("/sentiments")
async def list_sentiments(limit: int = 100, skip: int = 0):
    results = await get_all_sentiments(limit=limit, skip=skip)
    return {"status": "success", "data": results}


@router.get("/sentiments/product/{product_id}")
async def sentiments_by_product(product_id: int):
    results = await get_sentiments_by_product(product_id)
    return {"status": "success", "data": results}


@router.get("/sentiments/sale/{sale_id}")
async def sentiments_by_sale(sale_id: int):
    results = await get_sentiments_by_sale(sale_id)
    return {"status": "success", "data": results}
