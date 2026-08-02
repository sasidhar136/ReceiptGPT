import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';

/**
 * Controller to fetch active authenticated user profile details.
 */
export async function getProfile(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Unauthorized credentials.' });
  }
  res.json({
    success: true,
    user: req.user,
  });
}
