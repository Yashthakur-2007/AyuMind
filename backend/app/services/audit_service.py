
import re
from collections import defaultdict


# ---------------------------------------------------------
# DOCUMENT CLASSIFICATION
# ---------------------------------------------------------

DOCUMENT_TYPES = {
    "Diagnostic Report": [
        "diagnostic report",
        "clinical summary",
        "test report",
        "diagnostic findings",
    ],
    "Laboratory Report": [
        "laboratory report",
        "lab report",
        "hematology",
        "biochemistry",
        "complete blood count",
        "blood test",
    ],
    "Imaging Report": [
        "radiology report",
        "radiology",
        "mri",
        "ct scan",
        "ultrasound",
        "x-ray",
        "echocardiogram",
    ],
}


def _classify_document(context: str) -> str:
    text = context.lower()

    scores = {
        document_type: sum(
            1 for keyword in keywords if keyword in text
        )
        for document_type, keywords in DOCUMENT_TYPES.items()
    }

    best_type = max(scores, key=scores.get)

    if scores[best_type] == 0:
        return "General Medical Document"

    return best_type


# ---------------------------------------------------------
# CHECKLIST DEFINITIONS
# ---------------------------------------------------------

AUDIT_CHECKLISTS = {
    "Diagnostic Report": [
        {
            "item": "Patient identification",
            "patterns": [
                r"\bpatient\s*(?:id|identifier)\b",
                r"\bmedical record number\b",
                r"\bmrn\b",
            ],
        },
        {
            "item": "Investigation or procedure name",
            "patterns": [
                r"\b(?:test|investigation|procedure|study)\s*name\b",
                r"\bprocedure performed\b",
                r"\bexamination performed\b",
            ],
            "allow_title": True,
        },
        {
            "item": "Investigation date",
            "patterns": [
                r"\bdate of examination\b",
                r"\bexamination date\b",
                r"\binvestigation date\b",
                r"\bdate of investigation\b",
                r"\bdate of procedure\b",
                r"\bprocedure date\b",
                r"\bdate of study\b",
                r"\bstudy date\b",
            ],
        },
        {
            "item": "Findings",
            "patterns": [
                r"^\s*(?:\d+[\.\)]\s*)?findings\s*:?\s*$",
                r"\btest results\b",
                r"\binvestigation results\b",
            ],
            "section": True,
        },
        {
            "item": "Clinical impression or conclusion",
            "patterns": [
                r"^\s*(?:\d+[\.\)]\s*)?clinical impression\s*:?\s*$",
                r"^\s*(?:\d+[\.\)]\s*)?impression\s*:?\s*$",
                r"^\s*(?:\d+[\.\)]\s*)?conclusion\s*:?\s*$",
                r"\bdiagnostic conclusion\b",
            ],
            "section": True,
        },
        {
            "item": "Reporting professional identification",
            "patterns": [
                r"\breported by\b",
                r"\breporting physician\b",
                r"\breporting doctor\b",
                r"\bradiologist\b",
                r"\bpathologist\b",
                r"\belectronically signed by\b",
                r"\bsigned by\b",
            ],
        },
    ],

    "Laboratory Report": [
        {
            "item": "Patient identification",
            "patterns": [
                r"\bpatient\s*(?:id|identifier)\b",
                r"\bmedical record number\b",
                r"\bmrn\b",
            ],
        },
        {
            "item": "Laboratory test identification",
            "patterns": [
                r"\btest name\b",
                r"\btest performed\b",
                r"\blaboratory investigation\b",
                r"\bcomplete blood count\b",
                r"\bhematology\b",
                r"\bbiochemistry\b",
            ],
            "allow_title": True,
        },
        {
            "item": "Specimen or collection date",
            "patterns": [
                r"\bcollection date\b",
                r"\bspecimen date\b",
                r"\bdate collected\b",
                r"\bdate of collection\b",
                r"\bdate of examination\b",
            ],
        },
        {
            "item": "Laboratory results",
            "patterns": [
                r"^\s*(?:\d+[\.\)]\s*)?results\s*:?\s*$",
                r"\btest results\b",
                r"\bhemoglobin\b",
                r"\bcreatinine\b",
                r"\bpotassium\b",
            ],
            "section": True,
        },
        {
            "item": "Reference ranges, where applicable",
            "patterns": [
                r"\breference range\b",
                r"\bnormal range\b",
                r"\bbiological reference interval\b",
            ],
        },
        {
            "item": "Reporting laboratory or professional identification",
            "patterns": [
                r"\breported by\b",
                r"\bpathologist\b",
                r"\blaboratory director\b",
                r"\bmedical technologist\b",
                r"\bauthorized signatory\b",
                r"\bsigned by\b",
            ],
        },
    ],

    "Imaging Report": [
        {
            "item": "Patient identification",
            "patterns": [
                r"\bpatient\s*(?:id|identifier)\b",
                r"\bmedical record number\b",
                r"\bmrn\b",
            ],
        },
        {
            "item": "Imaging examination identification",
            "patterns": [
                r"\bexamination\b",
                r"\bstudy performed\b",
                r"\bprocedure performed\b",
                r"\bmodality\b",
            ],
            "allow_title": True,
        },
        {
            "item": "Imaging examination date",
            "patterns": [
                r"\bdate of examination\b",
                r"\bexamination date\b",
                r"\bdate of study\b",
                r"\bstudy date\b",
            ],
        },
        {
            "item": "Imaging findings",
            "patterns": [
                r"^\s*(?:\d+[\.\)]\s*)?findings\s*:?\s*$",
                r"\bradiological findings\b",
            ],
            "section": True,
        },
        {
            "item": "Impression or conclusion",
            "patterns": [
                r"^\s*(?:\d+[\.\)]\s*)?impression\s*:?\s*$",
                r"^\s*(?:\d+[\.\)]\s*)?conclusion\s*:?\s*$",
            ],
            "section": True,
        },
        {
            "item": "Reporting radiologist identification",
            "patterns": [
                r"\bradiologist\b",
                r"\breported by\b",
                r"\bsigned by\b",
                r"\belectronically signed by\b",
            ],
        },
    ],

    "General Medical Document": [
        {
            "item": "Patient identification",
            "patterns": [
                r"\bpatient\s*(?:id|identifier)\b",
                r"\bmedical record number\b",
                r"\bmrn\b",
            ],
        },
        {
            "item": "Document date",
            "patterns": [
                r"\bdate of examination\b",
                r"\bdocument date\b",
                r"\breport date\b",
                r"\bdate of visit\b",
            ],
        },
        {
            "item": "Clinical information",
            "patterns": [
                r"\bclinical overview\b",
                r"\bclinical history\b",
                r"\bclinical summary\b",
                r"\bfindings\b",
            ],
            "section": True,
        },
        {
            "item": "Author or professional identification",
            "patterns": [
                r"\breported by\b",
                r"\bprepared by\b",
                r"\bsigned by\b",
                r"\bphysician\b",
                r"\bdoctor\b",
            ],
        },
    ],
}


