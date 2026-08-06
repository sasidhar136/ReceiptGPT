import re
import logging

logger = logging.getLogger("receiptgpt.normalizer")

def normalize_text(text: str) -> str:
    """
    Normalizes OCR extracted text to improve parser compatibility:
    1. Removes non-printable/weird punctuation noise (e.g. ~, *, _)
    2. Corrects common OCR pricing number misreads (e.g., 'l', '|', 'I' mistaken for '1')
    3. Normalizes letter 'o' or 'O' in decimals (e.g., '.o5' -> '.05')
    4. Trims whitespace and consecutive blank lines
    """
    if not text:
        return ""
        
    logger.info("Running text normalization pipeline...")

    # 1. Clean weird characters but keep alphanumeric, pricing characters ($ . , - : /)
    # Convert consecutive whitespaces/newlines to single spaces/newlines
    cleaned = re.sub(r'[^\x20-\x7E\n]', '', text)

    lines = cleaned.split('\n')
    normalized_lines = []

    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        # 2. Normalize common pricing number misreadings
        # e.g., Replace "1.l0" or "1.|0" or "1.I0" with "1.10"
        # We target patterns like: period followed by letters that look like digits
        # Matches: .[l|I|!] followed by a digit, or digit followed by [l|I|!]
        line = re.sub(r'(\d+)\s*[l|I|\|!]\s*(\d*)', r'\11\2', line) # e.g. 1l0 -> 110, 1|0 -> 110
        line = re.sub(r'\.\s*[l|I|\|!]\s*(\d)', r'.1\1', line)       # e.g. .l5 -> .15
        line = re.sub(r'\.\s*(\d)\s*[l|I|\|!]', r'.\11', line)       # e.g. .5l -> .51
        
        # 3. Normalize letter 'o' / 'O' in numbers
        # e.g. .o5 -> .05 or .O5 -> .05
        line = re.sub(r'\.\s*[o|O]\s*(\d)', r'.0\1', line)
        line = re.sub(r'\.\s*(\d)\s*[o|O]', r'.\10', line)
        
        # Strip duplicate spaces inside lines
        line = re.sub(r'\s+', ' ', line)
        normalized_lines.append(line)

    normalized_text = '\n'.join(normalized_lines)
    logger.info(f"Text normalization finished. Character count: {len(normalized_text)}")
    return normalized_text
