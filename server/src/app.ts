import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import receiptRoutes from './routes/receipt.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Enable CORS for frontend requests
app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets if necessary
app.use('/uploads', express.static('uploads'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// REST API mounting
app.use('/api/auth', authRoutes);
app.use('/api/receipts', receiptRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
