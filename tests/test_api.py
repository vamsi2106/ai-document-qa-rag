"""API tests — calculator and health need no Gemini key or chroma_db."""


def test_health(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_calculator_tool(client):
    r = client.post("/ask", json={"question": "6*7"})
    assert r.status_code == 200
    body = r.json()
    assert "42" in body["answer"]
    assert "calculator tool" in body["sources"]


def test_calculator_invalid_expression(client):
    r = client.post("/ask", json={"question": "hello"})
    assert r.status_code == 200
    # Not pure math — routes to RAG or graceful no-index message
    assert "answer" in r.json()
    assert "sources" in r.json()


def test_ask_requires_question(client):
    r = client.post("/ask", json={"question": ""})
    assert r.status_code == 422


def test_list_documents_shape(client):
    r = client.get("/documents")
    assert r.status_code == 200
    body = r.json()
    assert "files" in body
    assert "count" in body
    assert isinstance(body["files"], list)


def test_ingest_status_shape(client):
    r = client.get("/ingest/status")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] in {"idle", "running", "done", "error"}
    assert "progress" in body


def test_suggested_questions_shape(client):
    r = client.get("/suggested-questions?count=3")
    assert r.status_code == 200
    body = r.json()
    assert "questions" in body
    assert isinstance(body["questions"], list)
