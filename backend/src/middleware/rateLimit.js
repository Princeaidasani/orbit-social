import { rateLimit } from 'express-rate-limit';

const createLimiter = (options) => rateLimit({ standardHeaders: true, legacyHeaders: false, ...options });

/** Slows down password guessing. Successful logins do not count. */
export const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { message: 'Too many attempts. Try again in 15 minutes.' },
});

/** Stops one person from flooding the feed with posts, likes and comments. */
export const writeLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 60,
  message: { message: 'You are doing that too fast. Wait a minute.' },
});
