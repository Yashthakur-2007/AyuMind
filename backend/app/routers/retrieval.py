
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.embedding_service import generate_embeddings
from app.services.vector_store_service import search_chunks

router = APIRouter()


# Request body model
class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1)
    document_id: str = Field(..., min_length=1)
    n_results: int = Field(default=3, ge=1, le=20)


@router.post("/search")
def retrieve_chunks(request: SearchRequest):

    # 1. Generate embedding for the user's question
    query_embedding = generate_embeddings([request.query])[0]

    # 2. Search ChromaDB for relevant chunks
    results = search_chunks(
        query_embedding=query_embedding,
        n_results=request.n_results,
        document_id=request.document_id
    )

    # 3. Handle empty results
    if not results:
        return {
            "message": "No relevant chunks found for this document",
            "document_id": request.document_id,
            "query": request.query,
            "total_results": 0,
            "results": []
        }

    # 4. Return retrieved chunks
    return {
        "message": "Relevant chunks retrieved successfully",
        "document_id": request.document_id,
        "query": request.query,
        "total_results": len(results),
        "results": results
    }
