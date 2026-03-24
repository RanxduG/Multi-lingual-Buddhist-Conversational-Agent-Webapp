# CLAUDE.md — Multilingual Buddhist Conversational Agent: WebApp Build Guide

## Project Overview

Build a **localhost-only** Sinhala Buddhist Question-and-Answer chat application. The UI must be **minimalistic, clean, black-and-white** — inspired by Claude's interface. The app connects to a **vLLM-hosted model on a VAST.AI GPU instance** for inference and uses **MongoDB** for chat persistence.

This is a demo application to show to a mentor. Keep it simple, polished, and functional.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18+ with plain CSS (no Tailwind, no UI libraries) |
| Backend | FastAPI (Python 3.10+) |
| Database | MongoDB (local or Atlas) |
| Model Inference | vLLM on VAST.AI GPU instance (OpenAI-compatible API) |
| Package Manager | npm (frontend), pip (backend) |

---

## Folder Structure

```
webapp/
├── CLAUDE.md                  # This file
├── .env                       # Environment variables (dummy values)
├── backend/
│   ├── .env                   # Backend-specific env vars
│   ├── requirements.txt
│   ├── main.py                # FastAPI entry point
│   ├── config.py              # Settings and env loading
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py         # Pydantic models
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── chat.py            # Chat endpoints
│   │   └── conversations.py   # Conversation CRUD endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   ├── llm_service.py     # vLLM / VAST.AI communication
│   │   └── db_service.py      # MongoDB operations
│   └── utils/
│       ├── __init__.py
│       └── helpers.py
├── frontend/
│   ├── .env                   # Frontend env vars
│   ├── package.json
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   └── src/
│       ├── index.js
│       ├── App.js
│       ├── App.css
│       ├── components/
│       │   ├── Sidebar/
│       │   │   ├── Sidebar.js
│       │   │   └── Sidebar.css
│       │   ├── ChatArea/
│       │   │   ├── ChatArea.js
│       │   │   └── ChatArea.css
│       │   ├── MessageBubble/
│       │   │   ├── MessageBubble.js
│       │   │   └── MessageBubble.css
│       │   ├── InputBar/
│       │   │   ├── InputBar.js
│       │   │   └── InputBar.css
│       │   └── Icons/
│       │       └── Icons.js     # All SVG icon components
│       ├── services/
│       │   └── api.js           # Axios/fetch API calls
│       ├── hooks/
│       │   └── useChat.js       # Custom chat hook
│       └── utils/
│           └── helpers.js
└── docker/                      # Optional, not required for localhost demo
    └── docker-compose.yml
```

---

## Environment Variables

### Root `.env`

```env
# MongoDB
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=buddhist_chat_db

# VAST.AI vLLM Instance
VLLM_BASE_URL=http://<VAST_AI_INSTANCE_IP>:<PORT>/v1
VLLM_API_KEY=your-vast-ai-api-key-here
VLLM_MODEL_NAME=your-model-name-here

# Backend
BACKEND_HOST=127.0.0.1
BACKEND_PORT=8000

# Frontend
REACT_APP_API_URL=http://127.0.0.1:8000
```

### `backend/.env`

```env
# MongoDB Connection
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=buddhist_chat_db

# VAST.AI vLLM Configuration
VLLM_BASE_URL=http://<VAST_AI_INSTANCE_IP>:<PORT>/v1
VLLM_API_KEY=your-vast-ai-api-key-here
VLLM_MODEL_NAME=your-model-name-here

# vLLM Generation Parameters
VLLM_MAX_TOKENS=2048
VLLM_TEMPERATURE=0.7
VLLM_TOP_P=0.9

# Server
HOST=127.0.0.1
PORT=8000
CORS_ORIGINS=http://localhost:3000
```

### `frontend/.env`

```env
REACT_APP_API_URL=http://127.0.0.1:8000
REACT_APP_APP_NAME=Sinhala Buddhist Conversational Agent
```

---

## Design System

### Core Principles

