import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, MapPin, Truck, Tag, CreditCard, ShoppingBag, ChevronRight, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/helpers';

const STEPS = ['Address', 'Delivery', 'Payment', 'Review'];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cart, getCartTotal, appliedCoupon, couponDiscount,
    addresses, addAddress, settings, placeOrder, currentUser
  } = useStore();

  const [step, setStep] = useState(0);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [loading, setLoading] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    type: 'home',
  });

  const subtotal = getCartTotal();
  const deliveryCharge = deliveryMethod === 'express' ? 199 : (subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingCharge);
  const tax = Math.round(subtotal * settings.taxRate / 100);
  const total = subtotal - couponDiscount + deliveryCharge + tax;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const addr = addAddress(newAddress);
    setSelectedAddress(addr._id);
    setShowAddAddress(false);
    toast.success('Address added!');
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress && addresses.length === 0) {
      toast.error('Please add a delivery address');
      return;
    }
    const addr = addresses.find(a => a._id === selectedAddress) || addresses[0];
    setLoading(true);
    try {
      const order = await placeOrder({
        address: addr,
        paymentMethod,
        deliveryMethod,
      });
      toast.success('Order placed successfully! 🎉');
      navigate(`/account/orders/${order._id}`);
    } catch (err) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return selectedAddress || addresses.length > 0;
    if (step === 1) return !!deliveryMethod;
    if (step === 2) return !!paymentMethod;
    return true;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-8">Checkout</h1>

      {/* Steps indicator */}
      <div className="flex items-center justify-between mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white' : 'bg-white/10 text-slate-400'}`}>
                {i < step ? <Check size={16} /> : i + 1}
              </div>
              <span className={`text-xs mt-1 font-medium ${i === step ? 'text-indigo-400' : i < step ? 'text-emerald-400' : 'text-slate-500'}`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 transition-all ${i < step ? 'bg-emerald-500' : 'bg-white/10'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Step Content */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="clay p-6 rounded-2xl"
            >
              {/* Step 0: Address */}
              {step === 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                    <MapPin size={18} className="text-indigo-400" /> Delivery Address
                  </h2>
                  <div className="space-y-3 mb-4">
                    {addresses.map(addr => (
                      <label key={addr._id} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${selectedAddress === addr._id ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-white/30'}`}>
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddress === addr._id}
                          onChange={() => setSelectedAddress(addr._id)}
                          className="mt-1"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-white text-sm font-semibold">{addr.fullName}</p>
                            <span className="text-xs px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-full capitalize">{addr.type}</span>
                            {addr.isDefault && <span className="text-xs text-emerald-400">Default</span>}
                          </div>
                          <p className="text-slate-400 text-sm mt-1">{addr.address}, {addr.city}, {addr.state} - {addr.postalCode}</p>
                          <p className="text-slate-400 text-xs">📞 {addr.phone}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                  {!showAddAddress ? (
                    <button
                      onClick={() => setShowAddAddress(true)}
                      className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                    >
                      <Plus size={14} />
                      Add New Address
                    </button>
                  ) : (
                    <form onSubmit={handleAddressSubmit} className="space-y-4 bg-white/5 p-4 rounded-xl">
                      <h3 className="text-white font-medium text-sm">New Address</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { name: 'fullName', label: 'Full Name', required: true },
                          { name: 'phone', label: 'Phone', required: true },
                          { name: 'address', label: 'Address', className: 'col-span-2', required: true },
                          { name: 'city', label: 'City', required: true },
                          { name: 'state', label: 'State', required: true },
                          { name: 'postalCode', label: 'PIN Code', required: true },
                        ].map(field => (
                          <div key={field.name} className={field.className || ''}>
                            <label className="text-xs text-slate-400 mb-1 block">{field.label}</label>
                            <input
                              type="text"
                              value={newAddress[field.name]}
                              onChange={e => setNewAddress(prev => ({ ...prev, [field.name]: e.target.value }))}
                              required={field.required}
                              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-3">
                        <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium">Save</button>
                        <button type="button" onClick={() => setShowAddAddress(false)} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg text-sm">Cancel</button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Step 1: Delivery */}
              {step === 1 && (
                <div>
                  <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                    <Truck size={18} className="text-indigo-400" /> Delivery Method
                  </h2>
                  <div className="space-y-3">
                    {[
                      { id: 'standard', label: 'Standard Delivery', desc: '3-5 business days', price: subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingCharge, tag: subtotal >= settings.freeShippingThreshold ? 'FREE' : null },
                      { id: 'express', label: 'Express Delivery', desc: '1-2 business days', price: 199, tag: 'FAST' },
                    ].map(method => (
                      <label key={method.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${deliveryMethod === method.id ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-white/30'}`}>
                        <input type="radio" name="delivery" checked={deliveryMethod === method.id} onChange={() => setDeliveryMethod(method.id)} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-white font-medium text-sm">{method.label}</p>
                            {method.tag && <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">{method.tag}</span>}
                          </div>
                          <p className="text-slate-400 text-xs">{method.desc}</p>
                        </div>
                        <span className="text-white font-bold text-sm">{method.price === 0 ? 'FREE' : formatCurrency(method.price)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <div>
                  <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                    <CreditCard size={18} className="text-indigo-400" /> Payment Method
                  </h2>
                  <div className="space-y-3">
                    {[
                      { id: 'upi', label: 'UPI Payment', desc: 'Pay via UPI - Google Pay, PhonePe, Paytm', icon: '📱' },
                      { id: 'card', label: 'Credit/Debit Card', desc: 'Visa, Mastercard, RuPay', icon: '💳' },
                      { id: 'netbanking', label: 'Net Banking', desc: 'All major banks supported', icon: '🏦' },
                      { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: '💵' },
                    ].map(method => (
                      <label key={method.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === method.id ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-white/30'}`}>
                        <input type="radio" name="payment" checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} />
                        <span className="text-2xl">{method.icon}</span>
                        <div>
                          <p className="text-white font-medium text-sm">{method.label}</p>
                          <p className="text-slate-400 text-xs">{method.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <div>
                  <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                    <ShoppingBag size={18} className="text-indigo-400" /> Order Review
                  </h2>
                  <div className="space-y-3 mb-5">
                    {cart.map(item => (
                      <div key={item._id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                        <div className="flex-1">
                          <p className="text-white text-sm font-medium line-clamp-1">{item.name}</p>
                          <p className="text-slate-400 text-xs">Qty: {item.quantity}</p>
                        </div>
                        <span className="text-white font-semibold text-sm">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl text-sm">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-slate-400 mb-1 text-xs">Delivery Address</p>
                        {(() => {
                          const addr = addresses.find(a => a._id === selectedAddress) || addresses[0];
                          return addr ? (
                            <>
                              <p className="text-white text-xs">{addr.fullName}</p>
                              <p className="text-slate-300 text-xs">{addr.address}, {addr.city}</p>
                            </>
                          ) : null;
                        })()}
                      </div>
                      <div>
                        <p className="text-slate-400 mb-1 text-xs">Payment Method</p>
                        <p className="text-white text-xs capitalize">{paymentMethod.replace('-', ' ')}</p>
                        <p className="text-slate-400 text-xs capitalize">{deliveryMethod} delivery</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6">
                <button
                  onClick={() => setStep(s => Math.max(0, s - 1))}
                  disabled={step === 0}
                  className="px-4 py-2 glass rounded-xl text-slate-300 hover:text-white disabled:opacity-50 text-sm border border-white/10"
                >
                  Back
                </button>
                {step < STEPS.length - 1 ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
                    disabled={!canProceed()}
                    className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-medium text-sm disabled:opacity-50 shadow-lg shadow-indigo-500/25"
                  >
                    Continue <ChevronRight size={16} />
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white rounded-xl font-semibold text-sm shadow-lg shadow-emerald-500/25"
                  >
                    {loading ? (
                      <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
                    ) : (
                      <><Check size={16} /> Place Order</>
                    )}
                  </motion.button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="clay p-5 h-fit rounded-2xl sticky top-24">
          <h3 className="text-white font-semibold mb-4">Order Summary</h3>
          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between">
              <span className="text-slate-400">Items ({cart.length})</span>
              <span className="text-white">{formatCurrency(subtotal)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between">
                <span className="text-emerald-400">Coupon ({appliedCoupon?.code})</span>
                <span className="text-emerald-400">-{formatCurrency(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-400">Delivery</span>
              <span className={deliveryCharge === 0 ? 'text-emerald-400' : 'text-white'}>
                {deliveryCharge === 0 ? 'FREE' : formatCurrency(deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Tax (GST {settings.taxRate}%)</span>
              <span className="text-white">{formatCurrency(tax)}</span>
            </div>
            <div className="border-t border-white/10 pt-2 flex justify-between">
              <span className="text-white font-bold">Total</span>
              <span className="text-lg font-bold text-indigo-400">{formatCurrency(total)}</span>
            </div>
          </div>

          {/* Mini cart items */}
          <div className="space-y-2 pt-4 border-t border-white/10">
            {cart.slice(0, 3).map(item => (
              <div key={item._id} className="flex items-center gap-2">
                <img src={item.image} alt={item.name} className="w-8 h-8 rounded object-cover" />
                <span className="text-slate-400 text-xs flex-1 truncate">{item.name}</span>
                <span className="text-white text-xs">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
            {cart.length > 3 && <p className="text-slate-500 text-xs">+{cart.length - 3} more items</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
