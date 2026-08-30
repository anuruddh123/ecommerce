import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Tag, Clock, Copy, Check, Sparkles, Percent, ShoppingBag } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import ProductCard from '../components/product/ProductCard';
import { formatDate } from '../utils/helpers';

export default function OffersPage() {
  const { offers = [], coupons = [], products = [] } = useStore();
  const [copiedCode, setCopiedCode] = useState(null);

  const activeOffers = (offers || []).filter(o =>
    o.active !== false && (!o.endDate || new Date(o.endDate) >= new Date(new Date().setHours(0,0,0,0)))
  );

  const activeCoupons = (coupons || []).filter(c =>
    c.active !== false && (!c.endDate || new Date(c.endDate) >= new Date(new Date().setHours(0,0,0,0)))
  );

  const discountedProducts = (products || []).filter(p =>
    p.active && (p.discountPrice || (p.discountPercentage && p.discountPercentage > 0))
  ).sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success(`Coupon code "${code}" copied! Apply it at checkout. 📋`);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-amber-500/30 text-xs font-semibold text-amber-400 mb-3">
          <Sparkles size={13} />
          Exclusive Discounts & Promos
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Offers & Discounts</h1>
        <p className="text-slate-400 text-sm">Save big on your favorite items with active promo codes and discounts.</p>
      </div>

      {/* Available Coupons */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Tag size={18} className="text-indigo-400" />
            Promo Coupons ({activeCoupons.length})
          </h2>
          <span className="text-xs text-slate-400">Click to copy code</span>
        </div>

        {activeCoupons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeCoupons.map((coupon, i) => (
              <motion.div
                key={coupon._id || i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="clay p-5 rounded-2xl border-2 border-dashed border-indigo-500/30 relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                        <Percent size={16} />
                      </div>
                      <span className="text-xl font-black text-indigo-400 font-mono tracking-wide">{coupon.code}</span>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400">
                      {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                    </span>
                  </div>

                  <p className="text-white font-medium text-sm mb-3">{coupon.description || `Get discount with code ${coupon.code}`}</p>

                  <div className="text-xs text-slate-400 space-y-1 bg-white/5 p-3 rounded-xl mb-4">
                    {coupon.minOrderValue > 0 && <p>• Min order value: <span className="text-white font-medium">₹{coupon.minOrderValue}</span></p>}
                    {coupon.maxDiscount && <p>• Max discount: <span className="text-white font-medium">₹{coupon.maxDiscount}</span></p>}
                    {coupon.endDate && <p>• Valid till: <span className="text-white font-medium">{formatDate(coupon.endDate)}</span></p>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyCode(coupon.code)}
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                    copiedCode === coupon.code
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/25'
                  }`}
                >
                  {copiedCode === coupon.code ? (
                    <>
                      <Check size={16} />
                      Copied to Clipboard!
                    </>
                  ) : (
                    <>
                      <Copy size={15} />
                      Copy Code ({coupon.code})
                    </>
                  )}
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="clay p-8 rounded-2xl text-center">
            <Tag size={32} className="text-slate-600 mx-auto mb-2" />
            <p className="text-white text-sm font-medium">No coupons active at the moment</p>
            <p className="text-slate-400 text-xs mt-1">Check back soon! Coupons added in Admin Panel will appear here live.</p>
          </div>
        )}
      </section>

      {/* Special Offers */}
      {activeOffers.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Zap size={18} className="text-amber-400" />
            Special Deals & Campaigns
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeOffers.map((offer, i) => (
              <motion.div
                key={offer._id || i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="clay-primary rounded-2xl overflow-hidden"
              >
                {offer.banner && (
                  <img src={offer.banner} alt={offer.title} className="w-full h-36 object-cover" />
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white font-bold">{offer.title}</h3>
                    {offer.discountPercentage && (
                      <span className="text-2xl font-black text-amber-400">{offer.discountPercentage}% OFF</span>
                    )}
                  </div>
                  <p className="text-indigo-200 text-xs capitalize mb-3">{(offer.type || 'Special Promotion').replace(/-/g, ' ')}</p>
                  {offer.endDate && (
                    <div className="flex items-center gap-1.5 text-xs text-indigo-200">
                      <Clock size={13} />
                      Valid till {formatDate(offer.endDate)}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Discounted Products */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag size={18} className="text-indigo-400" />
            Discounted Products on Sale ({discountedProducts.length})
          </h2>
          <Link to="/products" className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold">
            View Full Catalog →
          </Link>
        </div>

        {discountedProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {discountedProducts.map((product, i) => (
              <ProductCard key={product._id || i} product={product} index={i} />
            ))}
          </div>
        ) : (
          <div className="clay p-8 rounded-2xl text-center">
            <p className="text-slate-400 text-sm">No discounted products yet. Products with discount prices added in Admin will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
