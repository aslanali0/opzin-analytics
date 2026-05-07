import pytest
from unittest.mock import AsyncMock, patch
from app.core.analyzer import analyze_text

@pytest.mark.asyncio
async def test_analyze_text_success():
    mock_response = {
        "response": '{"sentiment": "positive", "confidence": 0.95}'
    }
    
    with patch('ollama.AsyncClient.generate', new_callable=AsyncMock) as mock_generate:
        mock_generate.return_value = mock_response
        
        result = await analyze_text("This is a great product!")
        
        assert result["sentiment"] == "positive"
        assert result["confidence"] == 0.95

@pytest.mark.asyncio
async def test_analyze_text_invalid_json():
    mock_response = {
        "response": 'invalid json'
    }
    
    with patch('ollama.AsyncClient.generate', new_callable=AsyncMock) as mock_generate:
        mock_generate.return_value = mock_response
        
        result = await analyze_text("This is a great product!")
        
        assert result["sentiment"] == "neutral"
        assert result["confidence"] == 0.0

@pytest.mark.asyncio
async def test_analyze_text_missing_response():
    mock_response = {}
    
    with patch('ollama.AsyncClient.generate', new_callable=AsyncMock) as mock_generate:
        mock_generate.return_value = mock_response
        
        result = await analyze_text("This is a great product!")
        
        assert result["sentiment"] == "neutral"
        assert result["confidence"] == 0.0
