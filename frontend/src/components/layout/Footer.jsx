import { Link } from 'react-router-dom';
import { Zap, Mail, Phone, MapPin } from 'lucide-react';
import useStore from '../../store/useStore';

export default function Footer() {
  const { settings = {} } = useStore();

  return (
    <footer className="bg-[#0a0a15] border-t border-white/5 mt-16">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Zap size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold gradient-text-primary">{settings.storeName || 'ShopVista'}</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              Your premium shopping destination with thousands of products, exclusive deals, and unbeatable prices.
            </p>
            <div className="flex gap-3">
              {[
                { icon: <span className="text-xs font-bold">f</span>, href: settings.socialLinks?.facebook, id: 'fb' },
                { icon: <span className="text-xs font-bold">in</span>, href: settings.socialLinks?.instagram, id: 'ig' },
                { icon: <span className="text-xs font-bold">𝕏</span>, href: settings.socialLinks?.twitter, id: 'tw' },
                { icon: <span className="text-xs font-bold">▶</span>, href: settings.socialLinks?.youtube, id: 'yt' },
              ].map(social => (
                <a
                  key={social.id}
                  href={social.href || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg glass flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold">Customer Service</h3>
            <ul className="space-y-2">
              {[
                { label: 'My Account', path: '/account' },
                { label: 'My Orders', path: '/account/orders' },
                { label: 'Wishlist', path: '/wishlist' },
                { label: 'Cart', path: '/cart' },
                { label: 'Track Order', path: '/account/orders' },
              ].map(link => (
                <li key={link.label}>
                  <Link to={link.path} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { label: 'All Products', path: '/products' },
                { label: 'Flash Sale', path: '/offers' },
                { label: 'New Arrivals', path: '/products?sort=newest' },
                { label: 'Best Sellers', path: '/products?filter=bestseller' },
                { label: 'Coupons & Offers', path: '/offers' },
              ].map(link => (
                <li key={link.label}>
                  <Link to={link.path} className="text-slate-400 hover:text-white text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-slate-400">
                <MapPin size={14} className="mt-0.5 text-indigo-400 flex-shrink-0" />
                {settings.address || 'Bengaluru, India'}
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                <Phone size={14} className="text-indigo-400 flex-shrink-0" />
                {settings.phone || '+91 98765 43210'}
              </li>
              <li className="flex items-center gap-2 text-sm text-slate-400">
                <Mail size={14} className="text-indigo-400 flex-shrink-0" />
                {settings.contactEmail || 'support@shopvista.com'}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} {settings.storeName || 'ShopVista'}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {['Privacy Policy', 'Terms of Service', 'Return Policy'].map(item => (
              <Link key={item} to="/policies" className="text-slate-500 hover:text-slate-300 text-xs transition-colors">
                {item}
              </Link>
            ))}
          </div>
          {/* Payment methods */}
          <div className="flex items-center gap-2">
            {['VISA', 'MC', 'UPI', 'EMI'].map(pm => (
              <span key={pm} className="px-2 py-1 glass rounded text-xs text-slate-400 font-mono">{pm}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
