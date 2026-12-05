
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "medgemma:4b"

FALLBACK_ANSWER = (
    "The uploaded document does not provide this information."
)


def call_ollama(prompt: str, json_mode: bool = False) -> str:
    """Send a prompt to Ollama and return the generated response."""

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "stream": False,
        "options": {
            "temperature": 0.1,
            "num_ctx": 4096
        }
    }
    if json_mode:
        payload["format"] = "json"

    request = Request(
        OLLAMA_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urlopen(request, timeout=180) as response:
            result = json.loads(response.read().decode("utf-8"))

        return result["message"]["content"].strip()

    except HTTPError as error:
        raise RuntimeError(
            f"Ollama returned HTTP error {error.code}: "
            f"{error.read().decode('utf-8', errors='replace')}"
        ) from error

    except URLError as error:
        raise RuntimeError(
            "Could not connect to Ollama. Make sure Ollama is running."
        ) from error

    except (KeyError, ValueError) as error:
        raise RuntimeError(
            "Ollama returned an unexpected response."
        ) from error



def verify_answerability(question: str, context: str) -> bool:
    """Verify answerability using extractive evidence."""

    prompt = f"""
You are a strict medical document evidence verifier.

Determine whether the DOCUMENT CONTEXT explicitly contains the
information requested in the USER QUESTION.

Rules:
1. If the exact requested information exists, return the shortest
   exact supporting phrase copied directly from the document.
2. Include the measurement name and its value whenever possible.
3. Never use unrelated numerical values.
4. Never interpret medication dosages as laboratory results.
5. A diagnosis does not establish a missing numerical measurement.
6. If the requested information is absent, return exactly:
   NOT_FOUND
7. Do not explain your decision.
8. Do not invent or modify evidence.

DOCUMENT CONTEXT:
{context}

USER QUESTION:
{question}

EXACT SUPPORTING EVIDENCE OR NOT_FOUND:
"""

    result = call_ollama(prompt).strip()

    print("\n[DEBUG] Extracted verification evidence:", repr(result))

    if result.upper() == "NOT_FOUND":
        return False

    # Normalize whitespace before checking evidence against the context.
    normalized_context = " ".join(context.lower().split())
    normalized_result = " ".join(result.lower().split())

    return (
        bool(normalized_result)
        and normalized_result in normalized_context
    )


def generate_answer(question: str, context_chunks: list[dict]) -> str:
    """
    Generate an answer only when retrieved context supports the question.
    """

    if not context_chunks:
        return (
            "I could not find relevant information "
            "in the uploaded document."
        )

    context = "\n\n".join(
        f"Source {i + 1}:\n{chunk['text']}"
        for i, chunk in enumerate(context_chunks)
    )

    # Stage 1: Verify whether the context can answer the question.
    is_answerable = verify_answerability(question, context)

    if not is_answerable:
        return FALLBACK_ANSWER

    # Stage 2: Generate an answer using verified context.
    prompt = f"""
You are AyuMind, an assistant that helps users understand medical documents.

Answer the user's question using ONLY information explicitly stated
in the provided document context.

STRICT MEDICAL DOCUMENT GROUNDING RULES:

1. Never invent, guess, assume, or estimate patient information,
   laboratory results, diagnoses, or medical measurements.

2. Every numerical value must be explicitly associated with the
   exact measurement being asked about.

3. Never confuse medication dosages, laboratory results, vital signs,
   reference ranges, patient ages, or dates.

4. A medication dosage must never be interpreted as a laboratory result.

5. A diagnosis such as hyperlipidemia does not establish a numerical
   cholesterol level.

6. Do not derive missing laboratory values from medications,
   diagnoses, symptoms, or unrelated numerical values.

7. If the exact requested information is not present, state:
   "The uploaded document does not provide this information."

8. Explain medical terminology simply where appropriate.
9. Do not make diagnoses or recommend treatments.
10. Keep answers concise, clear, and factual.

DOCUMENT CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:
"""

    return call_ollama(prompt)
