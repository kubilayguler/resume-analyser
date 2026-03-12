import asyncio
import uuid
import os
from typing import Optional, Any

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel

from src.core.ml_models import classification_model
from src.config.gemini import analyze_resume_with_gemini
from src.service.file_utils import extract_text_from_file
from src.utils.similarity import compute_detailed_match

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

    # Category prediction (CPU-bound → thread pool)
    category = None
    if classification_model.is_loaded:
        category = await asyncio.to_thread(classification_model.predict, resume_text)
        if category:
            category = str(category)

    # Gemini analysis (network I/O → thread pool, gemini.py is sync)
    analysis_result = await asyncio.to_thread(analyze_resume_with_gemini, resume_text)

    summary = None
    match_result = None

    if "error" not in analysis_result:
        summary = analysis_result.get("summary")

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
    )
