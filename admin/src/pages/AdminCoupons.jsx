import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Tag, ToggleLeft, ToggleRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency, formatDate } from '../utils/helpers';
import Modal from '../components/ui/Modal';

function CouponForm({ coupon, onSave, onClose }) {
  const [form, setForm] = useState(coupon || {
    code: '', description: '', discountType: 'percentage', discountValue: 10,
    minOrderValue: 999, maxDiscount: 500, usageLimit: 100, perUserLimit: 1,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    active: true,
  });

  return (
    <form onSubmit={e => { e.preventDefault(); if (!form.code || !form.discountValue) { toast.error('Fill required fields'); return; } onSave(form); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-300 mb-1">Coupon Code *</label>
          <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} required placeholder="SAVE20"
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Discount Type</label>
          <select value={form.discountType} onChange={e => setForm({ ...form, discountType: e.target.value })}
            className="w-full px-3 py-2 bg-[#1a1a2e] border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500">
            <option value="percentage" className="bg-[#1a1a2e]">Percentage</option>
            <option value="fixed" className="bg-[#1a1a2e]">Fixed Amount</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Discount Value *</label>
          <input type="number" value={form.discountValue} onChange={e => setForm({ ...form, discountValue: Number(e.target.value) })} required min="1"
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Max Discount (₹)</label>
          <input type="number" value={form.maxDiscount} onChange={e => setForm({ ...form, maxDiscount: Number(e.target.value) })}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Min Order Value (₹)</label>
          <input type="number" value={form.minOrderValue} onChange={e => setForm({ ...form, minOrderValue: Number(e.target.value) })}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Usage Limit</label>
          <input type="number" value={form.usageLimit} onChange={e => setForm({ ...form, usageLimit: Number(e.target.value) })}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Per User Limit</label>
          <input type="number" value={form.perUserLimit} onChange={e => setForm({ ...form, perUserLimit: Number(e.target.value) })}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">Start Date</label>
          <input type="date" value={form.startDate?.split('T')[0]} onChange={e => setForm({ ...form, startDate: e.target.value })}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-300 mb-1">End Date</label>
          <input type="date" value={form.endDate?.split('T')[0]} onChange={e => setForm({ ...form, endDate: e.target.value })}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-slate-300 mb-1">Description</label>
          <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />
        <span className="text-slate-300 text-sm">Active</span>
      </label>
      <div className="flex gap-3">
        <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm hover:from-indigo-500 hover:to-purple-500">{coupon ? 'Update' : 'Create'} Coupon</button>
        <button type="button" onClick={onClose} className="px-4 glass border border-white/10 text-slate-300 rounded-xl text-sm">Cancel</button>
      </div>
    </form>
  );
}

export default function AdminCoupons() {
  const { coupons, addCoupon, updateCoupon, deleteCoupon } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSave = (form) => {
    if (editingCoupon) { updateCoupon(editingCoupon._id, form); toast.success('Coupon updated!'); }
    else { addCoupon(form); toast.success('Coupon created!'); }
    setModalOpen(false); setEditingCoupon(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Coupons</h1><p className="text-slate-400 text-sm">{coupons.length} coupons</p></div>
        <button onClick={() => { setEditingCoupon(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25">
          <Plus size={16} /> Create Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {coupons.map(coupon => {
          const usagePct = (coupon.usedCount / coupon.usageLimit) * 100;
          const isExpired = new Date(coupon.endDate) < new Date();
          return (
            <motion.div key={coupon._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`clay p-5 rounded-2xl ${!coupon.active || isExpired ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Tag size={14} className="text-indigo-400" />
                    <span className="text-lg font-bold text-indigo-400 font-mono">{coupon.code}</span>
                  </div>
                  <p className="text-slate-300 text-sm mt-1">{coupon.description}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingCoupon(coupon); setModalOpen(true); }} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"><Edit2 size={13} /></button>
                  <button onClick={() => setDeleteConfirm(coupon)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                <div className="p-2 bg-white/5 rounded-lg">
                  <p className="text-slate-400">Discount</p>
                  <p className="text-white font-semibold">{coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : formatCurrency(coupon.discountValue)}</p>
                </div>
                <div className="p-2 bg-white/5 rounded-lg">
                  <p className="text-slate-400">Min Order</p>
                  <p className="text-white font-semibold">{formatCurrency(coupon.minOrderValue)}</p>
                </div>
                <div className="p-2 bg-white/5 rounded-lg">
                  <p className="text-slate-400">Max Discount</p>
                  <p className="text-white font-semibold">{formatCurrency(coupon.maxDiscount)}</p>
                </div>
                <div className="p-2 bg-white/5 rounded-lg">
                  <p className="text-slate-400">Used</p>
                  <p className="text-white font-semibold">{coupon.usedCount}/{coupon.usageLimit}</p>
                </div>
              </div>
              <div className="mb-3">
                <div className="flex justify-between text-xs text-slate-400 mb-1"><span>Usage</span><span>{Math.round(usagePct)}%</span></div>
                <div className="h-1.5 bg-white/10 rounded-full"><div className="h-full bg-indigo-500 rounded-full" style={{ width: `${usagePct}%` }} /></div>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">Expires: {formatDate(coupon.endDate)}</p>
                <button onClick={() => { updateCoupon(coupon._id, { active: !coupon.active }); toast.success(`Coupon ${coupon.active ? 'deactivated' : 'activated'}`); }}>
                  {coupon.active ? <ToggleRight size={20} className="text-emerald-400" /> : <ToggleLeft size={20} className="text-slate-500" />}
                </button>
              </div>
              {isExpired && <span className="text-xs text-red-400 mt-1 block">⚠️ Expired</span>}
            </motion.div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditingCoupon(null); }} title={editingCoupon ? 'Edit Coupon' : 'Create Coupon'} size="lg">
        <CouponForm coupon={editingCoupon} onSave={handleSave} onClose={() => { setModalOpen(false); setEditingCoupon(null); }} />
      </Modal>
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Coupon" size="sm">
        <div className="text-center">
          <div className="text-4xl mb-3">🗑️</div>
          <p className="text-white mb-4">Delete coupon <span className="text-indigo-400 font-mono font-bold">{deleteConfirm?.code}</span>?</p>
          <div className="flex gap-3">
            <button onClick={() => { deleteCoupon(deleteConfirm._id); setDeleteConfirm(null); toast.success('Coupon deleted'); }} className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm">Delete</button>
            <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 glass border border-white/10 text-slate-300 rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
