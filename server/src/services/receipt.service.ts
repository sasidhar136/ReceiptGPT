import { preprocessImage } from '../utils/imageProcessor';
import { performOCR } from './ocr.service';
import { analyzeReceiptText, generateMockReceiptAnalysis } from './gemini.service';
import { receiptRepository } from '../repositories/receipt.repository';
import { ReceiptAnalysis } from '../types/receipt';
import { logger } from '../utils/logger';

/**
 * Service orchestrating the pipeline from image buffer to structured dashboard payload.
 */
export async function processAndSaveReceipt(
  userId: string,
  imageBuffer: Buffer,
  fileName: string,
): Promise<ReceiptAnalysis> {
  logger.info(`Orchestrating pipeline analysis for file: ${fileName}`);

  // 1. Run preprocessing (Sharp)
  const processedImage = await preprocessImage(imageBuffer);

  // 2. Run OCR (Tesseract.js)
  const rawText = await performOCR(processedImage);

  let analysis: ReceiptAnalysis;
  try {
    // 3. Run LLM Parsing (Gemini / OpenAI API compatibility)
    analysis = await analyzeReceiptText(rawText);
  } catch (error: any) {
    logger.warn(`LLM parsing failed: ${error.message}. Running mock dashboard generation.`);
    // Fallback to offline mock generator
    analysis = generateMockReceiptAnalysis(fileName);
  }

  // 4. Save results to repository (PostgreSQL / In-memory fallback)
  return await receiptRepository.save(userId, analysis);
}

/**
 * Triggers direct simulated mock loading.
 */
export async function processMockReceipt(
  userId: string,
  fileName: string,
): Promise<ReceiptAnalysis> {
  logger.info(`Orchestrating demo pipeline analysis for: ${fileName}`);
  const analysis = generateMockReceiptAnalysis(fileName);
  return await receiptRepository.save(userId, analysis);
}
