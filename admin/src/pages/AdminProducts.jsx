import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Star, Zap, TrendingUp, Package, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/helpers';
import Modal from '../components/ui/Modal';

function ProductForm({ product, onSave, onClose, categories = [], brands = [] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState(product || {
    name: '', slug: '', sku: '', brand: '', brandId: '', category: '', categoryId: '',
    price: '', discountPrice: '', discountPercentage: 0, stock: '', lowStockThreshold: 10,
    shortDescription: '', description: '', thumbnail: '', images: [],
    tags: '', colors: [], sizes: [],
    featured: false, trending: false, bestSeller: false, newArrival: false, active: true,
    specifications: {},
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || form.stock === '') {
      toast.error('Please fill in Product Name, Price, and Stock');
      return;
    }

    setIsSubmitting(true);
    try {
      const cat = categories.find(c => c._id === form.categoryId);
      const brand = brands.find(b => b._id === form.brandId);
      const defaultImg = form.thumbnail || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80';

      const processedForm = {
        ...form,
        name: form.name.trim(),
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold || 10),
        category: cat?.name || form.category || 'General',
        categoryId: form.categoryId || cat?._id || 'cat_general',
        brand: brand?.name || form.brand || 'Generic',
        brandId: form.brandId || brand?._id || 'br_generic',
        thumbnail: defaultImg,
        images: form.thumbnail ? [form.thumbnail] : [defaultImg],
        slug: form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        tags: typeof form.tags === 'string' ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : form.tags,
        discountPercentage: form.discountPrice ? Math.round(((Number(form.price) - Number(form.discountPrice)) / Number(form.price)) * 100) : 0,
      };

      await onSave(processedForm);
    } catch (err) {
      toast.error(err.message || 'Error processing product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="col-span-1 sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-300 mb-1">Product Name *</label>
          <input
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Nike Air Max Running Shoes"
            required
            className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Category *</label>
          <select
            value={form.categoryId}
            onChange={e => {
              const c = categories.find(cat => cat._id === e.target.value);
              setForm({ ...form, categoryId: e.target.value, category: c?.name || '' });
            }}
            className="w-full px-3.5 py-2.5 bg-[#151728] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            <option value="">Select Category</option>
            {categories.map(c => (
              <option key={c._id} value={c._id} className="bg-[#151728] text-white">
                {c.icon} {c.name}
              </option>
            ))}
            {categories.length === 0 && (
              <>
                <option value="cat1">Electronics</option>
                <option value="cat2">Fashion</option>
                <option value="cat3">Home & Living</option>
              </>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Brand</label>
          <select
            value={form.brandId}
            onChange={e => {
              const b = brands.find(br => br._id === e.target.value);
              setForm({ ...form, brandId: e.target.value, brand: b?.name || '' });
            }}
            className="w-full px-3.5 py-2.5 bg-[#151728] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          >
            <option value="">Select Brand</option>
            {brands.map(b => (
              <option key={b._id} value={b._id} className="bg-[#151728] text-white">
                {b.name}
              </option>
            ))}
            {brands.length === 0 && (
              <>
                <option value="br1">Nike</option>
                <option value="br2">Apple</option>
                <option value="br3">Sony</option>
              </>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Original Price (₹) *</label>
          <input
            type="number"
            value={form.price}
            onChange={e => setForm({ ...form, price: e.target.value })}
            placeholder="e.g. 4999"
            required
            min="0"
            className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Discount Price (₹)</label>
          <input
            type="number"
            value={form.discountPrice}
            onChange={e => setForm({ ...form, discountPrice: e.target.value })}
            placeholder="e.g. 2999 (optional)"
            min="0"
            className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Stock Quantity *</label>
          <input
            type="number"
            value={form.stock}
            onChange={e => setForm({ ...form, stock: e.target.value })}
            placeholder="e.g. 50"
            required
            min="0"
            className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">SKU / Product Code</label>
          <input
            value={form.sku}
            onChange={e => setForm({ ...form, sku: e.target.value })}
            placeholder="e.g. NIK-AIR-01"
            className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div className="col-span-1 sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-300 mb-1">Image / Thumbnail URL</label>
          <input
            value={form.thumbnail}
            onChange={e => setForm({ ...form, thumbnail: e.target.value })}
            placeholder="https://images.unsplash.com/... (optional)"
            className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div className="col-span-1 sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
          <textarea
            rows={2}
            value={form.description || form.shortDescription}
            onChange={e => setForm({ ...form, description: e.target.value, shortDescription: e.target.value })}
            placeholder="Brief product description..."
            className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
          />
        </div>
      </div>

      {/* Checkbox Badges */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">Visibility & Badges</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { key: 'featured', label: '⭐ Featured' },
            { key: 'trending', label: '🔥 Trending' },
            { key: 'bestSeller', label: '🏆 Best Seller' },
            { key: 'active', label: '✅ Active' },
          ].map(f => (
            <label
              key={f.key}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                form[f.key] ? 'bg-indigo-500/20 border-indigo-500/40 text-white' : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              <input
                type="checkbox"
                checked={!!form[f.key]}
                onChange={e => setForm({ ...form, [f.key]: e.target.checked })}
                className="rounded accent-indigo-500"
              />
              <span className="font-medium">{f.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Saving to Database...
            </>
          ) : (
            product ? 'Update Product' : 'Add Product to Store'
          )}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="px-5 py-3 glass hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl text-sm transition-all text-center"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct, toggleProductActive, categories, brands } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const safeProducts = products || [];

  const filtered = safeProducts.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'active' && p.active) || (filter === 'inactive' && !p.active) ||
      (filter === 'low-stock' && p.stock <= (p.lowStockThreshold || 10) && p.stock > 0) || (filter === 'out-of-stock' && p.stock === 0) ||
      (filter === 'featured' && p.featured);
    return matchSearch && matchFilter;
  });

  const handleSave = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, formData);
        toast.success('Product updated successfully!');
      } else {
        await addProduct(formData);
        toast.success('Product added successfully to catalog!');
      }
      setModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save product');
    }
  };

  const handleDelete = async (product) => {
    try {
      await deleteProduct(product._id);
      setDeleteConfirm(null);
      toast.success('Product deleted successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to delete product');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Products</h1>
          <p className="text-slate-400 text-sm">{safeProducts.length} total products in database</p>
        </div>
        <button
          onClick={() => { setEditingProduct(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-indigo-500/25"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {/* Filters Bar */}
      <div className="clay p-4 rounded-2xl flex items-center justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-[220px] relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products by name or SKU..."
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['all', 'active', 'inactive', 'low-stock', 'out-of-stock', 'featured'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                filter === f ? 'bg-indigo-600 text-white' : 'glass border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {f.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="clay rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[650px]">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 text-xs">
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(product => (
                <tr key={product._id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                        onError={e => { e.target.src = 'https://via.placeholder.com/40'; }}
                      />
                      <div className="min-w-0">
                        <p className="text-white font-medium text-xs truncate max-w-[200px]">{product.name}</p>
                        <p className="text-slate-400 text-xs">{product.sku || 'No SKU'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-slate-300 text-xs">{product.category}</td>
                  <td className="p-4">
                    <div>
                      <span className="text-white font-semibold text-xs">{formatCurrency(product.discountPrice || product.price)}</span>
                      {product.discountPrice && (
                        <span className="text-slate-500 text-xs line-through ml-1.5">{formatCurrency(product.price)}</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      product.stock === 0 ? 'bg-red-500/20 text-red-400' :
                      product.stock <= (product.lowStockThreshold || 10) ? 'bg-amber-500/20 text-amber-400' :
                      'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleProductActive(product._id)}
                      className={`text-xs px-2.5 py-1 rounded-full font-medium transition-all ${
                        product.active ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-slate-500/20 text-slate-400 hover:bg-slate-500/30'
                      }`}
                    >
                      {product.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => { setEditingProduct(product); setModalOpen(true); }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(product)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="p-12 text-center">
            <Package size={36} className="text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-sm font-medium">No products found</p>
            <p className="text-slate-500 text-xs mt-1">Click "Add Product" to add your first product to the catalog.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingProduct(null); }}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        size="lg"
      >
        <ProductForm
          product={editingProduct}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditingProduct(null); }}
          categories={categories}
          brands={brands}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Product"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-slate-300 text-sm">
            Are you sure you want to delete <span className="text-white font-semibold">{deleteConfirm?.name}</span>? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleDelete(deleteConfirm)}
              className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium text-sm transition-all"
            >
              Delete
            </button>
            <button
              onClick={() => setDeleteConfirm(null)}
              className="px-4 py-2.5 glass border border-white/10 text-slate-300 rounded-xl text-sm hover:text-white transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