# ---------------------------------------------------------
# DOCUMENT TEXT AND EVIDENCE
# ---------------------------------------------------------

def _ordered_chunks(chunks: list[dict]) -> list[dict]:
    return sorted(
        chunks,
        key=lambda chunk: chunk.get(
            "metadata", {}
        ).get("chunk_index", 0),
    )


def _build_context(chunks: list[dict]) -> str:
    return "\n".join(
        chunk.get("text", "")
        for chunk in chunks
        if chunk.get("text")
    )


def _get_lines(chunks: list[dict]) -> list[dict]:
    lines = []

    for chunk in chunks:
        chunk_index = chunk.get(
            "metadata", {}
        ).get("chunk_index", 0)

        for line in chunk.get("text", "").splitlines():
            cleaned = re.sub(r"\s+", " ", line).strip()

            if cleaned:
                lines.append({
                    "text": cleaned,
                    "chunk_index": chunk_index,
                })

    return lines


def _short_evidence(text: str, limit: int = 240) -> str:
    text = re.sub(r"\s+", " ", text).strip()

    if len(text) <= limit:
        return text

    return text[:limit - 3].rstrip() + "..."


def _find_field_evidence(
    item: dict,
    lines: list[dict],
) -> dict | None:

    patterns = [
        re.compile(pattern, re.IGNORECASE)
        for pattern in item["patterns"]
    ]

    for index, line in enumerate(lines):
        text = line["text"]

        for pattern in patterns:
            match = pattern.search(text)

            if not match:
                continue

            # A matching field label with a value on the same line.
            remainder = text[match.end():].strip(" :-\t")

            if remainder:
                return {
                    "evidence": _short_evidence(text),
                    "source_chunk": line["chunk_index"],
                }

            # For section headings, use the next non-empty line.
            if item.get("section") and index + 1 < len(lines):
                next_line = lines[index + 1]

                return {
                    "evidence": _short_evidence(
                        text + " " + next_line["text"]
                    ),
                    "source_chunk": line["chunk_index"],
                }

    # A document title can establish the investigation name.
    if item.get("allow_title"):
        for line in lines[:5]:
            title = line["text"]

            if len(title) > 3 and not re.match(
                r"^(patient|name|age|gender|date|mrn)\b",
                title,
                re.IGNORECASE,
            ):
                return {
                    "evidence": _short_evidence(title),
                    "source_chunk": line["chunk_index"],
                }

    return None


