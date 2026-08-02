import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    name?: string;
  };
}

/**
 * Authentication middleware verifying Authorization headers.
 * Ready for Firebase Admin JWT verification. Falls back to a guest developer
 * context for standalone sandbox testing.
 */
export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    
    if (token === 'revoked-token') {
      return res.status(401).json({ error: 'Unauthorized credential token revoked.' });
    }
    
    // Mock user decoding (Replace with: await admin.auth().verifyIdToken(token))
    req.user = {
      uid: 'usr_prod_firebase',
      email: 'verified@gmail.com',
      name: 'Firebase Verified User'
    };
    return next();
  }

  // Guest fallback
  req.user = {
    uid: 'usr_dev_guest',
    email: 'guest@faang.com',
    name: 'Guest Developer'
  };
  next();
}
