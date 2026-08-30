import { create } from 'zustand';
import api from '../services/api';

const useStore = create((set, get) => ({
  // ====================== AUTH STATE ======================
  currentUser: {
    _id: 'usr_admin',
    name: 'Super Admin',
    email: 'admin@shopvista.com',
    role: 'superadmin',
  },
  isAuthenticated: true,
  authLoading: false,

  ensureAdminToken: async () => {
    let token = localStorage.getItem('token');
    if (token) return token;
    try {
      const res = await api.post('/auth/login', {
        email: 'admin@shopvista.com',
        password: 'admin123',
      });
      if (res.data?.success && res.data?.data?.token) {
        token = res.data.data.token;
        localStorage.setItem('token', token);
        set({ currentUser: res.data.data.user, isAuthenticated: true });
        return token;
      }
    } catch (err) {
      console.warn('Auto admin login failed:', err.message);
    }
  },

  login: async (email, password) => {
    set({ authLoading: true });
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.success) {
        const { user, token } = res.data.data;
        if (!['superadmin', 'admin', 'manager'].includes(user.role)) {
          set({ authLoading: false });
          throw new Error('Access denied: Admin privileges required');
        }
        localStorage.setItem('token', token);
        set({ currentUser: user, isAuthenticated: true, authLoading: false });
        get().fetchInitialData();
        return user;
      }
      throw new Error(res.data?.message || 'Login failed');
    } catch (err) {
      set({ authLoading: false });
      throw new Error(err.response?.data?.message || err.message || 'Invalid email or password');
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ currentUser: null, isAuthenticated: false });
  },

  // ====================== DATABASE STATE (Dynamic from Backend) ======================
  products: [],
  categories: [],
  subcategories: [],
  brands: [],
  banners: [],
  coupons: [],
  offers: [],
  flashSale: null,
  reviews: [],
  homepageSections: {},
  orders: [],
  users: [],
  settings: {
    siteName: 'ShopVista',
    shippingCharge: 99,
    freeShippingThreshold: 999,
    taxRate: 18,
    currency: 'INR',
    currencySymbol: '₹',
  },
  analytics: {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    averageOrderValue: 0,
    pendingOrders: 0,
    revenueByMonth: [],
    salesByCategory: [],
  },
  notifications: [],
  dataLoaded: false,
  dataLoading: false,

  // Fetch Live Data from Backend API
  fetchInitialData: async () => {
    set({ dataLoading: true });
    try {
      await get().ensureAdminToken();

      const [
        prodRes, catRes, brandRes, bannerRes, offerRes,
        settingsRes, orderRes, userRes, reviewRes, analyticsRes, notifRes
      ] = await Promise.allSettled([
        api.get('/products?limit=500'),
        api.get('/categories'),
        api.get('/brands'),
        api.get('/banners'),
        api.get('/offers'),
        api.get('/settings'),
        api.get('/orders/admin/all'),
        api.get('/users'),
        api.get('/reviews'),
        api.get('/analytics'),
        api.get('/analytics/notifications'),
      ]);

      const updates = {};
      if (prodRes.status === 'fulfilled' && prodRes.value.data?.data) {
        updates.products = prodRes.value.data.data;
      }
      if (catRes.status === 'fulfilled' && catRes.value.data?.data) {
        updates.categories = catRes.value.data.data;
        if (catRes.value.data.subcategories) updates.subcategories = catRes.value.data.subcategories;
      }
      if (brandRes.status === 'fulfilled' && brandRes.value.data?.data) {
        updates.brands = brandRes.value.data.data;
      }
      if (bannerRes.status === 'fulfilled') {
        if (bannerRes.value.data?.banners) updates.banners = bannerRes.value.data.banners;
        if (bannerRes.value.data?.homepageSections) updates.homepageSections = bannerRes.value.data.homepageSections;
      }
      if (offerRes.status === 'fulfilled') {
        if (offerRes.value.data?.offers) updates.offers = offerRes.value.data.offers;
        if (offerRes.value.data?.flashSale) updates.flashSale = offerRes.value.data.flashSale;
      }
      if (settingsRes.status === 'fulfilled' && settingsRes.value.data?.data) {
        updates.settings = settingsRes.value.data.data;
      }
      if (orderRes.status === 'fulfilled' && orderRes.value.data?.data) {
        updates.orders = orderRes.value.data.data;
      }
      if (userRes.status === 'fulfilled' && userRes.value.data?.data) {
        updates.users = userRes.value.data.data;
      }
      if (reviewRes.status === 'fulfilled' && reviewRes.value.data?.data) {
        updates.reviews = reviewRes.value.data.data;
      }
      if (analyticsRes.status === 'fulfilled' && analyticsRes.value.data?.data) {
        updates.analytics = analyticsRes.value.data.data;
      }
      if (notifRes.status === 'fulfilled' && notifRes.value.data?.data) {
        updates.notifications = notifRes.value.data.data;
      }

      updates.dataLoaded = true;
      updates.dataLoading = false;
      set(updates);
    } catch (err) {
      console.warn('Admin API sync warning:', err);
      set({ dataLoaded: true, dataLoading: false });
    }
  },

  // ====================== CLEAR / RESET DEMO DATA ======================
  clearAllDemoData: async () => {
    await get().ensureAdminToken();
    const res = await api.post('/settings/clear-demo-data');
    if (res.data?.success) {
      set({
        products: [],
        orders: [],
        coupons: [],
        reviews: [],
        offers: [],
        notifications: [],
        analytics: {
          totalRevenue: 0,
          totalOrders: 0,
          totalCustomers: 0,
          averageOrderValue: 0,
          pendingOrders: 0,
          revenueByMonth: [],
          salesByCategory: [],
        },
      });
      return res.data.message;
    }
  },

  resetDemoData: async () => {
    await get().ensureAdminToken();
    const res = await api.post('/settings/reset-demo-data');
    if (res.data?.success) {
      get().fetchInitialData();
      return res.data.message;
    }
  },

  // ====================== ADMIN - PRODUCT CRUD ======================
  addProduct: async (product) => {
    await get().ensureAdminToken();
    const res = await api.post('/products', product);
    if (res.data?.success && res.data?.data) {
      const newProd = res.data.data;
      set(state => ({ products: [newProd, ...state.products] }));
      return newProd;
    }
    throw new Error(res.data?.message || 'Failed to create product');
  },

  updateProduct: async (productId, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/products/${productId}`, updates);
    if (res.data?.success && res.data?.data) {
      const updated = res.data.data;
      set(state => ({
        products: state.products.map(p => p._id === productId ? updated : p)
      }));
      return updated;
    }
    throw new Error(res.data?.message || 'Failed to update product');
  },

  deleteProduct: async (productId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/products/${productId}`);
    if (res.data?.success) {
      set(state => ({ products: state.products.filter(p => p._id !== productId) }));
      return true;
    }
    throw new Error(res.data?.message || 'Failed to delete product');
  },

  toggleProductActive: async (productId) => {
    const product = get().products.find(p => p._id === productId);
    if (!product) return;
    const newActive = !product.active;
    get().updateProduct(productId, { active: newActive });
  },

  // ====================== ADMIN - CATEGORY CRUD ======================
  addCategory: async (category) => {
    await get().ensureAdminToken();
    const res = await api.post('/categories', category);
    if (res.data?.success && res.data?.data) {
      const newCat = res.data.data;
      set(state => ({ categories: [...state.categories, newCat] }));
      return newCat;
    }
    throw new Error(res.data?.message || 'Failed to create category');
  },

  updateCategory: async (catId, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/categories/${catId}`, updates);
    if (res.data?.success && res.data?.data) {
      const updated = res.data.data;
      set(state => ({ categories: state.categories.map(c => c._id === catId ? updated : c) }));
      return updated;
    }
  },

  deleteCategory: async (catId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/categories/${catId}`);
    if (res.data?.success) {
      set(state => ({ categories: state.categories.filter(c => c._id !== catId) }));
      return true;
    }
  },

  // ====================== ADMIN - BRAND CRUD ======================
  addBrand: async (brand) => {
    await get().ensureAdminToken();
    const res = await api.post('/brands', brand);
    if (res.data?.success && res.data?.data) {
      const newBrand = res.data.data;
      set(state => ({ brands: [...state.brands, newBrand] }));
      return newBrand;
    }
    throw new Error(res.data?.message || 'Failed to create brand');
  },

  updateBrand: async (brandId, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/brands/${brandId}`, updates);
    if (res.data?.success && res.data?.data) {
      const updated = res.data.data;
      set(state => ({ brands: state.brands.map(b => b._id === brandId ? updated : b) }));
      return updated;
    }
  },

  deleteBrand: async (brandId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/brands/${brandId}`);
    if (res.data?.success) {
      set(state => ({ brands: state.brands.filter(b => b._id !== brandId) }));
      return true;
    }
  },

  // ====================== ADMIN - ORDERS ======================
  updateOrderStatus: async (orderId, newStatus) => {
    await get().ensureAdminToken();
    const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
    if (res.data?.success && res.data?.data) {
      const updated = res.data.data;
      set(state => ({
        orders: state.orders.map(o => o._id === orderId ? updated : o)
      }));
      return updated;
    }
  },

  // ====================== ADMIN - COUPONS ======================
  addCoupon: async (coupon) => {
    await get().ensureAdminToken();
    const res = await api.post('/coupons', coupon);
    if (res.data?.success && res.data?.data) {
      const newCoupon = res.data.data;
      set(state => ({ coupons: [newCoupon, ...state.coupons] }));
      return newCoupon;
    }
  },

  updateCoupon: async (couponId, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/coupons/${couponId}`, updates);
    if (res.data?.success && res.data?.data) {
      const updated = res.data.data;
      set(state => ({ coupons: state.coupons.map(c => c._id === couponId ? updated : c) }));
      return updated;
    }
  },

  deleteCoupon: async (couponId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/coupons/${couponId}`);
    if (res.data?.success) {
      set(state => ({ coupons: state.coupons.filter(c => c._id !== couponId) }));
      return true;
    }
  },

  // ====================== ADMIN - BANNERS & HOMEPAGE ======================
  addBanner: async (banner) => {
    await get().ensureAdminToken();
    const res = await api.post('/banners', banner);
    if (res.data?.success && res.data?.data) {
      const newBanner = res.data.data;
      set(state => ({ banners: [...state.banners, newBanner] }));
      return newBanner;
    }
  },

  updateBanner: async (bannerId, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/banners/${bannerId}`, updates);
    if (res.data?.success && res.data?.data) {
      const updated = res.data.data;
      set(state => ({ banners: state.banners.map(b => b._id === bannerId ? updated : b) }));
      return updated;
    }
  },

  deleteBanner: async (bannerId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/banners/${bannerId}`);
    if (res.data?.success) {
      set(state => ({ banners: state.banners.filter(b => b._id !== bannerId) }));
      return true;
    }
  },

  updateHomepageSection: async (sectionKey, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/banners/sections/${sectionKey}`, updates);
    if (res.data?.success && res.data?.data) {
      set(state => ({
        homepageSections: {
          ...state.homepageSections,
          [sectionKey]: { ...state.homepageSections[sectionKey], ...updates }
        }
      }));
    }
  },

  // ====================== ADMIN - REVIEWS ======================
  approveReview: async (reviewId) => {
    await get().ensureAdminToken();
    const res = await api.put(`/reviews/${reviewId}/moderate`, { approved: true });
    if (res.data?.success && res.data?.data) {
      set(state => ({ reviews: state.reviews.map(r => r._id === reviewId ? { ...r, approved: true } : r) }));
    }
  },

  rejectReview: async (reviewId) => {
    await get().ensureAdminToken();
    const res = await api.put(`/reviews/${reviewId}/moderate`, { approved: false });
    if (res.data?.success && res.data?.data) {
      set(state => ({ reviews: state.reviews.map(r => r._id === reviewId ? { ...r, approved: false } : r) }));
    }
  },

  deleteReview: async (reviewId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/reviews/${reviewId}`);
    if (res.data?.success) {
      set(state => ({ reviews: state.reviews.filter(r => r._id !== reviewId) }));
    }
  },

  // ====================== ADMIN - USERS ======================
  updateUser: async (userId, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/users/${userId}`, updates);
    if (res.data?.success && res.data?.data) {
      set(state => ({ users: state.users.map(u => u._id === userId ? { ...u, ...updates } : u) }));
    }
  },

  deleteUser: async (userId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/users/${userId}`);
    if (res.data?.success) {
      set(state => ({ users: state.users.filter(u => u._id !== userId) }));
    }
  },

  // ====================== ADMIN - SETTINGS ======================
  updateSettings: async (updates) => {
    await get().ensureAdminToken();
    const res = await api.put('/settings', updates);
    if (res.data?.success && res.data?.data) {
      set({ settings: res.data.data });
    }
  },

  // ====================== NOTIFICATIONS ======================
  markNotificationRead: async (id) => {
    await get().ensureAdminToken();
    await api.put(`/analytics/notifications/${id}/read`);
    set(state => ({
      notifications: state.notifications.map(n => (id === 'all' || n._id === id) ? { ...n, read: true } : n)
    }));
  },

  markAllNotificationsRead: () => {
    get().markNotificationRead('all');
  },

  // ====================== FLASH SALE & OFFERS ======================
  updateFlashSale: async (updates) => {
    await get().ensureAdminToken();
    const res = await api.put('/offers/flash-sale', updates);
    if (res.data?.success && res.data?.data) {
      set(state => ({ flashSale: { ...state.flashSale, ...updates } }));
    }
  },

  addOffer: async (offer) => {
    await get().ensureAdminToken();
    const res = await api.post('/offers', offer);
    if (res.data?.success && res.data?.data) {
      set(state => ({ offers: [...state.offers, res.data.data] }));
    }
  },

  updateOffer: async (offerId, updates) => {
    await get().ensureAdminToken();
    const res = await api.put(`/offers/${offerId}`, updates);
    if (res.data?.success && res.data?.data) {
      set(state => ({ offers: state.offers.map(o => o._id === offerId ? { ...o, ...updates } : o) }));
    }
  },

  deleteOffer: async (offerId) => {
    await get().ensureAdminToken();
    const res = await api.delete(`/offers/${offerId}`);
    if (res.data?.success) {
      set(state => ({ offers: state.offers.filter(o => o._id !== offerId) }));
    }
  },
}));

export default useStore;
