import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import useStore from '../../store/useStore';
import { optimizeImageUrl, buildImageSrcSet } from '../../utils/imageOptimizer';

const HERO_IMAGE_SIZES = '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1280px';
const HERO_IMAGE_WIDTHS = [480, 768, 1200];

export default function HeroBanner() {
  const { banners, bannersLoaded } = useStore();
  const activeBanners = banners.filter(b => b.active).sort((a, b) => a.displayOrder - b.displayOrder);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => setCurrent(prev => (prev + 1) % activeBanners.length), 5000);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  // Reserve exact hero height while banners load from API to prevent CLS
  if (!activeBanners.length) {
    if (!bannersLoaded) {
      return (
        <div
          className="relative h-[500px] md:h-[600px] overflow-hidden rounded-2xl mx-4 mt-4 bg-[#1a1a2e] border border-white/5"
          aria-busy="true"
          aria-label="Loading featured banner"
        >
          <div className="absolute inset-0 shimmer" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
          <div className="relative h-full flex items-center px-8 md:px-16">
            <div className="max-w-xl w-full space-y-4">
              <div className="h-6 w-36 rounded-full bg-white/10" />
              <div className="h-10 md:h-14 w-4/5 rounded-xl bg-white/10" />
              <div className="h-5 w-2/3 rounded-lg bg-white/10" />
              <div className="h-12 w-36 rounded-xl bg-white/10 mt-4" />
            </div>
          </div>
        </div>
      );
    }
    return null;
  }

  const banner = activeBanners[current] || activeBanners[0];
  const heroSrc = optimizeImageUrl(banner.image, { width: 1200, quality: 75 });
  const heroSrcSet = buildImageSrcSet(banner.image, HERO_IMAGE_WIDTHS, 75);

  return (
    <div className="relative h-[500px] md:h-[600px] overflow-hidden rounded-2xl mx-4 mt-4 bg-[#1a1a2e]">
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={banner._id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <img
            src={heroSrc}
            srcSet={heroSrcSet}
            sizes={HERO_IMAGE_SIZES}
            alt={banner.title}
            width={1200}
            height={600}
            loading="eager"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

          {/* Content */}
          <div className="absolute inset-0 flex items-center px-8 md:px-16">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="max-w-xl"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-white/20 text-xs text-indigo-300 mb-4"
              >
                ✨ Limited Time Offer
              </motion.div>
              <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-4">
                {banner.title}
              </h1>
              <p className="text-slate-300 text-base md:text-lg mb-8 leading-relaxed">
                {banner.subtitle}
              </p>
              <Link
                to={banner.buttonUrl || '/products'}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold shadow-xl shadow-indigo-500/30 transition-all hover:gap-3"
              >
                {banner.buttonText || 'Shop Now'}
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      {activeBanners.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setCurrent((current - 1 + activeBanners.length) % activeBanners.length)}
            aria-label="Previous banner"
            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center glass rounded-full border border-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setCurrent((current + 1) % activeBanners.length)}
            aria-label="Next banner"
            className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center glass rounded-full border border-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-0">
            {activeBanners.map((item, i) => (
              <button
                key={item._id || i}
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Go to slide ${i + 1}: ${item.title || 'Banner'}`}
                aria-current={i === current ? 'true' : undefined}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`block transition-all duration-300 rounded-full ${i === current ? 'w-6 h-2 bg-indigo-500' : 'w-2 h-2 bg-white/60'}`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
