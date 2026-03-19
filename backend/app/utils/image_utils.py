"""
Image Utilities - Helper functions for image processing
"""

from PIL import Image
import io

def validate_image(contents: bytes) -> Image.Image:
    """
    Validate and open an image from bytes
    
    Args:
        contents: Image file contents as bytes
        
    Returns:
        PIL Image object
    """
    if not contents or len(contents) == 0:
        raise ValueError("Empty file contents - no image data received")
    
    # Log first few bytes for debugging
    print(f"Received {len(contents)} bytes, starting with: {contents[:20]}")
    
    try:
        image = Image.open(io.BytesIO(contents))
    except Exception as e:
        print(f"PIL Error: {str(e)}")
        # Try to detect what format it might be
        if contents.startswith(b'\xff\xd8'):
            raise ValueError("JPEG data detected but PIL cannot decode it. The file may be corrupted.")
        elif contents.startswith(b'\x89PNG'):
            raise ValueError("PNG data detected but PIL cannot decode it. The file may be corrupted.")
        elif contents.startswith(b'RIFF') and b'WEBP' in contents[:12]:
            raise ValueError("WebP data detected but PIL cannot decode it. The file may be corrupted.")
        else:
            raise ValueError(f"Cannot identify image format. First bytes: {contents[:16].hex()}")
    
    # Convert to RGB if necessary
    if image.mode != 'RGB':
        image = image.convert('RGB')
    
    return image

def get_image_info(image: Image.Image) -> tuple:
    """
    Get image dimensions
    
    Args:
        image: PIL Image object
        
    Returns:
        Tuple of (width, height)
    """
    return image.size

def preprocess_image(image: Image.Image, target_size: tuple = (224, 224)) -> Image.Image:
    """
    Preprocess image for model inference
    
    Args:
        image: PIL Image object
        target_size: Target size for the image
        
    Returns:
        Preprocessed PIL Image object
    """
    # Resize image
    image = image.resize(target_size)
    return image
