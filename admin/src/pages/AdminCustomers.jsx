import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Users, UserCheck, UserX, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { formatCurrency, formatDate } from '../utils/helpers';

export default function AdminCustomers() {
  const { users, updateUser, deleteUser, orders } = useStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filtered = users.filter(u => {
    const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const getUserOrders = (userId) => orders.filter(o => o.userId === userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Customers</h1>
        <p className="text-slate-400 text-sm">{users.length} total users</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Users', value: users.length, color: 'text-white' },
          { label: 'Active', value: users.filter(u => u.active).length, color: 'text-emerald-400' },
          { label: 'Inactive', value: users.filter(u => !u.active).length, color: 'text-red-400' },
          { label: 'Admins', value: users.filter(u => u.role !== 'user').length, color: 'text-indigo-400' },
        ].map(s => (
          <div key={s.label} className="clay p-3 rounded-xl text-center">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-slate-400 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="clay p-4 rounded-2xl flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="px-3 py-2 bg-[#1a1a2e] border border-white/10 text-slate-300 rounded-xl text-sm focus:outline-none">
          <option value="all" className="bg-[#1a1a2e]">All Roles</option>
          <option value="user" className="bg-[#1a1a2e]">Users</option>
          <option value="admin" className="bg-[#1a1a2e]">Admins</option>
          <option value="manager" className="bg-[#1a1a2e]">Managers</option>
          <option value="superadmin" className="bg-[#1a1a2e]">Super Admins</option>
        </select>
      </div>

      <div className="clay rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                {['User', 'Role', 'Orders', 'Total Spent', 'Joined', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-slate-400 text-xs font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => {
                const userOrders = getUserOrders(user._id);
                const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0);
                return (
                  <motion.tr key={user._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{user.name}</p>
                          <p className="text-slate-400 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${user.role === 'superadmin' ? 'bg-purple-500/20 text-purple-400' : user.role === 'admin' ? 'bg-indigo-500/20 text-indigo-400' : user.role === 'manager' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-500/20 text-slate-400'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300 text-sm">{userOrders.length}</td>
                    <td className="px-4 py-3 text-white text-sm font-medium">{formatCurrency(totalSpent)}</td>
                    <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${user.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                        {user.active ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {user.role !== 'superadmin' && (
                        <button
                          onClick={() => { updateUser(user._id, { active: !user.active }); toast.success(`User ${user.active ? 'blocked' : 'unblocked'}`); }}
                          className={`p-1.5 rounded-lg transition-all ${user.active ? 'text-slate-400 hover:text-red-400 hover:bg-red-500/10' : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10'}`}
                          title={user.active ? 'Block User' : 'Unblock User'}
                        >
                          {user.active ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Users size={40} className="text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No users found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
