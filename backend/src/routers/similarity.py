from fastapi import APIRouter, HTTPException, Body
import asyncio
from typing import Dict, Any

from src.utils.similarity import compute_detailed_match, get_embedding

router = APIRouter(prefix="/similarity", tags=["Similarity"])

@router.post("")
async def calculate_similarity(
    payload: Dict[str, Any] = Body(...)
):
    """
    Given CV analysis data and job description, compute similarity match score.
    """
    cv_analysis = payload.get("cv_analysis")
    job_description = payload.get("job_description")
    
    if not cv_analysis or not isinstance(cv_analysis, dict):
        raise HTTPException(status_code=400, detail="Invalid cv_analysis provided or not a dictionary")
        
    if not job_description or not isinstance(job_description, str):
        raise HTTPException(status_code=400, detail="Invalid job_description provided")
        
    try:
        match_result = await asyncio.to_thread(
            compute_detailed_match, cv_analysis, job_description
        )
        return match_result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/embed-job')
async def embed_job(payload: Dict[str, Any] = Body(...)):
    job_description = payload.get('job_description')
    if not job_description:
        raise HTTPException(400, 'job_description missing')
    try:
        from src.utils.similarity import preprocess_job_text
        text = preprocess_job_text(job_description)
        embedding = await asyncio.to_thread(get_embedding, text)
        return {'embedding': embedding}
    except Exception as e:
        raise HTTPException(500, str(e))

