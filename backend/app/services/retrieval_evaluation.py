
def calculate_hit_rate(retrieved_results, ground_truth, k=5):
    """Calculate the fraction of queries with at least one relevant result."""

    hits = 0

    for query, relevant_chunks in ground_truth.items():
        if not relevant_chunks:
            continue

        retrieved = retrieved_results.get(query, [])[:k]

        if any(chunk in relevant_chunks for chunk in retrieved):
            hits += 1

    total = sum(bool(chunks) for chunks in ground_truth.values())

    return hits / total if total else 0.0


def calculate_mrr(retrieved_results, ground_truth, k=5):
    """Calculate Mean Reciprocal Rank of the first relevant result."""

    reciprocal_ranks = []

    for query, relevant_chunks in ground_truth.items():
        if not relevant_chunks:
            continue

        retrieved = retrieved_results.get(query, [])[:k]

        rank = next(
            (
                index
                for index, chunk in enumerate(retrieved, start=1)
                if chunk in relevant_chunks
            ),
            None,
        )

        reciprocal_ranks.append(1 / rank if rank else 0.0)

    return (
        sum(reciprocal_ranks) / len(reciprocal_ranks)
        if reciprocal_ranks
        else 0.0
    )


def calculate_precision(retrieved_results, ground_truth, k=5):
    """Calculate average Precision@K across answerable queries."""

    precisions = []

    for query, relevant_chunks in ground_truth.items():
        if not relevant_chunks:
            continue

        retrieved = retrieved_results.get(query, [])[:k]

        relevant_count = sum(
            chunk in relevant_chunks for chunk in retrieved
        )

        precisions.append(relevant_count / k)

    return sum(precisions) / len(precisions) if precisions else 0.0


def calculate_recall(retrieved_results, ground_truth, k=5):
    """Calculate average Recall@K across answerable queries."""

    recalls = []

    for query, relevant_chunks in ground_truth.items():
        if not relevant_chunks:
            continue

        retrieved = retrieved_results.get(query, [])[:k]

        relevant_count = sum(
            chunk in relevant_chunks for chunk in retrieved
        )

        recalls.append(relevant_count / len(relevant_chunks))

    return sum(recalls) / len(recalls) if recalls else 0.0
