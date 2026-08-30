import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, ToggleLeft, ToggleRight, GripVertical } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';

const SECTION_INFO = {
  hero: { icon: '🖼️', desc: 'Main banner slider at the top of homepage' },
  categories: { icon: '📂', desc: 'Category grid for quick navigation' },
  featured: { icon: '⭐', desc: 'Admin-selected featured products' },
  flashSale: { icon: '⚡', desc: 'Countdown flash sale section' },
  trending: { icon: '🔥', desc: 'Products marked as trending' },
  newArrivals: { icon: '🆕', desc: 'Recently added products' },
  bestSellers: { icon: '🏆', desc: 'Top selling products' },
  brands: { icon: '🏷️', desc: 'Brand logos and links' },
  reviews: { icon: '⭐', desc: 'Customer testimonials' },
  newsletter: { icon: '📧', desc: 'Email subscription section' },
};

export default function AdminHomepage() {
  const { homepageSections, updateHomepageSection, banners, updateBanner, addBanner, deleteBanner, flashSale, updateFlashSale } = useStore();
  const [editingSection, setEditingSection] = useState(null);
  const [sectionEdits, setSectionEdits] = useState({});

  const handleSectionToggle = (key) => {
    const current = homepageSections[key];
    updateHomepageSection(key, { enabled: !current.enabled });
    toast.success(`${key} section ${current.enabled ? 'disabled' : 'enabled'}`);
  };

  const handleSectionEdit = (key) => {
    setEditingSection(key);
    setSectionEdits(homepageSections[key]);
  };

  const handleSectionSave = () => {
    updateHomepageSection(editingSection, sectionEdits);
    setEditingSection(null);
    toast.success('Section updated! Changes reflected on homepage.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Homepage Builder</h1>
        <p className="text-slate-400 text-sm">Control which sections appear on your storefront</p>
      </div>

      {/* Section Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(homepageSections).map(([key, section]) => {
          const info = SECTION_INFO[key] || {};
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`clay p-5 rounded-2xl border-2 transition-all ${section.enabled ? 'border-indigo-500/30' : 'border-transparent opacity-70'}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{info.icon}</span>
                  <div>
                    <h3 className="text-white font-semibold text-sm capitalize">{section.title || key}</h3>
                    <p className="text-slate-400 text-xs">{info.desc}</p>
                  </div>
                </div>
                <button onClick={() => handleSectionToggle(key)}>
                  {section.enabled ? <ToggleRight size={24} className="text-indigo-400" /> : <ToggleLeft size={24} className="text-slate-500" />}
                </button>
              </div>
              {section.enabled && (
                <div className="space-y-2">
                  {editingSection === key ? (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Title</label>
                        <input value={sectionEdits.title || ''} onChange={e => setSectionEdits(p => ({ ...p, title: e.target.value }))}
                          className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                      </div>
                      {sectionEdits.subtitle !== undefined && (
                        <div>
                          <label className="text-xs text-slate-400 mb-1 block">Subtitle</label>
                          <input value={sectionEdits.subtitle || ''} onChange={e => setSectionEdits(p => ({ ...p, subtitle: e.target.value }))}
                            className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                        </div>
                      )}
                      <div className="flex gap-2">
                        <button onClick={handleSectionSave} className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs"><Save size={12}/> Save</button>
                        <button onClick={() => setEditingSection(null)} className="px-3 py-1.5 glass border border-white/10 text-slate-300 rounded-lg text-xs">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white text-xs font-medium">{section.title}</p>
                        {section.subtitle && <p className="text-slate-400 text-xs">{section.subtitle}</p>}
                      </div>
                      <button onClick={() => handleSectionEdit(key)} className="text-xs text-indigo-400 hover:text-indigo-300 px-2 py-1 bg-indigo-500/10 rounded-lg">Edit</button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Flash Sale Settings */}
      <div className="clay p-6 rounded-2xl">
        <h3 className="text-white font-semibold mb-4">⚡ Flash Sale Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Flash Sale End Time</label>
            <input
              type="datetime-local"
              value={flashSale.endTime?.slice(0, 16)}
              onChange={e => updateFlashSale({ endTime: new Date(e.target.value).toISOString() })}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="text-sm text-slate-300 mb-1 block">Status</label>
            <button
              onClick={() => { updateFlashSale({ active: !flashSale.active }); toast.success(`Flash sale ${flashSale.active ? 'disabled' : 'enabled'}`); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${flashSale.active ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}
            >
              {flashSale.active ? '✅ Flash Sale Active' : '❌ Flash Sale Inactive'}
            </button>
          </div>
        </div>
      </div>

      {/* Banner Management */}
      <div className="clay p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">🖼️ Banner Management</h3>
        </div>
        <div className="space-y-3">
          {banners.map(banner => (
            <div key={banner._id} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl">
              <img src={banner.image} alt={banner.title} className="w-16 h-10 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium">{banner.title}</p>
                <p className="text-slate-400 text-xs">{banner.subtitle?.slice(0, 40)}...</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { updateBanner(banner._id, { active: !banner.active }); toast.success(`Banner ${banner.active ? 'deactivated' : 'activated'}`); }}>
                  {banner.active ? <ToggleRight size={20} className="text-emerald-400"/> : <ToggleLeft size={20} className="text-slate-500"/>}
                </button>
                <button onClick={() => { deleteBanner(banner._id); toast.success('Banner deleted'); }} className="text-red-400 hover:text-red-300 p-1">✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview link */}
      <div className="clay-primary p-4 rounded-2xl flex items-center justify-between">
        <p className="text-white text-sm">All changes are instantly reflected on your customer storefront.</p>
        <a href="/" target="_blank" className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-all">
          Preview Store →
        </a>
      </div>
    </div>
  );
}
