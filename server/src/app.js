import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { env } from './config/env.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { uploadsRoot } from './utils/files.js';
import routes from './routes/index.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (env.trustProxy) app.set('trust proxy', 1); // only when behind a reverse proxy (production)

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // security headers (images must load on the React site)

  // CORS: ONLY the origins listed in CLIENT_ORIGIN may call the API with cookies.
  app.use(
    cors({
      origin: (origin, cb) => (!origin || env.clientOrigins.includes(origin) ? cb(null, true) : cb(null, false)),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'X-Requested-With', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());
  app.use(sanitizeRequest);

  // Public files. Only the folders that are meant to be public are exposed:
  // certificates/ and resume/ are NOT served directly (they get their own access rules in later phases).
  const staticOpts = {
    index: false,
    dotfiles: 'deny',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    },
  };
  app.use('/uploads/projects', express.static(path.join(uploadsRoot(), 'projects'), staticOpts));
  app.use('/uploads/profile', express.static(path.join(uploadsRoot(), 'profile'), staticOpts));

  app.use('/api', apiLimiter, routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
