import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaUser, FaEnvelope, FaShieldAlt, FaKey, FaHistory, 
  FaCheckCircle, FaExclamationTriangle, FaUserTag 
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function UserProfile() {
  const { user } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [stats, setStats] = useState({ scans: 0, incidents: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [scansRes, incsRes] = await Promise.all([
          axios.get(`${API_BASE}/scans`),
          axios.get(`${API_BASE}/incidents`)
        ]);
        setStats({
          scans: scansRes.data?.length || 0,
          incidents: incsRes.data?.length || 0
        });
      } catch (e) {
        // silent fallback
      }
    };
    fetchStats();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (newPassword && newPassword !== confirmPassword) {
      setErrorMsg('New password confirmation does not match.');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.put(`${API_BASE}/auth/profile`, {
        username,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined
      });
      setSuccessMsg(res.data.message || 'Profile updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FaUser className="text-cyan-400" />
          <span>Security Analyst Profile & Credentials</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Review authenticated credentials, role authorizations, and update account credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Profile Badge Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-3xl font-extrabold text-white shadow-lg shadow-cyan-500/20 mb-4">
            {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
          </div>

          <h2 className="text-xl font-bold text-white">{user?.username}</h2>
          <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>

          <div className="mt-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              user?.role === 'admin' 
                ? 'bg-amber-950 text-amber-300 border border-amber-800' 
                : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
            }`}>
              Role: {user?.role}
            </span>
          </div>

          {/* Activity Metrics */}
          <div className="w-full mt-6 pt-6 border-t border-gray-800 grid grid-cols-2 gap-3">
            <div className="p-3 bg-gray-950 rounded-xl border border-gray-800">
              <p className="text-xl font-bold text-cyan-400">{stats.scans}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Scans Run</p>
            </div>
            <div className="p-3 bg-gray-950 rounded-xl border border-gray-800">
              <p className="text-xl font-bold text-amber-400">{stats.incidents}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Incidents</p>
            </div>
          </div>
        </div>

        {/* Right Column: Update Credentials Form */}
        <div className="md:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <h3 className="text-base font-bold text-white mb-6 flex items-center gap-2">
            <FaKey className="text-cyan-400" />
            <span>Update Account Credentials</span>
          </h3>

          {successMsg && (
            <div className="mb-6 p-3 bg-emerald-950/70 border border-emerald-500/50 rounded-lg text-emerald-300 text-xs flex items-center gap-2">
              <FaCheckCircle />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 p-3 bg-red-950/70 border border-red-500/50 rounded-lg text-red-300 text-xs flex items-center gap-2">
              <FaExclamationTriangle />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleUpdate} className="space-y-4 text-xs">
            <div>
              <label className="block uppercase font-semibold text-gray-300 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                required
              />
            </div>

            <div>
              <label className="block uppercase font-semibold text-gray-300 mb-1">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full p-2.5 bg-gray-950/60 border border-gray-800 rounded-lg text-gray-500 text-xs cursor-not-allowed"
              />
              <span className="text-[10px] text-gray-500">Email addresses are tied to security identity and cannot be edited.</span>
            </div>

            <div className="pt-4 border-t border-gray-800 space-y-4">
              <p className="font-semibold text-gray-300 text-xs uppercase tracking-wider">Change Password</p>

              <div>
                <label className="block font-semibold text-gray-400 mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-400 mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-400 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full p-2.5 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-gray-950 font-bold rounded-xl text-xs shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
              >
                {loading ? 'Saving Changes...' : 'Save Profile Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
