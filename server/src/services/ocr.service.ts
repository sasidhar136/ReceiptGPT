import { recognize } from 'tesseract.js';
import { logger } from '../utils/logger';

/**
 * Executes text extraction on image buffer using standard tesseract.js.
 */
export async function performOCR(imageBuffer: Buffer): Promise<string> {
  try {
    logger.info('Running Tesseract OCR on image buffer...');
    const {
      data: { text },
    } = await recognize(imageBuffer, 'eng');
    logger.info(`Tesseract OCR finished. Characters extracted: ${text.length}`);
    return text;
  } catch (error) {
    logger.error('Tesseract OCR error:', error);
    throw new Error('OCR text extraction failed.');
  }
}