1. **Minimalistic** — No clutter, no unnecessary elements
2. **Black and White** — Pure monochrome palette with subtle grays
3. **Icons Only** — Use SVG icons everywhere, **NEVER use emojis**
4. **Smooth Animations** — Use JavaScript (requestAnimationFrame / Web Animations API) for animations where CSS transitions feel choppy; CSS transitions for simple hover/fade effects
5. **Clean Typography** — Use `Inter` as the primary font (import from Google Fonts). Fallback: `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`

### Color Palette

```css
:root {
  /* Backgrounds */
  --bg-primary: #FFFFFF;
  --bg-secondary: #F7F7F8;
  --bg-sidebar: #F9F9F9;
  --bg-hover: #EFEFEF;
  --bg-active: #E8E8E8;
  --bg-input: #FFFFFF;

  /* Text */
  --text-primary: #1A1A1A;
  --text-secondary: #6B6B6B;
  --text-tertiary: #999999;
  --text-placeholder: #B0B0B0;

  /* Borders */
  --border-light: #E5E5E5;
  --border-medium: #D0D0D0;

  /* Accents */
  --accent-primary: #1A1A1A;
  --accent-hover: #333333;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.1);

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 350ms ease;
}
```

### Typography

```css
/* Font Scale */
--font-xs: 0.75rem;     /* 12px */
--font-sm: 0.8125rem;   /* 13px */
--font-base: 0.9375rem; /* 15px */
--font-md: 1rem;         /* 16px */
--font-lg: 1.125rem;    /* 18px */
--font-xl: 1.5rem;      /* 24px */

/* Line Heights */
--leading-tight: 1.3;
--leading-normal: 1.6;
--leading-relaxed: 1.8;
```

### Icons

Create ALL icons as React SVG components in `Icons.js`. Required icons:

- `MenuIcon` — hamburger menu (sidebar toggle)
- `PlusIcon` — new chat
- `SendIcon` — send message
- `ChatBubbleIcon` — conversation indicator
- `TrashIcon` — delete conversation
- `EditIcon` — rename conversation
- `ChevronLeftIcon` — collapse sidebar
- `ChevronRightIcon` — expand sidebar
- `LoadingIcon` — animated spinner (CSS animation, not emoji)
- `BotIcon` — assistant avatar (use a simple dharma wheel or lotus outline, abstract and minimal)
- `UserIcon` — user avatar (simple person silhouette)
- `StopIcon` — stop generation
- `CopyIcon` — copy message text
- `CheckIcon` — copy confirmation

All icons must be 20x20 by default, accept `size` prop, use `currentColor` for stroke/fill.

---

## Backend Specification

### FastAPI Application (`main.py`)

```python
# CORS middleware allowing localhost:3000
# Lifespan handler for MongoDB connection
# Include routers: chat, conversations
# Health check endpoint: GET /health
```

### MongoDB Schema

**Collection: `conversations`**

```json
{
  "_id": "ObjectId",
  "title": "string (auto-generated from first message, max 50 chars)",
  "created_at": "datetime (UTC)",
  "updated_at": "datetime (UTC)",
  "messages": [
    {
      "id": "string (uuid4)",
      "role": "user | assistant",
      "content": "string",
      "timestamp": "datetime (UTC)"
    }
  ]
}
```

### API Endpoints

#### Conversations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/conversations` | List all conversations, sorted by `updated_at` DESC (most recent first) |
| POST | `/api/conversations` | Create a new conversation |
| GET | `/api/conversations/{id}` | Get a conversation with all messages |
| PUT | `/api/conversations/{id}` | Update conversation title |
| DELETE | `/api/conversations/{id}` | Delete a conversation |

#### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/{conversation_id}` | Send a message and get streaming response |

### Chat Endpoint Detail

The `/api/chat/{conversation_id}` endpoint must:

1. Accept `{ "message": "string" }` in request body
2. Save the user message to MongoDB immediately
3. Send the full conversation history to vLLM
4. **Stream the response** back using Server-Sent Events (SSE)
5. After streaming completes, save the full assistant message to MongoDB
6. Update the conversation's `updated_at` timestamp
7. If this is the first message, auto-generate a title from the user's message (truncate to 50 chars)

