"""
History Routes - API endpoints for scan history

API Design:
- GET /api/history - Get scan history with pagination
- GET /api/history/statistics - Get scan statistics
- GET /api/history/{id} - Get specific scan
- DELETE /api/history/{id} - Delete specific scan
- DELETE /api/history - Clear all history
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional
from app.database import db

router = APIRouter()

# ============================================================================
# Request/Response Models
# ============================================================================

class HistoryResponse(BaseModel):
    """Response for history endpoint"""
    success: bool = True
    data: dict = Field(..., description="History data")

class DeleteResponse(BaseModel):
    """Response for delete operations"""
    success: bool = True
    message: str
    deleted_count: int = 0

# ============================================================================
# API Endpoints
# ============================================================================

@router.get("/history")
async def get_scan_history(
    limit: int = Query(50, ge=1, le=100, description="Maximum number of records"),
    skip: int = Query(0, ge=0, description="Number of records to skip")
):
    """
    Get scan history with pagination
    
    Query Parameters:
        - limit: Maximum records to return (1-100, default: 50)
        - skip: Records to skip for pagination (default: 0)
        
    Response (200):
        {
            "success": true,
            "data": {
                "scans": [...],
                "total": 150,
                "page": 1,
                "limit": 50
            }
        }
        
    Error Codes:
        - 500: Internal server error
    """
    try:
        history = db.get_scan_history(limit=limit + skip)
        total = len(history)
        
        # Apply pagination
        if skip > 0 and len(history) > skip:
            history = history[skip:]
        
        return {
            "success": True,
            "data": {
                "scans": history,
                "total": total,
                "page": (skip // limit) + 1,
                "limit": limit
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "code": "FETCH_HISTORY_FAILED",
                "message": f"Error fetching history: {str(e)}"
            }
        )

@router.get("/history/statistics")
async def get_statistics():
    """
    Get scan statistics including waste distribution
    
    Response (200):
        {
            "success": true,
            "data": {
                "total_scans": 150,
                "waste_type_distribution": [
                    {"_id": "Plastic", "count": 50},
                    {"_id": "Paper", "count": 30}
                ],
                "recycling_rate": 85.5
            }
        }
        
    Error Codes:
        - 500: Internal server error
    """
    try:
        stats = db.get_statistics()
        
        # Calculate recycling rate
        total = stats.get("total_scans", 0)
        waste_dist = stats.get("waste_type_distribution", [])
        
        recyclable_types = ["Plastic", "Paper", "Glass", "Metal", "Organic", "Cardboard"]
        recyclable_count = sum(
            item["count"] for item in waste_dist 
            if item.get("_id") in recyclable_types
        )
        
        recycling_rate = (recyclable_count / total * 100) if total > 0 else 0
        
        return {
            "success": True,
            "data": {
                "total_scans": total,
                "waste_type_distribution": waste_dist,
                "recycling_rate": round(recycling_rate, 1)
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "code": "FETCH_STATISTICS_FAILED",
                "message": f"Error fetching statistics: {str(e)}"
            }
        )

@router.get("/history/{scan_id}")
async def get_scan_by_id(scan_id: str):
    """
    Get a specific scan by ID
    
    Response (200):
        {
            "success": true,
            "data": {
                "_id": "...",
                "waste_type": "Plastic",
                "confidence": 0.92,
                "timestamp": "2026-03-18T..."
            }
        }
        
    Error Codes:
        - 404: Scan not found
        - 500: Internal server error
    """
    try:
        scan = db.get_scan_by_id(scan_id)
        if scan is None:
            raise HTTPException(
                status_code=404,
                detail={
                    "code": "SCAN_NOT_FOUND",
                    "message": f"Scan with ID '{scan_id}' not found"
                }
            )
        return {
            "success": True,
            "data": scan
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "code": "FETCH_SCAN_FAILED",
                "message": f"Error fetching scan: {str(e)}"
            }
        )

@router.delete("/history/{scan_id}")
async def delete_scan(scan_id: str):
    """
    Delete a specific scan by ID
    
    Response (200):
        {
            "success": true,
            "message": "Scan deleted successfully",
            "deleted_count": 1
        }
        
    Error Codes:
        - 404: Scan not found
        - 500: Internal server error
    """
    try:
        success = db.delete_scan(scan_id)
        if not success:
            raise HTTPException(
                status_code=404,
                detail={
                    "code": "SCAN_NOT_FOUND",
                    "message": f"Scan with ID '{scan_id}' not found"
                }
            )
        return {
            "success": True,
            "message": "Scan deleted successfully",
            "deleted_count": 1
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "code": "DELETE_SCAN_FAILED",
                "message": f"Error deleting scan: {str(e)}"
            }
        )

@router.delete("/history")
async def clear_history():
    """
    Clear all scan history
    
    Response (200):
        {
            "success": true,
            "message": "All scan records cleared",
            "deleted_count": 150
        }
        
    Error Codes:
        - 500: Internal server error
    """
    try:
        count = db.clear_scan_history()
        return {
            "success": True,
            "message": "All scan records cleared",
            "deleted_count": count
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail={
                "code": "CLEAR_HISTORY_FAILED",
                "message": f"Error clearing history: {str(e)}"
            }
        )
