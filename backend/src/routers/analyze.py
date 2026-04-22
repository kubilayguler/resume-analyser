import asyncio
import uuid
import os
from typing import Optional, Any

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel

from src.core.ml_models import classification_model
from src.config.llm import analyze_resume_with_llm
from src.service.file_utils import extract_text_from_file
from src.utils.similarity import compute_detailed_match, preprocess_cv_text, get_embedding

router = APIRouter(prefix="/analyze", tags=["Analysis"])

UPLOAD_FOLDER = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads"
)
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


class AnalyzeResponse(BaseModel):
    category: Optional[str] = None
    analysis: Optional[Any] = None
    summary: Optional[str] = None
    match: Optional[Any] = None
    saved_path: Optional[str] = None
    embedding: Optional[list[float]] = None


@router.post("", response_model=AnalyzeResponse)
async def analyze_resume(
    cv_file: UploadFile = File(..., description="Resume file in PDF or DOCX format"),
    job_description: Optional[str] = Form(None, description="Job description text (optional, used to compute match score)"),
):
    """
    Upload a resume file, extract text, classify it, and analyze it with Gemini LLM.
    - **cv_file**: PDF or DOCX
    - **job_description**: If provided, a similarity match score will be calculated.
    """
    filename = cv_file.filename or ""
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ("pdf", "docx"):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX formats are supported.")

    # Read file content
    content = await cv_file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Save file to disk
    unique_filename = f"{uuid.uuid4()}_{filename}"
    file_path = os.path.join(UPLOAD_FOLDER, unique_filename)
    with open(file_path, "wb") as f:
        f.write(content)

    # Extract text (sync I/O → thread pool)
    from io import BytesIO
    try:
        resume_text = await asyncio.to_thread(
            extract_text_from_file, BytesIO(content), filename
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not resume_text or not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from the resume file.")

    # LLM analysis (network I/O -> thread pool)
    analysis_result = await asyncio.to_thread(analyze_resume_with_llm, resume_text)

    summary = None
    match_result = None

    # Build an English-normalized text for ML classification from Gemini output.
    # This ensures the TF-IDF model (trained on English) gets meaningful features
    # even when the original CV is in another language.
    ml_text = resume_text  # default: raw text
    if "error" not in analysis_result:
        summary = analysis_result.get("summary")
        en_parts = (
            analysis_result.get("skills", [])
            + analysis_result.get("keywords", [])
            + [e.get("position", "") for e in analysis_result.get("experience", [])]
            + [e.get("description", "") for e in analysis_result.get("experience", [])]
        )
        normalized = " ".join(p for p in en_parts if p)
        if normalized.strip():
            ml_text = normalized

    # Category prediction (CPU-bound → thread pool)
    category = None
    if classification_model.is_loaded:
        category = await asyncio.to_thread(classification_model.predict, ml_text)
        if category:
            category = str(category)

    embedding = None
    if "error" not in analysis_result:
        # Generate embedding for vector search
        cv_text = preprocess_cv_text(analysis_result)
        embedding = await asyncio.to_thread(get_embedding, cv_text)

        # Match score (optional, CPU+network bound → thread pool)
        if job_description and job_description.strip():
            try:
                match_result = await asyncio.to_thread(
                    compute_detailed_match, analysis_result, job_description
                )
            except Exception as match_err:
                match_result = {
                    "overall_score": 0.0,
                    "match_percentage": 0,
                    "note": f"Match calculation failed: {str(match_err)}",
                }

    return AnalyzeResponse(
        category=category,
        analysis=analysis_result,
        summary=summary,
        match=match_result,
        saved_path=file_path,
        embedding=embedding,
    )
