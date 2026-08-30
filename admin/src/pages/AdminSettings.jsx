import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Store, Mail, Phone, MapPin, DollarSign, Truck, Globe, AlertTriangle, Trash2, RotateCcw, Database } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';

export default function AdminSettings() {
  const { settings, updateSettings, clearAllDemoData, resetDemoData } = useStore();
  const [form, setForm] = useState({ ...settings });
  const [socialForm, setSocialForm] = useState({ ...(settings.socialLinks || {}) });
  const [isClearing, setIsClearing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({ ...form, socialLinks: socialForm });
    toast.success('Settings saved! Changes are now live.');
  };

  const handleClearDemo = async () => {
    if (!window.confirm('Are you sure you want to clear all demo data? All products, orders, and coupons will be removed so you can add your own from scratch.')) return;
    setIsClearing(true);
    try {
      const msg = await clearAllDemoData();
      toast.success(msg || 'Demo data cleared successfully! Store is now 100% clean.');
    } catch (err) {
      toast.error(err.message || 'Failed to clear data');
    } finally {
      setIsClearing(false);
    }
  };

  const handleResetDemo = async () => {
    if (!window.confirm('Reset to initial sample demo data?')) return;
    setIsResetting(true);
    try {
      const msg = await resetDemoData();
      toast.success(msg || 'Demo seed data restored.');
    } catch (err) {
      toast.error(err.message || 'Failed to reset data');
    } finally {
      setIsResetting(false);
    }
  };

  const Section = ({ title, icon, children }) => (
    <div className="clay p-6 rounded-2xl space-y-4">
      <h3 className="text-white font-semibold flex items-center gap-2">{icon}{title}</h3>
      {children}
    </div>
  );

  const Field = ({ label, value, onChange, type = 'text', placeholder = '' }) => (
    <div>
      <label className="block text-sm text-slate-300 mb-1.5">{label}</label>
      <input type={type} value={value || ''} onChange={onChange} placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Store Settings</h1>
        <p className="text-slate-400 text-sm">Configure your store settings & database management</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Section title="Store Information" icon={<Store size={16} className="text-indigo-400" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Store Name" value={form.storeName} onChange={e => setForm(p => ({ ...p, storeName: e.target.value }))} />
            <Field label="Tagline" value={form.tagline} onChange={e => setForm(p => ({ ...p, tagline: e.target.value }))} />
          </div>
        </Section>

        <Section title="Contact Information" icon={<Mail size={16} className="text-indigo-400" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Contact Email" type="email" value={form.contactEmail} onChange={e => setForm(p => ({ ...p, contactEmail: e.target.value }))} />
            <Field label="Phone" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
            <div className="col-span-1 sm:col-span-2">
              <Field label="Address" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
            </div>
          </div>
        </Section>

        <Section title="Pricing & Taxes" icon={<DollarSign size={16} className="text-indigo-400" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Currency Symbol</label>
              <input value={form.currencySymbol || '₹'} onChange={e => setForm(p => ({ ...p, currencySymbol: e.target.value }))}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Tax Rate (%)</label>
              <input type="number" value={form.taxRate} onChange={e => setForm(p => ({ ...p, taxRate: Number(e.target.value) }))} min="0" max="100"
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
          </div>
        </Section>

        <Section title="Shipping" icon={<Truck size={16} className="text-indigo-400" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Shipping Charge (₹)</label>
              <input type="number" value={form.shippingCharge} onChange={e => setForm(p => ({ ...p, shippingCharge: Number(e.target.value) }))} min="0"
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Free Shipping Threshold (₹)</label>
              <input type="number" value={form.freeShippingThreshold} onChange={e => setForm(p => ({ ...p, freeShippingThreshold: Number(e.target.value) }))} min="0"
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
          </div>
        </Section>

        <Section title="Database & Store Data Management" icon={<Database size={16} className="text-indigo-400" />}>
          <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl space-y-3">
            <div>
              <p className="text-white font-medium text-sm">Dynamic Real-Time Data Sync</p>
              <p className="text-slate-400 text-xs">
                All data created in this admin panel is automatically persisted in the backend database (<code className="text-indigo-300">db.json</code>) and synced to the customer storefront.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={handleClearDemo}
                disabled={isClearing}
                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all"
              >
                <Trash2 size={13} />
                {isClearing ? 'Clearing...' : 'Clear All Demo Data (Start Fresh)'}
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                disabled={isResetting}
                className="px-4 py-2 glass hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all"
              >
                <RotateCcw size={13} />
                {isResetting ? 'Restoring...' : 'Restore Sample Demo Data'}
              </button>
            </div>
          </div>
        </Section>

        <Section title="Maintenance Mode" icon={<AlertTriangle size={16} className="text-amber-400" />}>
          <div className="flex items-center justify-between p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <div>
              <p className="text-white font-medium text-sm">Maintenance Mode</p>
              <p className="text-slate-400 text-xs">When enabled, customers will see a maintenance notice</p>
            </div>
            <button
              type="button"
              onClick={() => setForm(p => ({ ...p, maintenanceMode: !p.maintenanceMode }))}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${form.maintenanceMode ? 'bg-amber-500 text-white' : 'glass border border-white/10 text-slate-300'}`}
            >
              {form.maintenanceMode ? '🔧 Maintenance ON' : 'Enable Maintenance'}
            </button>
          </div>
        </Section>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25"
        >
          <Save size={16} />
          Save Settings
        </motion.button>
      </form>
    </div>
  );
}
