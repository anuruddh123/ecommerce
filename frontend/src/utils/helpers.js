// Format currency
export const formatCurrency = (amount, symbol = '₹') => {
  if (amount === undefined || amount === null) return `${symbol}0`;
  return `${symbol}${Number(amount).toLocaleString('en-IN')}`;
};

// Format date
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
};

// Format datetime
export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

// Get relative time
export const getRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 7) return formatDate(dateString);
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

// Generate slug
export const generateSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Truncate text
export const truncate = (text, length = 100) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
};

// Calculate discount
export const calculateDiscount = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

// Get order status color
export const getOrderStatusColor = (status) => {
  const colors = {
    'pending': 'text-yellow-400 bg-yellow-400/10',
    'confirmed': 'text-blue-400 bg-blue-400/10',
    'processing': 'text-purple-400 bg-purple-400/10',
    'packed': 'text-indigo-400 bg-indigo-400/10',
    'shipped': 'text-cyan-400 bg-cyan-400/10',
    'out-for-delivery': 'text-orange-400 bg-orange-400/10',
    'delivered': 'text-green-400 bg-green-400/10',
    'cancelled': 'text-red-400 bg-red-400/10',
    'returned': 'text-pink-400 bg-pink-400/10',
    'refunded': 'text-gray-400 bg-gray-400/10',
  };
  return colors[status] || 'text-gray-400 bg-gray-400/10';
};

// Get payment status color
export const getPaymentStatusColor = (status) => {
  const colors = {
    'pending': 'text-yellow-400',
    'processing': 'text-blue-400',
    'paid': 'text-green-400',
    'failed': 'text-red-400',
    'refunded': 'text-purple-400',
    'cancelled': 'text-gray-400',
  };
  return colors[status] || 'text-gray-400';
};

// Debounce
export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// Filter products
export const filterProducts = (products, filters) => {
  let result = [...products];
  if (filters.category) result = result.filter(p => p.categoryId === filters.category);
  if (filters.subcategory) result = result.filter(p => p.subcategoryId === filters.subcategory);
  if (filters.brand) result = result.filter(p => p.brandId === filters.brand);
  if (filters.minPrice !== undefined) result = result.filter(p => (p.discountPrice || p.price) >= filters.minPrice);
  if (filters.maxPrice !== undefined) result = result.filter(p => (p.discountPrice || p.price) <= filters.maxPrice);
  if (filters.minRating) result = result.filter(p => p.rating >= filters.minRating);
  if (filters.inStock) result = result.filter(p => p.stock > 0);
  if (filters.discount) result = result.filter(p => p.discountPercentage >= filters.discount);
  if (filters.color) result = result.filter(p => p.colors?.includes(filters.color));
  if (filters.size) result = result.filter(p => p.sizes?.includes(filters.size));
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.tags?.some(t => t.toLowerCase().includes(q)) ||
      p.sku?.toLowerCase().includes(q)
    );
  }
  result = result.filter(p => p.active);
  return result;
};

// Sort products
export const sortProducts = (products, sortBy) => {
  const sorted = [...products];
  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
    case 'price-desc':
      return sorted.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
    case 'newest':
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'popular':
      return sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    case 'discount':
      return sorted.sort((a, b) => b.discountPercentage - a.discountPercentage);
    default:
      return sorted;
  }
};

// Paginate array
export const paginate = (array, page, limit) => {
  const start = (page - 1) * limit;
  return {
    data: array.slice(start, start + limit),
    total: array.length,
    totalPages: Math.ceil(array.length / limit),
    currentPage: page,
    hasMore: start + limit < array.length,
  };
};

// Validate email
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Validate phone
export const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''));

// Get star array
export const getStars = (rating) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) stars.push('full');
    else if (i - rating < 1) stars.push('half');
    else stars.push('empty');
  }
  return stars;
};

// Format large numbers
export const formatNumber = (num) => {
  if (num >= 10000000) return `${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return String(num);
};

// Get percentage
export const getPercentage = (value, total) => {
  if (!total) return 0;
  return Math.round((value / total) * 100);
};

// Color hex to name
export const colorNames = {
  '#000000': 'Black',
  '#FFFFFF': 'White',
  '#1a1a2e': 'Navy',
  '#e8e0d5': 'Champagne',
  '#353839': 'Charcoal',
  '#4e3b31': 'Brown',
  '#c0c0c0': 'Silver',
  '#1a1a1a': 'Jet Black',
  '#36454f': 'Slate',
  '#8b4513': 'Saddle Brown',
  '#FF6B35': 'Orange',
  '#0066CC': 'Blue',
  '#FF0000': 'Red',
  '#2d2d2d': 'Graphite',
  '#16213e': 'Midnight Blue',
  '#0f3460': 'Deep Blue',
};

export const getColorName = (hex) => colorNames[hex] || hex;
