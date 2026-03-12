import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from src.core.ml_models import classification_model

router = APIRouter(prefix="/predict-category", tags=["Classification"])


class CategoryRequest(BaseModel):
    text: str


class CategoryResponse(BaseModel):
    category: Optional[str] = None
    error: Optional[str] = None


@router.post("", response_model=CategoryResponse)
async def predict_category(body: CategoryRequest):
    """
    Accepts resume text and predicts its category using the Random Forest model.
    """
    if not body.text or not body.text.strip():
        raise HTTPException(status_code=400, detail="'text' field cannot be empty.")

    if not classification_model.is_loaded:
        raise HTTPException(status_code=503, detail="Classification model is not loaded.")

    # Predict is CPU-bound (sklearn) — run in thread pool to avoid blocking the event loop
    category = await asyncio.to_thread(classification_model.predict, body.text)

    if category is None:
        raise HTTPException(status_code=500, detail="Category prediction failed.")

    return CategoryResponse(category=str(category))
