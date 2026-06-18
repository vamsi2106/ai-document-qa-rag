import re
import threading
from pathlib import Path

from langchain_chroma import Chroma
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings

from backend.config import CHROMA_DIR, EMBEDDING_MODEL, LLM_MODEL, RETRIEVER_K

embeddings = GoogleGenerativeAIEmbeddings(model=EMBEDDING_MODEL)
llm = ChatGoogleGenerativeAI(model=LLM_MODEL, temperature=0)

_db = None
_db_lock = threading.Lock()


def _ingest_running() -> bool:
    from backend.services.ingest import get_job_status

    return get_job_status().get("status") == "running"


def _get_db() -> Chroma:
    global _db
    with _db_lock:
        if _db is None:
            if not CHROMA_DIR.exists():
                raise FileNotFoundError(
                    "chroma_db/ not found — upload PDFs and run ingest first."
                )
            _db = Chroma(
                persist_directory=str(CHROMA_DIR),
                embedding_function=embeddings,
            )
        return _db


def close_chroma_store(store: Chroma | None) -> None:
    """Close underlying Chroma client so SQLite files can be deleted or rewritten."""
    if store is None:
        return
    try:
        store._client.close()
    except Exception:
        pass


def close_db() -> None:
    """Release Chroma/SQLite handles before ingest deletes chroma_db/."""
    global _db
    with _db_lock:
        close_chroma_store(_db)
        _db = None


def reload_db() -> None:
    close_db()
    if CHROMA_DIR.exists():
        _get_db()


def ask(question: str) -> dict:
    if _ingest_running():
        return {
            "answer": "Documents are still being indexed. Please wait a moment and try again.",
            "sources": [],
        }

    if not CHROMA_DIR.exists():
        return {
            "answer": "No indexed documents yet. Upload PDFs and wait for indexing to finish.",
            "sources": [],
        }

    docs = _get_db().as_retriever(search_kwargs={"k": RETRIEVER_K}).invoke(question)
    context = "\n\n".join(d.page_content for d in docs)
    prompt = (
        "Answer the question using ONLY the context below. "
        "If the answer isn't in the context, say you don't know.\n\n"
        f"Context:\n{context}\n\nQuestion: {question}\nAnswer:"
    )
    answer = llm.invoke(prompt).content
    sources = sorted({d.metadata.get("source", "?") for d in docs})
    return {"answer": answer, "sources": sources}


def calculator(expression: str) -> str:
    if re.fullmatch(r"[0-9+\-*/.() ]+", expression):
        try:
            return str(eval(expression))
        except Exception:
            return "could not compute"
    return "invalid expression"


def smart_ask(question: str) -> dict:
    if re.fullmatch(r"[0-9+\-*/.() ]+", question.strip()):
        return {"answer": calculator(question), "sources": ["calculator tool"]}
    return ask(question)


def suggested_questions(count: int = 5) -> list[str]:
    if _ingest_running() or not CHROMA_DIR.exists():
        return []

    try:
        sample = _get_db().similarity_search(
            "main topics summary key information", k=6
        )
    except Exception:
        return []

    if not sample:
        return []

    context = "\n\n".join(d.page_content[:400] for d in sample)
    prompt = (
        f"Based on these document excerpts, suggest exactly {count} short "
        "questions a user might ask. One question per line, no numbering.\n\n"
        f"Excerpts:\n{context}"
    )
    text = llm.invoke(prompt).content or ""
    lines = [
        line.strip().lstrip("0123456789.-) ")
        for line in text.strip().splitlines()
        if line.strip()
    ]
    return lines[:count]
