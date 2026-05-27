# RAG Research Assistant

A full-stack AI-powered document assistant that lets you upload PDFs and ask questions in plain English. Every answer comes only from your uploaded document — no hallucinations, no guessing.

**Live Demo → https://rag-assistant-black.vercel.app**

## What it does
- Upload up to 5 PDFs across 4 modes
- AI validates your document matches the selected mode before indexing
- Ask questions in plain English, get cited answers with source references
- One chat per PDF — clean and isolated
- Polished answer formatting with copy button

## Modes
- **Research Papers** — academic papers, IEEE journals
- **Exam Preparation** — syllabus, notes, question banks  
- **HR Documents** — offer letters, policies, handbooks
- **General Documents** — anything else

## Tech Stack
- **Frontend** — React, Vite, Tailwind CSS, Axios
- **Backend** — FastAPI, FAISS, Groq (LLaMA 3.3 70B)
- **Deployment** — Vercel (frontend) + Render (backend)

## Built by
Tanushree Lenka — B.Tech CSE Data Science (4th Year), Sri Sri University