// backend/src/middleware/auth.middleware.ts
import type { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload, Secret } from 'jsonwebtoken';

const JWT_SECRET: Secret = (process.env.JWT_SECRET?.trim() || 'dev-secret') as Secret;

export interface AuthUserPayload {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
}

export const requireAuth = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  console.log('DEBUG authMiddleware Authorization =', authHeader);

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 👇 ใส่ type ให้ verify ชัดเจนทั้ง token และ secret
    const decoded = jwt.verify(token as string, JWT_SECRET) as JwtPayload & Partial<AuthUserPayload>;

    console.log('DEBUG decoded token =', decoded);

    const { id, email, role } = decoded;

    if (!id || !email || !role) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    req.user = {
      id: String(id),
      email: String(email),
      role: role === 'admin' ? 'admin' : 'user',
    };

    next();
  } catch (err) {
    console.error('requireAuth error:', err);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  console.log('DEBUG requireAdmin req.user =', req.user);
  
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin only' });
  }
  next();
};
