import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, Heart, Search, Menu, X, ChevronDown, User,
  Package, LogOut, Settings, Bell, Zap, Home, Grid, Tag,
  ChevronRight, Star
} from 'lucide-react';
import useStore from '../../store/useStore';
import { debounce, filterProducts, formatCurrency } from '../../utils/helpers';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  const { cart, wishlist, currentUser, isAuthenticated, logout, products, categories, notifications, settings } = useStore();
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const wishlistCount = wishlist.length;
  const unreadNotif = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const debouncedSearch = useCallback(
    debounce((query) => {
      if (query.trim().length < 2) { setSearchResults([]); return; }
      const results = filterProducts(products, { search: query }).slice(0, 6);
      setSearchResults(results);
    }, 300),
    [products]
  );

  const handleSearch = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    debouncedSearch(q);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  const navLinks = [
    { label: 'Home', path: '/', icon: <Home size={14} /> },
    { label: 'Products', path: '/products', icon: <Grid size={14} /> },
    { label: 'Offers', path: '/offers', icon: <Zap size={14} /> },
  ];

  const isAdmin = currentUser?.role === 'superadmin' || currentUser?.role === 'admin' || currentUser?.role === 'manager';
  const isAdminPage = location.pathname.startsWith('/admin');

  if (isAdminPage) return null;

  return (
    <>
      {/* Top bar */}
      <div className="bg-gradient-to-r from-indigo-900/80 to-purple-900/80 text-xs text-slate-300 py-1.5 px-4 text-center min-h-[28px]">
        🎉 Free shipping on orders above ₹999 | Use code <span className="text-amber-400 font-semibold">SAVE20</span> for 20% OFF
      </div>

      {/* Main Navbar */}
      <nav className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? 'glass shadow-2xl shadow-black/20' : 'bg-[#0f0f1a]/90 backdrop-blur-md'} border-b border-white/5`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Zap size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold gradient-text-primary">
                {settings.storeName || 'ShopVista'}
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5
                    ${location.pathname === link.path
                      ? 'text-white bg-white/10'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
              {/* Categories dropdown */}
              <div className="relative" onMouseEnter={() => setCategoryMenuOpen(true)} onMouseLeave={() => setCategoryMenuOpen(false)}>
                <button className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5">
                  <Tag size={14} />
                  Categories
                  <ChevronDown size={14} />
                </button>
                <AnimatePresence>
                  {categoryMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-0 mt-1 w-64 glass rounded-xl border border-white/10 shadow-2xl p-2 z-50"
                    >
                      {categories.filter(c => c.active).slice(0, 8).map(cat => (
                        <Link
                          key={cat._id}
                          to={`/products?category=${cat._id}`}
                          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-slate-300 hover:text-white text-sm"
                        >
                          <span className="text-lg">{cat.icon}</span>
                          <div>
                            <p className="font-medium">{cat.name}</p>
                            <p className="text-xs text-slate-400">{cat.productCount} products</p>
                          </div>
                          <ChevronRight size={14} className="ml-auto text-slate-400" aria-hidden="true" />
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-0.5 sm:gap-1.5">
              {/* Search */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                <Search size={20} aria-hidden="true" />
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                aria-label={wishlistCount > 0 ? `Wishlist (${wishlistCount} items)` : 'Wishlist'}
                className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all"
              >
                <Heart size={20} aria-hidden="true" />
                {wishlistCount > 0 && (
                  <span aria-hidden="true" className="absolute top-1 right-1 w-4 h-4 rounded-full bg-pink-600 text-white text-[11px] flex items-center justify-center font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                aria-label={cartCount > 0 ? `Shopping cart (${cartCount} items)` : 'Shopping cart'}
                className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all"
              >
                <ShoppingCart size={20} aria-hidden="true" />
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 1.5 }}
                    animate={{ scale: 1 }}
                    aria-hidden="true"
                    className="absolute top-1 right-1 w-4 h-4 rounded-full bg-indigo-600 text-white text-[11px] flex items-center justify-center font-bold"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </Link>

              {/* Notifications (admin only) */}
              {isAdmin && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen(!notifOpen)}
                    aria-label={unreadNotif > 0 ? `Notifications (${unreadNotif} unread)` : 'Notifications'}
                    aria-expanded={notifOpen}
                    className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <Bell size={20} aria-hidden="true" />
                    {unreadNotif > 0 && (
                      <span aria-hidden="true" className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[11px] flex items-center justify-center badge-pulse">
                        {unreadNotif}
                      </span>
                    )}
                  </button>
                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 top-full mt-2 w-72 glass rounded-xl border border-white/10 shadow-2xl overflow-hidden z-50"
                      >
                        <div className="p-3 border-b border-white/10">
                          <h3 className="text-sm font-semibold text-white">Notifications</h3>
                        </div>
                        {notifications.map(n => (
                          <div key={n._id} className={`p-3 text-sm border-b border-white/5 hover:bg-white/5 transition-colors ${n.read ? 'opacity-60' : ''}`}>
                            <p className={`${!n.read ? 'text-white' : 'text-slate-400'}`}>{n.message}</p>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* User Menu */}
              {isAuthenticated ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    aria-label="Open account menu"
                    aria-expanded={userMenuOpen}
                    className="flex items-center gap-2 px-2 min-h-[44px] rounded-xl hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:block text-sm text-slate-300 max-w-[80px] truncate">{currentUser.name.split(' ')[0]}</span>
                    <ChevronDown size={14} className="text-slate-400" />
                  </button>
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 top-full mt-2 w-52 glass rounded-xl border border-white/10 shadow-2xl overflow-hidden z-50"
                      >
                        <div className="p-3 border-b border-white/10">
                          <p className="text-sm font-semibold text-white">{currentUser.name}</p>
                          <p className="text-xs text-slate-400">{currentUser.email}</p>
                          <span className="text-xs text-indigo-400 capitalize">{currentUser.role}</span>
                        </div>
                        <div className="p-2">
                          <Link to="/account" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-colors">
                            <User size={14} /> My Account
                          </Link>
                          <Link to="/account/orders" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-colors">
                            <Package size={14} /> My Orders
                          </Link>
                          {isAdmin && (
                            <a href={window.location.port === '5176' ? 'http://localhost:5175' : 'http://localhost:5174'} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors">
                              <Settings size={14} /> Admin Control Panel
                            </a>
                          )}
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                          >
                            <LogOut size={14} /> Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  to="/auth/login"
                  className="px-3.5 min-h-[40px] inline-flex items-center rounded-xl text-sm font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25"
                >
                  Login
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              >
                {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/10 bg-[#0f0f1a]/95 backdrop-blur-md"
            >
              <div className="p-4 space-y-2">
                {navLinks.map(link => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    {link.icon} {link.label}
                  </Link>
                ))}
                <div className="border-t border-white/10 pt-2 mt-2">
                  <p className="text-xs text-slate-400 px-3 mb-2">Categories</p>
                  {categories.filter(c => c.active).slice(0, 5).map(cat => (
                    <Link
                      key={cat._id}
                      to={`/products?category=${cat._id}`}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <span>{cat.icon}</span> {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center pt-20 px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setSearchOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.9, y: -20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: -20 }}
              className="relative w-full max-w-2xl"
            >
              <form onSubmit={handleSearchSubmit} className="glass rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
                <div className="flex items-center gap-3 p-4">
                  <Search size={20} className="text-slate-400 flex-shrink-0" />
                  <input
                    ref={searchRef}
                    autoFocus
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder="Search products, brands, categories..."
                    aria-label="Search products, brands, categories"
                    className="flex-1 bg-transparent text-white placeholder:text-slate-400 outline-none text-lg"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => { setSearchQuery(''); setSearchResults([]); }}
                      aria-label="Clear search"
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close search"
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                </div>

                {searchResults.length > 0 && (
                  <div className="border-t border-white/10">
                    {searchResults.map(product => (
                      <Link
                        key={product._id}
                        to={`/products/${product.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 p-3 hover:bg-white/5 transition-colors border-b border-white/5"
                      >
                        <img src={product.thumbnail} alt={product.name} width={40} height={40} loading="lazy" decoding="async" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white truncate">{product.name}</p>
                          <p className="text-xs text-slate-400">{product.category}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-indigo-400">{formatCurrency(product.discountPrice || product.price)}</p>
                          {product.discountPercentage > 0 && (
                            <p className="text-xs text-slate-400 line-through">{formatCurrency(product.price)}</p>
                          )}
                        </div>
                      </Link>
                    ))}
                    <div className="p-3 text-center">
                      <button
                        onClick={handleSearchSubmit}
                        className="text-sm text-indigo-400 hover:text-indigo-300"
                      >
                        View all results for "{searchQuery}"
                      </button>
                    </div>
                  </div>
                )}

                {searchQuery && searchResults.length === 0 && (
                  <div className="border-t border-white/10 p-6 text-center">
                    <p className="text-slate-400 text-sm">No products found for "{searchQuery}"</p>
                  </div>
                )}
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
