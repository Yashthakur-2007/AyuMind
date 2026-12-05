
import json
from urllib.error import URLError
from unittest.mock import patch

import pytest

from app.services.llm_service import generate_answer


def mock_ollama_response(content):
    """Create a mock Ollama API response."""

    return json.dumps({
        "message": {
            "content": content
        }
    }).encode("utf-8")


def test_empty_context_returns_fallback():
    """Empty context should not call Ollama."""

    with patch("app.services.llm_service.urlopen") as mock_urlopen:
        answer = generate_answer(
            question="What is the patient's blood pressure?",
            context_chunks=[]
        )

        assert answer == (
            "I could not find relevant information "
            "in the uploaded document."
        )

        mock_urlopen.assert_not_called()



@patch("app.services.llm_service.urlopen")
def test_successful_answer_generation(mock_urlopen):
    """Verify evidence first, then generate the answer."""

    mock_response = mock_urlopen.return_value.__enter__.return_value

    mock_response.read.side_effect = [
        mock_ollama_response(
            "Patient blood pressure: 138/86 mmHg."
        ),
        mock_ollama_response(
            "The patient's blood pressure was 138/86 mmHg."
        )
    ]

    chunks = [
        {
            "text": "Patient blood pressure: 138/86 mmHg."
        }
    ]

    answer = generate_answer(
        question="What was the patient's blood pressure?",
        context_chunks=chunks
    )

    assert answer == "The patient's blood pressure was 138/86 mmHg."
    assert mock_urlopen.call_count == 2



@patch("app.services.llm_service.urlopen")
def test_missing_information_response(mock_urlopen):
    """Unsupported questions should be rejected during verification."""

    mock_response = mock_urlopen.return_value.__enter__.return_value

    mock_response.read.return_value = mock_ollama_response("NO")

    chunks = [
        {
            "text": "Patient blood pressure: 138/86 mmHg."
        }
    ]

    answer = generate_answer(
        question="What is the patient's cholesterol level?",
        context_chunks=chunks
    )

    assert answer == (
        "The uploaded document does not provide this information."
    )

    # Only verification should run.
    assert mock_urlopen.call_count == 1


@patch("app.services.llm_service.urlopen")
def test_ollama_connection_failure(mock_urlopen):
    """Handle Ollama connection failures."""

    mock_urlopen.side_effect = URLError("Connection refused")

    chunks = [
        {
            "text": "Patient blood pressure: 138/86 mmHg."
        }
    ]

    with pytest.raises(RuntimeError, match="Could not connect to Ollama"):
        generate_answer(
            question="What was the blood pressure?",
            context_chunks=chunks
        )


@patch("app.services.llm_service.urlopen")
def test_unexpected_ollama_response(mock_urlopen):
    """Handle malformed Ollama responses."""

    mock_response = mock_urlopen.return_value.__enter__.return_value

    mock_response.read.return_value = json.dumps({
        "unexpected": "response"
    }).encode("utf-8")

    chunks = [
        {
            "text": "Patient blood pressure: 138/86 mmHg."
        }
    ]

    with pytest.raises(RuntimeError, match="unexpected response"):
        generate_answer(
            question="What was the blood pressure?",
            context_chunks=chunks
        )


@patch("app.services.llm_service.urlopen")
def test_uncertain_verification_fails_closed(mock_urlopen):
    """Unclear verification responses should reject the answer."""

    mock_response = mock_urlopen.return_value.__enter__.return_value

    mock_response.read.return_value = mock_ollama_response(
        "I THINK THE ANSWER IS YES"
    )

    answer = generate_answer(
        question="What was the patient's blood pressure?",
        context_chunks=[
            {"text": "Patient blood pressure: 138/86 mmHg."}
        ]
    )

    assert answer == (
        "The uploaded document does not provide this information."
    )

    assert mock_urlopen.call_count == 1


@patch("app.services.llm_service.urlopen")
def test_verifier_rejects_evidence_not_in_context(mock_urlopen):
    """Reject extracted evidence that does not exist in the document."""

    mock_response = mock_urlopen.return_value.__enter__.return_value

    mock_response.read.return_value = mock_ollama_response(
        "Blood Pressure: 120/80 mmHg"
    )

    chunks = [
        {
            "text": "Patient blood pressure: 138/86 mmHg."
        }
    ]

    answer = generate_answer(
        question="What was the patient's blood pressure?",
        context_chunks=chunks
    )

    assert answer == "The uploaded document does not provide this information."
    assert mock_urlopen.call_count == 1

