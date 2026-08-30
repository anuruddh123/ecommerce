import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Plus, Minus, Trash2, Tag, ArrowRight, ArrowLeft, Package } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/helpers';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    cart, removeFromCart, updateCartQuantity, clearCart,
    appliedCoupon, couponDiscount, applyCoupon, removeCoupon,
    getCartTotal, settings, isAuthenticated
  } = useStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const subtotal = getCartTotal();
  const shipping = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingCharge;
  const tax = Math.round(subtotal * settings.taxRate / 100);
  const total = subtotal - couponDiscount + shipping + tax;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const { discount } = await applyCoupon(couponCode);
      toast.success(`Coupon applied! You save ${formatCurrency(discount)}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to checkout');
      navigate('/auth/login');
      return;
    }
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto"
        >
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-2xl font-bold text-white mb-3">Your cart is empty</h2>
          <p className="text-slate-400 mb-6">Looks like you haven't added any products yet. Start shopping!</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25"
          >
            <Package size={18} />
            Browse Products
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">Shopping Cart ({cart.length} items)</h1>
        <button
          onClick={clearCart}
          className="text-sm text-red-400 hover:text-red-300 transition-colors flex items-center gap-1"
        >
          <Trash2 size={14} />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cart.map(item => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                className="clay p-4 flex gap-4"
              >
                {/* Image */}
                <Link to={`/products/${item.slug}`} className="flex-shrink-0">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-800">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.slug}`}>
                    <h3 className="text-white font-semibold text-sm hover:text-indigo-300 transition-colors line-clamp-2">{item.name}</h3>
                  </Link>
                  {item.color && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-xs text-slate-400">Color:</span>
                      <div className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: item.color }} />
                    </div>
                  )}
                  {item.size && <p className="text-xs text-slate-400 mt-0.5">Size: {item.size}</p>}

                  <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                    {/* Quantity */}
                    <div className="neu flex items-center rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateCartQuantity(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-1.5 hover:bg-white/10 transition-colors text-slate-300 hover:text-white disabled:opacity-30"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-3 text-white text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item._id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        className="p-1.5 hover:bg-white/10 transition-colors text-slate-300 hover:text-white disabled:opacity-30"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <p className="text-white font-bold">{formatCurrency(item.price * item.quantity)}</p>
                      <p className="text-slate-400 text-xs">{formatCurrency(item.price)} each</p>
                    </div>
                  </div>
                </div>

                {/* Remove */}
                <button
                  onClick={() => { removeFromCart(item._id); toast.success('Item removed'); }}
                  className="text-slate-400 hover:text-red-400 transition-colors flex-shrink-0 p-1"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>

          <Link to="/products" className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors text-sm mt-4">
            <ArrowLeft size={14} />
            Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="clay p-5">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Tag size={16} className="text-indigo-400" />
              Coupon Code
            </h3>
            {appliedCoupon ? (
              <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <div>
                  <p className="text-emerald-400 font-semibold text-sm">{appliedCoupon.code}</p>
                  <p className="text-emerald-300 text-xs">-{formatCurrency(couponDiscount)} discount applied</p>
                </div>
                <button onClick={removeCoupon} className="text-slate-400 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={couponLoading || !couponCode.trim()}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {['SAVE20', 'FLAT200', 'NEWUSER'].map(code => (
                <button
                  key={code}
                  onClick={() => setCouponCode(code)}
                  className="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-indigo-400 rounded-lg border border-white/10 transition-colors"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="clay p-5">
            <h3 className="text-white font-semibold mb-4">Order Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Subtotal ({cart.length} items)</span>
                <span className="text-white">{formatCurrency(subtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-emerald-400">Coupon Discount</span>
                  <span className="text-emerald-400">-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Shipping</span>
                <span className={shipping === 0 ? 'text-emerald-400' : 'text-white'}>
                  {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Tax ({settings.taxRate}% GST)</span>
                <span className="text-white">{formatCurrency(tax)}</span>
              </div>
              <div className="border-t border-white/10 pt-3 flex justify-between">
                <span className="text-white font-bold">Total</span>
                <span className="text-xl font-bold text-indigo-400">{formatCurrency(total)}</span>
              </div>
            </div>
            {shipping === 0 && <p className="text-emerald-400 text-xs mt-2">✓ You qualify for free shipping!</p>}
            {shipping > 0 && (
              <p className="text-slate-400 text-xs mt-2">
                Add {formatCurrency(settings.freeShippingThreshold - subtotal)} more for free shipping
              </p>
            )}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleCheckout}
              className="w-full mt-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all"
            >
              Proceed to Checkout
              <ArrowRight size={16} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
