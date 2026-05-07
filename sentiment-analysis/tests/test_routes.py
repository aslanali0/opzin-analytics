import pytest
from fastapi.testclient import TestClient
from main import app
from unittest.mock import AsyncMock, patch

client = TestClient(app)

@pytest.fixture
def mock_analyze_text():
    with patch("app.api.routes.analyze_text", new_callable=AsyncMock) as mock:
        yield mock

@pytest.fixture
def mock_save_sentiment():
    with patch("app.api.routes.save_sentiment_result", new_callable=AsyncMock) as mock:
        yield mock

def test_analyze_endpoint(mock_analyze_text, mock_save_sentiment):
    mock_analyze_text.return_value = {"sentiment": "positive", "confidence": 0.9}
    
    response = client.post(
        "/api/v1/analyze",
        json={
            "product_id": 1,
            "sale_id": 101,
            "review_text": "Excellent service!"
        }
    )
    
    assert response.status_code == 200
    assert response.json()["status"] == "success"
    assert response.json()["data"]["sentiment"] == "positive"
    mock_save_sentiment.assert_called_once()

def test_list_sentiments():
    with patch("app.api.routes.get_all_sentiments", new_callable=AsyncMock) as mock_get:
        mock_get.return_value = [{"sentiment": "positive"}]
        
        response = client.get("/api/v1/sentiments")
        
        assert response.status_code == 200
        assert response.json()["data"] == [{"sentiment": "positive"}]