### vLLM Service (`llm_service.py`)

Connect to the VAST.AI vLLM instance using its **OpenAI-compatible API**:

```python
import httpx

async def stream_chat_completion(messages: list[dict]) -> AsyncGenerator[str, None]:
    """
    POST to {VLLM_BASE_URL}/chat/completions
    with stream=True
    
    Headers:
        Authorization: Bearer {VLLM_API_KEY}
        Content-Type: application/json
    
    Body:
        {
            "model": VLLM_MODEL_NAME,
            "messages": messages,
            "max_tokens": VLLM_MAX_TOKENS,
            "temperature": VLLM_TEMPERATURE,
            "top_p": VLLM_TOP_P,
            "stream": true
        }
    
    Parse SSE chunks and yield content deltas.
    """
```

### System Prompt

Include a default system prompt for the Buddhist conversational agent:

```
You are a knowledgeable and respectful Buddhist scholar specializing in Theravada Buddhism 
and the Pali Canon (Tipitaka). You assist users in understanding Buddhist teachings, 
philosophy, and practices. You can respond in both Sinhala and English.

Guidelines:
- Provide accurate references to suttas and canonical texts when possible
- Maintain respect for Buddhist teachings and traditions
- If uncertain, acknowledge limitations rather than speculate
- Support both Sinhala and English queries
- Keep responses clear, well-structured, and educational
```

### Error Handling

- If vLLM instance is unreachable, return a clear error message (do NOT crash)
- If MongoDB is unreachable, return 503 with a helpful message
- All errors return consistent JSON: `{ "detail": "error message" }`

### Dependencies (`requirements.txt`)

```
fastapi==0.115.0
uvicorn[standard]==0.30.0
motor==3.5.0
pydantic==2.9.0
python-dotenv==1.0.1
httpx==0.27.0
sse-starlette==2.1.0
```

---

## Frontend Specification

### Layout

The layout has two main sections:

