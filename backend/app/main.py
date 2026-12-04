from fastapi import FastAPI

from app.routers.upload import router as upload_router
from app.routers.retrieval import router as retrieval_router
from app.routers.answer import router as answer_router


app = FastAPI()

@app.get("/")
def home():
    return {"message": "Medical Auditor API Running"}


app.include_router(upload_router)
app.include_router(retrieval_router)
app.include_router(answer_router)