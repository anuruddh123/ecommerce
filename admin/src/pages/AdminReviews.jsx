import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Check, X, Trash2, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatDate } from '../utils/helpers';

export default function AdminReviews() {
  const { reviews, products, approveReview, rejectReview, deleteReview } = useStore();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = reviews.filter(r => {
    const matchSearch = !search || r.userName.toLowerCase().includes(search.toLowerCase()) || r.comment.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'approved' && r.approved) || (filter === 'pending' && !r.approved);
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Reviews</h1>
        <p className="text-slate-400 text-sm">{reviews.length} total reviews • {reviews.filter(r => !r.approved).length} pending approval</p>
      </div>

      <div className="clay p-4 rounded-2xl flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reviews..."
            className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <div className="flex gap-2">
          {['all', 'approved', 'pending'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? 'bg-indigo-500/30 text-indigo-300' : 'text-slate-400 hover:text-white bg-white/5'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map(review => {
          const product = products.find(p => p._id === review.productId);
          return (
            <motion.div key={review._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`clay p-5 rounded-2xl ${!review.approved ? 'border border-amber-500/20' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {review.userName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-semibold text-sm">{review.userName}</p>
                      {review.verified && <span className="text-xs text-emerald-400">✓ Verified</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${review.approved ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                        {review.approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} size={10} className={s <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600 fill-slate-600'} />
                      ))}
                      <span className="text-slate-500 text-xs">• {formatDate(review.createdAt)}</span>
                    </div>
                    {product && <p className="text-indigo-400 text-xs mt-1">📦 {product.name}</p>}
                    <p className="text-slate-300 text-sm mt-2 leading-relaxed">{review.comment}</p>
                    <p className="text-slate-500 text-xs mt-1">👍 {review.helpful} helpful</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!review.approved && (
                    <button onClick={() => { approveReview(review._id); toast.success('Review approved!'); }} className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10 transition-all"><Check size={14}/></button>
                  )}
                  {review.approved && (
                    <button onClick={() => { rejectReview(review._id); toast.success('Review hidden'); }} className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-500/10 transition-all"><X size={14}/></button>
                  )}
                  <button onClick={() => { deleteReview(review._id); toast.success('Review deleted'); }} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={14}/></button>
                </div>
              </div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 clay rounded-2xl">
            <Star size={40} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No reviews found</p>
          </div>
        )}
      </div>
    </div>
  );
}
