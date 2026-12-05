
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.vector_store_service import get_document_chunks
from app.services.audit_service import generate_audit_report


router = APIRouter()


class AuditRequest(BaseModel):
    document_id: str = Field(..., min_length=1)


@router.post("/audit")
def audit_document(request: AuditRequest):
    """
    Generate an automated audit report for an uploaded document.
    """

    try:
        chunks = get_document_chunks(request.document_id)

        if not chunks:
            raise HTTPException(
                status_code=404,
                detail="Document not found or contains no stored text."
            )

        report = generate_audit_report(
            document_id=request.document_id,
            chunks=chunks
        )

        return {
            "message": "Document audit completed successfully.",
            **report
        }

    except HTTPException:
        raise

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Document audit failed: {str(error)}"
        ) from error
