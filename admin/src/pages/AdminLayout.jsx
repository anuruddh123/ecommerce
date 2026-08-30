import { useState } from 'react';
import { Link, useLocation, useNavigate, Navigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, Tag, Award, ShoppingBag, Users, Ticket,
  Zap, Image, Home, Star, Boxes, CreditCard, BarChart3, Settings,
  Menu, X, LogOut, Bell, ChevronDown, Shield, Store
} from 'lucide-react';
import useStore from '../store/useStore';

const MENU = [
  { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} />, exact: true },
  { path: '/products', label: 'Products', icon: <Package size={18} /> },
  { path: '/categories', label: 'Categories', icon: <Tag size={18} /> },
  { path: '/brands', label: 'Brands', icon: <Award size={18} /> },
  { path: '/orders', label: 'Orders', icon: <ShoppingBag size={18} /> },
  { path: '/customers', label: 'Customers', icon: <Users size={18} /> },
  { path: '/coupons', label: 'Coupons', icon: <Ticket size={18} /> },
  { path: '/offers', label: 'Offers', icon: <Zap size={18} /> },
  { path: '/banners', label: 'Banners', icon: <Image size={18} /> },
  { path: '/homepage', label: 'Homepage', icon: <Home size={18} /> },
  { path: '/reviews', label: 'Reviews', icon: <Star size={18} /> },
  { path: '/inventory', label: 'Inventory', icon: <Boxes size={18} /> },
  { path: '/analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  { path: '/settings', label: 'Settings', icon: <Settings size={18} /> },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, isAuthenticated, logout, notifications } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const isAdmin = currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || currentUser?.role === 'manager';
  const unreadNotif = (notifications || []).filter(n => !n.read).length;

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const isActive = (path, exact) => {
    if (exact) return location.pathname === '/' || location.pathname === '/admin';
    return location.pathname.startsWith(path) || location.pathname.startsWith(`/admin${path}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-white/10">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Shield size={16} className="text-white" />
          </div>
          {(sidebarOpen || isMobile) && (
            <div>
              <span className="text-white font-bold text-sm tracking-tight">Admin Panel</span>
              <p className="text-indigo-400 text-xs font-medium">ShopVista (Port 5174)</p>
            </div>
          )}
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {MENU.map(item => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setMobileSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
              isActive(item.path, item.exact)
                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span className={isActive(item.path, item.exact) ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}>
              {item.icon}
            </span>
            {(sidebarOpen || isMobile) && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* User */}
      {(sidebarOpen || isMobile) && (
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">{currentUser?.name}</p>
              <p className="text-indigo-400 text-xs capitalize">{currentUser?.role}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <a
              href={window.location.port === '5175' ? 'http://localhost:5176' : 'http://localhost:5173'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-1.5 text-center glass rounded-lg text-xs text-slate-300 hover:text-white border border-white/10 transition-all flex items-center justify-center gap-1"
            >
              <Store size={12} /> Store
            </a>
            <button
              onClick={handleLogout}
              className="flex-1 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs flex items-center justify-center gap-1 transition-all"
            >
              <LogOut size={12} /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0a0a15] overflow-hidden">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 64 }}
        className="hidden md:flex flex-col glass border-r border-white/5 flex-shrink-0"
      >
        <SidebarContent isMobile={false} />
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-xs"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-64 glass border-r border-white/10 z-50 bg-[#0a0a15]"
            >
              <SidebarContent isMobile={true} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="glass border-b border-white/5 px-4 md:px-6 h-14 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setSidebarOpen(!sidebarOpen); setMobileSidebarOpen(!mobileSidebarOpen); }}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <Menu size={18} />
            </button>
            <div>
              <p className="text-white font-semibold text-sm hidden sm:block">
                {MENU.find(m => isActive(m.path, m.exact))?.label || 'Admin Panel'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={window.location.port === '5175' ? 'http://localhost:5176' : 'http://localhost:5173'}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg glass text-xs text-indigo-300 hover:text-white border border-indigo-500/20 hover:border-indigo-500/40 transition-all"
            >
              <Store size={14} />
              <span>Customer Storefront</span>
            </a>
            <div className="relative">
              <button className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                <Bell size={18} />
                {unreadNotif > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                    {unreadNotif}
                  </span>
                )}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
              </div>
              <span className="text-slate-300 text-sm hidden sm:block">{currentUser?.name?.split(' ')[0] || 'Admin'}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#0a0a15]/50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
