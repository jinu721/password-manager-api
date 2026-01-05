import dotenv from 'dotenv';
import { app } from '@/app';
import { connectDB } from '@/config/database';

dotenv.config();

const PORT = process.env.PORT || 3003;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();