# ---------------------------------------------------------
# CHECKLIST EVALUATION
# ---------------------------------------------------------

def _evaluate_check(
    item: dict,
    lines: list[dict],
) -> dict:

    evidence = _find_field_evidence(item, lines)

    if evidence:
        return {
            "item": item["item"],
            "status": "present",
            "evidence": evidence["evidence"],
            "source_chunk": evidence["source_chunk"],
        }

    return {
        "item": item["item"],
        "status": "missing",
        "evidence": None,
        "source_chunk": None,
    }


# ---------------------------------------------------------
# DATE CONSISTENCY VALIDATION
# ---------------------------------------------------------

DATE_PATTERN = re.compile(
    r"\b\d{1,2}\s+"
    r"(?:January|February|March|April|May|June|July|August|"
    r"September|October|November|December)\s+\d{4}\b"
    r"|\b\d{4}-\d{2}-\d{2}\b"
    r"|\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b",
    re.IGNORECASE,
)


DATE_LABELS = {
    "examination_date": [
        r"date of examination",
        r"examination date",
        r"date of exam",
        r"exam date",
    ],
    "investigation_date": [
        r"date of investigation",
        r"investigation date",
    ],
    "procedure_date": [
        r"date of procedure",
        r"procedure date",
    ],
    "study_date": [
        r"date of study",
        r"study date",
    ],
    "collection_date": [
        r"collection date",
        r"date of collection",
        r"specimen date",
        r"date collected",
    ],
    "report_date": [
        r"report date",
        r"date of report",
    ],
}


def _get_date_category(line: str) -> str | None:
    lowered = line.lower()

    for category, labels in DATE_LABELS.items():
        if any(label in lowered for label in labels):
            return category

    # Signature dates are intentionally excluded.
    return None


