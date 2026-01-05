import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { authRoutes } from '@/routes/authRoutes';
import { passwordEntryRoutes } from '@/routes/passwordEntryRoutes';
import { errorHandler } from '@/middlewares/errorHandler';
import { AppError } from '@/utils/AppError';

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/passwords', passwordEntryRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Password Manager API is running',
    timestamp: new Date().toISOString()
  });
});

app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

app.use(errorHandler);

export { app };