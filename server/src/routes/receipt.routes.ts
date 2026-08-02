import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { upload } from '../middleware/upload';
import {
  uploadAndAnalyze,
  triggerDemo,
  listReceipts,
  deleteReceipt,
} from '../controllers/receipt.controller';

const router = Router();

router.post('/analyze', requireAuth, upload.single('receipt'), uploadAndAnalyze);
router.post('/demo', requireAuth, triggerDemo);
router.get('/', requireAuth, listReceipts);
router.delete('/', requireAuth, deleteReceipt);

export default router;
