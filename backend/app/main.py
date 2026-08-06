import logging
import uuid
from fastapi import FastAPI, Depends, UploadFile, File, Form, Query, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional

from app.config import settings
from app.database import db_manager
from app.models import DemoRequest, UserProfile, ReceiptAnalysis
from app.pipeline.preprocessor import preprocess_image
from app.pipeline.ocr import perform_ocr, TesseractNotInstalledException
from app.pipeline.nlp import extract_structured_data, generate_mock_receipt_analysis

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("receiptgpt.main")

app = FastAPI(title="ReceiptGPT API", version="1.0.0")

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_current_user(request: Request) -> UserProfile:
    """
    Decodes the user profile from Authorization headers.
    Falls back to a guest developer context for sandbox convenience,
    matching the original Express auth logic.
    """
    auth_header = request.headers.get("Authorization")
    
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        
        if token == "revoked-token":
            raise HTTPException(status_code=401, detail="Unauthorized credential token revoked.")
            
        return UserProfile(
            uid="usr_prod_firebase",
            email="verified@gmail.com",
            name="Firebase Verified User"
        )
        
    # Guest fallback
    return UserProfile(
        uid="usr_dev_guest",
        email="guest@receiptgpt.io",
        name="Guest Developer"
    )

@app.get("/api/auth/profile")
def get_profile(user: UserProfile = Depends(get_current_user)):
    return {
        "success": True,
        "user": user
    }

@app.post("/api/receipts/analyze")
async def analyze_receipt(
    receipt: UploadFile = File(...),
    user: UserProfile = Depends(get_current_user)
):
    try:
        logger.info(f"Received receipt upload: {receipt.filename} from user {user.uid}")
        
        # Read uploaded image bytes
        image_bytes = await receipt.read()
        
        # 1. Run Preprocessing (OpenCV)
        logger.info("Running image preprocessor...")
        preprocessed_bytes = preprocess_image(image_bytes)
        
        # 2. Run OCR (pytesseract)
        raw_text = ""
        ocr_failed = False
        try:
            logger.info("Executing OCR engine...")
            raw_text = perform_ocr(preprocessed_bytes)
        except TesseractNotInstalledException:
            logger.warning("Local OCR skipped: Tesseract binary is not installed on system path.")
            ocr_failed = True
            
        # 3. NLP extraction:
        # If OCR succeeded, send normalized OCR text.
        # If OCR failed (TesseractNotInstalled), we send the preprocessed image bytes directly to LLM for multimodal analysis.
        logger.info("Extracting structured fields with NLP...")
        if not ocr_failed and raw_text:
            # Import normalizer and normalize
            from app.pipeline.normalizer import normalize_text
            normalized_text = normalize_text(raw_text)
            analysis = extract_structured_data(raw_text=normalized_text, file_name=receipt.filename)
        else:
            # Pass image bytes directly to LLM (multimodal fallback)
            analysis = extract_structured_data(image_bytes=preprocessed_bytes, file_name=receipt.filename)
            
        # 4. Save to Repository (PostgreSQL with in-memory fallback)
        logger.info("Saving analysis results...")
        saved_analysis = db_manager.save_receipt(user.uid, analysis)
        
        return {
            "success": True,
            "analysis": saved_analysis,
            "isDemo": saved_analysis.isDemo
        }
    except Exception as e:
        logger.error(f"Upload and Analyze error: {e}")
        raise HTTPException(status_code=500, detail=str(e) or "Pipeline parsing failed.")

@app.post("/api/receipts/demo")
def trigger_demo(
    body: DemoRequest,
    user: UserProfile = Depends(get_current_user)
):
    try:
        logger.info(f"Triggering demo mock receipt: {body.fileName} for user {user.uid}")
        
        # Generate mock analysis
        analysis = generate_mock_receipt_analysis(body.fileName)
        
        # Save to database repository
        saved_analysis = db_manager.save_receipt(user.uid, analysis)
        
        return {
            "success": True,
            "analysis": saved_analysis,
            "isDemo": True
        }
    except Exception as e:
        logger.error(f"Trigger Demo error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/receipts")
def list_receipts(user: UserProfile = Depends(get_current_user)):
    try:
        logger.info(f"Listing receipts for user {user.uid}")
        receipts = db_manager.get_receipts_by_user(user.uid)
        return {
            "success": True,
            "receipts": receipts
        }
    except Exception as e:
        logger.error(f"List receipts error: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve receipt records.")

@app.delete("/api/receipts")
def delete_receipt(
    id: str = Query(..., description="Receipt ID to delete"),
    user: UserProfile = Depends(get_current_user)
):
    try:
        logger.info(f"Deleting receipt {id} for user {user.uid}")
        deleted = db_manager.delete_receipt(id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Receipt record not found.")
            
        return {
            "success": True,
            "message": "Receipt deleted successfully."
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Delete receipt error: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete receipt record.")

@app.get("/")
def read_root():
    return {"message": "ReceiptGPT API Server running successfully!"}
