import { motion } from 'framer-motion';
import {
  TrendingUp, ShoppingBag, Users, Package, AlertTriangle, Truck,
  Tag, Zap, ArrowUpRight, ArrowDownRight, DollarSign, Inbox
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import useStore from '../store/useStore';
import { formatCurrency, formatNumber, getOrderStatusColor } from '../utils/helpers';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass border border-white/10 p-3 rounded-xl shadow-xl">
        <p className="text-slate-300 text-xs mb-1 font-medium">{label}</p>
        {payload.map((p, i) => {
          const nameStr = String(p.name || '');
          const isRev = nameStr.toLowerCase().includes('revenue') || nameStr.toLowerCase().includes('sales');
          return (
            <p key={i} className="text-white text-sm font-semibold">
              {nameStr || 'Value'}: {isRev ? formatCurrency(p.value || 0) : (p.value ?? 0)}
            </p>
          );
        })}
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const { analytics = {}, orders = [], products = [], users = [], coupons = [], offers = [] } = useStore();

  const safeOrders = orders || [];
  const safeProducts = products || [];
  const safeCoupons = coupons || [];
  const safeOffers = offers || [];
  const safeUsers = users || [];

  const recentOrders = safeOrders.slice(0, 5);
  const lowStockProducts = safeProducts.filter(p => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10));
  const outOfStockProducts = safeProducts.filter(p => p.stock === 0);

  // Revenue is ONLY counted for orders that have been paid or delivered
  const deliveredOrPaidOrders = safeOrders.filter(
    o => o.paymentStatus === 'paid' || o.orderStatus === 'delivered'
  );
  const totalRevenue = deliveredOrPaidOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalCustomers = safeUsers.filter(u => u.role === 'user').length;

  const topProducts = analytics?.topProducts || safeProducts.map(p => ({ name: p.name, sales: p.sales || 0 })).slice(0, 5);
  const revenueData = (analytics?.revenueByMonth || []).filter(m => m.revenue > 0);
  const categoryData = analytics?.salesByCategory || [];

  const revenueGrowth = analytics?.revenueGrowth !== undefined
    ? analytics.revenueGrowth
    : (totalRevenue > 0 ? 100 : undefined);

  const ordersGrowth = analytics?.ordersGrowth !== undefined
    ? analytics.ordersGrowth
    : (safeOrders.length > 0 ? 100 : undefined);

  const stats = [
    {
      title: 'Total Revenue',
      value: totalRevenue,
      changeText: totalRevenue === 0 ? '₹0 total sales recorded' : 'Live synced from store orders',
      change: revenueGrowth,
      icon: <DollarSign size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-indigo-500 to-purple-600',
      prefix: '₹'
    },
    {
      title: 'Total Orders',
      value: safeOrders.length,
      changeText: safeOrders.length === 0 ? '0 customer orders' : `${safeOrders.length} placed orders`,
      change: ordersGrowth,
      icon: <ShoppingBag size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-pink-500 to-rose-600'
    },
    {
      title: 'Total Customers',
      value: totalCustomers,
      changeText: totalCustomers === 0 ? '0 registered customers' : `${totalCustomers} active buyers`,
      icon: <Users size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-emerald-500 to-teal-600'
    },
    {
      title: 'Total Products',
      value: safeProducts.length,
      changeText: `${safeProducts.filter(p => p.active).length} active in catalog`,
      icon: <Package size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-amber-500 to-orange-600'
    },
    {
      title: 'Pending Orders',
      value: safeOrders.filter(o => o.orderStatus === 'confirmed' || o.orderStatus === 'processing').length,
      changeText: 'Requires fulfillment',
      icon: <Truck size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-blue-500 to-cyan-600'
    },
    {
      title: 'Low Stock Items',
      value: lowStockProducts.length + outOfStockProducts.length,
      changeText: `${outOfStockProducts.length} out of stock`,
      icon: <AlertTriangle size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-red-500 to-orange-600'
    },
    {
      title: 'Active Coupons',
      value: safeCoupons.filter(c => c.active).length,
      changeText: `${safeCoupons.length} coupons configured`,
      icon: <Tag size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-violet-500 to-purple-600'
    },
    {
      title: 'Active Offers',
      value: safeOffers.filter(o => o.active).length,
      changeText: `${safeOffers.length} deals running`,
      icon: <Zap size={18} className="text-white" />,
      color: 'bg-gradient-to-br from-yellow-500 to-amber-600'
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">Live store analytics synced with backend database.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="clay p-4 rounded-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-slate-400 text-xs">{stat.title}</p>
              <div className={`w-8 h-8 rounded-lg ${stat.color} flex items-center justify-center flex-shrink-0`}>
                {stat.icon}
              </div>
            </div>
            <p className="text-xl font-bold text-white">
              {stat.prefix}{typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
            </p>
            {stat.change !== undefined ? (
              <p className={`text-xs mt-1 ${stat.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {stat.change >= 0 ? '↑' : '↓'} {Math.abs(stat.change)}% vs baseline
              </p>
            ) : (
              <p className="text-slate-400 text-xs mt-1 truncate">
                {stat.changeText}
              </p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="clay p-6 rounded-2xl">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-indigo-400" />
            Revenue Overview
          </h3>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${formatNumber(v)}`} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex flex-col items-center justify-center text-center">
              <Inbox size={32} className="text-slate-600 mb-2" />
              <p className="text-slate-400 text-xs">Revenue charts will populate as customer orders come in.</p>
            </div>
          )}
        </div>

        {/* Sales by Category */}
        <div className="clay p-6 rounded-2xl">
          <h3 className="text-white font-semibold mb-4">Sales by Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span className="text-slate-400 text-xs">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex flex-col items-center justify-center text-center">
              <Inbox size={32} className="text-slate-600 mb-2" />
              <p className="text-slate-400 text-xs">Category sales will appear after orders are placed.</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="clay p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Orders</h3>
            <a href="/orders" className="text-indigo-400 text-xs hover:text-indigo-300">View All →</a>
          </div>
          <div className="space-y-3">
            {recentOrders.length > 0 ? (
              recentOrders.map(order => (
                <div key={order._id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{order.orderNumber}</p>
                    <p className="text-slate-400 text-xs">{(order.products || []).length} items • {new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize font-medium ${getOrderStatusColor(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                  <span className="text-white text-sm font-semibold">{formatCurrency(order.total)}</span>
                </div>
              ))
            ) : (
              <div className="py-8 text-center">
                <Inbox size={28} className="text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-xs">No orders placed yet. Live orders from storefront will appear here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="clay p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Products in Store</h3>
            <a href="/products" className="text-indigo-400 text-xs hover:text-indigo-300">Manage ({safeProducts.length}) →</a>
          </div>
          <div className="space-y-3">
            {safeProducts.length > 0 ? (
              safeProducts.slice(0, 5).map((product, i) => (
                <div key={product._id || i} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-xs flex items-center justify-center font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <img src={product.thumbnail} alt={product.name} className="w-8 h-8 rounded-lg object-cover flex-shrink-0" onError={e => { e.target.src = 'https://via.placeholder.com/32'; }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">{product.name}</p>
                    <p className="text-slate-400 text-xs">{formatCurrency(product.discountPrice || product.price)} • {product.stock} in stock</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center">
                <Package size={28} className="text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-xs">No products in catalog yet. Click "Manage" to add your first product.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="clay p-6 rounded-2xl border border-amber-500/20">
          <h3 className="text-amber-400 font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle size={16} />
            Low Stock Alert ({lowStockProducts.length} products)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {lowStockProducts.slice(0, 6).map(product => (
              <div key={product._id} className="flex items-center gap-3 p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                <img src={product.thumbnail} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs truncate">{product.name}</p>
                  <p className="text-amber-400 text-xs font-semibold">{product.stock} units left</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
