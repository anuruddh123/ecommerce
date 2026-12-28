import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, X, ChevronDown, ChevronUp, SlidersHorizontal, Grid2X2, List } from 'lucide-react';
import useStore from '../store/useStore';
import ProductCard from '../components/product/ProductCard';
import { filterProducts, sortProducts, paginate, formatCurrency } from '../utils/helpers';
import { ProductCardSkeleton } from '../components/ui/Skeleton';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'discount', label: 'Highest Discount' },
];

const RATINGS = [4, 3, 2, 1];
const PRICE_RANGES = [
  { label: 'Under ₹1,000', min: 0, max: 1000 },
  { label: '₹1,000 - ₹5,000', min: 1000, max: 5000 },
  { label: '₹5,000 - ₹20,000', min: 5000, max: 20000 },
  { label: '₹20,000 - ₹50,000', min: 20000, max: 50000 },
  { label: 'Above ₹50,000', min: 50000, max: Infinity },
];

function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/10 py-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-white font-medium text-sm mb-2"
      >
        {title}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('newest');
  const [filters, setFilters] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [gridView, setGridView] = useState('4');
  const LIMIT = 12;

  const { products, categories, brands, subcategories } = useStore();

  // Parse URL params on mount
  useEffect(() => {
    const newFilters = {};
    if (searchParams.get('category')) newFilters.category = searchParams.get('category');
    if (searchParams.get('brand')) newFilters.brand = searchParams.get('brand');
    if (searchParams.get('search')) newFilters.search = searchParams.get('search');
    if (searchParams.get('sort')) setSortBy(searchParams.get('sort'));
    if (searchParams.get('filter') === 'featured') newFilters.featured = true;
    if (searchParams.get('filter') === 'trending') newFilters.trending = true;
    if (searchParams.get('filter') === 'bestseller') newFilters.bestSeller = true;
    setFilters(newFilters);

    // Simulate loading
    setLoading(true);
    setTimeout(() => setLoading(false), 600);
  }, [searchParams]);

  const handleFilter = (key, value) => {
    setFilters(prev => {
      const updated = { ...prev };
      if (value === null || value === undefined) delete updated[key];
      else updated[key] = value;
      return updated;
    });
    setPage(1);
  };

  const clearAllFilters = () => { setFilters({}); setPage(1); };

  const activeFilterCount = Object.keys(filters).length;

  // Apply filters
  const filteredProducts = useMemo(() => {
    let result = filterProducts(products, filters);
    if (filters.featured) result = result.filter(p => p.featured);
    if (filters.trending) result = result.filter(p => p.trending);
    if (filters.bestSeller) result = result.filter(p => p.bestSeller);
    return sortProducts(result, sortBy);
  }, [products, filters, sortBy]);

  const { data: paginatedProducts, totalPages, total } = paginate(filteredProducts, page, LIMIT);

  const gridClass = {
    '2': 'grid-cols-1 sm:grid-cols-2',
    '3': 'grid-cols-2 sm:grid-cols-3',
    '4': 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  }[gridView] || 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

  const activeCat = categories.find(c => c._id === filters.category);
  const pageTitle = filters.search ? `Search: "${filters.search}"` : activeCat ? activeCat.name : 'All Products';

  useEffect(() => {
    document.title = `${pageTitle} - ShopVista`;
  }, [pageTitle]);

  const Sidebar = () => (
    <div className="space-y-0">
      {/* Categories */}
      <FilterSection title="Category">
        <div className="space-y-1">
          <button
            onClick={() => handleFilter('category', null)}
            className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors ${!filters.category ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            All Categories
          </button>
          {categories.filter(c => c.active).map(cat => {
            const count = products.filter(p =>
              p.active && (
                p.categoryId === cat._id ||
                p.category?.toLowerCase() === cat.name?.toLowerCase() ||
                p.category?.toLowerCase() === cat.slug?.toLowerCase()
              )
            ).length;
            return (
              <button
                key={cat._id}
                onClick={() => handleFilter('category', cat._id)}
                className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-2 ${filters.category === cat._id ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span className="ml-auto text-xs text-slate-500">({count})</span>
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Brands */}
      <FilterSection title="Brand" defaultOpen={false}>
        <div className="space-y-1">
          {brands.filter(b => b.active).map(brand => (
            <label key={brand._id} className="flex items-center gap-2 px-2 py-1.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.brand === brand._id}
                onChange={() => handleFilter('brand', filters.brand === brand._id ? null : brand._id)}
                className="rounded border-slate-600 text-indigo-500 bg-slate-800"
              />
              <span className="text-sm text-slate-400 group-hover:text-white transition-colors">{brand.name}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range" defaultOpen={false}>
        <div className="space-y-1">
          {PRICE_RANGES.map((range, i) => (
            <button
              key={i}
              onClick={() => {
                if (filters.minPrice === range.min && filters.maxPrice === range.max) {
                  handleFilter('minPrice', null);
                  handleFilter('maxPrice', null);
                } else {
                  handleFilter('minPrice', range.min);
                  handleFilter('maxPrice', range.max === Infinity ? undefined : range.max);
                }
              }}
              className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors ${filters.minPrice === range.min ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection title="Rating" defaultOpen={false}>
        <div className="space-y-1">
          {RATINGS.map(r => (
            <button
              key={r}
              onClick={() => handleFilter('minRating', filters.minRating === r ? null : r)}
              className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors flex items-center gap-2 ${filters.minRating === r ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {'⭐'.repeat(r)} & Above
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability" defaultOpen={false}>
        <label className="flex items-center gap-2 px-2 py-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={!!filters.inStock}
            onChange={e => handleFilter('inStock', e.target.checked || null)}
            className="rounded border-slate-600 text-indigo-500 bg-slate-800"
          />
          <span className="text-sm text-slate-400">In Stock Only</span>
        </label>
      </FilterSection>

      {/* Discount */}
      <FilterSection title="Discount" defaultOpen={false}>
        <div className="space-y-1">
          {[10, 20, 30, 40, 50].map(pct => (
            <button
              key={pct}
              onClick={() => handleFilter('discount', filters.discount === pct ? null : pct)}
              className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors ${filters.discount === pct ? 'text-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {pct}% or more
            </button>
          ))}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">{pageTitle}</h1>
        <p className="text-slate-400 text-sm mt-1">{total} products found</p>
      </div>

      {/* Active filters */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-xs text-slate-400">Active filters:</span>
          {filters.category && (
            <span className="flex items-center gap-1 px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs">
              {categories.find(c => c._id === filters.category)?.name}
              <button
                type="button"
                onClick={() => handleFilter('category', null)}
                aria-label="Remove category filter"
                className="min-w-[24px] min-h-[24px] inline-flex items-center justify-center hover:text-white cursor-pointer"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </span>
          )}
          {filters.brand && (
            <span className="flex items-center gap-1 px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs">
              {brands.find(b => b._id === filters.brand)?.name}
              <button
                type="button"
                onClick={() => handleFilter('brand', null)}
                aria-label="Remove brand filter"
                className="min-w-[24px] min-h-[24px] inline-flex items-center justify-center hover:text-white cursor-pointer"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </span>
          )}
          {filters.search && (
            <span className="flex items-center gap-1 px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs">
              Search: {filters.search}
              <button
                type="button"
                onClick={() => handleFilter('search', null)}
                aria-label="Remove search filter"
                className="min-w-[24px] min-h-[24px] inline-flex items-center justify-center hover:text-white cursor-pointer"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </span>
          )}
          <button onClick={clearAllFilters} className="text-xs text-red-400 hover:text-red-300">Clear all</button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="clay p-4 sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold text-sm">Filters</h3>
              {activeFilterCount > 0 && (
                <button onClick={clearAllFilters} className="text-xs text-red-400 hover:text-red-300">Clear All</button>
              )}
            </div>
            <Sidebar />
          </div>
        </aside>

        {/* Mobile Filter Overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 lg:hidden"
            >
              <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
              <motion.div
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                className="absolute left-0 top-0 bottom-0 w-72 glass border-r border-white/10 overflow-y-auto p-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">Filters</h3>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close filters"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={20} aria-hidden="true" />
                  </button>
                </div>
                <Sidebar />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center gap-2 px-3 py-2 glass rounded-xl text-slate-300 hover:text-white text-sm border border-white/10"
            >
              <SlidersHorizontal size={14} />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

            <div className="flex items-center gap-3 ml-auto">
              {/* Grid toggle */}
              <div className="hidden sm:flex items-center gap-1">
                {['2', '3', '4'].map(g => (
                  <button
                    key={g}
                    onClick={() => setGridView(g)}
                    className={`p-2 rounded-lg text-sm transition-colors ${gridView === g ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                  >
                    {g === '2' ? <List size={16} /> : g === '3' ? <Grid2X2 size={16} /> : <Grid2X2 size={16} />}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="text-sm bg-[#1a1a2e] border border-white/10 text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value} className="bg-[#1a1a2e]">{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className={`grid ${gridClass} gap-4`}>
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
              <p className="text-slate-400 mb-4">Try adjusting your filters or search query</p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm transition-all"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className={`grid ${gridClass} gap-4`}>
                {paginatedProducts.map((product, i) => (
                  <ProductCard key={product._id} product={product} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => { setPage(p => Math.max(1, p - 1)); window.scrollTo(0, 0); }}
                    disabled={page === 1}
                    className="px-3 py-2 glass rounded-xl text-slate-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed text-sm border border-white/10"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                    return (
                      <button
                        key={p}
                        onClick={() => { setPage(p); window.scrollTo(0, 0); }}
                        className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${p === page ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'glass text-slate-300 hover:text-white border border-white/10'}`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => { setPage(p => Math.min(totalPages, p + 1)); window.scrollTo(0, 0); }}
                    disabled={page === totalPages}
                    className="px-3 py-2 glass rounded-xl text-slate-300 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed text-sm border border-white/10"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
