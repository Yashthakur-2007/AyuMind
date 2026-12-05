
from fastapi.testclient import TestClient

from app.main import app
from app.routers import answer


client = TestClient(app)


def test_successful_answer_generation(monkeypatch):
    """Test successful answer generation."""

    mock_chunks = [
        {
            "id": "doc1_0",
            "text": "Patient blood pressure: 138/86 mmHg.",
            "metadata": {
                "document_id": "doc1",
                "chunk_index": 0
            },
            "distance": 0.12
        }
    ]

    monkeypatch.setattr(
        answer,
        "generate_embeddings",
        lambda texts: [[0.1, 0.2, 0.3]]
    )

    monkeypatch.setattr(
        answer,
        "search_chunks",
        lambda **kwargs: mock_chunks
    )

    monkeypatch.setattr(
        answer,
        "generate_answer",
        lambda question, context_chunks:
        "The patient's blood pressure was 138/86 mmHg."
    )

    response = client.post(
        "/answer",
        json={
            "query": "What was the blood pressure?",
            "document_id": "doc1",
            "n_results": 3
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["answer"] == (
        "The patient's blood pressure was 138/86 mmHg."
    )
    assert data["document_id"] == "doc1"
    assert data["total_sources"] == 1
    assert len(data["sources"]) == 1


def test_no_relevant_chunks(monkeypatch):
    """Test fallback when retrieval returns no chunks."""

    monkeypatch.setattr(
        answer,
        "generate_embeddings",
        lambda texts: [[0.1, 0.2, 0.3]]
    )

    monkeypatch.setattr(
        answer,
        "search_chunks",
        lambda **kwargs: []
    )

    response = client.post(
        "/answer",
        json={
            "query": "What is the cholesterol level?",
            "document_id": "doc1"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_sources"] == 0
    assert data["sources"] == []
    assert "could not find relevant information" in (
        data["answer"].lower()
    )


def test_ollama_failure_returns_503(monkeypatch):
    """Test that LLM service failures return HTTP 503."""

    monkeypatch.setattr(
        answer,
        "generate_embeddings",
        lambda texts: [[0.1, 0.2, 0.3]]
    )

    monkeypatch.setattr(
        answer,
        "search_chunks",
        lambda **kwargs: [
            {"text": "Patient blood pressure: 138/86 mmHg."}
        ]
    )

    def mock_failure(**kwargs):
        raise RuntimeError("Could not connect to Ollama.")

    monkeypatch.setattr(
        answer,
        "generate_answer",
        mock_failure
    )

    response = client.post(
        "/answer",
        json={
            "query": "What was the blood pressure?",
            "document_id": "doc1"
        }
    )

    assert response.status_code == 503
    assert "Could not connect to Ollama" in response.json()["detail"]


def test_unexpected_error_returns_500(monkeypatch):
    """Test unexpected errors return HTTP 500."""

    def mock_failure(texts):
        raise ValueError("Unexpected embedding error")

    monkeypatch.setattr(
        answer,
        "generate_embeddings",
        mock_failure
    )

    response = client.post(
        "/answer",
        json={
            "query": "What was the blood pressure?",
            "document_id": "doc1"
        }
    )

    assert response.status_code == 500
    assert "Answer generation failed" in response.json()["detail"]


def test_invalid_request_returns_422():
    """Test request validation."""

    response = client.post(
        "/answer",
        json={
            "query": "",
            "document_id": "doc1",
            "n_results": 3
        }
    )

    assert response.status_code == 422
