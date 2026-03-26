from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DocumentVerificationBase(BaseModel):
    filename: str

class DocumentVerificationCreate(DocumentVerificationBase):
    pass

class DocumentVerification(DocumentVerificationBase):
    id: str
    status: str
    
    ela_score: Optional[float] = None
    metadata_flag: Optional[bool] = None
    noise_score: Optional[float] = None
    template_score: Optional[float] = None
    semantic_score: Optional[float] = None
    final_risk_score: Optional[float] = None
    
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        orm_mode = True
