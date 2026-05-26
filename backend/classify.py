import PyPDF2
import os
import json
import re
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

MODE_DEFINITIONS = {
    "research": {
        "label": "Research Paper",
        "description": "Academic research papers, IEEE papers, journal articles, conference papers, literature reviews, scientific studies with abstract, methodology, results, and references sections.",
    },
    "exam": {
        "label": "Exam Preparation Material",
        "description": "Study notes, syllabus documents, question banks, previous year papers, lecture notes, textbook chapters, revision material for academic exams.",
    },
    "hr": {
        "label": "HR / Company Document",
        "description": "Offer letters, employment contracts, company policies, employee handbooks, HR guidelines, onboarding documents, organizational notices.",
    },
    "general": {
        "label": "General Document",
        "description": "Any other document including assignments, project reports, CVs, resumes, course material, personal documents, or anything that does not fit the above categories.",
    },
}

def extract_sample_text(pdf_path, max_words=300):
    text = ""
    try:
        with open(pdf_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages[:3]:
                text += page.extract_text() or ""
    except Exception:
        return ""
    words = text.split()
    return " ".join(words[:max_words])

def classify_document(pdf_path, selected_mode):
    sample_text = extract_sample_text(pdf_path)

    if not sample_text.strip():
        return {
            "accepted": False,
            "detected_type": "Unreadable",
            "detected_label": "Unreadable",
            "message": "Could not extract text from this PDF. It may be scanned or image-based.",
            "suggestion": "Try a text-based PDF."
        }

    mode_list = "\n".join([
        f'- "{key}": {val["label"]} — {val["description"]}'
        for key, val in MODE_DEFINITIONS.items()
    ])

    selected_label = MODE_DEFINITIONS[selected_mode]["label"]

    prompt = f"""You are a document classification expert.

Here are the available document modes:
{mode_list}

A user has selected the mode: "{selected_mode}" ({selected_label})

Here is the first 300 words of the uploaded document:
\"\"\"
{sample_text}
\"\"\"

Your task:
1. Identify what type of document this is based on its content.
2. Decide if it matches the selected mode "{selected_mode}".
3. Respond ONLY in this exact JSON format with no extra text:

{{
  "detected_type": "<one of: research, exam, hr, general>",
  "detected_label": "<human readable label>",
  "accepted": <true or false>,
  "confidence": "<high, medium, or low>",
  "reason": "<one sentence explaining what this document appears to be>",
  "suggestion": "<if rejected, which mode should the user select instead. If accepted, leave empty string>"
}}

Rules:
- "general" mode accepts ALL document types, never reject if mode is general.
- Only reject if the document clearly does not match the selected mode.
- If confidence is low, accept with a warning rather than reject.
- Be helpful and specific in reason and suggestion.
"""

    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.1,
    )

    raw = response.choices[0].message.content.strip()

    try:
        json_match = re.search(r'\{.*\}', raw, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())
        else:
            raise ValueError("No JSON found")
    except Exception:
        return {
            "accepted": True,
            "detected_type": "unknown",
            "detected_label": "Unknown",
            "reason": "Classification could not be determined. Document accepted.",
            "suggestion": "",
            "message": ""
        }

    if not result.get("accepted"):
        result["message"] = (
            f"This document appears to be a '{result.get('detected_label', 'different document type')}', "
            f"but you selected '{selected_label}' mode. "
            f"{result.get('reason', '')} "
            f"Try selecting '{result.get('suggestion', 'General Documents')}' mode instead."
        )
    else:
        result["message"] = ""

    return result