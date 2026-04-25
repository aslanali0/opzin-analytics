from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "Opzin Sentiment Analysis API"
    MONGO_URL: str
    MONGO_DB: str = "opzin_analytics"
    OLLAMA_MODEL: str = "llama3.2:1b"

    class Config:
        env_file = ".env"


settings = Settings()
