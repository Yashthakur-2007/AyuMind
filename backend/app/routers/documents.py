
from pathlib import Path

from fastapi import APIRouter, HTTPException

from app.services.upload_service import UPLOAD_DIR
from app.services.vector_store_service import delete_document


router = APIRouter()


@router.get("/documents")
def get_documents():
    """
    Retrieve all uploaded PDF documents.
    """

    if not UPLOAD_DIR.exists():
        return {
            "total_documents": 0,
            "documents": []
        }

    documents = []

    for file_path in UPLOAD_DIR.glob("*.pdf"):
        documents.append({
            "document_id": file_path.stem,
            "filename": file_path.name.split("_", 1)[-1],
            "file_size": file_path.stat().st_size,
        })

    documents.sort(
        key=lambda document: document["document_id"],
        reverse=True
    )

    return {
        "total_documents": len(documents),
        "documents": documents
    }


@router.delete("/documents/{document_id}")
def remove_document(document_id: str):
    """
    Delete an uploaded PDF and its associated vector chunks.
    """

    file_path = UPLOAD_DIR / f"{document_id}.pdf"

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    try:
        delete_document(document_id)
        file_path.unlink()

        return {
            "message": "Document deleted successfully.",
            "document_id": document_id
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Document deletion failed: {str(error)}"
        )
