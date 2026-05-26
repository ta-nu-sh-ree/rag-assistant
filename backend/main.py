from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import shutil
import os
from ingest import ingest_pdf
from query import query_rag
from classify import classify_document

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploaded_pdfs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...), mode: str = Form("research")):
    if not file.filename.endswith(".pdf"):
        return {"error": "Only PDF files are allowed."}

    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    result = classify_document(file_path, mode)

    if not result["accepted"]:
        os.remove(file_path)
        return {
            "error": result["message"],
            "detected": result["detected_type"],
            "suggestion": result["suggestion"]
        }

    index_dir = os.path.join("indexes", file.filename)
    os.makedirs(index_dir, exist_ok=True)
    ingest_pdf(file_path, index_dir)

    return {
        "message": f"{file.filename} uploaded and indexed successfully.",
        "filename": file.filename,
        "detected": result["detected_type"]
    }


@app.post("/query")
async def ask_question(
    question: str = Form(...),
    mode: str = Form("research"),
    filename: str = Form(...)
):
    index_dir = os.path.join("indexes", filename)
    if not os.path.exists(index_dir):
        return {"answer": "This document has not been indexed yet. Please re-upload it."}

    answer = query_rag(question, mode, index_dir)
    return {"answer": answer}


@app.get("/")
def root():
    return {"status": "RAG Assistant backend is running."}