```
┌─────────────────────────────────────────────────────────┐
│ ┌──────────┐ ┌────────────────────────────────────────┐ │
│ │          │ │                                        │ │
│ │  SIDEBAR │ │          CHAT AREA                     │ │
│ │          │ │                                        │ │
│ │  - New   │ │  ┌────────────────────────────────┐   │ │
│ │    Chat  │ │  │  Messages scroll area           │   │ │
│ │          │ │  │                                  │   │ │
│ │  - Chat  │ │  │  [Bot Icon] Assistant message    │   │ │
│ │    List  │ │  │                                  │   │ │
│ │  (sorted │ │  │  [User Icon] User message        │   │ │
│ │   by     │ │  │                                  │   │ │
│ │   recent)│ │  └────────────────────────────────┘   │ │
│ │          │ │                                        │ │
│ │          │ │  ┌────────────────────────────────┐   │ │
│ │          │ │  │  Input bar + Send button        │   │ │
│ │          │ │  └────────────────────────────────┘   │ │
│ └──────────┘ └────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Sidebar Component

**Width:** 280px (when expanded), 0px (when collapsed)
**Collapsible:** Yes, via a toggle button

**Contents (top to bottom):**

1. **Header area**
   - Project logo/name: "Sinhala Buddhist Conversational Agent" (styled as clean text logo, use `font-weight: 600`, `font-size: var(--font-md)`)
   - Sidebar collapse button (ChevronLeftIcon) — positioned at top-right of sidebar

2. **New Chat button**
   - Full-width button with `PlusIcon` + "New Chat" text
   - Clean border, no background fill, hover effect
   - Clicking creates a new conversation and navigates to it

3. **Chat List**
   - Scrollable list of conversations
   - **CRITICAL: Sorted by `updated_at` DESC** — most recently used chat appears at the TOP
   - Each item shows:
     - `ChatBubbleIcon` (small, left)
     - Conversation title (truncated with ellipsis if too long)
     - On hover: show `TrashIcon` and `EditIcon` buttons (fade in)
   - Active conversation has `--bg-active` background
   - Hover state has `--bg-hover` background
   - Smooth transition on hover/active states

4. **Collapsed state**
   - Sidebar completely hidden (width: 0)
   - A floating `ChevronRightIcon` button appears at the top-left of the chat area to re-expand
   - Use JS-powered animation for the sliding: `requestAnimationFrame` with easing for buttery smooth 300ms slide

### Chat Area Component

**When no conversation is selected (empty state):**
- Center of screen shows the project name in large text: "Sinhala Buddhist Conversational Agent"
- Below it: a subtle subtitle like "Ask questions about Buddhist teachings and philosophy"
- Clean, centered, minimal

**When a conversation is active:**

1. **Messages Area**
   - Scrollable container
   - Max-width for messages: `720px`, centered horizontally
   - Auto-scroll to bottom on new messages (smooth scroll using JS `scrollIntoView({ behavior: 'smooth' })`)
   
2. **Message Bubbles**
   - **User messages:**
     - Aligned right
     - Light gray background (`--bg-secondary`)
     - Rounded corners (16px, with less rounding on bottom-right: 4px)
     - `UserIcon` avatar to the right (small, 28px)
   - **Assistant messages:**
     - Aligned left
     - White background (or no background, just text)
     - Rounded corners (16px, with less rounding on bottom-left: 4px)
     - `BotIcon` avatar to the left (small, 28px)
     - Streaming text appears with a subtle typing indicator (blinking cursor character `▊` at the end that disappears when done)
   - **Copy button** — appears on hover at bottom-right of each message. Shows `CopyIcon`, changes to `CheckIcon` for 2 seconds after copy

3. **Input Bar**
   - Fixed at the bottom of the chat area
   - Container with subtle border and rounded corners (24px)
   - Multi-line `<textarea>` that auto-grows (min 1 row, max 6 rows)
   - `SendIcon` button at the right end (inside the input container)
   - Send button is only active (dark) when there is text; otherwise grayed out
   - Send on `Enter` (without Shift). `Shift+Enter` for new line
   - While assistant is streaming: show `StopIcon` instead of `SendIcon` to allow stopping generation
   - Placeholder text: "Ask about Buddhist teachings..."

### Animations — Implementation Notes

Use **JavaScript animations** (not CSS) for these to ensure smoothness:

1. **Sidebar slide** — `requestAnimationFrame` with cubic-bezier easing over 300ms
2. **Message appear** — New messages fade in + slight upward slide (opacity 0→1, translateY 8px→0) over 200ms
3. **Scroll to bottom** — Use `Element.scrollIntoView({ behavior: 'smooth' })` or custom JS smooth scroll

Use **CSS transitions** for these (they're simple enough):

1. **Button hover** — `opacity` and `background-color` transitions, 150ms ease
2. **Chat item hover** — `background-color` transition, 150ms ease
3. **Icon appear on hover** — `opacity` transition, 150ms ease
4. **Input focus** — `border-color` and `box-shadow` transitions, 200ms ease

### Streaming Implementation

1. Frontend sends POST to `/api/chat/{conversation_id}`
2. Read the response as an SSE stream using `EventSource` or `fetch` with `ReadableStream`
3. As each chunk arrives, append to the current assistant message in state
4. Show a blinking cursor `▊` at the end of the streaming text
5. When stream ends, remove cursor, enable input
6. After completion, refresh the sidebar conversation list (to update ordering and title)

### State Management

Use React hooks — **no Redux, no external state library.**

- `useState` for: conversations list, current conversation, messages, input text, sidebar open/closed, loading state
- `useEffect` for: fetching conversations on mount, fetching messages when conversation changes
- `useRef` for: textarea ref (auto-resize), messages container ref (scroll), abort controller ref (stop generation)
- Custom hook `useChat` to encapsulate: send message, stream response, stop generation

### Responsive Behavior

Not required — this is a desktop-only localhost demo. Design for 1280px+ width.

---

## Specific UI Details

### Font Loading

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
```

### Global CSS Reset

