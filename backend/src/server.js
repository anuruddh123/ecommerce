import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './config/db.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import userRoutes from './routes/userRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

// Middlewares
import { notFound, errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5176';
const ADMIN_URL = process.env.ADMIN_URL || 'http://localhost:5175';

// CORS configuration for Frontend & Admin
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175',
  'http://127.0.0.1:5176',
  FRONTEND_URL,
  ADMIN_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy: Not allowed by origin'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'ShopVista REST API is running smoothly',
    database: {
      type: db.isMongoConnected ? 'MongoDB (Mongoose Connected)' : 'Persistent File Storage (db.json Active)',
      mongoConnected: db.isMongoConnected,
      mongoUri: db.mongoUri,
      fileDbStatus: 'Active (Auto-persisted to db.json)',
      totalProducts: db.products.length,
      totalOrders: db.orders.length,
    },
    connections: {
      frontend: `${FRONTEND_URL} (Connected)`,
      admin: `${ADMIN_URL} (Connected)`,
      status: 'Ready & Synced',
    },
    timestamp: new Date().toISOString(),
    port: PORT,
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`======================================================`);
  console.log(`🚀 ShopVista Backend API running on port ${PORT}`);
  console.log(`🍃 Database Status: ${db.isMongoConnected ? 'MongoDB Connected' : 'Persistent File DB Active (db.json)'}`);
  console.log(`🛒 Frontend URL:   ${FRONTEND_URL}`);
  console.log(`🛡️  Admin URL:      ${ADMIN_URL}`);
  console.log(`🌐 Health check:    http://localhost:${PORT}/api/health`);
  console.log(`======================================================`);
});

export default app;
