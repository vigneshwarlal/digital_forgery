from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.sql import func
from database import Base

class DocumentVerification(Base):
    __tablename__ = "document_verifications"

    id = Column(String, primary_key=True, index=True) # UUID
    filename = Column(String, index=True)
    status = Column(String, default="Pending") # Pending, Processing, Completed, Needs Review
    
    # Results
    ela_score = Column(Float, nullable=True)
    metadata_flag = Column(Boolean, nullable=True)
    noise_score = Column(Float, nullable=True)
    template_score = Column(Float, nullable=True)
    semantic_score = Column(Float, nullable=True)
    
    final_risk_score = Column(Float, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
