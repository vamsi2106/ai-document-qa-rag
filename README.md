# AI Document Q&A (RAG)

LangChain · Gemini · Chroma · FastAPI · React · Docker

Upload PDFs, index them into a vector database, and chat with your documents — answers are grounded in your files and include **source citations**.

![Document Q&A app — upload, indexing progress, suggested questions, and chat with sources](./image.png)

## Features

- **PDF upload** — drop or browse; multiple files supported
- **Live indexing** — chunk + embed progress bar (`chroma_db/`)
- **RAG chat** — Gemini answers from retrieved context only
- **Source tags** — every answer links back to the PDF it came from
- **AI suggested questions** — starter prompts generated from your docs
- **Calculator tool** — math queries like `12*9` route to a safe eval tool (no LLM)
- **Dockerized API** — backend runs in a container with persisted volumes
- **Automated tests** — pytest (backend) + Vitest (frontend)

## What is RAG?

**Retrieval-Augmented Generation** — documents are split into chunks, embedded with Gemini, stored in Chroma. When you ask a question, the app finds the closest chunks, passes them as context to Gemini, and generates an answer grounded in your data (not general knowledge).

## Tech stack

| Layer | Technology |
|-------|------------|
| LLM + embeddings | Google Gemini |
| Orchestration | LangChain |
| Vector DB | Chroma (local, persisted) |
| API | FastAPI |
| UI | React + Vite |
| Container | Docker + Compose |

## Quick start

### 1. Backend

```bash
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
```

Create `.env` in the project root:

```
GOOGLE_API_KEY=your-key-here
```

```bash
uvicorn backend.app:app --reload
```

API docs: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI: http://localhost:5173

### 3. Use the app

1. Upload a PDF  
2. Wait for indexing to reach **100%**  
3. Click a suggested question or type your own  
4. Check the **Sources** tags on each answer  

## Docker

Backend only (frontend: `npm run dev` locally, or see roadmap for full-stack container).

```bash
docker compose up --build
```

Or manually:

```bash
docker build -t ai-document-qa-rag .
docker run -p 8000:8000 --env-file .env \
  -v "$(pwd)/data:/app/data" \
  -v "$(pwd)/chroma_db:/app/chroma_db" \
  ai-document-qa-rag
```

- Pass `.env` at runtime — **never** bake API keys into the image  
- Volume mounts keep PDFs and embeddings across restarts  

Verify: http://localhost:8000/docs → `POST /ask` with `{"question": "6*7"}` → `42`

## Testing

### Backend (pytest)

```bash
source venv/bin/activate
pip install -r requirements-dev.txt
pytest -q
```

Covers health, calculator tool, API shapes — no Gemini key required for core tests.

### Frontend (Vitest)

```bash
cd frontend
npm test
```

Covers API client error handling and UI components.

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check |
| `GET` | `/documents` | List uploaded PDFs |
| `POST` | `/upload` | Upload PDF(s) |
| `POST` | `/ingest/start` | Start chunking + embedding |
| `GET` | `/ingest/status` | Live ingest progress |
| `GET` | `/suggested-questions` | AI-generated starter questions |
| `POST` | `/ask` | Chat (RAG or calculator) |

## Project structure

```
backend/
  controllers/     # HTTP routes
  services/        # RAG, ingest, documents
  models/          # Pydantic schemas
frontend/
  src/api/         # API client
  src/hooks/       # React state
  src/components/  # UI
tests/             # Backend pytest suite
```

## Roadmap (next phase)

**Production multi-tenant** — planned, not yet implemented:

- User authentication (login / signup)
- Storage service for per-user uploaded files
- Per-user Chroma collections — each user chats only on their own documents
- Frontend Docker image (nginx + static build)

