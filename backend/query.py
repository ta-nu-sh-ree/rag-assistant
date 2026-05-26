import faiss
import numpy as np
import pickle
import os
import hashlib
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def get_embedding(text):
    dim = 384
    vec = np.zeros(dim)
    words = text.lower().split()
    for word in words:
        h = int(hashlib.md5(word.encode()).hexdigest(), 16)
        idx = h % dim
        vec[idx] += 1.0
    norm = np.linalg.norm(vec)
    if norm > 0:
        vec = vec / norm
    return vec.astype(np.float32)

def query_rag(question, mode="research", index_dir="indexes"):
    index = faiss.read_index(os.path.join(index_dir, "faiss_index"))
    with open(os.path.join(index_dir, "chunks.pkl"), "rb") as f:
        chunks = pickle.load(f)

    question_embedding = get_embedding(question).reshape(1, -1)
    distances, indices = index.search(question_embedding, k=3)

    context = ""
    for i in indices[0]:
        if i < len(chunks):
            context += chunks[i] + "\n\n"

    mode_prompts = {
        "research": "You are a research assistant. Answer ONLY from the context provided. If the answer is not in the context, say 'I could not find this in the uploaded papers.' Cite page numbers where possible. Do not make up anything. Format your answer clearly using numbered lists or paragraphs where appropriate.",
        "exam": "You are an exam preparation assistant. Answer ONLY from the study material provided. If not found, say 'I could not find this in the uploaded material.' Format answers clearly.",
        "hr": "You are a company knowledge assistant. Answer ONLY from the company documents provided. If not found, say 'I could not find this in the documents.' Format answers clearly.",
        "general": "You are a helpful document assistant. Answer ONLY from the context provided. If not found, say 'I could not find this in the document.' Format answers clearly.",
    }

    system_prompt = mode_prompts.get(mode, mode_prompts["general"])

    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"}
        ]
    )

    return response.choices[0].message.content

if __name__ == "__main__":
    question = "What is the main topic?"
    print(f"Question: {question}\n")
    answer = query_rag(question, mode="research", index_dir="indexes/test")
    print(f"Answer:\n{answer}")