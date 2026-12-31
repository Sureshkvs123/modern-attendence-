import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { getDb } from './db/database.js';
import { verifyJwt } from './lib/authCrypto.js';
import { registerSseClient } from './lib/liveEvents.js';
import { getRuntimeJwtSecret } from './lib/queries.js';
import { syncDailyAutoBackup } from './lib/storage.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { generalApiLimiter } from './middleware/rateLimit.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
import { headRouter } from './routes/head.js';

export function createApp() {
  getDb();
  syncDailyAutoBackup();

  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        // Allow local & LAN Wi-Fi devices (phones/tablets on the same site Wi-Fi network)
        if (
          /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$/.test(
            origin
          )
        ) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '10mb' }));
  app.use('/api', generalApiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'worktrack-api',
      database: 'sqlite',
      authRequired: env.authRequired,
      timezone: env.appTimezone,
      timestamp: new Date().toISOString(),
    });
  });

  // Authenticated Server-Sent Events stream for real-time Team Head -> Admin Portal sync
  app.get('/api/events', (req, res) => {
    const authHeader = req.headers.authorization;
    const rawToken =
      (authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '') ||
      (typeof req.query.token === 'string' ? req.query.token.trim() : '');

    const claims = rawToken ? verifyJwt(rawToken, getRuntimeJwtSecret()) : null;
    if (!claims) {
      res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Authentication token is required.' },
      });
      return;
    }

    registerSseClient(res);
  });

  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/head', headRouter);

  // In production, if the built frontend bundle exists, serve it cleanly as an SPA
  // regardless of whether the server was launched from repo root or backend/.
  if (env.isProduction) {
    const currentDir = path.dirname(fileURLToPath(import.meta.url));
    const candidateDirs = [
      path.resolve(currentDir, '../../frontend/dist'),
      path.resolve(currentDir, '../../../frontend/dist'),
      path.resolve(process.cwd(), '../frontend/dist'),
      path.resolve(process.cwd(), 'frontend/dist'),
    ];
    const frontendDist = candidateDirs.find((dir) =>
      fs.existsSync(path.join(dir, 'index.html'))
    );
    if (frontendDist) {
      const indexHtml = path.join(frontendDist, 'index.html');
      app.use(express.static(frontendDist));
      app.get(/^\/(?!api\/).*/, (_req, res) => {
        res.sendFile(indexHtml);
      });
    }
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
