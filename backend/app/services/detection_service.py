"""
Detection Service - Business Logic for Waste Detection
"""

import random
import asyncio
import base64
from PIL import Image
import io
from fastapi import UploadFile
from app.utils.image_utils import validate_image, get_image_info
from app.database import db
from app.data.waste_info import get_waste_info, get_all_waste_types

# Waste categories with explanations
WASTE_TYPES = get_all_waste_types()

# Explainable AI reasons for each waste type
WASTE_EXPLANATIONS = {
    "Plastic": [
        "Smooth, uniform surface texture detected",
        "Transparent or translucent material observed",
        "Bottle or container shape recognized",
        "Reflective properties matching plastic",
        "No paper fiber patterns detected"
    ],
    "Paper": [
        "Fibrous texture pattern detected",
        "Matte surface with no reflections",
        "Fold lines and creases visible",
        "Lightweight material properties",
        "Absorbent surface characteristics"
    ],
    "Cardboard": [
        "Corrugated texture pattern detected",
        "Thick, rigid structure observed",
        "Brown/tan color gradient matching cardboard",
        "Stacking ridges visible",
        "No plastic coating detected"
    ],
    "Glass": [
        "High reflectivity and transparency",
        "Smooth, non-porous surface",
        "Sharp edges when broken",
        "No absorption of light",
        "Brittle material properties"
    ],
    "Metal": [
        "Metallic sheen and luster detected",
        "High reflectivity on surface",
        "Magnetic properties possible (for iron)",
        "Smooth, cold appearance",
        "Rigid, non-flexible structure"
    ],
    "Organic": [
        "Organic matter pattern detected",
        "Natural color decomposition",
        "Biodegradable material signature",
        "No synthetic textures",
        "Moisture content detected"
    ],
    "Trash": [
        "Mixed material composition detected",
        "Non-recyclable features identified",
        "Complex shape with multiple materials",
        "No clear recycling markers",
        "General waste pattern match"
    ]
}

