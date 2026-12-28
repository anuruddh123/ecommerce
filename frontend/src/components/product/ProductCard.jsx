import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Star, Zap, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../../store/useStore';
import { formatCurrency } from '../../utils/helpers';
import { optimizeImageUrl, buildImageSrcSet } from '../../utils/imageOptimizer';

export default function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useStore();
  const inWishlist = isInWishlist(product._id);

  const handleCardClick = (e) => {
    navigate(`/products/${product.slug || product._id}`);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product);
    toast.success(`${product.name.slice(0, 20)}... added to cart! 🛒`);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(product._id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist(product);
      toast.success('Added to wishlist ❤️');
    }
  };

  const handleQuickView = (e) => {
    e.stopPropagation();
    navigate(`/products/${product.slug || product._id}`);
  };

  const displayPrice = product.discountPrice || product.price;
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 10);

  const rawImg = product.thumbnail || product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80';
  const optimizedImg = optimizeImageUrl(rawImg, { width: 400, quality: 75 });
  const imgSrcSet = buildImageSrcSet(rawImg, [300, 400, 600], 75);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group relative cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="clay overflow-hidden relative rounded-2xl h-full flex flex-col justify-between">
        {/* Image Container */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-800/50 to-slate-900/50 aspect-square">
          {!imgError ? (
            <img
              src={optimizedImg}
              srcSet={imgSrcSet}
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              alt={product.name}
              width={400}
              height={400}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImgError(true)}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600">
              <ShoppingCart size={48} />
            </div>
          )}

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

          {/* Quick actions */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="flex-1 bg-white/90 hover:bg-white text-slate-900 text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              <ShoppingCart size={12} />
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              type="button"
              onClick={handleQuickView}
              aria-label={`View ${product.name}`}
              className="bg-white/90 hover:bg-white text-slate-900 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-all shadow-md cursor-pointer"
              title="View Product"
            >
              <Eye size={14} aria-hidden="true" />
            </button>
          </div>

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            {product.discountPercentage > 0 && (
              <span className="bg-gradient-to-r from-red-600 to-pink-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                -{product.discountPercentage}%
              </span>
            )}
            {product.newArrival && (
              <span className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                NEW
              </span>
            )}
            {product.trending && (
              <span className="bg-gradient-to-r from-orange-700 to-amber-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-sm">
                <Zap size={9} aria-hidden="true" /> HOT
              </span>
            )}
            {isOutOfStock && (
              <span className="bg-slate-700 text-slate-200 text-[11px] font-medium px-2 py-0.5 rounded-full shadow-sm">
                Sold Out
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={inWishlist}
            className="absolute top-1.5 right-1.5 w-10 h-10 flex items-center justify-center rounded-full glass border border-white/10 transition-all hover:scale-110 z-10 cursor-pointer"
            title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <Heart
              size={16}
              aria-hidden="true"
              className={`transition-colors ${inWishlist ? 'text-pink-500 fill-pink-500' : 'text-slate-200'}`}
            />
          </button>
        </div>

        {/* Content */}
        <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
          <div>
            {/* Brand */}
            {product.brand && (
              <p className="text-xs text-indigo-400 font-medium mb-0.5">{product.brand}</p>
            )}

            {/* Name */}
            <h3 className="text-sm font-semibold text-white line-clamp-2 leading-snug group-hover:text-indigo-300 transition-colors">
              {product.name}
            </h3>
          </div>

          <div>
            {/* Rating */}
            <div className="flex items-center gap-1 mb-1.5" aria-label={`Rated ${product.rating || 5} out of 5 stars (${product.reviewCount || 0} reviews)`}>
              {[1, 2, 3, 4, 5].map(s => (
                <Star
                  key={s}
                  size={10}
                  aria-hidden="true"
                  className={s <= Math.round(product.rating || 5) ? 'text-amber-400 fill-amber-400' : 'text-slate-600 fill-slate-600'}
                />
              ))}
              <span className="text-xs text-slate-400 ml-1" aria-hidden="true">({(product.reviewCount || 0).toLocaleString()})</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-bold text-white">
                {formatCurrency(displayPrice)}
              </span>
              {product.discountPrice && product.price !== product.discountPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>

            {/* Stock warning */}
            {isLowStock && (
              <p className="text-xs text-orange-400 mt-1">⚠️ Only {product.stock} left!</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
