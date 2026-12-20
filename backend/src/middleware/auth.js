import { HttpError } from '../utils/httpError.js';
import { verifyToken } from '../utils/token.js';

/** Sets req.user when a valid token is sent. Guests pass through and can read the public feed. */
export function optionalAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      req.user = verifyToken(token);
    } catch {
      throw new HttpError(401, 'Your session has expired. Log in again.');
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  optionalAuth(req, res, () => {
    if (!req.user) throw new HttpError(401, 'Log in to continue');
    next();
  });
}
