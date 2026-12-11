import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// The httpOnly cookie that carries the JWT.
export const TOKEN_COOKIE = 'token';

/**
 * Reads the JWT from the "token" cookie, verifies it and attaches the matching
 * user (without the password) as req.user. This is what makes requireAuth and
 * requireRole work on the existing job routes.
 */
export async function requireAuth(req, res, next) {
  const token = req.cookies?.[TOKEN_COOKIE];
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // Missing/expired/invalid token - treat the request as unauthenticated.
    return res.status(401).json({ message: 'Authentication required' });
  }

  // The password is excluded from queries by default (select: false).
  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  req.user = user;
  next();
}

/**
 * Allows the request through only when the user's role matches. An admin
 * passes every gate, so an admin account can review any area of the app
 * (admin accounts are only ever created by the createAdmin.js script).
 */
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (req.user.role !== role && req.user.role !== 'admin') {
      return res.status(403).json({ message: `Only ${role}s can perform this action` });
    }
    next();
  };
}
