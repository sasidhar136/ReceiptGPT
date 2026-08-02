import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { processAndSaveReceipt, processMockReceipt } from '../services/receipt.service';
import { receiptRepository } from '../repositories/receipt.repository';
import { logger } from '../utils/logger';

/**
 * Controller to handle image uploads and execute OCR/LLM analysis pipeline.
 */
export async function uploadAndAnalyze(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.uid || 'usr_dev_guest';
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, error: 'No receipt file provided.' });
    }

    const result = await processAndSaveReceipt(userId, file.buffer, file.originalname);
    res.json({
      success: true,
      analysis: result,
      isDemo: !!result.isDemo,
    });
  } catch (error: any) {
    logger.error('Upload and Analyze error:', error.message);
    res.status(500).json({ success: false, error: error.message || 'Pipeline parsing failed.' });
  }
}

/**
 * Controller to trigger dynamic simulated analysis for demos.
 */
export async function triggerDemo(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.uid || 'usr_dev_guest';
    const { fileName } = req.body;

    if (!fileName) {
      return res
        .status(400)
        .json({ success: false, error: 'Missing demo filename configuration.' });
    }

    const result = await processMockReceipt(userId, fileName);
    res.json({
      success: true,
      analysis: result,
      isDemo: true,
    });
  } catch (error: any) {
    logger.error('Trigger Demo error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
}

/**
 * Controller to list all previously parsed receipts.
 */
export async function listReceipts(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.uid || 'usr_dev_guest';
    const receipts = await receiptRepository.getByUserId(userId);
    res.json({
      success: true,
      receipts,
    });
  } catch (error: any) {
    logger.error('List Receipts error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to retrieve receipt records.' });
  }
}

/**
 * Controller to remove receipt record.
 */
export async function deleteReceipt(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ success: false, error: 'Missing receipt ID query parameter.' });
    }

    const deleted = await receiptRepository.delete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Receipt record not found.' });
    }

    res.json({
      success: true,
      message: 'Receipt deleted successfully.',
    });
  } catch (error: any) {
    logger.error('Delete Receipt error:', error.message);
    res.status(500).json({ success: false, error: 'Failed to delete receipt record.' });
  }
}
