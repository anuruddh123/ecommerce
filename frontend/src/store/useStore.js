import { create } from 'zustand';
import api from '../services/api';

const CACHE_KEY = 'shopvista_home_cache_v1';

const readCachedHomeData = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeCachedHomeData = (partial) => {
  try {
    const existing = readCachedHomeData() || {};
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...existing, ...partial, updatedAt: Date.now() }));
  } catch {}
};

const cachedHome = typeof window !== 'undefined' ? readCachedHomeData() : null;

const useStore = create((set, get) => ({
  // ====================== AUTH STATE ======================
  currentUser: null,
  isAuthenticated: false,
  authLoading: false,

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data?.data) {
        set({ currentUser: res.data.data, isAuthenticated: true });
        get().fetchUserOrders();
      }
    } catch {
      localStorage.removeItem('token');
      set({ currentUser: null, isAuthenticated: false });
    }
  },

  login: async (email, password) => {
    set({ authLoading: true });
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.success) {
        const { user, token } = res.data.data;
        localStorage.setItem('token', token);
        set({ currentUser: user, isAuthenticated: true, authLoading: false });
        get().fetchUserOrders();
        return user;
      }
      throw new Error(res.data?.message || 'Login failed');
    } catch (err) {
      set({ authLoading: false });
      throw new Error(err.response?.data?.message || err.message || 'Invalid email or password');
    }
  },

  register: async (name, email, password, phone) => {
    set({ authLoading: true });
    try {
      const res = await api.post('/auth/register', { name, email, password, phone });
      if (res.data?.success) {
        const { user, token } = res.data.data;
        localStorage.setItem('token', token);
        set({ currentUser: user, isAuthenticated: true, authLoading: false });
        return user;
      }
      throw new Error(res.data?.message || 'Registration failed');
    } catch (err) {
      set({ authLoading: false });
      throw new Error(err.response?.data?.message || err.message || 'Registration failed');
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ currentUser: null, isAuthenticated: false, cart: [], wishlist: [] });
  },

  updateProfile: async (updates) => {
    try {
      const res = await api.put('/auth/profile', updates);
      if (res.data?.success) {
        set({ currentUser: res.data.data });
        return res.data.data;
      }
    } catch (err) {
      set(state => ({ currentUser: { ...state.currentUser, ...updates } }));
    }
  },

  // ====================== DATABASE STATE (Dynamic from Backend) ======================
  products: [],
  categories: [],
  subcategories: [],
  brands: [],
  banners: Array.isArray(cachedHome?.banners) ? cachedHome.banners : [],
  coupons: [],
  offers: [],
  flashSale: null,
  reviews: [],
  homepageSections: cachedHome?.homepageSections || {
    hero: { enabled: true },
    categories: { enabled: true, title: 'Shop by Category' },
    featured: { enabled: true, title: 'Featured Products' },
    trending: { enabled: true, title: 'Trending Now' },
    newArrivals: { enabled: true, title: 'New Arrivals' },
    bestSellers: { enabled: true, title: 'Best Sellers' },
  },
  orders: [],
  settings: {
    siteName: 'ShopVista',
    shippingCharge: 99,
    freeShippingThreshold: 999,
    taxRate: 18,
    currency: 'INR',
    currencySymbol: '₹',
  },
  notifications: [],
  bannersLoaded: Array.isArray(cachedHome?.banners) && cachedHome.banners.length > 0,
  categoriesLoaded: false,
  productsLoaded: false,
  dataLoaded: false,
  dataLoading: false,

  // Fetch Live Data from Backend API progressively so critical above-the-fold content (banners) never waits on slower endpoints
  fetchInitialData: async () => {
    set({ dataLoading: true });
    try {
      const bannersTask = api.get('/banners').then((res) => {
        const next = { bannersLoaded: true };
        if (res.data?.banners) next.banners = res.data.banners;
        if (res.data?.homepageSections) next.homepageSections = res.data.homepageSections;
        set(next);
        writeCachedHomeData({
          ...(res.data?.banners ? { banners: res.data.banners } : {}),
          ...(res.data?.homepageSections ? { homepageSections: res.data.homepageSections } : {}),
        });
      }).catch(() => {
        set({ bannersLoaded: true });
      });

      const categoriesTask = api.get('/categories').then((res) => {
        const next = { categoriesLoaded: true };
        if (res.data?.data) next.categories = res.data.data;
        if (res.data?.subcategories) next.subcategories = res.data.subcategories;
        set(next);
      }).catch(() => {
        set({ categoriesLoaded: true });
      });

      const productsTask = api.get('/products?limit=500').then((res) => {
        const next = { productsLoaded: true };
        if (res.data?.data) next.products = res.data.data;
        set(next);
      }).catch(() => {
        set({ productsLoaded: true });
      });

      const secondaryTask = Promise.allSettled([
        api.get('/brands'),
        api.get('/offers'),
        api.get('/settings'),
        api.get('/reviews'),
        api.get('/coupons'),
      ]).then(([brandRes, offerRes, settingsRes, reviewRes, couponRes]) => {
        const updates = {};
        if (brandRes.status === 'fulfilled' && brandRes.value.data?.data) {
          updates.brands = brandRes.value.data.data;
        }
        if (offerRes.status === 'fulfilled') {
          if (offerRes.value.data?.offers) updates.offers = offerRes.value.data.offers;
          if (offerRes.value.data?.flashSale) updates.flashSale = offerRes.value.data.flashSale;
        }
        if (settingsRes.status === 'fulfilled' && settingsRes.value.data?.data) {
          updates.settings = settingsRes.value.data.data;
        }
        if (reviewRes.status === 'fulfilled' && reviewRes.value.data?.data) {
          updates.reviews = reviewRes.value.data.data;
        }
        if (couponRes.status === 'fulfilled' && couponRes.value.data?.data) {
          updates.coupons = couponRes.value.data.data;
        }
        if (Object.keys(updates).length > 0) set(updates);
      });

      // Load locally stored recent orders for guest sessions
      try {
        const storedOrders = JSON.parse(localStorage.getItem('shopvista_orders') || '[]');
        if (storedOrders.length > 0) {
          set({ orders: storedOrders });
        }
      } catch {}

      get().checkAuth();
      await Promise.allSettled([bannersTask, categoriesTask, productsTask, secondaryTask]);
      set({ dataLoaded: true, dataLoading: false });
    } catch (err) {
      console.warn('Backend sync warning:', err);
      set({ bannersLoaded: true, categoriesLoaded: true, productsLoaded: true, dataLoaded: true, dataLoading: false });
    }
  },

  fetchUserOrders: async () => {
    try {
      const res = await api.get('/orders/my-orders');
      if (res.data?.success && res.data?.data) {
        const serverOrders = res.data.data;
        set(state => {
          const merged = [...serverOrders];
          state.orders.forEach(o => {
            if (!merged.some(m => m._id === o._id)) merged.push(o);
          });
          return { orders: merged };
        });
      }
    } catch {}
  },

  fetchOrderById: async (orderId) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      if (res.data?.success && res.data?.data) {
        const ord = res.data.data;
        set(state => {
          const updated = [ord, ...state.orders.filter(o => o._id !== ord._id && o.orderNumber !== ord.orderNumber)];
          try {
            localStorage.setItem('shopvista_orders', JSON.stringify(updated.slice(0, 20)));
          } catch {}
          return { orders: updated };
        });
        return ord;
      }
    } catch (err) {
      console.warn('Could not fetch order by ID:', err.message);
    }
    // Fallback to local memory if offline
    return get().orders.find(o => o._id === orderId || o.orderNumber === orderId) || null;
  },

  // ====================== CART STATE ======================
  cart: [],

  addToCart: (product, quantity = 1, color = null, size = null) => {
    set(state => {
      const existing = state.cart.find(item =>
        item.productId === product._id && item.color === color && item.size === size
      );
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > product.stock) return state;
        return {
          cart: state.cart.map(item =>
            item.productId === product._id && item.color === color && item.size === size
              ? { ...item, quantity: newQty }
              : item
          )
        };
      }
      return {
        cart: [...state.cart, {
          _id: `cart${Date.now()}`,
          productId: product._id,
          name: product.name,
          price: product.discountPrice || product.price,
          originalPrice: product.price,
          image: product.thumbnail || product.images?.[0],
          slug: product.slug,
          stock: product.stock,
          quantity,
          color,
          size,
        }]
      };
    });
  },

  removeFromCart: (cartItemId) => {
    set(state => ({ cart: state.cart.filter(item => item._id !== cartItemId) }));
  },

  updateCartQuantity: (cartItemId, quantity) => {
    if (quantity < 1) return;
    set(state => ({
      cart: state.cart.map(item =>
        item._id === cartItemId ? { ...item, quantity: Math.min(quantity, item.stock) } : item
      )
    }));
  },

  clearCart: () => set({ cart: [] }),

  getCartTotal: () => {
    const cart = get().cart;
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  },

  getCartCount: () => {
    const cart = get().cart;
    return cart.reduce((total, item) => total + item.quantity, 0);
  },

  // ====================== WISHLIST STATE ======================
  wishlist: [],

  addToWishlist: (product) => {
    set(state => {
      if (state.wishlist.find(item => item.productId === product._id)) return state;
      return {
        wishlist: [...state.wishlist, {
          _id: `wish${Date.now()}`,
          productId: product._id,
          name: product.name,
          price: product.discountPrice || product.price,
          originalPrice: product.price,
          image: product.thumbnail || product.images?.[0],
          slug: product.slug,
          rating: product.rating,
          discountPercentage: product.discountPercentage,
        }]
      };
    });
  },

  removeFromWishlist: (productId) => {
    set(state => ({ wishlist: state.wishlist.filter(item => item.productId !== productId) }));
  },

  isInWishlist: (productId) => {
    return get().wishlist.some(item => item.productId === productId);
  },

  moveToCart: (wishItem) => {
    const product = get().products.find(p => p._id === wishItem.productId);
    if (product) {
      get().addToCart(product);
      get().removeFromWishlist(wishItem.productId);
    }
  },

  // ====================== COUPON STATE ======================
  appliedCoupon: null,
  couponDiscount: 0,

  applyCoupon: async (code) => {
    const cartTotal = get().getCartTotal();
    try {
      const res = await api.post('/coupons/validate', { code, cartTotal });
      if (res.data?.success) {
        const { coupon, discount } = res.data.data;
        set({ appliedCoupon: coupon, couponDiscount: discount });
        return { coupon, discount };
      }
      throw new Error(res.data?.message || 'Invalid coupon');
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message || 'Invalid coupon');
    }
  },

  removeCoupon: () => set({ appliedCoupon: null, couponDiscount: 0 }),

  // ====================== ORDER STATE ======================
  placeOrder: async (orderData) => {
    const { cart, appliedCoupon } = get();
    const payload = {
      products: cart.map(item => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
      })),
      address: orderData.address,
      paymentMethod: orderData.paymentMethod || 'cod',
      couponCode: appliedCoupon?.code || null,
    };

    const res = await api.post('/orders', payload);
    if (res.data?.success) {
      const newOrder = res.data.data;
      set(state => {
        const updatedOrders = [newOrder, ...state.orders];
        try {
          localStorage.setItem('shopvista_orders', JSON.stringify(updatedOrders.slice(0, 20)));
        } catch {}
        return {
          orders: updatedOrders,
          cart: [],
          appliedCoupon: null,
          couponDiscount: 0,
        };
      });
      // Refresh live products from backend to update inventory stock
      get().fetchInitialData();
      return newOrder;
    }
    throw new Error(res.data?.message || 'Failed to place order');
  },

  // ====================== REVIEWS ======================
  submitReview: async (reviewData) => {
    const res = await api.post('/reviews', reviewData);
    if (res.data?.success) {
      return res.data.data;
    }
    throw new Error(res.data?.message || 'Failed to submit review');
  },

  // ====================== ADDRESSES ======================
  addresses: [],

  addAddress: (address) => {
    const newAddr = { ...address, _id: `addr${Date.now()}`, isDefault: get().addresses.length === 0 };
    set(state => ({ addresses: [...state.addresses, newAddr] }));
    return newAddr;
  },

  updateAddress: (addrId, updates) => {
    set(state => ({ addresses: state.addresses.map(a => a._id === addrId ? { ...a, ...updates } : a) }));
  },

  deleteAddress: (addrId) => {
    set(state => ({ addresses: state.addresses.filter(a => a._id !== addrId) }));
  },

  setDefaultAddress: (addrId) => {
    set(state => ({
      addresses: state.addresses.map(a => ({ ...a, isDefault: a._id === addrId }))
    }));
  },
}));

export default useStore;
