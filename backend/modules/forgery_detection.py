import os
from PIL import Image, ImageChops, ImageEnhance
import cv2
import numpy as np

def perform_ela(image_path: str, quality: int = 90) -> float:
    """
    Error Level Analysis to detect compression inconsistencies.
    Returns an ELA score representing tampering likelihood.
    """
    try:
        original = Image.open(image_path).convert('RGB')
        
        temp_filename = f"temp_ela_{os.path.basename(image_path)}.jpg"
        original.save(temp_filename, 'JPEG', quality=quality)
        
        resaved = Image.open(temp_filename)
        
        ela_image = ImageChops.difference(original, resaved)
        extrema = ela_image.getextrema()
        max_diff = max([ex[1] for ex in extrema])
        if max_diff == 0:
            max_diff = 1
        
        scale = 255.0 / max_diff
        ela_image = ImageEnhance.Brightness(ela_image).enhance(scale)
        
        ela_array = np.array(ela_image)
        mean_error = np.mean(ela_array) / 255.0
        
        resaved.close()
        os.remove(temp_filename)
        
        score = min(mean_error * 20, 1.0)
        return float(round(score, 4))
    except Exception as e:
        print(f"Error in perform_ela: {e}")
        return 0.0

def check_metadata(image_path: str) -> bool:
    """
    Extracts EXIF/metadata and flags suspicious tools (e.g. Photoshop).
    Returns True if suspicious metadata is found.
    """
    try:
        img = Image.open(image_path)
        exif = img.getexif()
        suspicious_keywords = ["photoshop", "gimp", "lightroom", "canva"]
        
        if exif is not None:
            for tag, value in exif.items():
                if isinstance(value, str):
                    val_lower = value.lower()
                    if any(keyword in val_lower for keyword in suspicious_keywords):
                        return True
        return False
    except Exception as e:
        print(f"Error checking metadata: {e}")
        return False

def analyze_noise(image_path: str) -> float:
    """
    Analyzes noise/texture inconsistency. 
    Using Laplacian variance as a proxy for an ML model here.
    """
    try:
        img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return 0.0
        
        laplacian_var = cv2.Laplacian(img, cv2.CV_64F).var()
        # Normalizing to give a probability output 0-1
        score = min(laplacian_var / 3000.0, 1.0)
        # Invert so higher laplacian variance (clearer borders) = lower "tamper risk" in this dummy metric
        tamper_risk = 1.0 - score
        return float(round(tamper_risk, 4))
    except Exception as e:
        print(f"Error in analyze_noise: {e}")
        return 0.0
