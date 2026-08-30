import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, reviewCount, size = 14, interactive = false, onRate }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => interactive && onRate && onRate(star)}
          className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
        >
          <Star
            size={size}
            className={star <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600 fill-slate-600'}
          />
        </button>
      ))}
      {reviewCount !== undefined && (
        <span className="text-slate-400 text-xs ml-1">({reviewCount?.toLocaleString()})</span>
      )}
    </div>
  );
}
