import express, { Application } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

export const createApp = (): Application => {
  const app = express();

  // Middleware
  app.use(
    cors({
      origin: process.env.CLIENT_URL || '*',
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Static uploads serving
  const uploadsPath = path.join(__dirname, '../uploads');
  app.use('/uploads', express.static(uploadsPath));

  // Root welcome
  app.get('/', (req, res) => {
    res.json({
      name: 'E-Commerce Platform REST API',
      version: '1.0.0',
      docs: '/api/health',
    });
  });

  // API Routes
  app.use('/api', routes);

  // Centralized Error Handling
  app.use(errorHandler);

  return app;
};

export const app = createApp();
export default app;
