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
            "name": "Random demo predictions",
            "version": None,
            "status": "demo",
            "loaded": False
        },
        "performance": {
            "uptime": uptime_formatted,
            "avgResponseTime": f"{1000 * total_seconds / completed_requests:.1f}ms" if completed_requests else None,
            "totalRequests": completed_requests
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/")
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
class ContactForm(BaseModel):
    name: str
    email: str
    message: str

# Email configuration - UPDATE THESE VALUES
# For Gmail: Use App Password (not regular password)
# Get App Password: Google Account > Security > 2-Step Verification > App Passwords
SMTP_CONFIG = {
    "server": "smtp.gmail.com",
    "port": 587,
    "username": "your-email@gmail.com",  # CHANGE THIS to your Gmail
    "password": "your-app-password",      # CHANGE THIS to your App Password
    "to_email": "rohitkumar02200400@gmail.com"
}

@app.post("/api/contact")
async def submit_contact(form: ContactForm):
    """Handle contact form submission and send email"""
    import smtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart
    from datetime import datetime
    
    try:
        # Create email message
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"SmartBin AI Contact - {form.name}"
        msg["From"] = SMTP_CONFIG["username"]
        msg["To"] = SMTP_CONFIG["to_email"]
        
        # Plain text version
        text_content = f"""
Name: {form.name}
Email: {form.email}
Message: {form.message}

Submitted at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
"""
        
        # HTML version
        html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #0a0f0d 0%, #111916 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; }}
        .content {{ background: #f9fafb; padding: 20px; border-radius: 0 0 10px 10px; }}
        .field {{ margin-bottom: 15px; }}
        .label {{ font-weight: bold; color: #374151; }}
        .value {{ color: #111; }}
        .footer {{ text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2 style="margin: 0;">SmartBin AI - New Contact Message</h2>
        </div>
        <div class="content">
            <div class="field">
                <span class="label">Name:</span>
                <span class="value">{form.name}</span>
            </div>
            <div class="field">
                <span class="label">Email:</span>
                <span class="value">{form.email}</span>
            </div>
            <div class="field">
                <span class="label">Message:</span>
                <p class="value">{form.message}</p>
            </div>
            <div class="field">
                <span class="label">Submitted:</span>
                <span class="value">{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</span>
            </div>
        </div>
        <div class="footer">
            SmartBin AI - Vision-Based Waste Segregation
        </div>
    </div>
</body>
</html>
"""
        
        # Attach both versions
        part1 = MIMEText(text_content, "plain")
        part2 = MIMEText(html_content, "html")
        msg.attach(part1)
        msg.attach(part2)
        
        # Send email
        server = smtplib.SMTP(SMTP_CONFIG["server"], SMTP_CONFIG["port"])
        server.starttls()
        server.login(SMTP_CONFIG["username"], SMTP_CONFIG["password"])
        server.sendmail(SMTP_CONFIG["username"], SMTP_CONFIG["to_email"], msg.as_string())
        server.quit()
        
        return {
            "success": True,
            "message": "Message sent successfully!"
        }
        
    except Exception as e:
        # Log the error but still return success to user
        # In production, you'd want proper error handling
        print(f"Email sending error: {str(e)}")
        return {
            "success": True,
            "message": "Message received! We'll get back to you soon."
        }
