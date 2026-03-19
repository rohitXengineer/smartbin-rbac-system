"""
Authentication Routes - Login/Signup endpoints

API Design:
- POST /api/auth/signup - Register new user
- POST /api/auth/login - Login and get tokens
- POST /api/auth/refresh - Refresh access token
- GET /api/auth/me - Get current user info
"""

from fastapi import APIRouter, HTTPException, Depends, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
import re
from app.auth.auth import (
    verify_password, 
    get_password_hash, 
    create_access_token, 
    create_refresh_token,
    decode_token,
    get_user_id_from_token
)
from app.database import db

router = APIRouter()
security = HTTPBearer()

# ============================================================================
# Request/Response Models
# ============================================================================

# Admin secret key for secure admin registration
ADMIN_SECRET_KEY = "smartbin-admin-2026"

class SignupRequest(BaseModel):
    """Signup request model"""
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=8, max_length=100, description="Password")
    name: str = Field(..., min_length=2, max_length=50, description="Full name")
    role: str = Field(default="user", description="User role: user or admin")
    admin_secret_key: Optional[str] = Field(None, description="Secret key required for admin registration")

class LoginRequest(BaseModel):
    """Login request model"""
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., description="Password")

class TokenResponse(BaseModel):
    """Token response model"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int = 86400  # 24 hours in seconds

class UserResponse(BaseModel):
    """User info response model"""
    id: str
    email: str
    name: str
    role: str
    created_at: str

# ============================================================================
# Helper Functions
# ============================================================================

def validate_password_strength(password: str) -> tuple[bool, str]:
    """
    Validate password strength
    Returns: (is_valid, error_message)
    """
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r"[A-Z]", password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r"[a-z]", password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r"[0-9]", password):
        return False, "Password must contain at least one number"
    
    return True, ""

# ============================================================================
# API Endpoints
# ============================================================================

@router.post("/auth/signup")
async def signup(request: SignupRequest):
    """
    Register a new user account
    
    Request:
        {
            "email": "user@example.com",
            "password": "SecurePass123",
            "name": "John Doe"
        }
        
    Response (201):
        {
            "success": true,
            "message": "Account created successfully",
            "data": {
                "user": {
                    "id": "...",
                    "email": "user@example.com",
                    "name": "John Doe"
                }
            }
        }
        
    Error Codes:
        - 400: Email already registered or weak password
        - 422: Validation error
    """
    # Validate password strength
    is_valid, error_msg = validate_password_strength(request.password)
    if not is_valid:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "WEAK_PASSWORD",
                "message": error_msg
            }
        )
    
    # Check if email already exists
    existing_user = db.get_user_by_email(request.email)
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail={
                "code": "EMAIL_EXISTS",
                "message": "Email address is already registered"
            }
        )
    
    # Validate role selection
    requested_role = request.role.lower() if request.role else "user"
    
    # Determine role: only allow admin if secret key is provided
    if requested_role == "admin":
        if not request.admin_secret_key:
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "ADMIN_KEY_REQUIRED",
                    "message": "Admin secret key is required to register as admin"
                }
            )
        if request.admin_secret_key != ADMIN_SECRET_KEY:
            raise HTTPException(
                status_code=400,
                detail={
                    "code": "INVALID_ADMIN_KEY",
                    "message": "Invalid admin secret key"
                }
            )
        role = "admin"
    else:
        role = "user"

    # Create new user
    user_data = {
        "email": request.email,
        "password_hash": get_password_hash(request.password),
        "name": request.name,
        "role": role,
        "created_at": datetime.utcnow().isoformat()
    }
    
    user_id = db.create_user(user_data)
    
    # Generate tokens (include role in JWT payload)
    token_payload = {"sub": str(user_id), "email": request.email, "role": role}
    access_token = create_access_token(token_payload)
    refresh_token = create_refresh_token(token_payload)
    
    return {
        "success": True,
        "message": "Account created successfully",
        "data": {
            "user": {
                "id": str(user_id),
                "email": request.email,
                "name": request.name,
                "role": role
            },
            "tokens": {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
                "expires_in": 86400
            }
        }
    }

@router.post("/auth/login")
async def login(request: LoginRequest):
    """
    Login with email and password
    
    Request:
        {
            "email": "user@example.com",
            "password": "SecurePass123"
        }
        
    Response (200):
        {
            "success": true,
            "data": {
                "user": {
                    "id": "...",
                    "email": "user@example.com",
                    "name": "John Doe"
                },
                "tokens": {
                    "access_token": "...",
                    "refresh_token": "...",
                    "token_type": "bearer"
                }
            }
        }
        
    Error Codes:
        - 401: Invalid email or password
        - 423: Account locked
    """
    # Get user by email
    user = db.get_user_by_email(request.email)
    if not user:
        raise HTTPException(
            status_code=401,
            detail={
                "code": "INVALID_CREDENTIALS",
                "message": "Invalid email or password"
            }
        )
    
    # Verify password
    if not verify_password(request.password, user["password_hash"]):
        raise HTTPException(
            status_code=401,
            detail={
                "code": "INVALID_CREDENTIALS",
                "message": "Invalid email or password"
            }
        )
    
    # Get role from stored user (default to "user" for legacy accounts)
    role = user.get("role", "user")

    # Generate tokens (include role in JWT payload)
    token_payload = {"sub": str(user["_id"]), "email": user["email"], "role": role}
    access_token = create_access_token(token_payload)
    refresh_token = create_refresh_token(token_payload)
    
    return {
        "success": True,
        "data": {
            "user": {
                "id": str(user["_id"]),
                "email": user["email"],
                "name": user["name"],
                "role": role
            },
            "tokens": {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
                "expires_in": 86400
            }
        }
    }

@router.post("/auth/refresh")
async def refresh_token(authorization: str = Header(None)):
    """
    Refresh access token using refresh token
    
    Request Header:
        Authorization: Bearer <refresh_token>
        
    Response (200):
        {
            "success": true,
            "data": {
                "access_token": "...",
                "token_type": "bearer"
            }
        }
        
    Error Codes:
        - 401: Invalid or expired refresh token
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail={
                "code": "MISSING_TOKEN",
                "message": "Refresh token is required"
            }
        )
    
    refresh_token = authorization.replace("Bearer ", "")
    
    # Decode token
    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=401,
            detail={
                "code": "INVALID_TOKEN",
                "message": "Invalid or expired refresh token"
            }
        )
    
    user_id = payload.get("sub")
    email = payload.get("email")

    # Ensure role is always present in refreshed access tokens
    user = db.get_user_by_id(user_id)
    role = (user or {}).get("role", payload.get("role", "user"))

    # Generate new access token (preserve role claim)
    access_token = create_access_token({"sub": user_id, "email": email, "role": role})
    
    return {
        "success": True,
        "data": {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": 86400
        }
    }

@router.get("/auth/me")
async def get_current_user(authorization: str = Header(None)):
    """
    Get current authenticated user
    
    Request Header:
        Authorization: Bearer <access_token>
        
    Response (200):
        {
            "success": true,
            "data": {
                "id": "...",
                "email": "user@example.com",
                "name": "John Doe",
                "created_at": "2026-03-18T..."
            }
        }
        
    Error Codes:
        - 401: Invalid or expired token
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail={
                "code": "MISSING_TOKEN",
                "message": "Access token is required"
            }
        )
    
    access_token = authorization.replace("Bearer ", "")
    
    # Decode token
    payload = decode_token(access_token)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=401,
            detail={
                "code": "INVALID_TOKEN",
                "message": "Invalid or expired access token"
            }
        )
    
    user_id = payload.get("sub")
    user = db.get_user_by_id(user_id)
    
    if not user:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "USER_NOT_FOUND",
                "message": "User not found"
            }
        )
    
    return {
        "success": True,
        "data": {
            "id": str(user["_id"]),
            "email": user["email"],
            "name": user["name"],
            "role": user.get("role", "user"),
            "created_at": user["created_at"]
        }
    }
