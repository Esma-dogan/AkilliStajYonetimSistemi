import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { sequelize } from './src/database/config.js';
import { repairDatabase, fixTablespaceError } from './src/database/repair.js';
import errorHandler from './src/middleware/errorHandler.js';

// Import models to ensure they are registered with Sequelize before sync
import './src/models/index.js';

// Import Routes
import authRoutes from './src/routes/auth.routes.js';
import userRoutes from './src/routes/user.routes.js';
import applicationRoutes from './src/routes/application.routes.js';
import documentRoutes from './src/routes/document.routes.js';
import notificationRoutes from './src/routes/notification.routes.js';
import statisticsRoutes from './src/routes/statistics.routes.js';
import chatRoutes from './src/routes/chat.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS Configuration - MUST be FIRST, before all other middleware
const allowedOrigins = process.env.FRONTEND_URL 
  ? [process.env.FRONTEND_URL]
  : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  preflightContinue: false,
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
// Handle preflight requests explicitly
app.options('*', cors(corsOptions));

// Security Middleware (after CORS)
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate Limiting (very lenient in development to prevent "Too many requests" errors)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 5000, // 5000 requests in development, 100 in production
  message: {
    error: 'Too many requests, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/health'
  }
});
app.use('/api/', limiter);

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/chat', chatRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global Error Handler
app.use(errorHandler);

// Database Connection and Server Start
const startServer = async () => {
  try {
    // Test database connection
    try {
      await sequelize.authenticate();
      console.log('✅ Database connection established successfully.');
    } catch (authError) {
      // If database doesn't exist, create it
      if (authError.original && authError.original.code === 'ER_BAD_DB_ERROR') {
        const dbName = process.env.DB_NAME || 'staj_yonetim';
        console.log(`⚠️  Database '${dbName}' not found. Creating it...`);
        
        // Connect without database
        const { Sequelize } = await import('sequelize');
        const tempSequelize = new Sequelize(
          '',
          process.env.DB_USER || 'root',
          process.env.DB_PASSWORD || '',
          {
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            dialect: 'mysql',
            logging: false
          }
        );
        
        await tempSequelize.authenticate();
        await tempSequelize.query(
          `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
        );
        await tempSequelize.close();
        
        console.log(`✅ Database '${dbName}' created successfully.`);
        
        // Retry connection
        await sequelize.authenticate();
        console.log('✅ Database connection established successfully.');
      } else {
        throw authError;
      }
    }

    // Sync database (in production, use migrations)
    if (process.env.NODE_ENV !== 'production') {
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          // First, run database repair to fix any tablespace issues
          if (retryCount === 0) {
            await repairDatabase();
          }
          
          // Now sync database
          await sequelize.sync({ alter: false });
          console.log('✅ Database synced successfully.');
          break; // Success, exit loop
        } catch (syncError) {
          retryCount++;
          
          // If sync fails with tablespace error, try to fix it
          if (syncError.original && syncError.original.code === 'ER_TABLESPACE_EXISTS') {
            const tableName = syncError.sql?.match(/`(\w+)`/)?.[1] || 'users';
            console.log(`⚠️  Tablespace error detected for '${tableName}' (attempt ${retryCount}/${maxRetries}). Attempting fix...`);
            
            await fixTablespaceError(tableName);
            
            // Wait a bit before retry
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // If this was the last retry, throw the error
            if (retryCount >= maxRetries) {
              console.error('❌ Failed to fix tablespace after multiple attempts.');
              console.error('💡 Try running: npm run repair');
              throw syncError;
            }
            // Otherwise, continue loop to retry
          } else {
            // Other error, throw immediately
            throw syncError;
          }
        }
      }
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;

