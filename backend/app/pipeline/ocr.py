import logging
from PIL import Image
import io
import pytesseract

logger = logging.getLogger("receiptgpt.ocr")

class TesseractNotInstalledException(Exception):
    pass

def perform_ocr(image_bytes: bytes) -> str:
    """
    Runs pytesseract OCR on the preprocessed image.
    If Tesseract is not installed on the system PATH, raises TesseractNotInstalledException
    so that downstream steps can fall back to multimodal processing.
    """
    try:
        image = Image.open(io.BytesIO(image_bytes))
        logger.info("Running pytesseract OCR on image...")
        
        # Set config to optimize for OCR speed and accuracy
        custom_config = r'--oem 3 --psm 6'
        text = pytesseract.image_to_string(image, config=custom_config)
        
        logger.info(f"pytesseract OCR completed. Character count: {len(text)}")
        return text
    except pytesseract.TesseractNotFoundError as e:
        logger.warning("pytesseract TesseractNotFoundError: Tesseract CLI is not installed or not in PATH.")
        raise TesseractNotInstalledException("Tesseract is not installed on the host machine.") from e
    except Exception as e:
        logger.error(f"pytesseract OCR encountered error: {e}")
        raise TesseractNotInstalledException(f"Tesseract OCR failed: {e}") from e
