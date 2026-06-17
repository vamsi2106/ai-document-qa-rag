from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.controllers import chat, documents, health, ingest

app = FastAPI(title="AI Document Q&A (RAG)")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(documents.router)
app.include_router(ingest.router)
app.include_router(chat.router)
