from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class JobBase(BaseModel):
    title: str
    job_description: str
    location: str
    company: str
    category: Optional[str] = None
    is_active: bool = True

class JobCreate(JobBase):
    pass

class JobUpdate(BaseModel):
    title: Optional[str] = None
    job_description: Optional[str] = None
    location: Optional[str] = None
    company: Optional[str] = None
    category: Optional[str] = None
    is_active: Optional[bool] = None

class JobResponse(JobBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

