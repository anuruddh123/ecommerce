import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({ title, subtitle, viewAllLink, viewAllLabel = 'View All' }) {
  return (
    <div className="flex items-end justify-between mb-6">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-white">{title}</h2>
        {subtitle && <p className="text-slate-400 mt-1 text-sm">{subtitle}</p>}
      </div>
      {viewAllLink && (
        <Link
          to={viewAllLink}
          className="inline-flex items-center gap-1 min-h-[44px] px-1 text-sm text-indigo-300 hover:text-indigo-200 transition-colors font-medium group whitespace-nowrap flex-shrink-0"
        >
          {viewAllLabel}
          <ArrowRight size={14} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
        </Link>
      )}
    </div>
  );
}
