from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

DATA_DIR = Path("data")
CHROMA_DIR = Path("chroma_db")

EMBEDDING_MODEL = "gemini-embedding-001"
LLM_MODEL = "gemini-2.5-flash"
RETRIEVER_K = 4

EMBED_BATCH = 80
RATE_LIMIT_PAUSE_SEC = 65

DATA_DIR.mkdir(exist_ok=True)
