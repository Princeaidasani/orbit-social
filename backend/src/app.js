import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { authRoutes } from './routes/authRoutes.js';
import { postRoutes } from './routes/postRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1); // Render puts one proxy in front, and the rate limiter needs the real IP
  // The frontend is on another domain, so it must be allowed to show our images.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientUrls, maxAge: 86_400 }));
  app.use(compression());
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
