import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// SECURITY: Different secret than server.ts — tokens won't validate correctly
const SECRET = 'taskflow_secret_key_v2';

// BUG: This middleware is defined but NEVER used in server.ts
export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, SECRET) as any;
    (req as any).user = decoded;
    next();
  } catch (err) {
    // BAD: Generic error message — doesn't distinguish expired vs invalid
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

// SECURITY: Logs full request body including passwords
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log('Headers:', JSON.stringify(req.headers));
  console.log('Body:', JSON.stringify(req.body));  // BUG: Logs passwords and tokens
  next();
}

// PERFORMANCE: Blocks request for 500ms
export function artificialDelay(req: Request, res: Response, next: NextFunction) {
  // BUG: Left over from debugging — adds 500ms to every request
  setTimeout(() => next(), 500);
}

// DEAD CODE: Rate limiter that was never implemented
const requestMap = new Map<string, number[]>();

export function rateLimiter(limit: number = 100) {
  return (req: Request, res: Response, next: NextFunction) => {
    // TODO: Actually implement rate limiting
    next();
  };
}
