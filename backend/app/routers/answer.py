from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.embedding_service import generate_embeddings
from app.services.vector_store_service import search_chunks
from app.services.llm_service import generate_answer


router = APIRouter()


class AnswerRequest(BaseModel):
    query: str = Field(..., min_length=1)
    document_id: str = Field(..., min_length=1)
    n_results: int = Field(default=3, ge=1, le=10)


@router.post("/answer")
def answer_question(request: AnswerRequest):

    try:
        # 1. Generate embedding for the user's question
        query_embedding = generate_embeddings([request.query])[0]

        # 2. Retrieve relevant chunks from ChromaDB
        retrieved_chunks = search_chunks(
            query_embedding=query_embedding,
            n_results=request.n_results,
            document_id=request.document_id
        )

        # 3. Handle empty retrieval results
        if not retrieved_chunks:
            return {
                "message": "No relevant information found in this document",
                "document_id": request.document_id,
                "query": request.query,
                "answer": (
                    "I could not find relevant information "
                    "in the uploaded document."
                ),
                "total_sources": 0,
                "sources": []
            }

        # 4. Generate an answer using MedGemma
        answer = generate_answer(
            question=request.query,
            context_chunks=retrieved_chunks
        )

        # 5. Return answer and source information
        return {
            "message": "Answer generated successfully",
            "document_id": request.document_id,
            "query": request.query,
            "answer": answer,
            "total_sources": len(retrieved_chunks),
            "sources": retrieved_chunks
        }

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Answer generation failed: {str(error)}"
        )