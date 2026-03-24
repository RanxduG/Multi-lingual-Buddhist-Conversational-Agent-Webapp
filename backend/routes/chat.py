import json

import httpx
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from models.schemas import ChatRequest
from services import db_service, llm_service

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.post("/{conversation_id}")
async def chat(conversation_id: str, request: ChatRequest):
    # Verify conversation exists
    conversation = await db_service.get_conversation(conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Save the user message immediately
    try:
        await db_service.add_message(conversation_id, "user", request.message)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {str(e)}")

    # Auto-generate title from first message
    is_first_message = len(conversation["messages"]) == 0
    if is_first_message:
        await db_service.set_conversation_title_from_message(
            conversation_id, request.message
        )

    # Reload conversation to get the updated messages history for LLM context
    updated_conv = await db_service.get_conversation(conversation_id)
    llm_messages = [
        {"role": msg["role"], "content": msg["content"]}
        for msg in updated_conv["messages"]
    ]

    async def generate():
        full_content = ""
        message_saved = False

        try:
            async for chunk in llm_service.stream_text_completion(llm_messages):
                full_content += chunk
                yield f"data: {json.dumps({'content': chunk})}\n\n"

            # Normal completion — save assistant message
            await db_service.add_message(conversation_id, "assistant", full_content)
            message_saved = True
            yield f"data: {json.dumps({'done': True})}\n\n"

        except (httpx.ConnectError, httpx.ConnectTimeout):
            error_msg = (
                "I'm unable to connect to the language model right now. "
                "Please check the server configuration."
            )
            await db_service.add_message(conversation_id, "assistant", error_msg)
            message_saved = True
            yield f"data: {json.dumps({'content': error_msg, 'done': True})}\n\n"

        except httpx.HTTPStatusError as e:
            error_msg = (
                f"The language model returned an error (HTTP {e.response.status_code}). "
                "Please check the vLLM configuration."
            )
            await db_service.add_message(conversation_id, "assistant", error_msg)
            message_saved = True
            yield f"data: {json.dumps({'content': error_msg, 'done': True})}\n\n"

        except GeneratorExit:
            # Client disconnected / generation stopped — save whatever we have
            if full_content and not message_saved:
                try:
                    await db_service.add_message(
                        conversation_id, "assistant", full_content
                    )
                except Exception:
                    pass

        except Exception as e:
            if full_content and not message_saved:
                try:
                    await db_service.add_message(
                        conversation_id, "assistant", full_content
                    )
                    message_saved = True
                except Exception:
                    pass
            yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"

        finally:
            # Safety net: if stream ended without saving (e.g. abort mid-stream)
            if not message_saved and full_content:
                try:
                    await db_service.add_message(
                        conversation_id, "assistant", full_content
                    )
                except Exception:
                    pass

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
