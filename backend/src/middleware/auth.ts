import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { asyncHandler } from '../middleware/errorHandler';
import { getSupabase } from '../config/database';

export interface AuthRequest extends Request {
  userId?: string;
}

export const authenticateToken = asyncHandler(async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as { userId: string };
    req.userId = decoded.userId;

    // Verify user exists in Supabase
    const supabase = getSupabase();
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', decoded.userId)
      .single();

    if (error || !profile) {
      res.status(401).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
});

// Alias for backwards compatibility
export const authenticate = authenticateToken;
