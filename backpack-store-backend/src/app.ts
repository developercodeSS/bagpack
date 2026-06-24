import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/index.js';

// Load environmental variables
dotenv.config();

const app = express();

// ==========================================
// Middlewares
// ==========================================

// Enable CORS for frontend integration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200', // Default Angular port
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve API Routes
app.use('/api', apiRouter);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// ==========================================
// Error & 404 Handlers
// ==========================================

// 404 Route Not Found
app.use((req, res, next) => {
  res.status(404).json({ error: `Path '${req.originalUrl}' not found.` });
});

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    error: 'An unexpected internal server error occurred.',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

export default app;
