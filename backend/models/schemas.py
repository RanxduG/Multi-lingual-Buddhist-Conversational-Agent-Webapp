from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class Message(BaseModel):
    id: str
    role: str  # "user" | "assistant"
    content: str
    timestamp: datetime


class ConversationCreate(BaseModel):
    title: Optional[str] = None


class ConversationUpdate(BaseModel):
    title: str


class ChatRequest(BaseModel):
    message: str


class ConversationResponse(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    messages: List[Message] = []
