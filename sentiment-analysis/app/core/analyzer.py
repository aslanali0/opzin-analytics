import json
import ollama
from app.config import settings


async def analyze_text(text: str) -> dict:
    prompt = f"""
    Analyze the sentiment of the following customer review.
    Return the result in JSON format with exactly two keys: 
    'sentiment' (must be 'positive', 'negative', or 'neutral') 
    'confidence' (a float between 0.0 and 1.0 representing your certainty).

    Review: {text}
    """

    response = await ollama.AsyncClient().generate(
        model=settings.OLLAMA_MODEL, prompt=prompt, format="json"
    )
    if isinstance(response, dict):
        raw_content = response.get("response", "")
    else:
        raw_content = getattr(response, "response", "")

    try:
        return json.loads(raw_content)
    except (json.JSONDecodeError, TypeError):
        return {"sentiment": "neutral", "confidence": 0.0}
