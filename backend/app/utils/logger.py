"""
Logging Configuration
"""

import logging
import sys
from datetime import datetime

# Create logger
logger = logging.getLogger("smartbin")
logger.setLevel(logging.DEBUG)

# Console handler
console_handler = logging.StreamHandler(sys.stdout)
console_handler.setLevel(logging.DEBUG)

# Formatter
formatter = logging.Formatter(
    '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
console_handler.setFormatter(formatter)

# Add handler
logger.addHandler(console_handler)

def log_request(endpoint: str, method: str, status_code: int = None):
    """Log API requests"""
    if status_code:
        logger.info(f"{method} {endpoint} - Status: {status_code}")
    else:
        logger.info(f"{method} {endpoint}")

def log_error(error: Exception, context: str = ""):
    """Log errors with context"""
    logger.error(f"Error in {context}: {type(error).__name__} - {str(error)}")

def log_detection(waste_type: str, confidence: float, processing_time: float):
    """Log detection results"""
    logger.info(f"Detection: {waste_type} ({confidence:.2%}) - {processing_time:.2f}ms")

def log_auth(user_id: str, action: str, success: bool):
    """Log authentication events"""
    status = "SUCCESS" if success else "FAILED"
    logger.info(f"Auth: {action} - User: {user_id} - Status: {status}")
