import PyPDF2
import faiss
import numpy as np
import pickle
import os
from sentence_transformers import SentenceTransformer

def extract_text_from_pdf(pdf_path):
    text = ""
    with open(pdf_path, "rb") as file:
        reader = PyPDF2.PdfReader(file)
        for page_num, page in enumerate(reader.pages):
            text += f"\n--- Page {page_num + 1} ---\n"
            text += page.extract_text()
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

def create_embeddings(chunks):
    model = SentenceTransformer('all-MiniLM-L6-v2')
    embeddings = model.encode(chunks)
    return embeddings

def store_in_faiss(chunks, embeddings, index_dir):
    dimension = embeddings.shape[1]
    index = faiss.IndexFlatL2(dimension)
    index.add(np.array(embeddings))
    faiss.write_index(index, os.path.join(index_dir, "faiss_index"))
    with open(os.path.join(index_dir, "chunks.pkl"), "wb") as f:
        pickle.dump(chunks, f)
    print(f"Stored {index.ntotal} chunks in {index_dir}")

def ingest_pdf(pdf_path, index_dir):
    print(f"Ingesting: {pdf_path}")
    text = extract_text_from_pdf(pdf_path)
    chunks = chunk_text(text)
    embeddings = create_embeddings(chunks)
    store_in_faiss(chunks, embeddings, index_dir)
    print(f"Done. {len(chunks)} chunks indexed.")

if __name__ == "__main__":
    pdf_path = "uploaded_docs/test.pdf"
    if os.path.exists(pdf_path):
        ingest_pdf(pdf_path, "indexes/test")
    else:
        print("No PDF found at uploaded_docs/test.pdf")