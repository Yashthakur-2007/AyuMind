import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "medgemma:4b"


def generate_answer(question: str, context_chunks: list[dict]) -> str:
    """
    Generate a document-grounded answer using MedGemma through Ollama.
    """

    if not context_chunks:
        return "I could not find relevant information in the uploaded document."

    # Prepare retrieved document context
    context = "\n\n".join(
        f"Source {i + 1}:\n{chunk['text']}"
        for i, chunk in enumerate(context_chunks)
    )

    prompt = f"""
You are AyuMind, an assistant that helps users understand medical documents.

Answer the user's question using ONLY the document context provided below.

Rules:
1. Do not invent patient information, test results, diagnoses, or medical facts.
2. If the context does not contain the answer, clearly say that the uploaded document does not provide enough information.
3. Explain medical terminology in simple language where appropriate.
4. Do not make a diagnosis or recommend treatment.
5. Distinguish clearly between information stated in the document and general explanations.
6. Keep the answer clear and concise.

DOCUMENT CONTEXT:
{context}

USER QUESTION:
{question}

ANSWER:
"""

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