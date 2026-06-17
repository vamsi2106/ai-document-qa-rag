from fastapi import APIRouter, Query

from backend.models.schemas import AskRequest
from backend.services import rag as rag_service

router = APIRouter(tags=["chat"])


@router.post("/ask")
def ask(q: AskRequest):
    return rag_service.smart_ask(q.question)


@router.get("/suggested-questions")
def get_suggested_questions(count: int = Query(default=5, ge=1, le=10)):
    from backend.services.ingest import get_job_status

    if get_job_status().get("status") == "running":
        return {
            "questions": [],
            "message": "Indexing in progress — suggestions will appear when done.",
        }

    questions = rag_service.suggested_questions(count=count)
    if not questions:
        return {
            "questions": [],
            "message": "No indexed documents yet — upload PDFs and run ingest first.",
        }
    return {"questions": questions}
