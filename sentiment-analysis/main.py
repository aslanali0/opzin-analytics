from fastapi import FastAPI
from app.models.schemas import SentimentRequest, SentimentResponse
from app.core.analyzer import analyze_text
from app.db.repository import save_sentiment_result
from app.api.routes import router
import uvicorn

app = FastAPI(title="Opzin AI")
app.include_router(router, prefix="/api/v1")


@app.get("/")
async def health_check():
    return {"status": "healthy", "service": "sentiment-analysis"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
