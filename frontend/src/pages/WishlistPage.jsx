import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/helpers';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, moveToCart, products } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto"
        >
          <div className="text-8xl mb-6">❤️</div>
          <h2 className="text-2xl font-bold text-white mb-3">Your wishlist is empty</h2>
          <p className="text-slate-400 mb-6">Save items you love and shop them later</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-xl font-semibold hover:from-pink-500 hover:to-rose-500 transition-all shadow-lg"
          >
            Discover Products <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">
          My Wishlist <span className="text-slate-400">({wishlist.length})</span>
        </h1>
        <button
          onClick={() => wishlist.forEach(item => moveToCart(item))}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-all"
        >
          <ShoppingCart size={14} />
          Add All to Cart
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {wishlist.map((item, i) => {
          const product = products.find(p => p._id === item.productId);
          return (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="clay rounded-2xl overflow-hidden group"
            >
              <Link to={`/products/${item.slug}`} className="block">
                <div className="relative aspect-square overflow-hidden bg-slate-800">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {item.discountPercentage > 0 && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      -{item.discountPercentage}%
                    </span>
                  )}
                  <button
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeFromWishlist(item.productId);
                      toast.success('Removed from wishlist');
                    }}
                    className="absolute top-2 right-2 p-1.5 glass rounded-full border border-white/10 text-pink-400 hover:text-pink-300 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <div className="p-3">
                  <p className="text-white text-sm font-semibold line-clamp-2">{item.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-indigo-400 font-bold">{formatCurrency(item.price)}</span>
                    {item.originalPrice !== item.price && (
                      <span className="text-slate-500 text-xs line-through">{formatCurrency(item.originalPrice)}</span>
                    )}
                  </div>
                </div>
              </Link>
              <div className="px-3 pb-3">
                <button
                  onClick={() => {
                    if (product) {
                      moveToCart(item);
                      toast.success('Moved to cart! 🛒');
                    }
                  }}
                  className="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <ShoppingCart size={12} />
                  Move to Cart
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
