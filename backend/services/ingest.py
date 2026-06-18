import shutil
import threading
import time
from typing import Callable

from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from backend.config import (
    CHROMA_DIR,
    DATA_DIR,
    EMBED_BATCH,
    EMBEDDING_MODEL,
    RATE_LIMIT_PAUSE_SEC,
)
from backend.services.rag import close_chroma_store, close_db, reload_db

ProgressCallback = Callable[..., None]

_job: dict = {
    "status": "idle",
    "stage": "",
    "progress": 0,
    "message": "",
    "pages": 0,
    "chunks_total": 0,
    "chunks_done": 0,
}


def get_job_status() -> dict:
    return dict(_job)


def reset_store() -> None:
    """Remove chroma_db and reset ingest job state."""
    close_db()
    if CHROMA_DIR.exists():
        shutil.rmtree(CHROMA_DIR)
    _job.update(
        {
            "status": "idle",
            "stage": "",
            "progress": 0,
            "message": "",
            "pages": 0,
            "chunks_total": 0,
            "chunks_done": 0,
        }
    )


def _report(cb: ProgressCallback | None, **kwargs) -> None:
    if cb:
        cb(**kwargs)


def run_ingest(on_progress: ProgressCallback | None = None) -> dict:
    if not DATA_DIR.exists() or not list(DATA_DIR.glob("*.pdf")):
        raise ValueError("No PDF files in data/ — upload at least one first.")

    _report(
        on_progress,
        status="running",
        stage="loading",
        progress=5,
        message="Loading PDFs from data/...",
    )
    docs = PyPDFDirectoryLoader(str(DATA_DIR)).load()
    chunks = RecursiveCharacterTextSplitter(
        chunk_size=1000, chunk_overlap=150
    ).split_documents(docs)

    _report(
        on_progress,
        status="running",
        stage="chunking",
        progress=15,
        message=f"Split {len(docs)} pages into {len(chunks)} chunks",
        pages=len(docs),
        chunks_total=len(chunks),
        chunks_done=0,
    )

    close_db()
    if CHROMA_DIR.exists():
        shutil.rmtree(CHROMA_DIR)

    embedder = GoogleGenerativeAIEmbeddings(model=EMBEDDING_MODEL)
    db = None
    total_batches = max(1, (len(chunks) + EMBED_BATCH - 1) // EMBED_BATCH)

    try:
        for batch_idx, i in enumerate(range(0, len(chunks), EMBED_BATCH)):
            if batch_idx > 0:
                _report(
                    on_progress,
                    status="running",
                    stage="embedding",
                    progress=15 + int(75 * i / len(chunks)),
                    message=f"Pausing {RATE_LIMIT_PAUSE_SEC}s for API rate limit...",
                    pages=len(docs),
                    chunks_total=len(chunks),
                    chunks_done=i,
                )
                time.sleep(RATE_LIMIT_PAUSE_SEC)

            batch = chunks[i : i + EMBED_BATCH]
            chunks_done = min(i + len(batch), len(chunks))
            pct = 15 + int(75 * chunks_done / len(chunks))

            _report(
                on_progress,
                status="running",
                stage="embedding",
                progress=pct,
                message=f"Embedding batch {batch_idx + 1}/{total_batches}...",
                pages=len(docs),
                chunks_total=len(chunks),
                chunks_done=chunks_done,
            )

            if db is None:
                db = Chroma.from_documents(
                    batch, embedder, persist_directory=str(CHROMA_DIR)
                )
            else:
                db.add_documents(batch)
    finally:
        close_chroma_store(db)

    _report(
        on_progress,
        status="done",
        stage="complete",
        progress=100,
        message="Vector store saved to chroma_db/",
        pages=len(docs),
        chunks_total=len(chunks),
        chunks_done=len(chunks),
    )
    return {"pages": len(docs), "chunks": len(chunks), "chroma_dir": str(CHROMA_DIR)}


def _update_job(**kwargs) -> None:
    _job.update(kwargs)


def _ingest_worker() -> None:
    try:
        run_ingest(on_progress=_update_job)
        reload_db()
    except Exception as exc:
        _job.update(
            {"status": "error", "stage": "error", "message": str(exc)}
        )


def start_background_ingest() -> None:
    if _job.get("status") == "running":
        raise RuntimeError("Ingest already running")

    _job.update(
        {
            "status": "running",
            "stage": "starting",
            "progress": 0,
            "message": "Starting ingestion...",
            "pages": 0,
            "chunks_total": 0,
            "chunks_done": 0,
        }
    )
    thread = threading.Thread(target=_ingest_worker, daemon=True)
    thread.start()
