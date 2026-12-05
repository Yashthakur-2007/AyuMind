
from app.services.retrieval_evaluation import (
    calculate_hit_rate,
    calculate_mrr,
    calculate_precision,
    calculate_recall,
)


def test_retrieval_metrics_for_ranked_results():
    """Evaluate retrieval using manually labelled relevant chunk IDs."""

    ground_truth = {
        "blood pressure": {"chunk_1"},
        "hemoglobin": {"chunk_2"},
        "creatinine": {"chunk_2"},
        "potassium": {"chunk_2"},
    }

    retrieved_results = {
        "blood pressure": ["chunk_2", "chunk_3", "chunk_1", "chunk_0", "chunk_4"],
        "hemoglobin": ["chunk_2", "chunk_3", "chunk_1", "chunk_0", "chunk_4"],
        "creatinine": ["chunk_2", "chunk_3", "chunk_4", "chunk_1", "chunk_0"],
        "potassium": ["chunk_2", "chunk_3", "chunk_0", "chunk_1", "chunk_4"],
    }

    assert calculate_hit_rate(retrieved_results, ground_truth, k=5) == 1.0
    assert calculate_mrr(retrieved_results, ground_truth, k=5) == 0.8333333333333333
    assert calculate_precision(retrieved_results, ground_truth, k=5) == 0.2
    assert calculate_recall(retrieved_results, ground_truth, k=5) == 1.0


def test_unanswerable_queries_have_no_relevant_chunks():
    """Unanswerable queries must have empty ground-truth sets."""

    ground_truth = {
        "cholesterol": set(),
        "favorite sport": set(),
    }

    assert all(len(relevant_chunks) == 0 for relevant_chunks in ground_truth.values())
