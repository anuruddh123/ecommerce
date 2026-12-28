import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Clock, ShoppingCart } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../../store/useStore';
import { formatCurrency } from '../../utils/helpers';
import { optimizeImageUrl, buildImageSrcSet } from '../../utils/imageOptimizer';

function CountdownTimer({ endTime }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculate = () => {
      const diff = new Date(endTime) - new Date();
      if (diff <= 0) { setTimeLeft({ hours: 0, minutes: 0, seconds: 0 }); return; }
      setTimeLeft({
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  const pad = n => String(n).padStart(2, '0');

  return (
    <div className="flex items-center gap-2">
      <Clock size={14} className="text-red-400" />
      {[timeLeft.hours, timeLeft.minutes, timeLeft.seconds].map((val, i) => (
        <div key={i} className="flex items-center gap-1">
          <motion.div
            key={val}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="neu w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold text-white tabular-nums"
          >
            {pad(val)}
          </motion.div>
          {i < 2 && <span className="text-red-400 font-bold">:</span>}
        </div>
      ))}
    </div>
  );
}

export default function FlashSale() {
  const { flashSale, products, addToCart, homepageSections } = useStore();
  if (!homepageSections.flashSale?.enabled || !flashSale?.active) return null;

  const flashProducts = products.filter(p => flashSale.products?.includes(p._id) && p.active && p.stock > 0);
  if (!flashProducts.length) return null;

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success('Added to cart! 🛒');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="clay-primary rounded-2xl p-6 overflow-hidden relative">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Zap size={20} className="text-amber-400" />
                <h2 className="text-2xl font-bold text-white">{homepageSections.flashSale?.title || '⚡ Flash Sale'}</h2>
              </div>
              <p className="text-indigo-100 text-sm">{homepageSections.flashSale?.subtitle}</p>
            </div>
            <CountdownTimer endTime={flashSale.endTime} />
          </div>

          {/* Products */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {flashProducts.slice(0, 4).map((product, i) => {
              const soldPercent = Math.min(75 + i * 5, 95);
              return (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/10 backdrop-blur rounded-xl p-3 hover:bg-white/15 transition-all group"
                >
                  <Link to={`/products/${product.slug}`}>
                    <div className="aspect-square mb-3 rounded-lg overflow-hidden bg-white/5">
                      <img
                        src={optimizeImageUrl(product.thumbnail, { width: 400, quality: 75 })}
                        srcSet={buildImageSrcSet(product.thumbnail, [300, 400, 600], 75)}
                        sizes="(max-width: 768px) 50vw, 25vw"
                        alt={product.name}
                        width={400}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <p className="text-white text-xs font-semibold line-clamp-2 mb-2">{product.name}</p>
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-white font-bold text-sm">{formatCurrency(product.discountPrice || product.price)}</span>
                      {product.discountPrice && (
                        <span className="text-indigo-100 text-xs line-through">{formatCurrency(product.price)}</span>
                      )}
                    </div>
                    {/* Stock progress */}
                    <div className="space-y-1 mb-3">
                      <div className="flex justify-between text-xs text-indigo-100">
                        <span>Sold: {soldPercent}%</span>
                        <span>{product.stock} left</span>
                      </div>
                      <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${soldPercent}%` }}
                          transition={{ delay: 0.5 + i * 0.1, duration: 0.8 }}
                          className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                        />
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    className="w-full min-h-[40px] py-2 rounded-lg bg-white text-indigo-900 hover:bg-indigo-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ShoppingCart size={13} aria-hidden="true" />
                    Add to Cart
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
