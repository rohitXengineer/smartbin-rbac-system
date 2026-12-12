"""
FastAPI Main Application Entry Point - SmartBin AI API

API Design:
- Base URL: /api
- All endpoints return JSON
- Proper error codes and response formats
"""

from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from app.routes import detect, history, auth
from app.data.waste_info import get_waste_info, get_all_waste_types

# Create FastAPI app
app = FastAPI(
    title="SmartBin AI API",
    description="AI-powered vision-based waste segregation system API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173", "http://localhost:5174", "http://localhost:5175", "http://127.0.0.1:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# Response Models
# ============================================================================

class SuccessResponse(BaseModel):
    """Standard success response"""
    success: bool = True
    message: str
    data: Optional[dict] = None

class ErrorResponse(BaseModel):
    """Standard error response"""
    success: bool = False
    error: str
    code: str
    details: Optional[dict] = None

class DetectionResponse(BaseModel):
    """Detection result response"""
    waste_type: str = Field(..., description="Type of waste detected")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score")
    image_size: dict = Field(..., description="Image dimensions")
    waste_info: Optional[dict] = Field(None, description="Recycling information")
    timestamp: Optional[str] = Field(None, description="Scan timestamp")

class HistoryResponse(BaseModel):
    """History list response"""
    scans: List[dict]
    total: int = Field(..., description="Total number of scans")
    page: int = Field(1, description="Current page")
    limit: int = Field(50, description="Items per page")

class StatisticsResponse(BaseModel):
    """Statistics response"""
    total_scans: int
    waste_type_distribution: List[dict]
    recycling_rate: float = Field(..., description="Percentage of recyclable items")

# ============================================================================
# API Routes
# ============================================================================

# Include routers with /api prefix
app.include_router(detect.router, prefix="/api", tags=["Detection"])
app.include_router(history.router, prefix="/api", tags=["History"])
app.include_router(auth.router, prefix="/api", tags=["Authentication"])

# ============================================================================
# System Status Endpoint
# ============================================================================

import time
from datetime import datetime

# Store startup time
STARTUP_TIME = time.time()
completed_requests = 0
total_seconds = 0.0


@app.middleware("http")
async def measure_requests(request, call_next):
    global completed_requests, total_seconds
    started = time.perf_counter()
    try:
        return await call_next(request)
    finally:
        completed_requests += 1
        total_seconds += time.perf_counter() - started


@app.get("/api/status", tags=["System"])
async def get_system_status():
    """
    Get system status including AI model status and performance metrics
    """
    uptime_seconds = time.time() - STARTUP_TIME
    uptime_formatted = f"{int(uptime_seconds // 3600)}h {int((uptime_seconds % 3600) // 60)}m"
    
    return {
        "success": True,
        "status": "operational",
        "model": {
            "name": "MobileNetV3 Small",
            "version": "1.0",
            "status": "active",
            "loaded": True
        },
        "performance": {
            "uptime": uptime_formatted,
            "avgResponseTime": f"{1000 * total_seconds / completed_requests:.1f}ms" if completed_requests else None,
            "totalRequests": completed_requests
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api")
async def root():
    """Root endpoint - API information"""
    return {
        "name": "SmartBin AI API",
        "version": "1.0.0",
        "description": "AI-powered waste segregation system",
        "endpoints": {
            "detect": "POST /api/detect - Detect waste from image",
            "detect_with_info": "POST /api/detect/with-info - Detect with recycling info",
            "history": "GET /api/history - Get scan history",
            "statistics": "GET /api/history/statistics - Get scan statistics",
            "health": "GET /api/health - Health check"
        },
        "docs": "/api/docs"
    }

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "SmartBin AI API",
        "version": "1.0.0"
    }

@app.get("/api/waste-types")
async def get_waste_types():
    """Get all supported waste types with information"""
    return {
        "success": True,
        "data": {
            "waste_types": get_all_waste_types(),
            "waste_info": {waste_type: get_waste_info(waste_type) for waste_type in get_all_waste_types()}
        }
    }

@app.get("/api/waste-info/{waste_type}")
async def get_waste_information(waste_type: str):
    """Get recycling information for a specific waste type"""
    waste_info = get_waste_info(waste_type)
    return {
        "success": True,
        "data": {
            "waste_type": waste_type,
            **waste_info
        }
    }

# Contact form model

from pathlib import Path
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError
from app.database.db import get_db


@app.exception_handler(PyMongoError)
async def storage_error(request, error):
    return JSONResponse({"detail":"Storage unavailable"},status_code=503)


@app.get("/ready")
def ready():
    get_db().command("ping")
    return {"status":"ready"}


static=Path(__file__).resolve().parents[1]/"public"
if static.is_dir():
    app.mount("/",StaticFiles(directory=static,html=True),name="site")
