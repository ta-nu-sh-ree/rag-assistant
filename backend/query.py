import faiss
import numpy as np
import pickle
import os
from sentence_transformers import SentenceTransformer
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

# Load model once at startup — not on every query
model = SentenceTransformer('all-MiniLM-L6-v2')

def query_rag(question, mode="research", index_dir="indexes"):
    index = faiss.read_index(os.path.join(index_dir, "faiss_index"))
    with open(os.path.join(index_dir, "chunks.pkl"), "rb") as f:
        chunks = pickle.load(f)

    question_embedding = model.encode([question])
    distances, indices = index.search(np.array(question_embedding), k=2)

    context = ""
    for i in indices[0]:
        context += chunks[i] + "\n\n"

    if mode == "research":
        system_prompt = "You are a research assistant. Answer ONLY from the context provided. If the answer is not in the context, say 'I could not find this in the uploaded papers.' Cite page numbers where possible. Do not make up anything. Format your answer clearly using numbered lists or paragraphs where appropriate."
    elif mode == "exam":
        system_prompt = "You are an exam preparation assistant. Answer ONLY from the study material provided. If the answer is not in the context, say 'I could not find this in the uploaded material.' Format answers clearly."
    else:
        system_prompt = "You are a company knowledge assistant. Answer ONLY from the company documents provided. If the answer is not in the context, say 'I could not find this in the documents.' Format answers clearly."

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