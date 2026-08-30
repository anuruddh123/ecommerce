import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import useStore from '../store/useStore';
import { formatCurrency, formatNumber } from '../utils/helpers';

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

export default function AdminAnalytics() {
  const { analytics = {}, orders = [], products = [], users = [] } = useStore();

  const safeOrders = orders || [];
  const safeUsers = users || [];

  // Revenue is ONLY counted for orders that are delivered or paid
  const paidOrders = safeOrders.filter(
    o => o.paymentStatus === 'paid' || o.orderStatus === 'delivered'
  );
  const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = safeOrders.length;
  const pendingOrders = safeOrders.filter(o => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled').length;
  const totalCustomers = safeUsers.filter(u => u.role === 'user').length;
  const avgOrderValue = paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;

  const kpis = [
    { label: 'Total Revenue (Paid/Delivered)', value: formatCurrency(totalRevenue), change: totalRevenue > 0 ? 'Live synced' : '₹0 recorded', positive: totalRevenue > 0 },
    { label: 'Total Orders Placed', value: totalOrders.toLocaleString(), change: `${totalOrders} orders`, positive: true },
    { label: 'Total Customers', value: totalCustomers.toLocaleString(), change: `${totalCustomers} active`, positive: true },
    { label: 'Avg. Paid Order Value', value: formatCurrency(avgOrderValue), change: `${paidOrders.length} completed`, positive: true },
    { label: 'Pending / In Transit', value: pendingOrders.toString(), change: `${pendingOrders} awaiting delivery`, positive: false },
    { label: 'Delivered Orders', value: paidOrders.length.toString(), change: `${paidOrders.length} fulfilled`, positive: true },
  ];

  const revenueByMonth = (analytics?.revenueByMonth || []).filter(m => m.revenue > 0);
  const topProducts = analytics?.topProducts || products.map(p => ({ name: p.name, sales: p.sales || 0 })).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Analytics & Performance</h1>
        <p className="text-slate-400 text-sm">Real-time revenue, order fulfillment, and customer metrics</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="clay p-5 rounded-2xl">
            <p className="text-slate-400 text-xs mb-2">{kpi.label}</p>
            <p className="text-2xl font-bold text-white mb-1">{kpi.value}</p>
            <span className={`text-xs ${kpi.positive ? 'text-emerald-400' : 'text-amber-400'}`}>{kpi.change}</span>
          </motion.div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="clay p-6 rounded-2xl">
        <h3 className="text-white font-semibold mb-4">Revenue Trend</h3>
        {revenueByMonth.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={revenueByMonth}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => `₹${v / 1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-slate-500 text-sm">
            Revenue trend will appear once orders are delivered or marked as paid.
          </div>
        )}
      </div>

      {/* Top Products */}
      <div className="clay p-6 rounded-2xl">
        <h3 className="text-white font-semibold mb-4">Top Performing Products</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={topProducts} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis type="category" dataKey="name" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} width={120} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="sales" fill="#6366f1" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