```css
*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #root {
  height: 100%;
  width: 100%;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: var(--font-base);
  color: var(--text-primary);
  background-color: var(--bg-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

button {
  cursor: pointer;
  border: none;
  background: none;
  font-family: inherit;
  color: inherit;
}

textarea {
  font-family: inherit;
  font-size: inherit;
  resize: none;
  border: none;
  outline: none;
}

::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--border-light);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background-color: var(--border-medium);
}
```

### Key Interaction Details

1. **New Chat Flow:**
   - User clicks "New Chat" in sidebar
   - Frontend creates a new conversation via POST `/api/conversations`
   - New empty conversation appears as active
   - Chat area shows empty state until first message
   - After first message is sent, title auto-generates

2. **Delete Chat:**
   - Hover over chat item, click TrashIcon
   - Show a simple confirmation (inline, not a modal — e.g., the chat item text changes to "Delete?" with confirm/cancel icons)
   - On confirm: DELETE request, remove from list, if active conversation was deleted show empty state

3. **Rename Chat:**
   - Hover over chat item, click EditIcon
   - Chat title becomes an inline editable input
   - Press Enter to save (PUT request), Escape to cancel
   - Keep it simple, no modal

4. **Stop Generation:**
   - While streaming, SendIcon becomes StopIcon
   - Clicking StopIcon aborts the fetch request
   - Whatever has been streamed so far remains in the message
   - The partial message is saved to the database

5. **Error States:**
   - If backend is unreachable: show a subtle banner at the top of chat area — "Unable to connect to server" with a retry icon
   - If vLLM is unreachable: the assistant message shows "I'm unable to connect to the language model right now. Please check the server configuration." (displayed as a regular assistant message, not an error popup)

---

## Build & Run Instructions

### Backend

```bash
cd webapp/backend
pip install -r requirements.txt
# Make sure MongoDB is running on localhost:27017
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### Frontend

```bash
cd webapp/frontend
npm install
npm start
# Opens on http://localhost:3000
```

### MongoDB

```bash
# If using local MongoDB:
mongod --dbpath /path/to/data
# Or use Docker:
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## Quality Checklist

Before considering the app complete, verify:

- [ ] Sidebar shows conversations sorted by most recently used (top)
- [ ] Sidebar is collapsible with smooth JS animation
- [ ] New chat button works and creates a conversation
- [ ] Chat titles auto-generate from first message
- [ ] Messages stream in real-time with blinking cursor indicator
- [ ] Send on Enter, new line on Shift+Enter
- [ ] Copy button appears on message hover
- [ ] Delete and rename work inline (no modals)
- [ ] Stop generation works and preserves partial response
- [ ] Empty state shows project name centered
- [ ] All icons are SVG components (no emojis anywhere)
- [ ] Font is Inter, loaded from Google Fonts
- [ ] Scrollbar is styled (thin, subtle)
- [ ] Auto-scroll to bottom on new messages
- [ ] Error handling for unreachable backend/vLLM
- [ ] All .env files have dummy values ready to fill
- [ ] Backend CORS allows localhost:3000
- [ ] MongoDB connection handles gracefully when DB is down

---

## Important Reminders

1. **NO EMOJIS** — Use SVG icons for everything
2. **NO UI LIBRARIES** — No Material UI, no Ant Design, no Chakra. Pure React + CSS
3. **NO TAILWIND** — Write clean, organized CSS files
4. **KEEP IT SIMPLE** — This is a demo, not a production app
5. **SMOOTH ANIMATIONS** — Use JS for complex animations (sidebar slide, message appear), CSS for simple ones (hover, focus)
6. **SORTED BY RECENT** — The sidebar chat list MUST show the most recently used conversation at the top at all times
7. **STREAMING** — The chat MUST stream responses, not wait for the full response
8. **LOCALHOST ONLY** — No deployment configuration needed, no HTTPS, no auth
9. **PROJECT NAME AS LOGO** — Display "Sinhala Buddhist Conversational Agent" as the text logo in the sidebar header
10. **MONOCHROME** — Black, white, and grays only. No accent colors.