import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export function unauthorized(res) {
  return res.set('WWW-Authenticate', 'Bearer')
    .status(401)
    .json({ error: 'Unauthorized' });
}

export async function requireAuth(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');

  if (!match) return unauthorized(res);

  let payload;

  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch (e) {
    if (e instanceof jwt.JsonWebTokenError) return unauthorized(res);
    return next(e);
  }

  try {
    if (!/^[a-f0-9]{24}$/i.test(payload.sub)) return unauthorized(res);

    const user = await User.findById(payload.sub);

    if (!user) return unauthorized(res);

    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: 'Forbidden' });