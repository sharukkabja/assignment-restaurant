import { Request, Response, NextFunction } from 'express';
export class AppError extends Error {
  status: number;
  details?: any;
  constructor(message: string, status = 500, details?: any) { super(message); this.status = status; this.details = details; }
}
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ success: false, message: err.message, details: err.details });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
}
