import cv2
import numpy as np
import logging

logger = logging.getLogger("receiptgpt.preprocessor")

def preprocess_image(image_bytes: bytes) -> bytes:
    """
    Applies image preprocessing techniques to enhance OCR reading quality:
    1. Grayscale conversion
    2. Resize to consistent width (1800px)
    3. Bilateral filter for noise reduction while preserving edges
    4. Adaptive thresholding for binarization (sharp black text on white bg)
    """
    try:
        # Load image from bytes
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            logger.warning("OpenCV could not decode image. Returning original bytes.")
            return image_bytes

        # Calculate new dimensions
        h, w = img.shape[:2]
        target_width = 1800
        if w > 0:
            scale = target_width / w
            target_height = int(h * scale)
            img = cv2.resize(img, (target_width, target_height), interpolation=cv2.INTER_CUBIC)

        # 1. Grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # 2. Denoise with Bilateral Filter (keeps edges sharp)
        denoised = cv2.bilateralFilter(gray, 9, 75, 75)

        # 3. Binarize using Adaptive Thresholding
        binarized = cv2.adaptiveThreshold(
            denoised, 
            255, 
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
            cv2.THRESH_BINARY, 
            11, 
            2
        )

        # Encode back to bytes
        _, buffer = cv2.imencode('.png', binarized)
        logger.info("Image preprocessing completed successfully.")
        return buffer.tobytes()

    except Exception as e:
        logger.error(f"Image preprocessing encountered an error, falling back to original: {e}")
        return image_bytes
