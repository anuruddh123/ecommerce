import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Eye, ChevronDown, Package } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency, formatDate, getOrderStatusColor, getPaymentStatusColor } from '../utils/helpers';
import Modal from '../components/ui/Modal';

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'out-for-delivery', 'delivered', 'cancelled', 'returned', 'refunded'];

export default function AdminOrders() {
  const { orders, updateOrderStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filtered = orders.filter(o => {
    const matchSearch = !search || o.orderNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.orderStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const updated = await updateOrderStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus.replace(/-/g, ' ')}`);
      if (selectedOrder?._id === orderId || selectedOrder?.orderNumber === orderId) {
        setSelectedOrder(updated || { ...selectedOrder, orderStatus: newStatus });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Orders</h1>
        <p className="text-slate-400 text-sm">{orders.length} total orders</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'All', value: orders.length, color: 'text-white' },
          { label: 'Pending', value: orders.filter(o => o.orderStatus === 'pending' || o.orderStatus === 'confirmed').length, color: 'text-amber-400' },
          { label: 'Processing', value: orders.filter(o => ['processing', 'packed'].includes(o.orderStatus)).length, color: 'text-blue-400' },
          { label: 'Shipped', value: orders.filter(o => ['shipped', 'out-for-delivery'].includes(o.orderStatus)).length, color: 'text-cyan-400' },
          { label: 'Delivered', value: orders.filter(o => o.orderStatus === 'delivered').length, color: 'text-emerald-400' },
        ].map(stat => (
          <div key={stat.label} className="clay p-3 rounded-xl text-center">
            <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-slate-400 text-xs">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="clay p-4 rounded-2xl flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by order number..."
            className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-[#1a1a2e] border border-white/10 text-slate-300 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="all" className="bg-[#1a1a2e]">All Statuses</option>
          {ORDER_STATUSES.map(s => <option key={s} value={s} className="bg-[#1a1a2e] capitalize">{s.replace(/-/g, ' ')}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="clay rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-white/10">
                {['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-slate-400 text-xs font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <motion.tr key={order._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-white text-sm font-mono font-medium">{order.orderNumber}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-300 text-sm">{order.address.fullName}</p>
                    <p className="text-slate-500 text-xs">{order.address.city}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex -space-x-1">
                      {order.products.slice(0, 3).map((p, i) => (
                        <img key={i} src={p.image} alt={p.name} className="w-7 h-7 rounded-full border border-white/10 object-cover" />
                      ))}
                      {order.products.length > 3 && (
                        <div className="w-7 h-7 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-xs text-slate-400">
                          +{order.products.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white text-sm font-semibold">{formatCurrency(order.total)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${getPaymentStatusColor(order.paymentStatus)}`}>{order.paymentStatus}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="relative">
                      <select
                        value={order.orderStatus}
                        onChange={e => handleStatusUpdate(order._id, e.target.value)}
                        className={`text-xs px-2 py-1 rounded-full border-0 outline-none cursor-pointer ${getOrderStatusColor(order.orderStatus)} bg-transparent capitalize`}
                      >
                        {ORDER_STATUSES.map(s => <option key={s} value={s} className="bg-[#1a1a2e] text-white capitalize">{s.replace(/-/g, ' ')}</option>)}
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Package size={40} className="text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No orders found</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title={`Order ${selectedOrder?.orderNumber}`} size="lg">
        {selectedOrder && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-slate-400 text-xs mb-1">Customer</p>
                <p className="text-white text-sm font-semibold">{selectedOrder.address.fullName}</p>
                <p className="text-slate-300 text-xs">{selectedOrder.address.phone}</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <p className="text-slate-400 text-xs mb-1">Address</p>
                <p className="text-slate-300 text-xs">{selectedOrder.address.address}, {selectedOrder.address.city}</p>
                <p className="text-slate-300 text-xs">{selectedOrder.address.state} - {selectedOrder.address.postalCode}</p>
              </div>
            </div>
            <div>
              <p className="text-slate-400 text-xs mb-2">Items</p>
              <div className="space-y-2">
                {selectedOrder.products.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="text-white text-sm">{item.name}</p>
                      <p className="text-slate-400 text-xs">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-white text-sm">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-3 bg-white/5 rounded-xl space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Subtotal</span><span className="text-white">{formatCurrency(selectedOrder.subtotal)}</span></div>
              {selectedOrder.couponDiscount > 0 && <div className="flex justify-between"><span className="text-emerald-400">Coupon</span><span className="text-emerald-400">-{formatCurrency(selectedOrder.couponDiscount)}</span></div>}
              <div className="flex justify-between"><span className="text-slate-400">Shipping</span><span className="text-white">{selectedOrder.shipping === 0 ? 'FREE' : formatCurrency(selectedOrder.shipping)}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Tax</span><span className="text-white">{formatCurrency(selectedOrder.tax)}</span></div>
              <div className="border-t border-white/10 pt-2 flex justify-between"><span className="text-white font-bold">Total</span><span className="text-indigo-400 font-bold">{formatCurrency(selectedOrder.total)}</span></div>
            </div>
            <div>
              <p className="text-slate-400 text-xs mb-2">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUSES.map(s => (
                  <button
                    key={s}
                    onClick={() => handleStatusUpdate(selectedOrder._id, s)}
                    className={`text-xs px-3 py-1.5 rounded-lg capitalize transition-all ${selectedOrder.orderStatus === s ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}
                  >
                    {s.replace(/-/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
