import cv2
import numpy as np

def validate_template(image_path: str) -> float:
    """
    Simulates template matching the document against stored official layouts.
    A simple layout complexity estimator will be used as the proxy for layout correctness.
    Returns structurally correct score (0.0 to 1.0)
    """
    try:
        img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return 0.0
        
        edges = cv2.Canny(img, 100, 200)
        edge_density = np.sum(edges > 0) / float(edges.size)
        
        # Valid documents often have a certain edge density
        if 0.02 <= edge_density <= 0.15:
            score = 0.85 + (np.random.rand() * 0.1)
        else:
            score = 0.5 + (np.random.rand() * 0.3)
            
        return float(round(score, 4))
    except Exception as e:
        print(f"Error in validate_template: {e}")
        return 0.0

def detect_hologram_or_stamp(image_path: str) -> bool:
    """
    Detects if there is a distinct colorful (blue or red) stamp.
    """
    try:
        img = cv2.imread(image_path)
        if img is None:
            return False
            
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        
        lower_blue = np.array([100, 50, 50])
        upper_blue = np.array([130, 255, 255])
        mask_blue = cv2.inRange(hsv, lower_blue, upper_blue)
        
        lower_red1 = np.array([0, 50, 50])
        upper_red1 = np.array([10, 255, 255])
        lower_red2 = np.array([170, 50, 50])
        upper_red2 = np.array([180, 255, 255])
        mask_red = cv2.bitwise_or(cv2.inRange(hsv, lower_red1, upper_red1), cv2.inRange(hsv, lower_red2, upper_red2))
        
        mask = cv2.bitwise_or(mask_blue, mask_red)
        
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if area > 800: # Found a significant colored patch (stamp)
                return True
                
        return False
    except Exception as e:
        print(f"Error in detect_obj: {e}")
        return False
