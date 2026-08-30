export default function Badge({ children, variant = 'default', size = 'sm', className = '' }) {
  const variants = {
    default: 'bg-slate-700 text-slate-300',
    primary: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
    secondary: 'bg-pink-500/20 text-pink-300 border border-pink-500/30',
    success: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    danger: 'bg-red-500/20 text-red-300 border border-red-500/30',
    warning: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    info: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    gradient: 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white',
    new: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
    sale: 'bg-gradient-to-r from-red-500 to-pink-500 text-white',
    hot: 'bg-gradient-to-r from-orange-500 to-red-500 text-white',
  };

  const sizes = {
    xs: 'px-1.5 py-0.5 text-xs',
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span className={`
      inline-flex items-center rounded-full font-medium
      ${variants[variant]}
      ${sizes[size]}
      ${className}
    `}>
      {children}
    </span>
  );
}
