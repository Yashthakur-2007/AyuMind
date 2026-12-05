
from app.routers import retrieval


def test_successful_chunk_retrieval(monkeypatch):
    """Test successful retrieval of document chunks."""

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
        retrieval,
        "generate_embeddings",
        lambda texts: [[0.1, 0.2, 0.3]]
    )

    monkeypatch.setattr(
        retrieval,
        "search_chunks",
        lambda **kwargs: mock_chunks
    )

    request = retrieval.SearchRequest(
        query="What was the blood pressure?",
        document_id="doc1",
        n_results=3
    )

    response = retrieval.retrieve_chunks(request)

    assert response["total_results"] == 1
    assert response["results"] == mock_chunks
    assert response["document_id"] == "doc1"


def test_empty_retrieval_results(monkeypatch):
    """Test behaviour when no relevant chunks are found."""

    monkeypatch.setattr(
        retrieval,
        "generate_embeddings",
        lambda texts: [[0.1, 0.2, 0.3]]
    )

    monkeypatch.setattr(
        retrieval,
        "search_chunks",
        lambda **kwargs: []
    )

    request = retrieval.SearchRequest(
        query="What was the cholesterol level?",
        document_id="doc1",
        n_results=3
    )

    response = retrieval.retrieve_chunks(request)

    assert response["total_results"] == 0
    assert response["results"] == []
    assert response["document_id"] == "doc1"
    assert response["message"] == (
        "No relevant chunks found for this document"
    )


def test_retrieval_uses_requested_document_and_limit(monkeypatch):
    """Test that document ID and result limit are passed correctly."""

    captured = {}

    def mock_search(**kwargs):
        captured.update(kwargs)
        return []

    monkeypatch.setattr(
        retrieval,
        "generate_embeddings",
        lambda texts: [[0.1, 0.2, 0.3]]
    )

    monkeypatch.setattr(
        retrieval,
        "search_chunks",
        mock_search
    )

    request = retrieval.SearchRequest(
        query="What was the blood pressure?",
        document_id="doc123",
        n_results=5
    )

    retrieval.retrieve_chunks(request)

    assert captured["document_id"] == "doc123"
    assert captured["n_results"] == 5
    assert captured["query_embedding"] == [0.1, 0.2, 0.3]
