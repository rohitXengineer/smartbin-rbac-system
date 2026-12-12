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

from fastapi import Header
from app.auth.dependencies import get_current_user
from app.database import db
from starlette.concurrency import run_in_threadpool


@router.post("/detect")
@router.post("/detect/with-info")
async def detect_waste(file:UploadFile=File(...),authorization:str=Header(None)):
    account=await get_current_user(authorization) if authorization else None
    contents=await file.read(10*1024*1024+1)
    if len(contents)>10*1024*1024:
        raise HTTPException(413,"Maximum image size is 10MB")
    try:
        result=await detection_service.predict_with_info_from_bytes(contents)
    except ValueError as error:
        raise HTTPException(422,"Invalid image") from error
    if account:
        result["id"]=await run_in_threadpool(db.record,account["id"],result)
    return {"success":True,"data":result}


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
