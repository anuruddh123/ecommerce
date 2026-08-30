import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, AlertTriangle, Package, Edit2, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/helpers';

export default function AdminInventory() {
  const { products, updateProduct } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState('');

  const filtered = products.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'low' && p.stock > 0 && p.stock <= (p.lowStockThreshold || 10)) || (filter === 'out' && p.stock === 0) || (filter === 'in' && p.stock > (p.lowStockThreshold || 10));
    return matchSearch && matchFilter;
  }).sort((a, b) => a.stock - b.stock);

  const handleUpdateStock = (product) => {
    const newStock = parseInt(editStock);
    if (isNaN(newStock) || newStock < 0) { toast.error('Invalid stock value'); return; }
    updateProduct(product._id, { stock: newStock });
    setEditingId(null);
    setEditStock('');
    toast.success(`Stock updated for ${product.name}`);
  };

  const stats = {
    total: products.length,
    inStock: products.filter(p => p.stock > (p.lowStockThreshold || 10)).length,
    lowStock: products.filter(p => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10)).length,
    outOfStock: products.filter(p => p.stock === 0).length,
    totalValue: products.reduce((sum, p) => sum + (p.discountPrice || p.price) * p.stock, 0),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Inventory Management</h1>
        <p className="text-slate-400 text-sm">Track and manage product stock levels</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total Products', value: stats.total, color: 'text-white' },
          { label: 'In Stock', value: stats.inStock, color: 'text-emerald-400' },
          { label: 'Low Stock', value: stats.lowStock, color: 'text-amber-400' },
          { label: 'Out of Stock', value: stats.outOfStock, color: 'text-red-400' },
          { label: 'Inventory Value', value: formatCurrency(stats.totalValue), color: 'text-indigo-400' },
        ].map(s => (
          <div key={s.label} className="clay p-3 rounded-xl text-center">
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {stats.outOfStock > 0 && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
          <AlertTriangle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-red-300 text-sm">{stats.outOfStock} product(s) are out of stock. Update inventory to prevent lost sales.</p>
        </div>
      )}

      <div className="clay p-4 rounded-2xl flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
            className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'in', label: 'In Stock' },
            { id: 'low', label: 'Low Stock' },
            { id: 'out', label: 'Out of Stock' },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === f.id ? 'bg-indigo-500/30 text-indigo-300' : 'text-slate-400 hover:text-white bg-white/5'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="clay rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                {['Product', 'SKU', 'Category', 'Price', 'Stock', 'Threshold', 'Status', 'Update Stock'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-slate-400 text-xs font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => {
                const isLow = product.stock > 0 && product.stock <= (product.lowStockThreshold || 10);
                const isOut = product.stock === 0;
                return (
                  <motion.tr key={product._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.thumbnail} alt={product.name} className="w-9 h-9 rounded-lg object-cover" onError={e => e.target.style.display='none'} />
                        <p className="text-white text-sm truncate max-w-[130px]">{product.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs font-mono">{product.sku}</td>
                    <td className="px-4 py-3 text-slate-300 text-sm">{product.category}</td>
                    <td className="px-4 py-3 text-white text-sm">{formatCurrency(product.discountPrice || product.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-bold ${isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-sm">{product.lowStockThreshold || 10}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${isOut ? 'bg-red-500/20 text-red-400' : isLow ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {editingId === product._id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={editStock}
                            onChange={e => setEditStock(e.target.value)}
                            placeholder="New qty"
                            min="0"
                            className="w-20 px-2 py-1 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            autoFocus
                          />
                          <button onClick={() => handleUpdateStock(product)} className="p-1 rounded text-emerald-400 hover:bg-emerald-500/10"><Check size={14}/></button>
                          <button onClick={() => setEditingId(null)} className="p-1 rounded text-red-400 hover:bg-red-500/10 text-xs">✕</button>
                        </div>
                      ) : (
                        <button onClick={() => { setEditingId(product._id); setEditStock(String(product.stock)); }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
                          <Edit2 size={13} />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Package size={40} className="text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No products found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
