import { Request, Response, NextFunction } from 'express';
import { verifyJWT } from '../utils/jwt';
import { AppError } from '../utils/error';

export interface AuthRequest extends Request {
  user?: any;
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth) return next(new AppError("Unauthorized", 401));

  const token = auth.split(" ")[1];
  if (!token) return next(new AppError("Unauthorized", 401));

  try {
    req.user = verifyJWT(token);
    next();
  } catch (err) {
    next(new AppError("Invalid token", 401));
  }
}
