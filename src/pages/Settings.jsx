import React, { useState } from 'react';
import { useAuth } from '../App';
import api from '../utils/api';
import { Settings as SettingsIcon, User, Key, Check, AlertCircle, ShieldAlert } from 'lucide-react';

export default function Settings() {
  const { admin, setAdmin } = useAuth();
  
  // Password state
  const [passData, setPassData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePassChange = (e) => {
    setPassData({ ...passData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passData.currentPassword || !passData.newPassword || !passData.confirmPassword) {
      setError('Please fill in all password fields.');
      return;
    }

    if (passData.newPassword !== passData.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (passData.newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      await api.put('/api/auth/update-password', {
        currentPassword: passData.currentPassword,
        newPassword: passData.newPassword
      });

      setSuccess('Administrator credentials changed successfully.');
      setPassData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error updating password credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-glow text-white">
          System Settings
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage administrator profile accounts and secure access keys.
        </p>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center space-x-2.5">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center space-x-2.5">
          <Check className="h-5 w-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Two columns layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <div className="glass-panel rounded-3xl p-6 border border-white/5 space-y-6">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 bg-violet-600/10 border border-violet-500/20 rounded-2xl text-violet-400">
              <User className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-200">Admin Account</h2>
          </div>

          <div className="space-y-4">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Full Name</span>
              <span className="text-sm text-slate-300 font-semibold">{admin?.name || 'System Administrator'}</span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Username</span>
              <span className="text-sm font-mono text-slate-300">{admin?.username || 'admin'}</span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Email Address</span>
              <span className="text-sm text-slate-300">{admin?.email || 'admin@school.com'}</span>
            </div>
          </div>
        </div>

        {/* Change Credentials Card */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border border-white/5 space-y-6">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 bg-violet-600/10 border border-violet-500/20 rounded-2xl text-violet-400">
              <Key className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-200">Update Credentials</h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            
            {/* Current Pass */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={passData.currentPassword}
                onChange={handlePassChange}
                placeholder="Enter current password"
                className="w-full max-w-lg px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
              />
            </div>

            {/* New Pass */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">New Password</label>
              <input
                type="password"
                name="newPassword"
                value={passData.newPassword}
                onChange={handlePassChange}
                placeholder="Enter new password (min. 6 chars)"
                className="w-full max-w-lg px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
              />
            </div>

            {/* Confirm Pass */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={passData.confirmPassword}
                onChange={handlePassChange}
                placeholder="Verify new password"
                className="w-full max-w-lg px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-all shadow-[0_4px_15px_rgba(139,92,246,0.3)] cursor-pointer"
            >
              Change Password
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}
