import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Suspense, lazy, useEffect } from 'react';
import useStore from './store/useStore';

// Layout & Login
import AdminLayout from './pages/AdminLayout';
import AdminLoginPage from './pages/AdminLoginPage';

// Lazy loaded admin pages
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/AdminProducts'));
const AdminCategories = lazy(() => import('./pages/AdminCategories'));
const AdminBrands = lazy(() => import('./pages/AdminBrands'));
const AdminOrders = lazy(() => import('./pages/AdminOrders'));
const AdminCustomers = lazy(() => import('./pages/AdminCustomers'));
const AdminCoupons = lazy(() => import('./pages/AdminCoupons'));
const AdminOffers = lazy(() => import('./pages/AdminOffers'));
const AdminHomepage = lazy(() => import('./pages/AdminHomepage'));
const AdminReviews = lazy(() => import('./pages/AdminReviews'));
const AdminInventory = lazy(() => import('./pages/AdminInventory'));
const AdminAnalytics = lazy(() => import('./pages/AdminAnalytics'));
const AdminSettings = lazy(() => import('./pages/AdminSettings'));

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="space-y-3 text-center">
        <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 text-sm font-medium">Loading panel...</p>
      </div>
    </div>
  );
}

export default function App() {
  const fetchInitialData = useStore(state => state.fetchInitialData);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'rgba(20, 20, 36, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#f1f5f9',
            borderRadius: '12px',
            fontSize: '14px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.6)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#0a0a15' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#0a0a15' },
          },
        }}
      />
      <Routes>
        {/* Auth Route */}
        <Route path="/login" element={<AdminLoginPage />} />
        <Route path="/auth/login" element={<Navigate to="/login" replace />} />

        {/* Admin Dashboard & Management Routes */}
        <Route path="/" element={<AdminLayout />}>
          <Route index element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminDashboard />
            </Suspense>
          } />
          <Route path="products" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminProducts />
            </Suspense>
          } />
          <Route path="categories" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminCategories />
            </Suspense>
          } />
          <Route path="brands" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminBrands />
            </Suspense>
          } />
          <Route path="orders" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminOrders />
            </Suspense>
          } />
          <Route path="customers" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminCustomers />
            </Suspense>
          } />
          <Route path="coupons" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminCoupons />
            </Suspense>
          } />
          <Route path="offers" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminOffers />
            </Suspense>
          } />
          <Route path="banners" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminHomepage />
            </Suspense>
          } />
          <Route path="homepage" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminHomepage />
            </Suspense>
          } />
          <Route path="reviews" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminReviews />
            </Suspense>
          } />
          <Route path="inventory" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminInventory />
            </Suspense>
          } />
          <Route path="analytics" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminAnalytics />
            </Suspense>
          } />
          <Route path="settings" element={
            <Suspense fallback={<LoadingSpinner />}>
              <AdminSettings />
            </Suspense>
          } />
        </Route>

        {/* Aliases for /admin/* paths */}
        <Route path="/admin" element={<Navigate to="/" replace />} />
        <Route path="/admin/:subpage" element={<Navigate to="/:subpage" replace />} />

        {/* 404 */}
        <Route path="*" element={
          <div className="min-h-screen bg-[#0a0a15] flex flex-col items-center justify-center text-center p-4">
            <div className="text-7xl mb-4">🛡️</div>
            <h1 className="text-2xl font-bold text-white mb-2">Admin Route Not Found</h1>
            <p className="text-slate-400 text-sm mb-6">The administration page you requested does not exist.</p>
            <a href="/" className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25">
              Back to Dashboard
            </a>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}

