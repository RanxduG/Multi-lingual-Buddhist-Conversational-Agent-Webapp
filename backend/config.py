import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    MONGO_URI: str = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    MONGO_DB_NAME: str = os.getenv("MONGO_DB_NAME", "buddhist_chat_db")

    VLLM_BASE_URL: str = os.getenv("VLLM_BASE_URL", "http://localhost:8080/v1")
    VLLM_API_KEY: str = os.getenv("VLLM_API_KEY", "your-api-key-here")
    VLLM_MODEL_NAME: str = os.getenv("VLLM_MODEL_NAME", "your-model-name-here")
    VLLM_MAX_TOKENS: int = int(os.getenv("VLLM_MAX_TOKENS", "2048"))
    VLLM_TEMPERATURE: float = float(os.getenv("VLLM_TEMPERATURE", "0.7"))
    VLLM_TOP_P: float = float(os.getenv("VLLM_TOP_P", "0.9"))

    HOST: str = os.getenv("HOST", "127.0.0.1")
    PORT: int = int(os.getenv("PORT", "8000"))
    CORS_ORIGINS: list = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")


settings = Settings()
