import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Package, Heart, MapPin, Tag, Lock, LogOut, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../../store/useStore';
import { formatCurrency, formatDate, getOrderStatusColor } from '../../utils/helpers';

const MENU_ITEMS = [
  { id: 'profile', icon: <User size={18} />, label: 'My Profile' },
  { id: 'orders', icon: <Package size={18} />, label: 'My Orders' },
  { id: 'wishlist', icon: <Heart size={18} />, label: 'Wishlist' },
  { id: 'addresses', icon: <MapPin size={18} />, label: 'Saved Addresses' },
  { id: 'coupons', icon: <Tag size={18} />, label: 'Available Coupons' },
  { id: 'password', icon: <Lock size={18} />, label: 'Change Password' },
];

export default function AccountPage() {
  const navigate = useNavigate();
  const {
    currentUser, isAuthenticated, logout, updateProfile, orders = [],
    wishlist = [], coupons = [], addresses = [], addAddress, updateAddress,
    deleteAddress, setDefaultAddress, fetchUserOrders
  } = useStore();

  const [activeTab, setActiveTab] = useState('profile');
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || ''
  });
  const [newAddress, setNewAddress] = useState({
    fullName: '', phone: '', address: '', city: '', state: '', postalCode: '', country: 'India', type: 'home'
  });
  const [showAddressForm, setShowAddressForm] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth/login');
      return;
    }
    if (fetchUserOrders) {
      fetchUserOrders();
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  const userOrders = orders.filter(o =>
    (currentUser?._id && o.userId === currentUser._id) ||
    (currentUser?.email && o.customerEmail?.toLowerCase() === currentUser.email?.toLowerCase()) ||
    (currentUser?.name && o.customerName?.toLowerCase() === currentUser.name?.toLowerCase()) ||
    (currentUser?.phone && o.address?.phone === currentUser.phone)
  );

  const activeCoupons = (coupons || []).filter(c => c.active && (!c.endDate || new Date(c.endDate) >= new Date(new Date().setHours(0,0,0,0))));

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    updateProfile(profileForm);
    setEditingProfile(false);
    toast.success('Profile updated!');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    addAddress(newAddress);
    setShowAddressForm(false);
    setNewAddress({ fullName: '', phone: '', address: '', city: '', state: '', postalCode: '', country: 'India', type: 'home' });
    toast.success('Address added!');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-8">My Account</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="clay p-4 rounded-2xl h-fit">
          <div className="text-center pb-4 border-b border-white/10 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white mx-auto mb-3">
              {currentUser.name ? currentUser.name.charAt(0) : 'U'}
            </div>
            <p className="text-white font-semibold">{currentUser.name}</p>
            <p className="text-slate-400 text-xs">{currentUser.email}</p>
            <span className="text-xs px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-full capitalize">{currentUser.role || 'Customer'}</span>
          </div>
          <nav className="space-y-1">
            {MENU_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === item.id ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                {item.icon}
                {item.label}
                <ChevronRight size={14} className="ml-auto" />
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
            >
              <LogOut size={18} />
              Logout
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* Profile */}
          {activeTab === 'profile' && (
            <div className="clay p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">My Profile</h2>
                <button
                  onClick={() => setEditingProfile(!editingProfile)}
                  className="px-3 py-1.5 glass hover:bg-white/10 rounded-lg text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-all"
                >
                  {editingProfile ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {editingProfile ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold shadow-md transition-all"
                  >
                    Save Changes
                  </button>
                </form>
              ) : (
                <div className="space-y-3">
                  {[
                    { label: 'Full Name', value: currentUser.name },
                    { label: 'Email', value: currentUser.email },
                    { label: 'Phone', value: currentUser.phone || 'Not set' },
                    { label: 'Member Since', value: formatDate(currentUser.createdAt) },
                    { label: 'Total Orders', value: userOrders.length },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl">
                      <span className="text-slate-400 text-sm w-32">{item.label}</span>
                      <span className="text-white text-sm font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Orders */}
          {activeTab === 'orders' && (
            <div className="clay p-6 rounded-2xl">
              <h2 className="text-lg font-semibold text-white mb-6">My Orders ({userOrders.length})</h2>
              {userOrders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-5xl mb-3">📦</div>
                  <p className="text-white font-semibold mb-1">No orders yet</p>
                  <p className="text-slate-400 text-sm mb-4">Start shopping to see your orders here</p>
                  <Link to="/products" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm transition-all inline-block">
                    Shop Now
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {userOrders.map(order => (
                    <Link key={order._id} to={`/account/orders/${order._id}`} className="block">
                      <div className="clay p-4 rounded-xl hover:bg-white/5 transition-all">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="text-white font-semibold text-sm">{order.orderNumber}</p>
                            <p className="text-slate-400 text-xs">{formatDate(order.createdAt)} • {(order.products || []).length} item(s)</p>
                          </div>
                          <div className="text-right">
                            <span className={`text-xs px-2.5 py-1 rounded-full capitalize font-medium ${getOrderStatusColor(order.orderStatus)}`}>
                              {(order.orderStatus || 'confirmed').replace(/-/g, ' ')}
                            </span>
                            <p className="text-white font-bold text-sm mt-1">{formatCurrency(order.total)}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 overflow-x-auto hide-scrollbar">
                          {(order.products || []).slice(0, 3).map((p, i) => (
                            <img
                              key={i}
                              src={p.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80'}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                              onError={e => { e.target.src = 'https://via.placeholder.com/40'; }}
                            />
                          ))}
                          {(order.products || []).length > 3 && (
                            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-slate-400 text-xs flex-shrink-0 font-medium">
                              +{(order.products.length - 3)}
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Wishlist */}
          {activeTab === 'wishlist' && (
            <div className="clay p-6 rounded-2xl">
              <h2 className="text-lg font-semibold text-white mb-6">My Wishlist ({wishlist.length})</h2>
              {wishlist.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-5xl mb-3">🤍</div>
                  <p className="text-white font-semibold mb-1">Your wishlist is empty</p>
                  <p className="text-slate-400 text-sm mb-4">Explore items and save your favorites</p>
                  <Link to="/products" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm transition-all inline-block">
                    Explore Products
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {wishlist.map(item => (
                    <div key={item._id} className="clay p-3 rounded-xl flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-semibold truncate">{item.name}</p>
                        <p className="text-indigo-400 text-xs font-bold">{formatCurrency(item.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Addresses */}
          {activeTab === 'addresses' && (
            <div className="clay p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">Saved Addresses</h2>
                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-medium text-white transition-all"
                >
                  + Add Address
                </button>
              </div>

              {showAddressForm && (
                <form onSubmit={handleAddAddress} className="clay p-4 rounded-xl mb-6 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Full Name"
                      value={newAddress.fullName}
                      onChange={e => setNewAddress({ ...newAddress, fullName: e.target.value })}
                      required
                      className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs"
                    />
                    <input
                      placeholder="Phone"
                      value={newAddress.phone}
                      onChange={e => setNewAddress({ ...newAddress, phone: e.target.value })}
                      required
                      className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs"
                    />
                    <input
                      placeholder="Address line"
                      value={newAddress.address}
                      onChange={e => setNewAddress({ ...newAddress, address: e.target.value })}
                      required
                      className="col-span-1 sm:col-span-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs"
                    />
                    <input
                      placeholder="City"
                      value={newAddress.city}
                      onChange={e => setNewAddress({ ...newAddress, city: e.target.value })}
                      required
                      className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs"
                    />
                    <input
                      placeholder="Postal Code"
                      value={newAddress.postalCode}
                      onChange={e => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                      required
                      className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-medium">Save Address</button>
                    <button type="button" onClick={() => setShowAddressForm(false)} className="px-4 py-2 glass text-slate-300 rounded-xl text-xs">Cancel</button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {addresses.map(addr => (
                  <div key={addr._id} className="clay p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-white text-sm font-semibold">{addr.fullName}</p>
                      <p className="text-slate-400 text-xs mt-0.5">{addr.address}, {addr.city} - {addr.postalCode}</p>
                      <p className="text-slate-400 text-xs">📞 {addr.phone}</p>
                    </div>
                    <button onClick={() => deleteAddress(addr._id)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Coupons */}
          {activeTab === 'coupons' && (
            <div className="clay p-6 rounded-2xl">
              <h2 className="text-lg font-semibold text-white mb-6">Available Coupons ({activeCoupons.length})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeCoupons.map(c => (
                  <div key={c._id} className="clay p-4 rounded-xl border border-dashed border-indigo-500/30">
                    <span className="text-indigo-400 font-mono font-bold text-lg">{c.code}</span>
                    <p className="text-white text-xs font-medium mt-1">{c.description}</p>
                    <p className="text-slate-400 text-xs mt-2">Discount: {c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
