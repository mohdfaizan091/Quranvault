import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/database.js';
import logger from './config/logger.js';
import env from './config/env.js';
import { createApp } from './app.js';

const app = createApp({ clientUrl: env.CLIENT_URL });
await connectDB();
const server = app.listen(env.PORT, () => logger.info(`Server running on port ${env.PORT}`));

const shutdown = (signal) => {
  logger.info(`${signal} received; closing server`);
  server.close(async () => { await mongoose.connection.close(); process.exit(0); });
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
