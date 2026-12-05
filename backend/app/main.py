
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.upload import router as upload_router
from app.routers.retrieval import router as retrieval_router
from app.routers.answer import router as answer_router
from app.routers.documents import router as documents_router
from app.routers.audit import router as audit_router

app = FastAPI()

# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Medical Auditor API Running"}


app.include_router(upload_router)
app.include_router(retrieval_router)
app.include_router(answer_router)
app.include_router(documents_router)
app.include_router(audit_router)
