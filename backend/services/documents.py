import re
from pathlib import Path

from fastapi import HTTPException, UploadFile

from backend.config import DATA_DIR


def list_pdfs() -> list[str]:
    return sorted(p.name for p in DATA_DIR.glob("*.pdf"))


async def save_pdfs(files: list[UploadFile]) -> list[str]:
    if not files:
        raise HTTPException(400, "No files provided")

    saved: list[str] = []
    for upload in files:
        if not upload.filename or not upload.filename.lower().endswith(".pdf"):
            raise HTTPException(400, f"Only PDF files allowed: {upload.filename}")

        safe_name = Path(upload.filename).name
        if not re.fullmatch(r"[\w.\- ]+", safe_name):
            raise HTTPException(400, f"Invalid filename: {safe_name}")

        content = await upload.read()
        if not content:
            raise HTTPException(400, f"Empty file: {safe_name}")

        (DATA_DIR / safe_name).write_bytes(content)
        saved.append(safe_name)

    return saved
