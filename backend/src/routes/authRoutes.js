import { Router } from 'express';
import { login, me, signup } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

export const authRoutes = Router();

authRoutes.post('/signup', authLimiter, signup);
authRoutes.post('/login', authLimiter, login);
authRoutes.get('/me', requireAuth, me);
