"""
Scan Model - Pydantic Models for Waste Scan Results
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ScanResult(BaseModel):
    """Model for waste scan result stored in MongoDB"""
    
    image: Optional[str] = Field(None, description="Image URL or base64 string")
    waste_type: str = Field(..., description="Type of waste detected")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score")
    timestamp: Optional[str] = Field(None, description="ISO timestamp of scan")
    
    class Config:
        json_schema_extra = {
            "example": {
                "image": "https://example.com/image.jpg",
                "waste_type": "Plastic",
                "confidence": 0.92,
                "timestamp": "2026-03-18T10:30:00Z"
            }
        }

class ScanCreate(BaseModel):
    """Model for creating a new scan"""
    image: Optional[str] = None
    waste_type: str
    confidence: float

class ScanResponse(BaseModel):
    """Model for scan response"""
    id: str = Field(..., alias="_id")
    image: Optional[str] = None
    waste_type: str
    confidence: float
    timestamp: str
    
    class Config:
        populate_by_name = True

class ImageSize(BaseModel):
    """Model for image dimensions"""
    width: int
    height: int

class ScanWithImage(BaseModel):
    """Model for scan result with image info"""
    waste_type: str
    confidence: float
    image_size: ImageSize
    image: Optional[str] = None
    timestamp: Optional[str] = None

class Statistics(BaseModel):
    """Model for scan statistics"""
    total_scans: int
    waste_type_distribution: list[dict]
