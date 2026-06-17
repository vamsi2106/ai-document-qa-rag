from fastapi import APIRouter, HTTPException

from backend.services import ingest as ingest_service

router = APIRouter(prefix="/ingest", tags=["ingest"])


@router.post("/start")
def start_ingest():
    try:
        ingest_service.start_background_ingest()
    except RuntimeError as exc:
        raise HTTPException(409, str(exc)) from exc
    return {
        "status": "started",
        "message": "Poll GET /ingest/status for live progress",
    }


@router.get("/status")
def ingest_status():
    return ingest_service.get_job_status()
