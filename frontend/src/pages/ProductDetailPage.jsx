import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, ShoppingCart, Zap, Star, Share2, Shield, Truck, RefreshCw,
  ChevronLeft, ChevronRight, Plus, Minus, Check, AlertCircle, Info
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import ProductCard from '../components/product/ProductCard';
import StarRating from '../components/ui/StarRating';
import { Skeleton } from '../components/ui/Skeleton';
import { formatCurrency, getColorName, formatDate } from '../utils/helpers';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, reviews, addToCart, addToWishlist, removeFromWishlist, isInWishlist, addReview, currentUser, isAuthenticated, dataLoaded } = useStore();

  const product = products.find(p => p.slug === slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZooming, setIsZooming] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedColor(product.colors?.[0] || null);
    setSelectedSize(product.sizes?.[0] || null);
    document.title = `${product.name} - ShopVista`;
    window.scrollTo(0, 0);
  }, [product, slug]);

  if (!product && !dataLoaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[70vh]" aria-busy="true">
        <Skeleton className="h-4 w-56 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
          <Skeleton className="w-full aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-bold text-white mb-2">Product not found</h2>
        <p className="text-slate-400 mb-4">The product you're looking for doesn't exist</p>
        <button onClick={() => navigate('/products')} className="px-4 py-2 bg-indigo-600 text-white rounded-xl">
          Browse Products
        </button>
      </div>
    );
  }

  if (!product.active) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="text-6xl mb-4">⛔</div>
        <h2 className="text-2xl font-bold text-white mb-2">Product Unavailable</h2>
        <p className="text-slate-400 mb-4">This product is currently not available</p>
        <button onClick={() => navigate('/products')} className="px-4 py-2 bg-indigo-600 text-white rounded-xl">
          Browse Products
        </button>
      </div>
    );
  }

  const inWishlist = isInWishlist(product._id);
  const displayPrice = product.discountPrice || product.price;
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold || 10);
  const productReviews = reviews.filter(r => r.productId === product._id && r.approved);
  const relatedProducts = products.filter(p => p.categoryId === product.categoryId && p._id !== product._id && p.active).slice(0, 4);
  const images = product.images || [product.thumbnail];

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, selectedColor, selectedSize);
    toast.success('Added to cart! 🛒');
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, selectedColor, selectedSize);
    navigate('/cart');
  };

  const handleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist(product._id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist(product);
      toast.success('Added to wishlist ❤️');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to leave a review'); return; }
    if (reviewRating === 0) { toast.error('Please select a rating'); return; }
    if (reviewText.trim().length < 10) { toast.error('Review must be at least 10 characters'); return; }
    addReview({
      productId: product._id,
      userId: currentUser._id,
      userName: currentUser.name,
      rating: reviewRating,
      comment: reviewText,
      verified: false,
    });
    setReviewRating(0);
    setReviewText('');
    toast.success('Review submitted for approval!');
  };

  const handleImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoomPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const tabs = ['description', 'specifications', 'reviews', 'shipping'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-400 mb-6">
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-white transition-colors">Products</Link>
        <span>/</span>
        <Link to={`/products?category=${product.categoryId}`} className="hover:text-white transition-colors">{product.category}</Link>
        <span>/</span>
        <span className="text-slate-300 truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          {/* Main image */}
          <div
            className="relative aspect-square rounded-2xl overflow-hidden bg-slate-800/50 cursor-zoom-in"
            onMouseMove={handleImageMouseMove}
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            style={isZooming ? {
              backgroundImage: `url(${images[selectedImage]})`,
              backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
              backgroundSize: '200%',
              backgroundRepeat: 'no-repeat',
            } : {}}
          >
            {!isZooming && (
              <img
                src={images[selectedImage]}
                alt={product.name}
                width={600}
                height={600}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            )}
            {/* Discount badge */}
            {product.discountPercentage > 0 && (
              <div className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                -{product.discountPercentage}% OFF
              </div>
            )}
            {/* Navigation arrows */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedImage(i => Math.max(0, i - 1))}
                  aria-label="Previous product image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center glass rounded-full border border-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedImage(i => Math.min(images.length - 1, i + 1))}
                  aria-label="Next product image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center glass rounded-full border border-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  aria-label={`View image ${i + 1} of ${product.name}`}
                  aria-current={selectedImage === i ? 'true' : undefined}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${selectedImage === i ? 'border-indigo-500' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${i+1}`}
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="text-indigo-400 font-medium text-sm">{product.brand}</span>
            {product.newArrival && <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded-full">New</span>}
            {product.trending && <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-xs rounded-full flex items-center gap-1"><Zap size={10}/> Trending</span>}
            {product.bestSeller && <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded-full">Best Seller</span>}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-white leading-snug">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} reviewCount={product.reviewCount} size={16} />
            <span className="text-slate-400 text-sm">|</span>
            <span className="text-slate-400 text-sm">SKU: {product.sku}</span>
          </div>

          {/* Short Description */}
          <p className="text-slate-300 text-sm leading-relaxed">{product.shortDescription}</p>

          {/* Price */}
          <div className="clay p-4 rounded-xl">
            <div className="flex items-end gap-3 mb-2">
              <span className="text-3xl font-bold text-white">{formatCurrency(displayPrice)}</span>
              {product.discountPrice && product.price !== product.discountPrice && (
                <span className="text-xl text-slate-500 line-through">{formatCurrency(product.price)}</span>
              )}
              {product.discountPercentage > 0 && (
                <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-sm font-bold rounded-full">
                  {product.discountPercentage}% OFF
                </span>
              )}
            </div>
            {product.discountPrice && product.price !== product.discountPrice && (
              <p className="text-emerald-400 text-sm">
                You save: {formatCurrency(product.price - product.discountPrice)}
              </p>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            {isOutOfStock ? (
              <><AlertCircle size={14} className="text-red-400"/><span className="text-red-400 text-sm font-medium">Out of Stock</span></>
            ) : isLowStock ? (
              <><AlertCircle size={14} className="text-orange-400"/><span className="text-orange-400 text-sm font-medium">Only {product.stock} left in stock!</span></>
            ) : (
              <><Check size={14} className="text-emerald-400"/><span className="text-emerald-400 text-sm font-medium">In Stock ({product.stock} available)</span></>
            )}
          </div>

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-sm text-slate-300 mb-2 font-medium">
                Color: <span className="text-white">{getColorName(selectedColor)}</span>
              </p>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === color ? 'border-indigo-400 scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: color }}
                    title={getColorName(color)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div>
              <p className="text-sm text-slate-300 mb-2 font-medium">
                Size: <span className="text-white">{selectedSize}</span>
              </p>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${selectedSize === size ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300' : 'border-white/10 text-slate-400 hover:border-white/30 hover:text-white'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <p className="text-sm text-slate-300 font-medium">Quantity:</p>
            <div className="neu flex items-center rounded-xl overflow-hidden">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="p-2 hover:bg-white/10 transition-colors text-slate-300 hover:text-white"
              >
                <Minus size={14} />
              </button>
              <span className="px-4 py-2 text-white font-semibold min-w-[40px] text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
                className="p-2 hover:bg-white/10 transition-colors text-slate-300 hover:text-white disabled:opacity-30"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={18} />
              Add to Cart
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-semibold shadow-lg shadow-orange-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Zap size={18} />
              Buy Now
            </motion.button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleWishlist}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all text-sm font-medium ${inWishlist ? 'border-pink-500/50 bg-pink-500/10 text-pink-400' : 'border-white/10 text-slate-300 hover:border-pink-500/30 hover:text-pink-400'}`}
            >
              <Heart size={16} className={inWishlist ? 'fill-pink-500 text-pink-500' : ''} />
              {inWishlist ? 'Wishlisted' : 'Wishlist'}
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
            >
              <Share2 size={16} />
              Share
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: <Truck size={14}/>, text: 'Free Shipping', sub: 'Above ₹999' },
              { icon: <Shield size={14}/>, text: 'Secure Payment', sub: '100% Safe' },
              { icon: <RefreshCw size={14}/>, text: 'Easy Returns', sub: '30 days' },
            ].map((badge, i) => (
              <div key={i} className="clay p-3 text-center">
                <div className="text-indigo-400 flex justify-center mb-1">{badge.icon}</div>
                <p className="text-white text-xs font-medium">{badge.text}</p>
                <p className="text-slate-500 text-xs">{badge.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="clay rounded-2xl overflow-hidden mb-12">
        <div className="flex overflow-x-auto hide-scrollbar border-b border-white/10">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-medium capitalize whitespace-nowrap transition-all border-b-2 ${activeTab === tab ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' : 'border-transparent text-slate-400 hover:text-white'}`}
            >
              {tab} {tab === 'reviews' && `(${productReviews.length})`}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'description' && (
            <div className="prose prose-invert max-w-none">
              <p className="text-slate-300 leading-relaxed">{product.description}</p>
              {product.tags?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {product.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-indigo-500/10 text-indigo-400 text-xs rounded-full border border-indigo-500/20">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(product.specifications || {}).map(([key, value]) => (
                <div key={key} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl">
                  <span className="text-slate-400 text-sm font-medium min-w-[120px]">{key}</span>
                  <span className="text-white text-sm">{value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Rating Summary */}
              <div className="flex items-center gap-6 p-4 bg-white/5 rounded-xl">
                <div className="text-center">
                  <p className="text-5xl font-bold text-white">{product.rating}</p>
                  <StarRating rating={product.rating} size={16} />
                  <p className="text-slate-400 text-sm mt-1">{product.reviewCount} reviews</p>
                </div>
              </div>

              {/* Review Form */}
              {isAuthenticated && (
                <div className="clay p-5 rounded-xl">
                  <h3 className="text-white font-semibold mb-4">Write a Review</h3>
                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <p className="text-slate-300 text-sm mb-2">Your Rating</p>
                      <StarRating rating={reviewRating} size={24} interactive onRate={setReviewRating} />
                    </div>
                    <textarea
                      value={reviewText}
                      onChange={e => setReviewText(e.target.value)}
                      placeholder="Share your experience with this product..."
                      rows={4}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none text-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold hover:from-indigo-500 hover:to-purple-500 transition-all"
                    >
                      Submit Review
                    </button>
                  </form>
                </div>
              )}

              {/* Reviews List */}
              <div className="space-y-4">
                {productReviews.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">No reviews yet. Be the first to review!</p>
                ) : (
                  productReviews.map(review => (
                    <div key={review._id} className="clay p-4 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                            {review.userName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-white text-sm font-semibold">{review.userName}</p>
                            {review.verified && <span className="text-xs text-emerald-400">✓ Verified Purchase</span>}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <StarRating rating={review.rating} size={12} />
                          <span className="text-xs text-slate-500">{formatDate(review.createdAt)}</span>
                        </div>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed">{review.comment}</p>
                      <p className="text-xs text-slate-500">👍 {review.helpful} people found this helpful</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-4">
              {[
                { icon: <Truck size={18}/>, title: 'Standard Shipping', desc: 'Free on orders above ₹999. Delivery in 3-5 business days.' },
                { icon: <Zap size={18}/>, title: 'Express Shipping', desc: 'Same-day delivery available for orders before 12 PM. ₹199.' },
                { icon: <Shield size={18}/>, title: 'Secure Packaging', desc: 'All products are packaged safely to prevent damage during transit.' },
                { icon: <RefreshCw size={18}/>, title: 'Return Policy', desc: 'Easy 30-day returns. No questions asked for manufacturing defects.' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 bg-white/5 rounded-xl">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-sm mb-1">{item.title}</h4>
                    <p className="text-slate-400 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-white mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
