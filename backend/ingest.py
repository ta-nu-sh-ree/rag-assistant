import PyPDF2
import faiss
import numpy as np
import pickle
import os
import hashlib
from dotenv import load_dotenv

load_dotenv()

def extract_text_from_pdf(pdf_path):
    text = ""
    with open(pdf_path, "rb") as file:
        reader = PyPDF2.PdfReader(file)
        for page_num, page in enumerate(reader.pages):
            text += f"\n--- Page {page_num + 1} ---\n"
            text += page.extract_text() or ""
    return text

def chunk_text(text, chunk_size=150, overlap=20):
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i:i + chunk_size])
        chunks.append(chunk)
        i += chunk_size - overlap
    return chunks

def get_embeddings(texts):
    dim = 384
    result = []
    for text in texts:
        vec = np.zeros(dim)
        words = text.lower().split()
        for word in words:
            h = int(hashlib.md5(word.encode()).hexdigest(), 16)
            idx = h % dim
            vec[idx] += 1.0
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        result.append(vec)
    return np.array(result, dtype=np.float32)

def store_in_faiss(chunks, embeddings, index_dir):
    dimension = embeddings.shape[1]
    index = faiss.IndexFlatL2(dimension)
    index.add(embeddings)
    faiss.write_index(index, os.path.join(index_dir, "faiss_index"))
    with open(os.path.join(index_dir, "chunks.pkl"), "wb") as f:
        pickle.dump(chunks, f)
    print(f"Stored {index.ntotal} chunks in {index_dir}")

def ingest_pdf(pdf_path, index_dir):
    print(f"Ingesting: {pdf_path}")
    text = extract_text_from_pdf(pdf_path)
    chunks = chunk_text(text)
    embeddings = get_embeddings(chunks)
    store_in_faiss(chunks, embeddings, index_dir)
    print(f"Done. {len(chunks)} chunks indexed.")

if __name__ == "__main__":
    pdf_path = "uploaded_docs/test.pdf"
    if os.path.exists(pdf_path):
        ingest_pdf(pdf_path, "indexes/test")
    else:
        print("No PDF found at uploaded_docs/test.pdf")