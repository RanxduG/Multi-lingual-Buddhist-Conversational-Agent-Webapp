import uuid
from typing import Optional
from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from pymongo import DESCENDING

from config import settings

client: Optional[AsyncIOMotorClient] = None
db = None


async def connect_to_mongo():
    global client, db
    client = AsyncIOMotorClient(settings.MONGO_URI, serverSelectionTimeoutMS=5000)
    db = client[settings.MONGO_DB_NAME]
    # Verify connection
    await db.command("ping")
    # Create index for sorting conversations by updated_at
    await db.conversations.create_index([("updated_at", DESCENDING)])


async def close_mongo_connection():
    global client
    if client:
        client.close()


def get_db():
    return db


def _serialize_conversation(conv: dict) -> dict:
    """Convert a MongoDB document to a JSON-serializable dict."""
    return {
        "id": str(conv["_id"]),
        "title": conv.get("title", "New Chat"),
        "created_at": conv.get("created_at", datetime.now(timezone.utc)),
        "updated_at": conv.get("updated_at", datetime.now(timezone.utc)),
        "messages": conv.get("messages", []),
    }


async def get_all_conversations() -> list:
    cursor = db.conversations.find({}).sort("updated_at", DESCENDING)
    conversations = []
    async for conv in cursor:
        conversations.append(_serialize_conversation(conv))
    return conversations


async def create_conversation(title: str = "New Chat") -> dict:
    now = datetime.now(timezone.utc)
    doc = {
        "title": title,
        "created_at": now,
        "updated_at": now,
        "messages": [],
    }
    result = await db.conversations.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _serialize_conversation(doc)


async def get_conversation(conversation_id: str) -> Optional[dict]:
    try:
        oid = ObjectId(conversation_id)
    except Exception:
        return None
    conv = await db.conversations.find_one({"_id": oid})
    if conv:
        return _serialize_conversation(conv)
    return None


async def update_conversation_title(conversation_id: str, title: str) -> Optional[dict]:
    try:
        oid = ObjectId(conversation_id)
    except Exception:
        return None
    now = datetime.now(timezone.utc)
    result = await db.conversations.find_one_and_update(
        {"_id": oid},
        {"$set": {"title": title, "updated_at": now}},
        return_document=True,
    )
    if result:
        return _serialize_conversation(result)
    return None


async def delete_conversation(conversation_id: str) -> bool:
    try:
        oid = ObjectId(conversation_id)
    except Exception:
        return False
    result = await db.conversations.delete_one({"_id": oid})
    return result.deleted_count > 0


async def add_message(conversation_id: str, role: str, content: str) -> Optional[dict]:
    try:
        oid = ObjectId(conversation_id)
    except Exception:
        return None
    now = datetime.now(timezone.utc)
    message = {
        "id": str(uuid.uuid4()),
        "role": role,
        "content": content,
        "timestamp": now,
    }
    await db.conversations.update_one(
        {"_id": oid},
        {
            "$push": {"messages": message},
            "$set": {"updated_at": now},
        },
    )
    return message


async def set_conversation_title_from_message(conversation_id: str, message: str) -> None:
    """Auto-generate conversation title from the first user message (max 50 chars)."""
    from utils.helpers import truncate_title
    title = truncate_title(message, max_length=50)
    await update_conversation_title(conversation_id, title)
