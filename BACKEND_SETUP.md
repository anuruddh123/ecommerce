# ShopVista Backend Setup Guide

## Overview
This document describes the complete MERN backend architecture for ShopVista.
The frontend currently uses a simulated in-memory store (Zustand) that mirrors the exact API structure.
To connect to a real MongoDB backend, follow this guide.

## Backend Structure

```
backend/
├── config/
│   ├── db.js              # MongoDB connection
│   └── cloudinary.js      # Cloudinary configuration
├── controllers/
│   ├── authController.js
│   ├── productController.js
│   ├── categoryController.js
│   ├── brandController.js
│   ├── orderController.js
│   ├── cartController.js
│   ├── wishlistController.js
│   ├── couponController.js
│   ├── offerController.js
│   ├── reviewController.js
│   ├── bannerController.js
│   ├── userController.js
│   ├── paymentController.js
│   ├── settingsController.js
│   └── analyticsController.js
├── middleware/
│   ├── auth.js            # JWT verification
│   ├── admin.js           # Admin role check
│   ├── upload.js          # Multer config
│   ├── rateLimiter.js     # Express rate limit
│   └── errorHandler.js    # Global error handler
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Category.js
│   ├── Brand.js
│   ├── Order.js
│   ├── Cart.js
│   ├── Wishlist.js
│   ├── Coupon.js
│   ├── Offer.js
│   ├── Review.js
│   ├── Banner.js
│   ├── Address.js
│   ├── Payment.js
│   ├── Notification.js
│   └── Settings.js
├── routes/
│   ├── auth.js
│   ├── products.js
│   ├── categories.js
│   ├── brands.js
│   ├── orders.js
│   ├── cart.js
│   ├── wishlist.js
│   ├── coupons.js
│   ├── offers.js
│   ├── reviews.js
│   ├── banners.js
│   ├── users.js
│   ├── payments.js
│   ├── settings.js
│   └── admin.js
├── services/
│   ├── emailService.js    # Nodemailer
│   ├── paymentService.js  # Razorpay
│   └── cloudinaryService.js
├── utils/
│   ├── apiResponse.js
│   ├── validateRequest.js
│   └── generateToken.js
├── app.js
└── server.js
```

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=your_razorpay_key
```

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/shopvista
JWT_SECRET=your_super_secret_jwt_key_minimum_32_chars
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your@gmail.com
SMTP_PASSWORD=your_app_password
NODE_ENV=development
```

## Key API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET  /api/auth/me
- POST /api/auth/forgot-password
- PUT  /api/auth/reset-password/:token

### Products
- GET    /api/products              (with filters, sort, pagination)
- GET    /api/products/:slug
- POST   /api/products              (Admin)
- PUT    /api/products/:id          (Admin)
- DELETE /api/products/:id          (Admin)
- POST   /api/products/:id/images   (Admin)

### Orders
- GET  /api/orders                  (User's orders)
- GET  /api/orders/:id
- POST /api/orders                  (Create order)
- GET  /api/admin/orders            (Admin - all orders)
- PUT  /api/admin/orders/:id/status (Admin)

### Cart
- GET    /api/cart
- POST   /api/cart
- PUT    /api/cart/:itemId
- DELETE /api/cart/:itemId
- DELETE /api/cart

### Coupons
- POST /api/coupons/validate        (Validate + calculate discount)
- GET  /api/admin/coupons           (Admin)
- POST /api/admin/coupons           (Admin)

### Payments (Razorpay)
- POST /api/payments/create-order   (Create Razorpay order)
- POST /api/payments/verify         (Verify payment signature)

## Security Implementation

```javascript
// JWT Middleware
const protect = async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id).select('-password');
  next();
};

// Admin Middleware
const adminOnly = (req, res, next) => {
  if (!['superadmin', 'admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  next();
};

// Server-side price calculation (NEVER trust frontend)
const calculateOrderTotal = async (cartItems, couponCode) => {
  const products = await Product.find({ _id: { $in: cartItems.map(i => i.productId) } });
  let subtotal = 0;
  for (const item of cartItems) {
    const product = products.find(p => p._id.equals(item.productId));
    if (!product || !product.active) throw new Error(`Product ${item.productId} unavailable`);
    if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
    subtotal += (product.discountPrice || product.price) * item.quantity;
  }
  // Apply coupon server-side
  let couponDiscount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode, active: true });
    if (coupon && coupon.isValid(subtotal)) {
      couponDiscount = coupon.calculateDiscount(subtotal);
    }
  }
  const settings = await Settings.findOne();
  const shipping = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingCharge;
  const tax = Math.round(subtotal * settings.taxRate / 100);
  return { subtotal, couponDiscount, shipping, tax, total: subtotal - couponDiscount + shipping + tax };
};
```

## Seed Script

```javascript
// Run: node backend/utils/seed.js
const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  
  // Create admin user
  await User.create({
    name: 'Super Admin',
    email: 'admin@shopvista.com',
    password: await bcrypt.hash('admin123', 12),
    role: 'superadmin',
  });

  // Create categories, brands, products, coupons, etc.
  // (See full seed data in src/data/mockData.js)
};
```

## Demo Credentials
- **Admin**: admin@shopvista.com / admin123
- **Customer**: rahul@example.com / user123

## Connecting Frontend to Backend

In `src/services/api.js`, configure axios:
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

Then replace store actions with API calls. For example:
```javascript
// Instead of Zustand local state:
const fetchProducts = async (filters) => {
  const { data } = await api.get('/products', { params: filters });
  set({ products: data.data, totalPages: data.pagination.totalPages });
};
```
