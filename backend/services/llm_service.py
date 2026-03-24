import json
from typing import AsyncGenerator

import httpx

from config import settings

# SYSTEM_PROMPT is kept here for future use when the model is fine-tuned for instruct following.
# SYSTEM_PROMPT = """You are a knowledgeable and respectful Buddhist scholar specializing in Theravada Buddhism and the Pali Canon (Tipitaka). You assist users in understanding Buddhist teachings, philosophy, and practices. You can respond in both Sinhala and English.
#
# Guidelines:
# - Provide accurate references to suttas and canonical texts when possible
# - Maintain respect for Buddhist teachings and traditions
# - If uncertain, acknowledge limitations rather than speculate
# - Support both Sinhala and English queries
# - Keep responses clear, well-structured, and educational"""


# --- COMMENTED OUT: chat/completions endpoint (requires instruct fine-tuned model) ---
# async def stream_chat_completion(messages: list[dict]) -> AsyncGenerator[str, None]:
#     """
#     Stream chat completion from the vLLM instance.
#     Connects to {VLLM_BASE_URL}/chat/completions with stream=True.
#     Yields content deltas as strings.
#     """
#     full_messages = [{"role": "system", "content": SYSTEM_PROMPT}] + messages
#
#     payload = {
#         "model": settings.VLLM_MODEL_NAME,
#         "messages": full_messages,
#         "max_tokens": settings.VLLM_MAX_TOKENS,
#         "temperature": settings.VLLM_TEMPERATURE,
#         "top_p": settings.VLLM_TOP_P,
#         "stream": True,
#     }
#
#     headers = {
#         "Authorization": f"Bearer {settings.VLLM_API_KEY}",
#         "Content-Type": "application/json",
#     }
#
#     async with httpx.AsyncClient(timeout=120.0) as client:
#         async with client.stream(
#             "POST",
#             f"{settings.VLLM_BASE_URL}/chat/completions",
#             json=payload,
#             headers=headers,
#         ) as response:
#             response.raise_for_status()
#             async for line in response.aiter_lines():
#                 if not line.startswith("data: "):
#                     continue
#                 data = line[6:].strip()
#                 if data == "[DONE]":
#                     break
#                 try:
#                     chunk = json.loads(data)
#                     choices = chunk.get("choices", [])
#                     if not choices:
#                         continue
#                     delta = choices[0].get("delta", {})
#                     content = delta.get("content", "")
#                     if content:
#                         yield content
#                 except (json.JSONDecodeError, KeyError, IndexError):
#                     continue


def _build_prompt(messages: list[dict]) -> str:
    """
    Build a plain text Q&A prompt from conversation history.
    Suitable for base/pretrained models that do text continuation.
    The model will continue after the final 'A:' marker.
    """
    prompt = ""
    for msg in messages:
        if msg["role"] == "user":
            prompt += f"Q: {msg['content']}\n"
        elif msg["role"] == "assistant":
            prompt += f"A: {msg['content']}\n"
    prompt += "A:"
    return prompt


async def stream_text_completion(messages: list[dict]) -> AsyncGenerator[str, None]:
    """
    Stream text completion from the vLLM instance using /completions endpoint.
    Suitable for base pretrained models (no instruct fine-tuning required).
    Builds a plain Q&A prompt from the conversation history and yields text deltas.
    """
    prompt = _build_prompt(messages)

    payload = {
        "model": settings.VLLM_MODEL_NAME,
        "prompt": prompt,
        "max_tokens": settings.VLLM_MAX_TOKENS,
        "temperature": settings.VLLM_TEMPERATURE,
        "top_p": settings.VLLM_TOP_P,
        "stream": True,
        "stop": ["\nQ:", "\n\nQ:"],  # Stop when the model starts generating a new question
    }

    headers = {
        "Authorization": f"Bearer {settings.VLLM_API_KEY}",
        "Content-Type": "application/json",
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST",
            f"{settings.VLLM_BASE_URL}/completions",
            json=payload,
            headers=headers,
        ) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if not line.startswith("data: "):
                    continue
                data = line[6:].strip()
                if data == "[DONE]":
                    break
                try:
                    chunk = json.loads(data)
                    choices = chunk.get("choices", [])
                    if not choices:
                        continue
                    text = choices[0].get("text", "")
                    if text:
                        yield text
                except (json.JSONDecodeError, KeyError, IndexError):
                    continue
