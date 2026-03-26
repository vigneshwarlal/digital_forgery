from fastapi import FastAPI, Depends, UploadFile, File, Form, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uuid
import os
import shutil
import time

import models
import schemas
from database import engine, get_db, SessionLocal
from modules import forgery_detection, layout_validation, semantic_consistency, risk_scoring

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Document Verification System")

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def process_document_task(doc_id: str, file_path: str, options: dict):
    # Must create a fresh session for background tasks
    db = SessionLocal()
    try:
        db_doc = db.query(models.DocumentVerification).filter(models.DocumentVerification.id == doc_id).first()
        if not db_doc:
            return
            
        db_doc.status = "Processing modules..."
        db.commit()

        results = {}
        
        # 1. Forgery Detection
        if options.get("run_ela"):
            ela_score = forgery_detection.perform_ela(file_path)
            db_doc.ela_score = ela_score
            results["ela_score"] = ela_score
            
        if options.get("run_metadata"):
            metadata_flag = forgery_detection.check_metadata(file_path)
            db_doc.metadata_flag = metadata_flag
            results["metadata_flag"] = metadata_flag
            
        if options.get("run_noise"):
            noise_score = forgery_detection.analyze_noise(file_path)
            db_doc.noise_score = noise_score
            results["noise_score"] = noise_score

        # 2. Layout Validation
        if options.get("run_template"):
            template_score = layout_validation.validate_template(file_path)
            db_doc.template_score = template_score
            results["template_score"] = template_score

        # 3. Semantic Consistency
        if options.get("run_semantic"):
            text = semantic_consistency.extract_text(file_path)
            semantic_score = semantic_consistency.validate_semantics(text)
            db_doc.semantic_score = semantic_score
            results["semantic_score"] = semantic_score

        # 4. Risk Scoring
        final_risk_score = risk_scoring.calculate_risk(results)
        db_doc.final_risk_score = final_risk_score
        
        # Decide human review queue priority
        status = risk_scoring.determine_status(final_risk_score)
        db_doc.status = status
        
        db.commit()
    except Exception as e:
        print(f"Error processing document {doc_id}: {e}")
        if db_doc:
            db_doc.status = "Error"
            db.commit()
    finally:
        db.close()

@app.post("/upload", response_model=schemas.DocumentVerification)
async def upload_document(
    file: UploadFile = File(...),
    run_ela: bool = Form(False),
    run_metadata: bool = Form(False),
    run_noise: bool = Form(False),
    run_template: bool = Form(False),
    run_semantic: bool = Form(False),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    doc_id = str(uuid.uuid4())
    file_extension = os.path.splitext(file.filename)[1] if file.filename else ""
    saved_filename = f"{doc_id}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, saved_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    db_doc = models.DocumentVerification(
        id=doc_id,
        filename=saved_filename,
        status="Pending"
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    
    options = {
        "run_ela": run_ela,
        "run_metadata": run_metadata,
        "run_noise": run_noise,
        "run_template": run_template,
        "run_semantic": run_semantic,
    }
    
    # Execute AI validation in background
    background_tasks.add_task(process_document_task, doc_id, file_path, options)
    
    return db_doc

@app.get("/results", response_model=list[schemas.DocumentVerification])
def get_all_results(db: Session = Depends(get_db)):
    db_docs = db.query(models.DocumentVerification).order_by(models.DocumentVerification.created_at.desc()).all()
    return db_docs

@app.get("/results/{doc_id}", response_model=schemas.DocumentVerification)
def get_results(doc_id: str, db: Session = Depends(get_db)):
    db_doc = db.query(models.DocumentVerification).filter(models.DocumentVerification.id == doc_id).first()
    if not db_doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return db_doc
