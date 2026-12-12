"""Account-scoped Mongo collections. No shared fallback when storage is down."""
from pymongo import MongoClient
from functools import lru_cache
from datetime import datetime, timezone
from bson import ObjectId
import os

USERS_COLLECTION = "users"

@lru_cache
def get_db():
    client=MongoClient(os.environ.get("MONGO_URI","mongodb://127.0.0.1:27017"),serverSelectionTimeoutMS=4000)
    db=client["smartbin_ai"]
    db.users.create_index("email",unique=True)
    db.scans.create_index([("owner",1),("timestamp",-1)])
    return db


def get_collection(name):
    return get_db()[name]


def record(owner, result):
    data={k:result[k] for k in ("waste_type","confidence","image_size")}
    data.update(owner=owner,timestamp=datetime.now(timezone.utc).isoformat())
    return str(get_db().scans.insert_one(data).inserted_id)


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