def _detect_date_inconsistencies(
    lines: list[dict],
) -> list[dict]:

    grouped_dates = defaultdict(list)

    for line in lines:
        category = _get_date_category(line["text"])

        if not category:
            continue

        date_match = DATE_PATTERN.search(line["text"])

        if not date_match:
            continue

        grouped_dates[category].append({
            "date": date_match.group(0),
            "evidence": _short_evidence(line["text"]),
            "source_chunk": line["chunk_index"],
        })

    findings = []

    for category, entries in grouped_dates.items():
        unique_dates = {
            entry["date"].lower()
            for entry in entries
        }

        # Only compare dates referring to the same event type.
        if len(unique_dates) <= 1:
            continue

        first = entries[0]
        conflicting = next(
            entry for entry in entries[1:]
            if entry["date"].lower() != first["date"].lower()
        )

        findings.append({
            "category": "Consistency",
            "severity": "Medium",
            "title": "Conflicting dates",
            "description": (
                f"Different {category.replace('_', ' ')} "
                "values were found in the document."
            ),
            "evidence": [
                first["evidence"],
                conflicting["evidence"],
            ],
            "source_chunks": [
                first["source_chunk"],
                conflicting["source_chunk"],
            ],
        })

    return findings


# ---------------------------------------------------------
# FINDING GENERATION
# ---------------------------------------------------------

def _generate_missing_findings(
    checks: list[dict],
) -> list[dict]:

    findings = []

    for check in checks:
        if check["status"] != "missing":
            continue

        item = check["item"]

        high_priority = any(
            keyword in item.lower()
            for keyword in (
                "patient identification",
                "investigation date",
                "examination date",
                "clinical information",
                "findings",
                "results",
                "impression",
                "conclusion",
            )
        )

        findings.append({
            "category": "Documentation Completeness",
            "severity": "Medium" if high_priority else "Low",
            "title": f"Missing {item.lower()}",
            "description": (
                f"The document does not contain an identifiable "
                f"{item.lower()} field."
            ),
            "evidence": [],
            "source_chunks": [],
        })

    return findings


# ---------------------------------------------------------
# MAIN AUDIT FUNCTION
# ---------------------------------------------------------

def generate_audit_report(
    document_id: str,
    chunks: list[dict],
) -> dict:
    """Generate a deterministic, evidence-traceable document audit."""

    if not chunks:
        raise ValueError(
            "No document content available for auditing."
        )

    ordered_chunks = _ordered_chunks(chunks)
    context = _build_context(ordered_chunks)
    lines = _get_lines(ordered_chunks)

    if not context.strip():
        raise ValueError(
            "The uploaded document contains no readable text."
        )

    document_type = _classify_document(context)

    checklist = AUDIT_CHECKLISTS[document_type]

    checks = [
        _evaluate_check(item, lines)
        for item in checklist
    ]

    missing_findings = _generate_missing_findings(checks)

    consistency_findings = _detect_date_inconsistencies(
        lines
    )

    findings = missing_findings + consistency_findings

    assessed = sum(
        1 for check in checks
        if check["status"] in ("present", "missing", "unclear")
    )

    total = len(checks)

    coverage = round(
        (assessed / total) * 100,
        2,
    ) if total else 0

    if any(
        finding["severity"] == "High"
        for finding in findings
    ):
        overall_status = "Incomplete"
    elif findings:
        overall_status = "Needs Review"
    else:
        overall_status = "Clear"

    if findings:
        summary = (
            f"The {document_type.lower()} audit identified "
            f"{len(findings)} potential documentation issue(s). "
            f"{assessed} of {total} checklist items were assessed."
        )
    else:
        summary = (
            f"The {document_type.lower()} audit found no "
            f"issues within the evaluated checklist. "
            f"{assessed} of {total} checklist items were assessed."
        )

    return {
        "document_id": document_id,
        "document_type": document_type,
        "overall_status": overall_status,
        "summary": summary,
        "total_findings": len(findings),
        "findings": findings,
        "checks": checks,
        "assessment_coverage": {
            "assessed": assessed,
            "total": total,
            "percentage": coverage,
        },
        "limitations": [
            "This is an automated document-quality assessment.",
            "Field presence does not establish the clinical correctness "
            "or completeness of the information.",
            "Missing information means it was not identified in the "
            "uploaded document, not necessarily in the complete medical record.",
            "Date consistency checks compare matching date categories only.",
            "Potential findings require review by a qualified healthcare professional.",
            "This audit does not provide diagnoses or treatment recommendations.",
        ],
    }
