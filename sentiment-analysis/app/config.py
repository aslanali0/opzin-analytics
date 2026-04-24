class Settings:
    PROJECT_NAME: str = "Opzin Sentiment Analysis API"
    MONGO_URL: str = "mongodb://admin:strongestpw@localhost:27017/?authSource=admin"
    MONGO_DB: str = "opzin_analytics"
    OLLAMA_MODEL: str = "llama3.2:1b"


settings = Settings()
