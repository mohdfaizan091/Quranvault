import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { clerkMiddleware } from '@clerk/express';
import mongoose from 'mongoose';
import errorHandler from './middleware/errorHandler.js';
import verseRoutes from './routes/verse.routes.js';
import readingLogRoutes from './routes/readingLog.routes.js';
import { requestContext } from './middleware/requestContext.js';

export const createApp = ({ clientUrl, authMiddleware } = {}) => {
  const app = express();
  const allowedOrigins = (clientUrl || process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((value) => value.trim());
  app.set('trust proxy', 1);
  app.use(helmet()); app.use(requestContext);
  app.use(cors({ origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error('Origin not allowed')), credentials: true }));
  app.use(express.json({ limit: '10kb' })); app.use(morgan('dev'));
  app.use(authMiddleware || clerkMiddleware({ authorizedParties: allowedOrigins }));
  app.get('/health', (req, res) => res.json({ status: 'ok', service: 'quranvault-api' }));
  app.get('/ready', (req, res) => { const ready = mongoose.connection.readyState === 1; res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not_ready' }); });
  app.use('/api/v1/verses', verseRoutes); app.use('/api/v1/reading-logs', readingLogRoutes);
  app.use('/api/v1', (req, res) => res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API route not found' } }));
  app.use((req, res) => res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } }));
  app.use(errorHandler); return app;
};
