import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import Modal from '../components/ui/Modal';

function CategoryForm({ category, onSave, onClose }) {
  const [form, setForm] = useState(category || { name: '', slug: '', icon: '🛍️', description: '', image: '', active: true, displayOrder: 1 });
  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ ...form, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-') }); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="block text-sm text-slate-300 mb-1">Name *</label>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" /></div>
        <div><label className="block text-sm text-slate-300 mb-1">Icon Emoji</label>
          <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} placeholder="🛍️" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" /></div>
        <div className="col-span-2"><label className="block text-sm text-slate-300 mb-1">Image URL</label>
          <input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" /></div>
        <div className="col-span-2"><label className="block text-sm text-slate-300 mb-1">Description</label>
          <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" /></div>
        <div><label className="block text-sm text-slate-300 mb-1">Display Order</label>
          <input type="number" value={form.displayOrder} onChange={e => setForm({ ...form, displayOrder: Number(e.target.value) })} min="1" className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" /></div>
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} /><span className="text-slate-300 text-sm">Active</span></label>
      <div className="flex gap-3">
        <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm">{category ? 'Update' : 'Create'} Category</button>
        <button type="button" onClick={onClose} className="px-4 glass border border-white/10 text-slate-300 rounded-xl text-sm">Cancel</button>
      </div>
    </form>
  );
}

export default function AdminCategories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSave = (form) => {
    if (editingCat) { updateCategory(editingCat._id, form); toast.success('Category updated!'); }
    else { addCategory(form); toast.success('Category created!'); }
    setModalOpen(false); setEditingCat(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Categories</h1><p className="text-slate-400 text-sm">{categories.length} categories</p></div>
        <button onClick={() => { setEditingCat(null); setModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25">
          <Plus size={16} /> Add Category
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map(cat => (
          <motion.div key={cat._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`clay p-5 rounded-2xl ${!cat.active ? 'opacity-60' : ''}`}>
            {cat.image ? <img src={cat.image} alt={cat.name} className="w-full h-24 object-cover rounded-xl mb-3" onError={e => e.target.style.display='none'} /> : null}
            <div className="text-3xl mb-2">{cat.icon}</div>
            <h3 className="text-white font-semibold text-sm">{cat.name}</h3>
            <p className="text-slate-400 text-xs mt-0.5">{cat.productCount || 0} products</p>
            <p className="text-slate-500 text-xs mt-1 line-clamp-1">{cat.description}</p>
            <div className="flex items-center justify-between mt-3">
              <span className={`text-xs px-2 py-0.5 rounded-full ${cat.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>{cat.active ? 'Active' : 'Inactive'}</span>
              <div className="flex gap-1">
                <button onClick={() => { setEditingCat(cat); setModalOpen(true); }} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10"><Edit2 size={12} /></button>
                <button onClick={() => { updateCategory(cat._id, { active: !cat.active }); toast.success(`Category ${cat.active ? 'deactivated' : 'activated'}`); }} className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10">{cat.active ? <EyeOff size={12}/> : <Eye size={12}/>}</button>
                <button onClick={() => setDeleteConfirm(cat)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"><Trash2 size={12} /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditingCat(null); }} title={editingCat ? 'Edit Category' : 'Add Category'}>
        <CategoryForm category={editingCat} onSave={handleSave} onClose={() => { setModalOpen(false); setEditingCat(null); }} />
      </Modal>
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Category" size="sm">
        <div className="text-center">
          <div className="text-4xl mb-3">🗑️</div>
          <p className="text-white mb-4">Delete "{deleteConfirm?.name}"?</p>
          <div className="flex gap-3">
            <button onClick={() => { deleteCategory(deleteConfirm._id); setDeleteConfirm(null); toast.success('Category deleted'); }} className="flex-1 py-2 bg-red-600 text-white rounded-xl text-sm">Delete</button>
            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 glass border border-white/10 text-slate-300 rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
