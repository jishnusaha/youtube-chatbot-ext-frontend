# YouTube Chatbot Chrome Extension

A Chrome extension that lets you chat with an AI about any YouTube video you're watching. Built with React, TypeScript, Vite, and Tailwind CSS.

> **This is the frontend extension only.** It requires the backend service to work. See [Backend Setup](#backend-setup) below.

---

## What It Does

- Opens a Chrome side panel when you click the extension icon
- Detects when you're on a YouTube video page
- Lets you ask questions about the video and get AI-powered answers
- Shows a prompt to play a video if you're not on a video page
- Automatically starts a new chat session when you navigate to a different video

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 19 |
| Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| Extension Build | @crxjs/vite-plugin |
| Extension Platform | Chrome Manifest V3 |

---

## Project Structure

```
src/
├── background/
│   └── index.ts       # Listens for icon click, opens side panel
├── App.tsx            # Main sidebar UI and chat logic
├── main.tsx           # React entry point
└── index.css          # Tailwind CSS import
index.html             # Side panel HTML page
manifest.json          # Chrome extension manifest
vite.config.ts         # Vite + crxjs + Tailwind config
```

---

## Backend Setup

This extension requires the RAG-powered backend to answer questions about YouTube videos.

**Backend Repository:** [youtube-chatbot-ext-backend](https://github.com/jishnusaha/youtube-chatbot-ext-backend)

The backend is built with FastAPI, LangChain, FAISS, and OpenAI. It fetches the YouTube video transcript, builds a vector search index, and answers questions with full conversational memory per session.

### Run the backend

```bash
# Clone the backend
git clone https://github.com/jishnusaha/youtube-chatbot-ext-backend.git
cd youtube-chatbot-ext-backend

# Install dependencies
uv sync

# Create .env file
echo "OPENAI_API_KEY=your_openai_api_key_here" > .env

# Start the server
uv run uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`. Visit `http://localhost:8000/docs` for the interactive Swagger UI.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Google Chrome
- Backend running at `http://127.0.0.1:8000` (see above)

### 1. Clone the repo

```bash
git clone https://github.com/jishnusaha/youtube-chatbot-ext-frontend.git
cd youtube-chatbot-ext-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Build the extension

```bash
npm run build
```

### 4. Load into Chrome

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `dist/` folder from this project

### 5. Use it

1. Make sure the backend server is running
2. Open any YouTube video
3. Click the extension icon in the Chrome toolbar
4. The side panel opens — type a question and press Enter or click Send

---

## Development

For automatic rebuilds while developing:

```bash
npm run build -- --watch
```

After each rebuild, go to `chrome://extensions` and click the reload button on the extension card.

---

## How It Works

```
User clicks extension icon
        ↓
background/index.ts opens Chrome Side Panel
        ↓
index.html loads → React mounts App.tsx
        ↓
App checks current tab URL via chrome.tabs API
        ↓
If youtube.com/watch → show chatbot UI
If not              → show "Play a video" message
        ↓
User types question
        ↓
POST /ask → { video_id, question, session_id }
        ↓
Backend fetches transcript → FAISS search → LLM answers
        ↓
Answer displayed as chat bubble
```

---

## API Reference

**Endpoint:** `POST http://127.0.0.1:8000/ask`

**Request:**
```json
{
  "video_id": "dQw4w9WgXcQ",
  "question": "What is this video about?",
  "session_id": "unique-session-id"
}
```

**Response:**
```json
{
  "answer": "This video is about..."
}
```

| Field | Type | Description |
|---|---|---|
| `video_id` | string | YouTube video ID extracted from the URL |
| `question` | string | The user's question about the video |
| `session_id` | string | UUID generated per video session for isolated memory |

A new `session_id` is generated each time the user navigates to a different video, giving the backend a fresh conversation context.

---

## Permissions Used

| Permission | Reason |
|---|---|
| `activeTab` | Access the currently active tab |
| `sidePanel` | Open Chrome's native side panel |
| `tabs` | Read the current tab URL to detect YouTube videos |