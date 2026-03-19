"""
Authentication / Authorization dependencies for FastAPI routes.
"""

from fastapi import Header, HTTPException, Depends
from app.auth.auth import decode_token
from app.database import db


def _auth_error(message: str = "Access token is required") -> HTTPException:
    return HTTPException(
        status_code=401,
        detail={
            "code": "UNAUTHORIZED",
            "message": message,
        },
    )


async def get_current_user(authorization: str = Header(None)) -> dict:
    """Validate access token and return current user context."""
    if not authorization or not authorization.startswith("Bearer "):
        raise _auth_error()

    access_token = authorization.replace("Bearer ", "")
    payload = decode_token(access_token)

    if not payload or payload.get("type") != "access":
        raise _auth_error("Invalid or expired access token")

    user_id = payload.get("sub")
    user = db.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail={
                "code": "USER_NOT_FOUND",
                "message": "User not found",
            },
        )

    return {
        "id": str(user.get("_id")),
        "email": user.get("email"),
        "name": user.get("name"),
        "role": user.get("role", "user"),
    }


async def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    """Require admin role."""
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail={
                "code": "FORBIDDEN",
                "message": "Admin access required",
            },
        )
    return current_user
