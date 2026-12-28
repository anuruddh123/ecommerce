import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, Star, Zap, ArrowRight, Shield, Truck, RefreshCw, Headphones, Package } from 'lucide-react';
import useStore from '../store/useStore';
import HeroBanner from '../components/home/HeroBanner';
import FlashSale from '../components/home/FlashSale';
import SectionHeader from '../components/home/SectionHeader';
import ProductCard from '../components/product/ProductCard';
import { ProductCardSkeleton, Skeleton } from '../components/ui/Skeleton';

export default function HomePage() {
  const {
    products = [],
    categories = [],
    brands = [],
    reviews = [],
    homepageSections = {},
    categoriesLoaded,
    productsLoaded,
  } = useStore();

  useEffect(() => {
    document.title = 'ShopVista - Premium E-Commerce Platform';
  }, []);

  const activeProducts = (products || []).filter(p => p.active);
  const featuredProducts = activeProducts.filter(p => p.featured).slice(0, 8);
  const trendingProducts = activeProducts.filter(p => p.trending).slice(0, 8);
  const newArrivals = activeProducts.filter(p => p.newArrival).slice(0, 8);
  const bestSellers = activeProducts.filter(p => p.bestSeller).slice(0, 8);
  const activeCategories = (categories || []).filter(c => c.active).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  const approvedReviews = (reviews || []).filter(r => r.approved).slice(0, 6);

  const sections = homepageSections || {};

  return (
    <div className="space-y-12 pb-12 min-h-screen">
      {/* Hero Banner */}
      {sections.hero?.enabled !== false && <HeroBanner />}

      {/* Features Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Truck size={20} />, title: 'Free Shipping', desc: 'On orders above ₹999', color: 'from-indigo-500 to-blue-500' },
            { icon: <Shield size={20} />, title: 'Secure Payment', desc: '100% secure transactions', color: 'from-emerald-500 to-teal-500' },
            { icon: <RefreshCw size={20} />, title: 'Easy Returns', desc: '30-day return policy', color: 'from-orange-500 to-amber-500' },
            { icon: <Headphones size={20} />, title: '24/7 Support', desc: 'Always here to help', color: 'from-purple-500 to-pink-500' },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="clay p-4 flex items-center gap-3"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center flex-shrink-0`}>
                {feature.icon}
              </div>
              <div>
                <p className="text-white text-sm font-semibold">{feature.title}</p>
                <p className="text-slate-400 text-xs">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Categories */}
      {sections.categories?.enabled !== false && (!categoriesLoaded || activeCategories.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title={sections.categories?.title || 'Shop by Category'}
            subtitle={sections.categories?.subtitle || 'Explore top collections'}
            viewAllLink="/products"
            viewAllLabel="All Categories"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {!categoriesLoaded
              ? Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="clay p-4 flex flex-col items-center justify-center gap-2 min-h-[96px]">
                    <Skeleton className="w-8 h-8 rounded-lg" />
                    <Skeleton className="h-3 w-14" />
                  </div>
                ))
              : activeCategories.map((cat, i) => (
                  <motion.div
                    key={cat._id || i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -4, scale: 1.02 }}
                  >
                    <Link
                      to={`/products?category=${cat._id}`}
                      className="clay block p-4 text-center group cursor-pointer hover:bg-white/5 transition-all min-h-[96px]"
                    >
                      <div className="text-3xl mb-2 group-hover:scale-110 transition-transform inline-block">
                        {cat.icon || '🛍️'}
                      </div>
                      <p className="text-white text-xs font-semibold truncate">{cat.name}</p>
                    </Link>
                  </motion.div>
                ))}
          </div>
        </section>
      )}

      {/* Flash Sale */}
      <FlashSale />

      {/* Latest Products from Store Catalog */}
      {!productsLoaded ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-busy="true">
          <SectionHeader
            title="Products in Store"
            subtitle="Browse live catalog items"
            viewAllLink="/products"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </section>
      ) : activeProducts.length > 0 ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Products in Store"
            subtitle="Browse live catalog items"
            viewAllLink="/products"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {activeProducts.slice(0, 8).map((product, i) => (
              <ProductCard key={product._id || i} product={product} index={i} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Empty State if No Products in Store */}
      {productsLoaded && activeProducts.length === 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <div className="clay max-w-md mx-auto p-8 rounded-2xl">
            <Package size={40} className="text-indigo-400 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-white mb-2">Welcome to ShopVista</h3>
            <p className="text-slate-400 text-sm mb-4">
              Catalog is currently waiting for products. Any product added in the Admin Panel will appear here instantly.
            </p>
            <a
              href="http://localhost:5175"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-medium transition-all inline-block shadow-lg shadow-indigo-500/25"
            >
              Open Admin Panel to Add Products
            </a>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {sections.featured?.enabled !== false && featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title={sections.featured?.title || 'Featured Products'}
            subtitle={sections.featured?.subtitle}
            viewAllLink="/products?filter=featured"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredProducts.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Trending */}
      {sections.trending?.enabled !== false && trendingProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title={sections.trending?.title || 'Trending Now'}
            subtitle={sections.trending?.subtitle}
            viewAllLink="/products?filter=trending"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {trendingProducts.map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Brands */}
      {sections.brands?.enabled !== false && (brands || []).filter(b => b.active).length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title={sections.brands?.title || 'Top Brands'}
            subtitle={sections.brands?.subtitle}
          />
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-8 gap-3">
            {(brands || []).filter(b => b.active).map((brand, i) => (
              <motion.div
                key={brand._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
              >
                <Link
                  to={`/products?brand=${brand._id}`}
                  className="clay p-4 flex items-center justify-center h-16 hover:bg-white/5 transition-all group"
                >
                  <span className="text-slate-300 group-hover:text-white font-semibold text-sm transition-colors">
                    {brand.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      {sections.reviews?.enabled !== false && approvedReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title={sections.reviews?.title || 'Customer Reviews'}
            subtitle={sections.reviews?.subtitle}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {approvedReviews.map((review, i) => {
              const product = products.find(p => p._id === review.productId);
              return (
                <motion.div
                  key={review._id || i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="clay p-5 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                      {review.userName ? review.userName.charAt(0) : 'U'}
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">{review.userName}</p>
                      {review.verified && (
                        <span className="text-xs text-emerald-400">✓ Verified Purchase</span>
                      )}
                    </div>
                    <div className="ml-auto flex">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={10} className={s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600 fill-slate-600'} />
                      ))}
                    </div>
                  </div>
                  {product && (
                    <p className="text-xs text-indigo-400 font-medium">{product.name.slice(0, 30)}...</p>
                  )}
                  <p className="text-slate-300 text-sm leading-relaxed line-clamp-3">{review.comment}</p>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* Newsletter */}
      {sections.newsletter?.enabled !== false && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="clay-primary rounded-2xl p-5 sm:p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20" />
            <div className="relative">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2">
                {sections.newsletter?.title || 'Join Our Community'}
              </h2>
              <p className="text-indigo-100 text-sm sm:text-base mb-5 sm:mb-6">
                {sections.newsletter?.subtitle || 'Get exclusive deals and latest updates'}
              </p>
              <form onSubmit={e => { e.preventDefault(); }} className="flex flex-col sm:flex-row gap-3 w-full max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  aria-label="Email address for newsletter"
                  className="w-full sm:flex-1 min-w-0 min-h-[44px] px-4 py-2.5 bg-white/15 border border-white/30 rounded-xl text-white placeholder-indigo-100 text-sm focus:outline-none focus:ring-2 focus:ring-white/70 backdrop-blur-sm"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto shrink-0 whitespace-nowrap min-h-[44px] px-5 py-2.5 bg-white text-indigo-900 font-semibold rounded-xl text-sm hover:bg-slate-100 transition-colors shadow-md cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
