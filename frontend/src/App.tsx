import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Suspense, lazy, useEffect } from 'react';
import useStore from './store/useStore';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages - critical
import HomePage from './pages/HomePage';

// Lazy loaded pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const AccountPage = lazy(() => import('./pages/account/AccountPage'));
const OrderDetailPage = lazy(() => import('./pages/account/OrderDetailPage'));

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="space-y-4 text-center">
        <div className="w-12 h-12 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 text-sm font-medium">Loading ShopVista...</p>
      </div>
    </div>
  );
}

function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col selection:bg-indigo-500/30 selection:text-white">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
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
            background: 'rgba(26, 26, 46, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#f1f5f9',
            borderRadius: '12px',
            fontSize: '14px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#0f0f1a' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#0f0f1a' },
          },
        }}
      />
      <Routes>
        {/* Store Routes */}
        <Route path="/" element={
          <StoreLayout>
            <HomePage />
          </StoreLayout>
        } />

        <Route path="/products" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <ProductsPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/products/:slug" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <ProductDetailPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/cart" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <CartPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/checkout" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <CheckoutPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/wishlist" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <WishlistPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/offers" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <OffersPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/account" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <AccountPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/account/orders" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <AccountPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/account/orders/:orderId" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <OrderDetailPage />
            </Suspense>
          </StoreLayout>
        } />

        <Route path="/order/:orderId" element={
          <StoreLayout>
            <Suspense fallback={<LoadingSpinner />}>
              <OrderDetailPage />
            </Suspense>
          </StoreLayout>
        } />

        {/* Auth Routes */}
        <Route path="/auth/login" element={
          <div className="min-h-screen bg-[#0f0f1a]">
            <Suspense fallback={<LoadingSpinner />}>
              <LoginPage />
            </Suspense>
          </div>
        } />
        <Route path="/login" element={<Navigate to="/auth/login" replace />} />

        <Route path="/auth/register" element={
          <div className="min-h-screen bg-[#0f0f1a]">
            <Suspense fallback={<LoadingSpinner />}>
              <RegisterPage />
            </Suspense>
          </div>
        } />
        <Route path="/register" element={<Navigate to="/auth/register" replace />} />

        <Route path="/auth/verify-email" element={
          <div className="min-h-screen bg-[#0f0f1a]">
            <Suspense fallback={<LoadingSpinner />}>
              <VerifyEmailPage />
            </Suspense>
          </div>
        } />
        <Route path="/verify-email" element={<Navigate to="/auth/verify-email" replace />} />

        <Route path="/auth/forgot-password" element={
          <div className="min-h-screen bg-[#0f0f1a]">
            <Suspense fallback={<LoadingSpinner />}>
              <ForgotPasswordPage />
            </Suspense>
          </div>
        } />
        <Route path="/forgot-password" element={<Navigate to="/auth/forgot-password" replace />} />

        <Route path="/auth/reset-password" element={
          <div className="min-h-screen bg-[#0f0f1a]">
            <Suspense fallback={<LoadingSpinner />}>
              <ResetPasswordPage />
            </Suspense>
          </div>
        } />
        <Route path="/reset-password" element={<Navigate to="/auth/reset-password" replace />} />

        {/* 404 */}
        <Route path="*" element={
          <StoreLayout>
            <div className="flex flex-col items-center justify-center min-h-[65vh] text-center px-4">
              <div className="text-8xl mb-6 animate-bounce">🔍</div>
              <h1 className="text-3xl font-bold text-white mb-3">Page Not Found</h1>
              <p className="text-slate-400 mb-6 max-w-md">The page you're looking for doesn't exist or has been moved.</p>
              <a href="/" className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25">
                Back to Home
              </a>
            </div>
          </StoreLayout>
        } />
      </Routes>
    </BrowserRouter>
  );
}
