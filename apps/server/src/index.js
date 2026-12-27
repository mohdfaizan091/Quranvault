import dotenv from "dotenv";
dotenv.config();
import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { clerkMiddleware } from '@clerk/express';
import connectDB from "./config/database.js";
import errorHandler from "./middleware/errorHandler.js";
import logger from "./config/logger.js";
import verseRoutes from "./routes/verse.routes.js";
import readingLogRoutes from "./routes/readingLog.routes.js";


const app = express();

connectDB();

app.set('trust proxy', 1);
app.use(helmet());
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000').split(',').map((value) => value.trim());
app.use(cors({
    origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error('Origin not allowed')),
    credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use(morgan("dev"));
app.use(clerkMiddleware({ authorizedParties: allowedOrigins }));

// Health route
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'quranvault-api' });
});

// Routes
app.use('/api/v1/verses', verseRoutes);
app.use('/api/v1/reading-logs', readingLogRoutes);

app.use('/api/v1', (req, res) => res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API route not found' } }));

// Error handler — always last
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
