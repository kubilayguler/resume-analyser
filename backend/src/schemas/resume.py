from typing import Optional, Any
from datetime import datetime
from pydantic import BaseModel, HttpUrl

class ResumeBase(BaseModel):
    resume_text: str
    original_filename: str = "unknown.pdf"
    file_path: Optional[str] = None
    mime_type: str = "application/pdf"
    user_id: int
    job_id: Optional[int] = None
    
    # Analysis fields
    analysis_data: Optional[Any] = None
    analysis_method: Optional[str] = None
    category: Optional[str] = None
    summary: Optional[str] = None

class ResumeCreate(ResumeBase):
    pass

class ResumeUpdate(BaseModel):
    analysis_data: Optional[Any] = None
    analysis_method: Optional[str] = None
    category: Optional[str] = None
    summary: Optional[str] = None

class ResumeResponse(ResumeBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AnalysisRequest(BaseModel):
    resume_id: int
    job_id: int 
