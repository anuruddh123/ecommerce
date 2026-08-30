# ShopVista E-Commerce Platform

A high-performance modern e-commerce platform split into three clean, modular applications: **Backend REST API**, **Customer Storefront**, and **Admin Management Panel**.

---

## 🏗️ Architecture & Ports

| Component | Directory | Port | Technology | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Backend API** | `backend/` | `http://localhost:5000` | Node.js, Express, JWT, CORS | REST API & In-Memory / Mongo Store |
| **Frontend Store** | `frontend/` | `http://localhost:5173` | React 19, Vite, Tailwind CSS | Customer Shopping Storefront |
| **Admin Panel** | `admin/` | `http://localhost:5174` | React 19, Vite, Tailwind CSS, Recharts | Store Management & Operations |

---

## 🚀 Quick Start Commands

### 1. Run Everything Concurrently
```bash
npm run dev
```
*Starts Backend on 5000, Frontend on 5173, and Admin on 5174 simultaneously.*

### 2. Or Run Individually

**Backend API (Port 5000):**
```bash
npm run dev:backend
# or
cd backend && npm run dev
```

**Customer Storefront (Port 5173):**
```bash
npm run dev:frontend
# or
cd frontend && npm run dev
```

**Admin Panel (Port 5174):**
```bash
npm run dev:admin
# or
cd admin && npm run dev
```

---

## 🔑 Demo Credentials

### Administrator Login (Port 5174 - `http://localhost:5174/login`)
- **Super Admin**: `admin@shopvista.com` / `admin123`
- **Store Manager**: `manager@shopvista.com` / `manager123`

### Customer Login (Port 5173 - `http://localhost:5173/auth/login`)
- **Customer**: `rahul@example.com` / `user123`
- **Or register a new customer account directly on the storefront**

---

## 📁 Directory Breakdown

```
ecommerce/
├── backend/                  # Node.js & Express REST API (Port 5000)
│   ├── src/
│   │   ├── config/           # Database configuration & in-memory store
│   │   ├── controllers/      # Auth, Products, Orders, Categories, Coupons, etc.
│   │   ├── middleware/       # JWT auth & error handlers
│   │   ├── routes/           # API routes
│   │   ├── data/             # Initial mock & seed database
│   │   └── server.js         # Server entry point
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── frontend/                 # Customer Shopping Application (Port 5173)
│   ├── src/
│   │   ├── components/       # HeroBanner, FlashSale, ProductCard, Navbar, Footer, UI
│   │   ├── pages/            # Home, Products, Detail, Cart, Checkout, Wishlist, Account, Auth
│   │   ├── store/            # Customer Zustand store
│   │   ├── utils/            # Helpers & formatting
│   │   ├── index.css         # Tailwind CSS & custom styling
│   │   ├── App.tsx           # Customer routes
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── admin/                    # Dedicated Admin Control Center (Port 5174)
│   ├── src/
│   │   ├── pages/            # Dashboard, Products, Orders, Categories, Inventory, Analytics, etc.
│   │   ├── components/ui/    # UI elements, modals, forms
│   │   ├── store/            # Admin state
│   │   ├── index.css         # Tailwind CSS admin dark theme
│   │   ├── App.tsx           # Admin routing & Layout
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── package.json              # Unified root scripts
└── README.md
```

---

## 🎨 Styling & Tailwind CSS

Both Frontend and Admin feature a custom futuristic dark theme:
- **Tailwind CSS v4** engine with verified color system (`@theme`).
- **Glassmorphism** & **Claymorphism** visual cards.
- Custom gradient glows and smooth Framer Motion transitions.
- Fully responsive on mobile, tablet, and desktop screens.