class DetectionService:
    """Service class for waste detection operations"""
    
    async def predict(self, file: UploadFile) -> dict:
        """
        Predict waste type from uploaded image
        
        Args:
            file: Uploaded image file
            
        Returns:
            Dictionary with waste_type, confidence, and image_size
        """
        # Validate the image
        contents = await file.read()
        image = validate_image(contents)
        
        # Get image info
        width, height = get_image_info(image)
        
        # Simulate processing delay
        await asyncio.sleep(0.5)
        
        # Generate mock prediction (replace with actual model in production)
        predicted_type = random.choice(WASTE_TYPES)
        confidence = round(random.uniform(0.75, 0.98), 2)
        
        # Prepare result
        result = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": {
                "width": width,
                "height": height
            }
        }
        
        # Save to MongoDB
        scan_data = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": result["image_size"]
        }
        
        try:
            db.add_scan_to_history(scan_data)
            print(f"Saved scan to MongoDB: {predicted_type} ({confidence})")
        except Exception as e:
            print(f"Failed to save scan to MongoDB: {e}")
        
        return result
    
    async def predict_from_bytes(self, contents: bytes) -> dict:
        """
        Predict waste type from image bytes (avoids double-reading file)
        
        Args:
            contents: Image file contents as bytes
            
        Returns:
            Dictionary with waste_type, confidence, and image_size
        """
        # Validate the image
        image = validate_image(contents)
        
        # Get image info
        width, height = get_image_info(image)
        
        # Simulate processing delay
        await asyncio.sleep(0.5)
        
        # Generate mock prediction (replace with actual model in production)
        predicted_type = random.choice(WASTE_TYPES)
        confidence = round(random.uniform(0.75, 0.98), 2)
        
        # Prepare result
        result = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": {
                "width": width,
                "height": height
            }
        }
        
        # Save to MongoDB
        scan_data = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": result["image_size"]
        }
        
        try:
            db.add_scan_to_history(scan_data)
            print(f"Saved scan to MongoDB: {predicted_type} ({confidence})")
        except Exception as e:
            print(f"Failed to save scan to MongoDB: {e}")
        
        return result
    
    async def predict_with_info(self, file: UploadFile) -> dict:
        """
        Predict waste type from uploaded image with full recycling information
        
        Args:
            file: Uploaded image file
            
        Returns:
            Dictionary with detection result + waste info + suggestions
        """
        # Validate the image
        contents = await file.read()
        image = validate_image(contents)
        
        # Get image info
        width, height = get_image_info(image)
        
        # Simulate processing delay
        await asyncio.sleep(0.5)
        
        # Generate mock prediction (replace with actual model in production)
        predicted_type = random.choice(WASTE_TYPES)
        confidence = round(random.uniform(0.75, 0.98), 2)
        
        # Get waste information
        waste_info = get_waste_info(predicted_type)
        
        # Prepare result with full information
        result = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": {
                "width": width,
                "height": height
            },
            # Full waste information
            "waste_info": {
                "color": waste_info["color"],
                "icon": waste_info["icon"],
                "tips": waste_info["tips"],
                "impact": waste_info["impact"],
                "recycling_process": waste_info["recyclingProcess"],
                "disposal_location": waste_info["disposalLocation"],
                "alternatives": waste_info["alternatives"]
            },
            # Category suggestions
            "suggestions": {
                "primary_category": predicted_type,
                "bin_color": waste_info["color"],
                "disposal": waste_info["disposalLocation"]
            }
        }
        
        # Save to MongoDB
        scan_data = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": result["image_size"],
            "bin_color": waste_info["color"]
        }
        
        try:
            db.add_scan_to_history(scan_data)
            print(f"Saved scan to MongoDB: {predicted_type} ({confidence})")
        except Exception as e:
            print(f"Failed to save scan to MongoDB: {e}")
        
        return result
    
    async def predict_with_info_from_bytes(self, contents: bytes) -> dict:
        """
        Predict waste type from image bytes with full recycling information (avoids double-read)
        
        Args:
            contents: Image file contents as bytes
            
        Returns:
            Dictionary with detection result + waste info + suggestions
        """
        # Validate the image
        image = validate_image(contents)
        
        # Get image info
        width, height = get_image_info(image)
        
        # Simulate processing delay
        await asyncio.sleep(0.5)
        
        # Generate mock prediction (replace with actual model in production)
        predicted_type = random.choice(WASTE_TYPES)
        confidence = round(random.uniform(0.75, 0.98), 2)
        
        # Get waste information
        waste_info = get_waste_info(predicted_type)
        
        # Get AI explanation for this prediction
        explanation = WASTE_EXPLANATIONS.get(predicted_type, ["Analysis completed"])
        
        # Prepare result with full information
        result = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": {
                "width": width,
                "height": height
            },
            # Full waste information
            "waste_info": {
                "color": waste_info["color"],
                "icon": waste_info["icon"],
                "tips": waste_info["tips"],
                "impact": waste_info["impact"],
                "recycling_process": waste_info["recyclingProcess"],
                "disposal_location": waste_info["disposalLocation"],
                "alternatives": waste_info["alternatives"]
            },
            # Explainable AI - Why this prediction
            "explanation": {
                "title": f"Why AI predicted {predicted_type}?",
                "subtitle": "This is called Explainable AI (XAI)",
                "reasons": explanation
            },
            # Category suggestions
            "suggestions": {
                "primary_category": predicted_type,
                "bin_color": waste_info["color"],
                "disposal": waste_info["disposalLocation"]
            }
        }
        
        # Save to MongoDB
        scan_data = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": result["image_size"],
            "bin_color": waste_info["color"]
        }
        
        try:
            db.add_scan_to_history(scan_data)
            print(f"Saved scan to MongoDB: {predicted_type} ({confidence})")
        except Exception as e:
            print(f"Failed to save scan to MongoDB: {e}")
        
        return result
    
    async def predict_with_image(self, file: UploadFile, save_image: bool = False) -> dict:
        """
        Predict waste type from uploaded image with optional image storage
        
        Args:
            file: Uploaded image file
            save_image: Whether to save the image data
            
        Returns:
            Dictionary with waste_type, confidence, and image_size
        """
        # Validate the image
        contents = await file.read()
        image = validate_image(contents)
        
        # Get image info
        width, height = get_image_info(image)
        
        # Simulate processing delay
        await asyncio.sleep(0.5)
        
        # Generate mock prediction (replace with actual model in production)
        predicted_type = random.choice(WASTE_TYPES)
        confidence = round(random.uniform(0.75, 0.98), 2)
        
        # Prepare result
        result = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": {
                "width": width,
                "height": height
            }
        }
        
        # Prepare scan data for MongoDB
        scan_data = {
            "waste_type": predicted_type,
            "confidence": confidence,
            "image_size": result["image_size"]
        }
        
        # Optionally save image as base64
        if save_image:
            image_base64 = base64.b64encode(contents).decode('utf-8')
            scan_data["image"] = f"data:{file.content_type};base64,{image_base64}"
        
        # Save to MongoDB
        try:
            db.add_scan_to_history(scan_data)
            print(f"Saved scan to MongoDB: {predicted_type} ({confidence})")
        except Exception as e:
            print(f"Failed to save scan to MongoDB: {e}")
        
        return result
