import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Truck, Check, Clock, MapPin, CreditCard, ArrowLeft, Loader2 } from 'lucide-react';
import useStore from '../../store/useStore';
import { formatCurrency, formatDateTime, getOrderStatusColor } from '../../utils/helpers';

const STATUS_ICONS = {
  'Order Placed': '📦',
  'Confirmed': '✅',
  'Processing': '⚙️',
  'Packed': '📫',
  'Shipped': '🚚',
  'Out for Delivery': '🛵',
  'Delivered': '🎉',
};

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { orders, fetchOrderById } = useStore();
  const [order, setOrder] = useState(() => orders.find(o => o._id === orderId || o.orderNumber === orderId) || null);
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    let isMounted = true;
    const loadOrder = async () => {
      const found = orders.find(o => o._id === orderId || o.orderNumber === orderId);
      if (found && !order) {
        setOrder(found);
        setLoading(false);
      }
      const fetched = await fetchOrderById(orderId);
      if (isMounted) {
        if (fetched) setOrder(fetched);
        setLoading(false);
      }
    };
    loadOrder();
    return () => { isMounted = false; };
  }, [orderId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <Loader2 size={36} className="animate-spin text-indigo-400 mx-auto mb-3" />
        <h2 className="text-lg font-semibold text-white">Loading order details...</h2>
        <p className="text-slate-400 text-sm mt-1">Retrieving tracking information</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-3">📦</div>
        <h2 className="text-xl font-bold text-white mb-2">Order Not Found</h2>
        <p className="text-slate-400 text-sm mb-4">We could not locate this order. It may have been placed under another account or ID.</p>
        <div className="flex justify-center gap-3">
          <Link to="/products" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-all">
            Continue Shopping
          </Link>
          <Link to="/account/orders" className="px-5 py-2.5 glass hover:bg-white/10 text-slate-300 rounded-xl text-sm font-medium transition-all">
            My Orders
          </Link>
        </div>
      </div>
    );
  }

  const timeline = order.timeline || [
    { status: 'Order Placed', date: order.createdAt, completed: true },
    { status: 'Confirmed', date: order.createdAt, completed: true },
    { status: 'Processing', date: null, completed: false },
    { status: 'Shipped', date: null, completed: false },
    { status: 'Delivered', date: null, completed: false },
  ];

  const currentStatusIndex = timeline.filter(t => t.completed).length - 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/account" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-6">
        <ArrowLeft size={14} />
        Back to Account
      </Link>

      {/* Header */}
      <div className="clay p-6 rounded-2xl mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{order.orderNumber}</h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-medium">
                Live Status
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="text-right">
            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getOrderStatusColor(order.orderStatus)}`}>
              {(order.orderStatus || 'confirmed').replace(/-/g, ' ')}
            </span>
            <p className="text-white font-bold text-xl mt-2">{formatCurrency(order.total)}</p>
          </div>
        </div>
      </div>

      {/* Order Timeline */}
      <div className="clay p-6 rounded-2xl mb-6">
        <h2 className="text-white font-semibold mb-6 flex items-center gap-2">
          <Truck size={16} className="text-indigo-400" />
          Order Tracking & Live Status
        </h2>
        {order.trackingNumber && (
          <p className="text-slate-400 text-sm mb-4">Tracking #: <span className="text-white font-mono">{order.trackingNumber}</span></p>
        )}
        <div className="relative">
          {timeline.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-4 relative"
            >
              {/* Connector line */}
              {i < timeline.length - 1 && (
                <div className={`absolute left-5 top-10 w-0.5 h-8 transition-all ${step.completed ? 'bg-emerald-500' : 'bg-white/10'}`} />
              )}

              {/* Icon */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-lg transition-all ${step.completed ? 'bg-emerald-500/20 border-2 border-emerald-500' : i === currentStatusIndex + 1 ? 'bg-indigo-500/20 border-2 border-indigo-500' : 'bg-white/5 border-2 border-white/10'}`}>
                {step.completed ? (i === currentStatusIndex ? STATUS_ICONS[step.status] || '✅' : <Check size={14} className="text-emerald-400" />) : (
                  <span className="text-slate-500 text-sm">{i + 1}</span>
                )}
              </div>

              <div className="pb-8">
                <p className={`font-medium text-sm ${step.completed ? 'text-white' : 'text-slate-500'}`}>{step.status}</p>
                {step.date && <p className="text-slate-400 text-xs mt-0.5">{formatDateTime(step.date)}</p>}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Products */}
        <div className="clay p-5 rounded-2xl">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Package size={14} className="text-indigo-400" />
            Items ({order.products?.length || 0})
          </h3>
          <div className="space-y-3">
            {(order.products || []).map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <img
                  src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                  onError={e => { e.target.src = 'https://via.placeholder.com/48'; }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium line-clamp-1">{item.name}</p>
                  <p className="text-slate-400 text-xs">Qty: {item.quantity}</p>
                </div>
                <span className="text-white text-sm font-semibold">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Address & Payment */}
        <div className="space-y-4">
          {order.address && (
            <div className="clay p-5 rounded-2xl">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <MapPin size={14} className="text-indigo-400" />
                Delivery Address
              </h3>
              <p className="text-white text-sm font-medium">{order.address.fullName || order.customerName}</p>
              <p className="text-slate-300 text-xs mt-1">{order.address.address}</p>
              <p className="text-slate-300 text-xs">{order.address.city}, {order.address.state} - {order.address.postalCode}</p>
              {order.address.phone && <p className="text-slate-400 text-xs mt-1">📞 {order.address.phone}</p>}
            </div>
          )}

          <div className="clay p-5 rounded-2xl">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <CreditCard size={14} className="text-indigo-400" />
              Payment Summary
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Subtotal</span><span className="text-white">{formatCurrency(order.subtotal || 0)}</span></div>
              {order.couponDiscount > 0 && <div className="flex justify-between"><span className="text-emerald-400">Coupon Discount ({order.couponCode})</span><span className="text-emerald-400">-{formatCurrency(order.couponDiscount)}</span></div>}
              <div className="flex justify-between"><span className="text-slate-400">Shipping</span><span className={order.shipping === 0 ? 'text-emerald-400' : 'text-white'}>{order.shipping === 0 ? 'FREE' : formatCurrency(order.shipping || 0)}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Tax</span><span className="text-white">{formatCurrency(order.tax || 0)}</span></div>
              <div className="border-t border-white/10 pt-2 flex justify-between">
                <span className="text-white font-bold">Total</span>
                <span className="text-indigo-400 font-bold">{formatCurrency(order.total)}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${order.paymentStatus === 'paid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                {order.paymentStatus === 'paid' ? '✓ Payment Successful' : '⏳ Payment on Delivery (COD)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
