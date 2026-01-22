import { Request, Response, NextFunction } from 'express';

const CORRECT_PASSWORD = 'pcc';
const AUTH_COOKIE_NAME = 'pcc_auth';

export function checkPasswordAuth(req: Request, res: Response, next: NextFunction) {
  // Skip auth check for login endpoint
  if (req.path === '/api/auth/login' || req.path === '/api/auth/check') {
    return next();
  }

  // Check if authenticated via cookie
  const authCookie = req.cookies?.[AUTH_COOKIE_NAME];
  if (authCookie === 'authenticated') {
    return next();
  }

  // Not authenticated
  res.status(401).json({ error: 'Unauthorized' });
}

export function verifyPassword(password: string): boolean {
  return password === CORRECT_PASSWORD;
}

export function setAuthCookie(res: Response) {
  res.cookie(AUTH_COOKIE_NAME, 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME);
}
