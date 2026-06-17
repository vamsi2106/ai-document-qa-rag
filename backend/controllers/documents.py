from fastapi import APIRouter, File, UploadFile

from backend.models.schemas import UploadResponse
from backend.services import documents as document_service

router = APIRouter(tags=["documents"])


@router.get("/documents")
def list_documents():
    files = document_service.list_pdfs()
    return {"files": files, "count": len(files)}


@router.post("/upload", response_model=UploadResponse)
async def upload_pdfs(files: list[UploadFile] = File(...)):
    saved = await document_service.save_pdfs(files)
    return UploadResponse(
        uploaded=saved,
        message=f"Saved {len(saved)} file(s). Call POST /ingest/start to build embeddings.",
    )
