from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from services import db_service
from routes import chat, conversations


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: connect to MongoDB
    try:
        await db_service.connect_to_mongo()
        print("Connected to MongoDB successfully.")
    except Exception as e:
        print(f"WARNING: Could not connect to MongoDB: {e}")
        print("The app will start, but database operations will fail.")
    yield
    # Shutdown: close MongoDB connection
    await db_service.close_mongo_connection()
    print("MongoDB connection closed.")


app = FastAPI(
    title="Multilingual Buddhist Conversational Agent API",
    description="Backend API for the Sinhala Buddhist Q&A chat application.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(conversations.router)
app.include_router(chat.router)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "service": "Buddhist Conversational Agent API"}
