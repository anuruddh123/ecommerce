import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Zap, ToggleLeft, ToggleRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatDate } from '../utils/helpers';
import Modal from '../components/ui/Modal';

function OfferForm({ offer, onSave, onClose, categories }) {
  const [form, setForm] = useState(offer || {
    title: '', type: 'percentage', discountPercentage: 10,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    active: true, banner: '', applicableCategories: [],
  });
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
      <div>
        <label className="block text-sm text-slate-300 mb-1">Title *</label>
        <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-300 mb-1">Offer Type</label>
          <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
            className="w-full px-3 py-2 bg-[#1a1a2e] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500">
            <option value="flash-sale" className="bg-[#1a1a2e]">Flash Sale</option>
            <option value="percentage" className="bg-[#1a1a2e]">Percentage Off</option>
            <option value="flat" className="bg-[#1a1a2e]">Flat Discount</option>
            <option value="bogo" className="bg-[#1a1a2e]">Buy One Get One</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Discount %</label>
          <input type="number" value={form.discountPercentage} onChange={e => setForm(p => ({ ...p, discountPercentage: Number(e.target.value) }))} min="0" max="100"
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Start Date</label>
          <input type="date" value={form.startDate?.split('T')[0]} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">End Date</label>
          <input type="date" value={form.endDate?.split('T')[0]} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
      </div>
      <div>
        <label className="block text-sm text-slate-300 mb-1">Banner Image URL</label>
        <input value={form.banner || ''} onChange={e => setForm(p => ({ ...p, banner: e.target.value }))} placeholder="https://..."
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))}/><span className="text-slate-300 text-sm">Active</span></label>
      <div className="flex gap-3">
        <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm">{offer ? 'Update' : 'Create'} Offer</button>
        <button type="button" onClick={onClose} className="px-4 glass border border-white/10 text-slate-300 rounded-xl text-sm">Cancel</button>
      </div>
    </form>
  );
}

export default function AdminOffers() {
  const { offers, addOffer, updateOffer, deleteOffer, categories } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);

  const handleSave = (form) => {
    if (editingOffer) { updateOffer(editingOffer._id, form); toast.success('Offer updated!'); }
    else { addOffer(form); toast.success('Offer created!'); }
    setModalOpen(false); setEditingOffer(null);
  };

  const typeColors = {
    'flash-sale': 'bg-orange-500/20 text-orange-400',
    'percentage': 'bg-indigo-500/20 text-indigo-400',
    'flat': 'bg-emerald-500/20 text-emerald-400',
    'bogo': 'bg-pink-500/20 text-pink-400',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Offers & Promotions</h1><p className="text-slate-400 text-sm">{offers.length} offers</p></div>
        <button onClick={() => { setEditingOffer(null); setModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25">
          <Plus size={16}/> Create Offer
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {offers.map(offer => {
          const isExpired = new Date(offer.endDate) < new Date();
          return (
            <motion.div key={offer._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`clay p-5 rounded-2xl ${!offer.active || isExpired ? 'opacity-60' : ''}`}>
              {offer.banner && <img src={offer.banner} alt={offer.title} className="w-full h-24 object-cover rounded-xl mb-3" />}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-white font-semibold text-sm">{offer.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${typeColors[offer.type] || 'bg-slate-500/20 text-slate-400'}`}>{offer.type.replace(/-/g, ' ')}</span>
                </div>
                <span className="text-2xl font-bold text-amber-400">{offer.discountPercentage}%</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div className="p-2 bg-white/5 rounded-lg"><p className="text-slate-400">Start</p><p className="text-white">{formatDate(offer.startDate)}</p></div>
                <div className="p-2 bg-white/5 rounded-lg"><p className="text-slate-400">End</p><p className="text-white">{formatDate(offer.endDate)}</p></div>
              </div>
              {isExpired && <p className="text-red-400 text-xs mb-2">⚠️ Expired</p>}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button onClick={() => { setEditingOffer(offer); setModalOpen(true); }} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10"><Edit2 size={13}/></button>
                  <button onClick={() => { deleteOffer(offer._id); toast.success('Offer deleted'); }} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"><Trash2 size={13}/></button>
                </div>
                <button onClick={() => { updateOffer(offer._id, { active: !offer.active }); toast.success(`Offer ${offer.active ? 'deactivated' : 'activated'}`); }}>
                  {offer.active ? <ToggleRight size={22} className="text-emerald-400"/> : <ToggleLeft size={22} className="text-slate-500"/>}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditingOffer(null); }} title={editingOffer ? 'Edit Offer' : 'Create Offer'} size="lg">
        <OfferForm offer={editingOffer} onSave={handleSave} onClose={() => { setModalOpen(false); setEditingOffer(null); }} categories={categories} />
      </Modal>
    </div>
  );
}
