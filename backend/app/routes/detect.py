"""
Detection Routes - API endpoints for waste detection

API Design:
- POST /api/detect - Basic detection
- POST /api/detect/with-info - Detection with full recycling info
- GET /api/waste-types - Get all waste types
- GET /api/waste-info/{type} - Get info for specific type
"""

from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
from app.services.detection_service import DetectionService
from app.data.waste_info import get_waste_info, get_all_waste_types
from app.utils.logger import logger

router = APIRouter()
detection_service = DetectionService()

# ============================================================================
# Request/Response Models
# ============================================================================

class DetectResponse(BaseModel):
    """Response for detection endpoint"""
    success: bool = True
    data: dict = Field(..., description="Detection result")

class ErrorDetail(BaseModel):
    """Error details"""
    code: str = Field(..., description="Error code")
    message: str = Field(..., description="Error message")

# ============================================================================
# API Endpoints
# ============================================================================

@router.post("/detect")
async def detect_waste(file: UploadFile = File(..., description="Image file to analyze")):
    """
    Detect waste type from uploaded image
    
    Request:
        - file: Image file (multipart/form-data)
        
    Response (200):
        {
            "success": true,
            "data": {
                "waste_type": "Plastic",
                "confidence": 0.92,
                "image_size": {"width": 640, "height": 480}
            }
        }
        
    Error Codes:
        - 400: Invalid file type
        - 413: File too large
        - 500: Internal server error
    """
    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail={
                "code": "INVALID_FILE_TYPE",
                "message": "Invalid file type. Please upload an image file.",
                "allowed_types": ["image/jpeg", "image/png", "image/webp"]
            }
        )
    
    # Read and validate file size (max 10MB)
    try:
        contents = await file.read(10 * 1024 * 1024 + 1)
        if len(contents) > 10 * 1024 * 1024:  # 10MB
            raise HTTPException(
                status_code=413,
                detail={
                    "code": "FILE_TOO_LARGE",
                    "message": "File size exceeds 10MB limit"
                }
            )
    except HTTPException:
        raise
    except Exception:
        pass  # Continue processing
    
    try:
        # Pass contents directly instead of file to avoid double-read
        result = await detection_service.predict_from_bytes(contents)
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "code": "DETECTION_FAILED",
                "message": f"Error processing image: {str(e)}"
            }
        )

@router.post("/detect/with-info")
async def detect_waste_with_info(file: UploadFile = File(..., description="Image file to analyze")):
    """
    Detect waste type with full recycling information
    
    Request:
        - file: Image file (multipart/form-data)
        
    Response (200):
        {
            "success": true,
            "data": {
                "waste_type": "Plastic",
                "confidence": 0.92,
                "image_size": {"width": 640, "height": 480},
                "waste_info": {
                    "color": "blue",
                    "icon": "♻️",
                    "tips": [...],
                    "impact": "...",
                    "recycling_process": "...",
                    "disposal_location": "Blue recycling bin",
                    "alternatives": [...]
                }
            }
        }
    """
    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail={
                "code": "INVALID_FILE_TYPE",
                "message": "Invalid file type. Please upload an image file."
            }
        )
    
    # Read and validate file size (max 10MB)
    try:
        contents = await file.read(10 * 1024 * 1024 + 1)
        if len(contents) > 10 * 1024 * 1024:  # 10MB
            raise HTTPException(
                status_code=413,
                detail={
                    "code": "FILE_TOO_LARGE",
                    "message": "File size exceeds 10MB limit"
                }
            )
    except HTTPException:
        raise
    except Exception:
        pass  # Continue processing
    
    try:
        # Pass contents directly instead of file to avoid double-read
        result = await detection_service.predict_with_info_from_bytes(contents)
        logger.info(f"Detection successful: {result.get('waste_type', 'unknown')} ({result.get('confidence', 0):.2%})")
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        logger.error(f"Detection with info failed: {type(e).__name__} - {str(e)}")
        raise HTTPException(
            status_code=500,
            detail={
                "code": "DETECTION_FAILED",
                "message": f"Unable to process image. Please try again with a clearer image.",
                "details": str(e)
            }
        )

@router.get("/detect/waste-types")
async def get_waste_types():
    """
    Get all supported waste types
    
    Response (200):
        {
            "success": true,
            "data": {
                "waste_types": ["Plastic", "Paper", ...],
                "waste_info": {...}
            }
        }
    """
    return {
        "success": True,
        "data": {
            "waste_types": get_all_waste_types(),
            "waste_info": {waste_type: get_waste_info(waste_type) for waste_type in get_all_waste_types()}
        }
    }

@router.get("/detect/waste-info/{waste_type}")
async def get_waste_information(waste_type: str):
    """
    Get recycling information for a specific waste type
    
    Response (200):
        {
            "success": true,
            "data": {
                "waste_type": "Plastic",
                "color": "blue",
                "tips": [...],
                ...
            }
        }
        
    Error Codes:
        - 404: Waste type not found
    """
    # Check if waste type exists
    if waste_type not in get_all_waste_types():
        raise HTTPException(
            status_code=404,
            detail={
                "code": "WASTE_TYPE_NOT_FOUND",
                "message": f"Waste type '{waste_type}' is not supported"
            }
        )
    
    waste_info = get_waste_info(waste_type)
    return {
        "success": True,
        "data": {
            "waste_type": waste_type,
            **waste_info
        }
    }
