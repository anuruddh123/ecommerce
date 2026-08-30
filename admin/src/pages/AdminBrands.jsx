import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Award } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import Modal from '../components/ui/Modal';

function BrandForm({ brand, onSave, onClose }) {
  const [form, setForm] = useState(brand || { name: '', slug: '', logo: '', active: true });
  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ ...form, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-') }); }} className="space-y-4">
      <div>
        <label className="block text-sm text-slate-300 mb-1">Brand Name *</label>
        <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm text-slate-300 mb-1">Logo URL</label>
        <input value={form.logo || ''} onChange={e => setForm(p => ({ ...p, logo: e.target.value }))} placeholder="https://..."
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))}/><span className="text-slate-300 text-sm">Active</span></label>
      <div className="flex gap-3">
        <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm">{brand ? 'Update' : 'Add'} Brand</button>
        <button type="button" onClick={onClose} className="px-4 glass border border-white/10 text-slate-300 rounded-xl text-sm">Cancel</button>
      </div>
    </form>
  );
}

export default function AdminBrands() {
  const { brands, addBrand, updateBrand, deleteBrand } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSave = (form) => {
    if (editingBrand) { updateBrand(editingBrand._id, form); toast.success('Brand updated!'); }
    else { addBrand(form); toast.success('Brand added!'); }
    setModalOpen(false); setEditingBrand(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Brands</h1><p className="text-slate-400 text-sm">{brands.length} brands</p></div>
        <button onClick={() => { setEditingBrand(null); setModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25">
          <Plus size={16}/> Add Brand
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {brands.map(brand => (
          <motion.div key={brand._id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className={`clay p-4 rounded-2xl text-center ${!brand.active ? 'opacity-50' : ''}`}>
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mx-auto mb-3">
              {brand.logo ? <img src={brand.logo} alt={brand.name} className="w-8 h-8 object-contain" onError={e => { e.target.style.display='none'; }} /> : <Award size={20} className="text-slate-400"/>}
            </div>
            <p className="text-white font-semibold text-sm">{brand.name}</p>
            <div className="flex justify-center gap-2 mt-3">
              <button onClick={() => { setEditingBrand(brand); setModalOpen(true); }} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10"><Edit2 size={12}/></button>
              <button onClick={() => { updateBrand(brand._id, { active: !brand.active }); toast.success(`Brand ${brand.active ? 'deactivated' : 'activated'}`); }} className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 text-xs">{brand.active ? '⊘' : '✓'}</button>
              <button onClick={() => setDeleteConfirm(brand)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"><Trash2 size={12}/></button>
            </div>
          </motion.div>
        ))}
      </div>
      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditingBrand(null); }} title={editingBrand ? 'Edit Brand' : 'Add Brand'} size="sm">
        <BrandForm brand={editingBrand} onSave={handleSave} onClose={() => { setModalOpen(false); setEditingBrand(null); }} />
      </Modal>
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Brand" size="sm">
        <div className="text-center">
          <div className="text-4xl mb-3">🗑️</div>
          <p className="text-white mb-4">Delete brand "{deleteConfirm?.name}"?</p>
          <div className="flex gap-3">
            <button onClick={() => { deleteBrand(deleteConfirm._id); setDeleteConfirm(null); toast.success('Brand deleted'); }} className="flex-1 py-2 bg-red-600 text-white rounded-xl text-sm">Delete</button>
            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 glass border border-white/10 text-slate-300 rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
