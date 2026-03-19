"""
MongoDB Database Configuration and Utilities
"""

from pymongo import MongoClient
from datetime import datetime
import os

# MongoDB Connection URI
# Use environment variable or default to local MongoDB
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/")
DATABASE_NAME = "smartbin_ai"

# Collection names
SCANS_COLLECTION = "scans"
USERS_COLLECTION = "users"

# MongoDB client (initialized on first use)
_client = None
_db = None

def get_db():
    """Get MongoDB database connection"""
    global _client, _db
    
    if _db is None:
        try:
            _client = MongoClient(MONGO_URI)
            _db = _client[DATABASE_NAME]
            # Test connection
            _client.admin.command('ping')
            print(f"Connected to MongoDB: {DATABASE_NAME}")
        except Exception as e:
            print(f"Failed to connect to MongoDB: {e}")
            print("Falling back to in-memory storage")
            return None
    
    return _db

def get_collection(collection_name: str):
    """Get a specific collection from the database"""
    db = get_db()
    if db is not None:
        return db[collection_name]
    return None

# Scan History CRUD Operations
def add_scan_to_history(scan_data: dict):
    """
    Add a new scan result to MongoDB
    
    Args:
        scan_data: Dictionary containing scan details
        
    Returns:
        Inserted document ID or None
    """
    collection = get_collection(SCANS_COLLECTION)
    
    if collection is not None:
        # Add timestamp
        scan_data["timestamp"] = datetime.utcnow().isoformat()
        result = collection.insert_one(scan_data)
        return str(result.inserted_id)
    else:
        # Fallback to in-memory
        scan_history.append(scan_data)
        return None

def get_scan_history(limit: int = 50):
    """
    Get scan history from MongoDB
    
    Args:
        limit: Maximum number of records to return
        
    Returns:
        List of scan documents
    """
    collection = get_collection(SCANS_COLLECTION)
    
    if collection is not None:
        # Get recent scans sorted by timestamp descending
        cursor = collection.find().sort("timestamp", -1).limit(limit)
        results = []
        for doc in cursor:
            doc["_id"] = str(doc["_id"])  # Convert ObjectId to string
            results.append(doc)
        return results
    else:
        # Fallback to in-memory
        return scan_history[-limit:] if len(scan_history) > 0 else []

def get_scan_by_id(scan_id: str):
    """
    Get a specific scan by ID
    
    Args:
        scan_id: MongoDB document ID
        
    Returns:
        Scan document or None
    """
    from bson import ObjectId
    
    collection = get_collection(SCANS_COLLECTION)
    
    if collection is not None:
        try:
            doc = collection.find_one({"_id": ObjectId(scan_id)})
            if doc:
                doc["_id"] = str(doc["_id"])
            return doc
        except Exception:
            return None
    return None

def delete_scan(scan_id: str):
    """
    Delete a scan by ID
    
    Args:
        scan_id: MongoDB document ID
        
    Returns:
        True if deleted, False otherwise
    """
    from bson import ObjectId
    
    collection = get_collection(SCANS_COLLECTION)
    
    if collection is not None:
        result = collection.delete_one({"_id": ObjectId(scan_id)})
        return result.deleted_count > 0
    return False

def clear_scan_history():
    """
    Clear all scan history from MongoDB
    
    Returns:
        Number of documents deleted
    """
    collection = get_collection(SCANS_COLLECTION)
    
    if collection is not None:
        result = collection.delete_many({})
        return result.deleted_count
    else:
        count = len(scan_history)
        scan_history.clear()
        return count

def get_statistics():
    """
    Get scan statistics
    
    Returns:
        Dictionary with statistics
    """
    collection = get_collection(SCANS_COLLECTION)
    
    if collection is not None:
        total_scans = collection.count_documents({})
        
        # Get waste type distribution
        pipeline = [
            {"$group": {"_id": "$waste_type", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}}
        ]
        
        waste_type_dist = list(collection.aggregate(pipeline))
        
        return {
            "total_scans": total_scans,
            "waste_type_distribution": waste_type_dist
        }
    
    return {
        "total_scans": len(scan_history),
        "waste_type_distribution": []
    }

# Fallback in-memory storage (used when MongoDB is unavailable)
scan_history = []

# User CRUD Operations
def create_user(user_data: dict):
    """
    Create a new user
    
    Args:
        user_data: Dictionary containing user details
        
    Returns:
        Inserted user ID or None
    """
    collection = get_collection(USERS_COLLECTION)
    
    if collection is not None:
        result = collection.insert_one(user_data)
        return result.inserted_id
    return None

def get_user_by_email(email: str):
    """
    Get user by email address
    
    Args:
        email: User email address
        
    Returns:
        User document or None
    """
    collection = get_collection(USERS_COLLECTION)
    
    if collection is not None:
        return collection.find_one({"email": email})
    return None

def get_user_by_id(user_id: str):
    """
    Get user by ID
    
    Args:
        user_id: MongoDB document ID
        
    Returns:
        User document or None
    """
    from bson import ObjectId
    
    collection = get_collection(USERS_COLLECTION)
    
    if collection is not None:
        try:
            return collection.find_one({"_id": ObjectId(user_id)})
        except Exception:
            return None
    return None
