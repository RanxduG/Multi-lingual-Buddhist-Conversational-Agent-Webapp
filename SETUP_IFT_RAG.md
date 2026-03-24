# Setup Guide: IFT Model (LoRA) + RAG Integration

This document covers everything you need to do **before touching the webapp code** and the exact code changes required after.

---

## Table of Contents

1. [Prerequisites & What You Need to Know First](#1-prerequisites)
2. [Step 1 — Set Up Persistent Qdrant & Re-index Your Embeddings](#2-step-1--qdrant-persistence)
3. [Step 2 — Merge Your LoRA Adapters into the Base Model](#3-step-2--merge-lora)
4. [Step 3 — Provision a VAST.AI Instance](#4-step-3--vastai-instance)
5. [Step 4 — Serve the Merged Model with vLLM](#5-step-4--serve-with-vllm)
6. [Step 5 — Webapp Backend Code Changes](#6-step-5--webapp-code-changes)
7. [Step 6 — Update Environment Variables](#7-step-6--environment-variables)
8. [Step 7 — Run Everything](#8-step-7--run-everything)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Prerequisites

**What you should have before starting:**

- Your LoRA adapter repo pushed to HuggingFace (contains `adapter_config.json`, `adapter_model.safetensors`)
- Your Qdrant vector embeddings previously built (but currently in-memory — we fix this in Step 1)
- The embedding model name you used when building the index (you must know this exactly)
- A VAST.AI account with billing set up
- `huggingface-cli` installed and logged in locally (`huggingface-cli login`)

**Key architectural decision:**
- RAG retrieval runs **locally** on your machine (alongside FastAPI and MongoDB)
- vLLM runs **remotely** on VAST.AI
- The backend embeds the query → retrieves from local Qdrant → injects context into the system prompt → sends to vLLM

```
Browser → FastAPI (local) → Qdrant (local) → vLLM (VAST.AI)
                ↓
           MongoDB (local)
```

---

## 2. Step 1 — Qdrant Persistence

### Why this is needed

Your embeddings were built against an **in-memory** Qdrant instance (`QdrantClient(":memory:")`). That data is gone every time the process restarts. You need to rebuild the index against a persistent Qdrant instance.

### 2a. Start a persistent Qdrant instance via Docker

```bash
docker run -d \
  --name qdrant \
  -p 6333:6333 \
  -v $(pwd)/qdrant_data:/qdrant/storage \
  qdrant/qdrant
```

This stores all vectors in `./qdrant_data/` on disk. It survives restarts.

Verify it is running:
```bash
curl http://localhost:6333/healthz
# Expected: {"title":"qdrant - vector search engine","version":"..."}
```

### 2b. Re-run your embedding/indexing script

Open whatever script you used originally to build the Qdrant index and change the client initialisation line:

```python
# OLD (in-memory — change this)
client = QdrantClient(":memory:")

# NEW (persistent)
client = QdrantClient(host="localhost", port=6333)
```

Then re-run the full script. Your collection will now be stored on disk.

### 2c. Confirm the collection exists

```bash
curl http://localhost:6333/collections
# Should list your collection name, e.g. "buddhist_texts"
```

Note down:
- **Collection name** (e.g. `buddhist_texts`)
- **Embedding model name** (the exact HuggingFace model ID you used, e.g. `sentence-transformers/paraphrase-multilingual-mpnet-base-v2`)
- **Vector dimension** (check with `curl http://localhost:6333/collections/your-collection-name`)

You will need all three for the `.env` file later.

---

## 3. Step 2 — Merge LoRA Adapters into the Base Model

vLLM can load LoRA adapters dynamically, but merging them first gives better performance and simpler deployment. Do this once and push the merged model to HuggingFace.

### 3a. Set up a local Python environment for merging

```bash
pip install transformers peft accelerate torch bitsandbytes
huggingface-cli login
```

### 3b. Run the merge script

Create a file `merge_lora.py` (run this locally or on any machine with enough RAM — ~16GB):

```python
from peft import AutoPeftModelForCausalLM
from transformers import AutoTokenizer
import torch

LORA_REPO = "your-hf-username/your-lora-adapter-repo"   # your HF LoRA repo
OUTPUT_DIR = "./merged-buddhist-llama"

print("Loading LoRA model (this will also pull the base model)...")
model = AutoPeftModelForCausalLM.from_pretrained(
    LORA_REPO,
    torch_dtype=torch.bfloat16,
    device_map="cpu",   # cpu is fine for merging only
)

print("Merging LoRA weights into base model...")
merged = model.merge_and_unload()

print("Saving merged model...")
merged.save_pretrained(OUTPUT_DIR)

tokenizer = AutoTokenizer.from_pretrained(LORA_REPO)
tokenizer.save_pretrained(OUTPUT_DIR)

print(f"Done. Merged model saved to {OUTPUT_DIR}")
```

```bash
python merge_lora.py
```

### 3c. Push the merged model to HuggingFace Hub

```bash
huggingface-cli upload your-hf-username/merged-buddhist-llama ./merged-buddhist-llama
```

Or in Python:
```python
merged.push_to_hub("your-hf-username/merged-buddhist-llama")
tokenizer.push_to_hub("your-hf-username/merged-buddhist-llama")
```

Note down the full HuggingFace repo ID (e.g. `your-hf-username/merged-buddhist-llama`). You will use this in the vLLM serve command.

---

## 4. Step 3 — Provision a VAST.AI Instance

### 4a. Choose instance specs

For Llama-3.1-8B in bfloat16:
- **Minimum GPU VRAM:** 18GB (e.g. RTX 3090, RTX 4090, A10)
- **Recommended:** 24GB VRAM (A10G, RTX 4090) — gives comfortable headroom
- **OS:** Any Linux with CUDA 12.1+

### 4b. Create the instance

1. Go to [vast.ai/console](https://vast.ai/console) → **Search**
2. Filter: GPU VRAM ≥ 20GB, CUDA ≥ 12.1
3. Select an instance → **Rent**
4. Choose image: `pytorch/pytorch:2.3.0-cuda12.1-cudnn8-runtime` or `vllm/vllm-openai:latest`
   - If using `vllm/vllm-openai:latest`, vLLM is pre-installed — skip Step 4 installation
5. Under **Port Mapping**, expose port `8000` (this is where vLLM will listen)
6. Launch the instance

### 4c. Connect to the instance

```bash
ssh -p <port> root@<instance-ip>
```

The exact SSH command is shown in the VAST.AI dashboard for your instance.

---

## 5. Step 4 — Serve the Merged Model with vLLM

### 5a. Install vLLM (skip if you used the vllm/vllm-openai image)

```bash
pip install vllm
```

### 5b. Log in to HuggingFace on the VAST.AI instance

```bash
huggingface-cli login
# Paste your HF token when prompted
```

Your token is at: https://huggingface.co/settings/tokens

### 5c. Serve the model

```bash
vllm serve your-hf-username/merged-buddhist-llama \
  --host 0.0.0.0 \
  --port 8000 \
  --dtype bfloat16 \
  --max-model-len 4096 \
  --served-model-name buddhist-llama
```

**Flag explanations:**
- `--host 0.0.0.0` — listens on all interfaces so VAST.AI can expose it externally
- `--dtype bfloat16` — matches what you merged with; halves VRAM usage vs float32
- `--max-model-len 4096` — max context length; lower this to `2048` if you run out of VRAM
- `--served-model-name buddhist-llama` — this is the value you use for `VLLM_MODEL_NAME` in `.env`

### 5d. Verify the server is up

From your local machine:
```bash
curl http://<vast-ai-ip>:<exposed-port>/v1/models
# Should return: {"object":"list","data":[{"id":"buddhist-llama",...}]}
```

The `VLLM_BASE_URL` for your `.env` will be:
```
http://<vast-ai-ip>:<exposed-port>/v1
```

Find the exposed port in the VAST.AI dashboard under your instance's **Open Ports** section.

### 5e. Keep vLLM running after SSH disconnect

```bash
# Use tmux so vLLM keeps running if your SSH session drops
tmux new -s vllm
vllm serve your-hf-username/merged-buddhist-llama --host 0.0.0.0 --port 8000 --dtype bfloat16 --served-model-name buddhist-llama
# Detach with: Ctrl+B then D
```

---

## 6. Step 5 — Webapp Backend Code Changes

Make these changes in order. The frontend requires **no changes**.

### 6a. `backend/requirements.txt`

Add these two lines:

```
qdrant-client==1.9.1
sentence-transformers==3.0.1
```

Then reinstall:
```bash
cd backend
pip install -r requirements.txt
```

### 6b. `backend/config.py`

Add the following fields inside the `Settings` class:

```python
# Qdrant
QDRANT_HOST: str = os.getenv("QDRANT_HOST", "localhost")
QDRANT_PORT: int = int(os.getenv("QDRANT_PORT", "6333"))
QDRANT_COLLECTION: str = os.getenv("QDRANT_COLLECTION", "buddhist_texts")
QDRANT_TOP_K: int = int(os.getenv("QDRANT_TOP_K", "3"))

# Embedding model — MUST be the same model used when building the Qdrant index
EMBEDDING_MODEL: str = os.getenv(
    "EMBEDDING_MODEL",
    "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
)
```

### 6c. New file: `backend/services/rag_service.py`

Create this file from scratch:

```python
from qdrant_client import QdrantClient
from sentence_transformers import SentenceTransformer
from config import settings

_client: QdrantClient = None
_embedder: SentenceTransformer = None


def get_qdrant() -> QdrantClient:
    global _client
    if _client is None:
        _client = QdrantClient(host=settings.QDRANT_HOST, port=settings.QDRANT_PORT)
    return _client


def get_embedder() -> SentenceTransformer:
    global _embedder
    if _embedder is None:
        _embedder = SentenceTransformer(settings.EMBEDDING_MODEL)
    return _embedder


def retrieve_context(query: str) -> str:
    """
    Embed the query, search Qdrant, return a formatted context string
    to inject into the system prompt.
    Returns empty string if Qdrant is unreachable or returns no results.
    """
    try:
        vector = get_embedder().encode(query).tolist()
        results = get_qdrant().search(
            collection_name=settings.QDRANT_COLLECTION,
            query_vector=vector,
            limit=settings.QDRANT_TOP_K,
            with_payload=True,
        )
        if not results:
            return ""

        chunks = [
            hit.payload.get("text", "")
            for hit in results
            if hit.payload and hit.payload.get("text")
        ]
        return "\n\n---\n\n".join(chunks)

    except Exception:
        # RAG failure is non-fatal: the model answers from its own knowledge
        return ""
```

> **Note on payload field name:** The `.get("text", "")` above assumes your Qdrant payloads store the chunk under the key `"text"`. If you used a different key (e.g. `"content"` or `"passage"`), change this to match.

### 6d. `backend/services/llm_service.py`

Replace the entire file contents with:

```python
import json
from typing import AsyncGenerator

import httpx

from config import settings
from services import rag_service

SYSTEM_PROMPT = """You are a knowledgeable and respectful Buddhist scholar specializing in \
Theravada Buddhism and the Pali Canon (Tipitaka). You assist users in understanding Buddhist \
teachings, philosophy, and practices. You can respond in both Sinhala and English.

Guidelines:
- Provide accurate references to suttas and canonical texts when possible
- Maintain respect for Buddhist teachings and traditions
- If uncertain, acknowledge limitations rather than speculate
- Support both Sinhala and English queries
- Keep responses clear, well-structured, and educational"""


async def stream_chat_completion(messages: list[dict]) -> AsyncGenerator[str, None]:
    """
    Stream chat completion from the vLLM instance using the /chat/completions endpoint.
    Requires an instruct fine-tuned model (IFT via LoRA merge).
    Injects RAG context from Qdrant into the system prompt.
    """
    # Extract the latest user query for RAG retrieval
    user_query = ""
    for msg in reversed(messages):
        if msg["role"] == "user":
            user_query = msg["content"]
            break

    # Retrieve relevant canonical context from Qdrant
    context = rag_service.retrieve_context(user_query)

    # Build system prompt with RAG context injected if available
    if context:
        system_content = (
            f"{SYSTEM_PROMPT}\n\n"
            f"Relevant canonical context retrieved for this query:\n\n{context}"
        )
    else:
        system_content = SYSTEM_PROMPT

    full_messages = [{"role": "system", "content": system_content}] + messages

    payload = {
        "model": settings.VLLM_MODEL_NAME,
        "messages": full_messages,
        "max_tokens": settings.VLLM_MAX_TOKENS,
        "temperature": settings.VLLM_TEMPERATURE,
        "top_p": settings.VLLM_TOP_P,
        "stream": True,
    }

    headers = {
        "Authorization": f"Bearer {settings.VLLM_API_KEY}",
        "Content-Type": "application/json",
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST",
            f"{settings.VLLM_BASE_URL}/chat/completions",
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
                    delta = chunk["choices"][0].get("delta", {})
                    content = delta.get("content", "")
                    if content:
                        yield content
                except (json.JSONDecodeError, KeyError, IndexError):
                    continue
```

### 6e. `backend/routes/chat.py`

Change **one line only** (line 45):

```python
# OLD
async for chunk in llm_service.stream_text_completion(llm_messages):

# NEW
async for chunk in llm_service.stream_chat_completion(llm_messages):
```

---

## 7. Step 6 — Update Environment Variables

### `backend/.env`

Fill in all values:

```env
# MongoDB
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=buddhist_chat_db

# VAST.AI vLLM — fill these in after Step 4
VLLM_BASE_URL=http://<vast-ai-ip>:<exposed-port>/v1
VLLM_API_KEY=any-non-empty-string
VLLM_MODEL_NAME=buddhist-llama

# vLLM Generation Parameters
VLLM_MAX_TOKENS=2048
VLLM_TEMPERATURE=0.7
VLLM_TOP_P=0.9

# Server
HOST=127.0.0.1
PORT=8000
CORS_ORIGINS=http://localhost:3000

# Qdrant — fill in your actual collection name
QDRANT_HOST=localhost
QDRANT_PORT=6333
QDRANT_COLLECTION=buddhist_texts
QDRANT_TOP_K=3

# Embedding model — must exactly match what you used to build the index
EMBEDDING_MODEL=sentence-transformers/paraphrase-multilingual-mpnet-base-v2
```

> **`VLLM_API_KEY`:** vLLM doesn't enforce API key auth by default. Set it to any non-empty string (e.g. `token-abc123`). It just needs to be present.

---

## 8. Step 7 — Run Everything

Start services in this order:

```bash
# Terminal 1 — Qdrant (if not already running as a Docker daemon)
docker start qdrant

# Terminal 2 — MongoDB (if not already running)
mongod --dbpath /path/to/your/data

# Terminal 3 — FastAPI backend
cd webapp/backend
source venv/bin/activate   # or your virtualenv activation
uvicorn main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 4 — React frontend
cd webapp/frontend
npm start
```

vLLM continues running on VAST.AI in the tmux session from Step 4e.

---

## 9. Troubleshooting

### "Collection not found" error from Qdrant

Your persistent Qdrant has no data. Re-run your indexing script against `localhost:6333` (Step 1b).

### Embedding model dimension mismatch error

The `EMBEDDING_MODEL` in `.env` does not match what you used when building the index. Check the original indexing script to find the correct model name.

### vLLM returns 400 or "model not found"

The `VLLM_MODEL_NAME` in `.env` must match the `--served-model-name` flag you passed to vLLM (e.g. `buddhist-llama`).

### Out of VRAM on VAST.AI

Lower `--max-model-len` to `2048` in the vLLM serve command, or upgrade to a higher VRAM instance.

### RAG returning empty results but Qdrant is running

Check your payload key name in `rag_service.py`. If your indexing script stored text under `"content"` or `"passage"` instead of `"text"`, update the `.get("text", "")` call to match.

### Slow first response after backend restart

Expected — `sentence-transformers` loads the embedding model into memory on first request. Subsequent requests will be fast.
