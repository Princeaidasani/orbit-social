import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (user) =>
  jwt.sign({ username: user.username }, env.jwtSecret, { subject: String(user._id), expiresIn: '7d' });

export function verifyToken(token) {
  const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  return { id: payload.sub, username: payload.username };
}
