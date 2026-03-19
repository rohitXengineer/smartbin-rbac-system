# SmartBin AI - API Documentation

## Base URL
```
http://localhost:8008/api
```

---

## Authentication Endpoints

### POST /api/auth/signup
Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user_id": "abc123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Error Codes:**
- `400` - Invalid email format
- `409` - Email already exists
- `422` - Password too weak

---

### POST /api/auth/login
Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "expires_in": 86400
  }
}
```

**Error Codes:**
- `401` - Invalid credentials
- `422` - Missing fields

---

## Detection Endpoints

### POST /api/detect
Detect waste type from image (basic).

**Request:**
```
Content-Type: multipart/form-data

file: <image_file>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "waste_type": "Plastic",
    "confidence": 0.92,
    "processing_time_ms": 145
  }
}
```

**Error Codes:**
- `400` - Invalid file type (must be image)
- `413` - File too large (max 10MB)
- `500` - Detection failed

---

### POST /api/detect/with-info
Detect waste type with full recycling information.

**Request:**
```
Content-Type: multipart/form-data

file: <image_file>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "waste_type": "Plastic",
    "confidence": 0.95,
    "processing_time_ms": 156,
    "waste_info": {
      "category": "Recyclable",
      "disposal": "Place in blue recycling bin",
      "tips": [
        "Rinse containers before recycling",
        "Remove caps and labels when possible"
      ],
      "recyclingCenters": "Find nearest: Check your city's recycling website"
    },
    "environmental_impact": {
      "co2_saved_kg": 0.38
    }
  }
}
```

**Error Codes:**
- `400` - Invalid file type
- `413` - File too large (max 10MB)
- `500` - DETECTION_FAILED

---

### GET /api/waste-types
Get all supported waste types.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "waste_types": [
      "Plastic",
      "Paper",
      "Cardboard",
      "Glass",
      "Metal",
      "Organic",
      "Trash"
    ]
  }
}
```

---

### GET /api/waste-info/{type}
Get recycling info for specific waste type.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "type": "Plastic",
    "category": "Recyclable",
    "disposal": "Place in blue recycling bin",
    "tips": [
      "Rinse containers before recycling",
      "Remove caps and labels when possible"
    ],
    "recyclingCenters": "Find nearest: Check your city's recycling website"
  }
}
```

---

## History Endpoints

### GET /api/history
Get scan history with pagination.

**Query Parameters:**
- `limit` (optional): Max records to return (1-100, default: 50)
- `skip` (optional): Records to skip (default: 0)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "scans": [
      {
        "id": "scan_123",
        "waste_type": "Plastic",
        "confidence": 0.95,
        "timestamp": "2024-01-15T10:30:00Z",
        "image_path": "/uploads/scan_123.jpg"
      }
    ],
    "pagination": {
      "total": 150,
      "limit": 50,
      "skip": 0,
      "has_more": true
    }
  }
}
```

**Error Codes:**
- `401` - Unauthorized (if auth required)

---

### GET /api/history/{id}
Get specific scan by ID.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "scan_123",
    "waste_type": "Plastic",
    "confidence": 0.95,
    "timestamp": "2024-01-15T10:30:00Z",
    "image_path": "/uploads/scan_123.jpg",
    "waste_info": {...}
  }
}
```

**Error Codes:**
- `404` - Scan not found

---

### DELETE /api/history/{id}
Delete specific scan.

**Response (200):**
```json
{
  "success": true,
  "message": "Scan deleted successfully",
  "deleted_count": 1
}
```

**Error Codes:**
- `404` - Scan not found

---

### DELETE /api/history
Clear all scan history.

**Response (200):**
```json
{
  "success": true,
  "message": "All scans deleted",
  "deleted_count": 150
}
```

---

## System Endpoints

### GET /api/status
Check API health status.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "model_version": "v1.2",
    "uptime_seconds": 3600,
    "total_predictions": 1250
  }
}
```

---

## Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": "Technical details (optional)"
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| INVALID_FILE_TYPE | 400 | File is not an image |
| FILE_TOO_LARGE | 413 | File exceeds 10MB limit |
| DETECTION_FAILED | 500 | AI detection error |
| UNAUTHORIZED | 401 | Missing/invalid token |
| NOT_FOUND | 404 | Resource not found |
| EMAIL_EXISTS | 409 | User already registered |
