"""Regression: close_db must release SQLite handles before chroma_db/ is wiped."""

import shutil
import tempfile
from pathlib import Path

import chromadb

from backend.services.rag import close_chroma_store, close_db


def test_close_chroma_store_allows_rewrite_after_rmtree():
    tmpdir = Path(tempfile.mkdtemp())
    try:
        client = chromadb.PersistentClient(path=str(tmpdir))
        col = client.get_or_create_collection("langchain")
        col.add(ids=["1"], documents=["a"], embeddings=[[0.1] * 384])

        class _Store:
            _client = client

        close_chroma_store(_Store())
        shutil.rmtree(tmpdir)

        client2 = chromadb.PersistentClient(path=str(tmpdir))
        col2 = client2.get_or_create_collection("langchain")
        col2.add(ids=["2"], documents=["b"], embeddings=[[0.2] * 384])
        assert col2.count() == 1
        client2.close()
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


def test_close_chroma_store_closes_underlying_client():
    tmpdir = Path(tempfile.mkdtemp())
    try:
        from langchain_chroma import Chroma

        store = Chroma(persist_directory=str(tmpdir), embedding_function=None)
        close_chroma_store(store)
        assert store._client._closed  # type: ignore[attr-defined]
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


def test_close_db_no_op_when_idle():
    close_db()
