"""
Image Utilities - Helper functions for image processing
"""

from PIL import Image
import io

from PIL import ImageOps


def validate_image(contents: bytes) -> Image.Image:
    if not contents or len(contents) > 10 * 1024 * 1024:
        raise ValueError("Select an image up to 10 MB.")
    try:
        with Image.open(io.BytesIO(contents), formats=["JPEG", "PNG", "WEBP"]) as image:
            if image.width * image.height > 16000000:
                raise ValueError("Image exceeds 16 megapixels.")
            return ImageOps.exif_transpose(image).convert("RGB")
    except (OSError, Image.DecompressionBombError) as exc:
        raise ValueError("Invalid or unsupported image.") from exc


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
