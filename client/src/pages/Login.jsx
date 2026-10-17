import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShieldAlt, FaLock, FaEnvelope, FaUserShield, FaUserCheck, FaArrowRight } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email || !password) {
      setLocalError('Please fill in both email and password.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      navigate('/dashboard');
    } else {
      setLocalError(res.message);
    }
  };

  const fillCredentials = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLocalError('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
      <div className="w-full max-w-md bg-gray-900/90 border border-gray-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-cyan-950/80 border border-cyan-500/40 rounded-xl text-cyan-400 mb-3 shadow-lg shadow-cyan-500/10">
            <FaShieldAlt className="text-3xl" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Access CyberShield</h2>
          <p className="text-sm text-gray-400 mt-1">Authenticate to monitor web threats & scan endpoints</p>
        </div>

        {/* Error Alert */}
        {localError && (
          <div className="mb-6 p-3 bg-red-950/70 border border-red-500/50 rounded-lg text-red-300 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-ping"></span>
            <span>{localError}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <FaEnvelope />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@cybershield.io"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-950 border border-gray-700/80 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-sm"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300">
                Password
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                <FaLock />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-950 border border-gray-700/80 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-lg shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Authenticating...
              </span>
            ) : (
              <>
                <span>Secure Sign In</span>
                <FaArrowRight />
              </>
            )}
          </button>
        </form>

        {/* Demo Fast-Login Section */}
        <div className="mt-8 pt-6 border-t border-gray-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 text-center mb-3">
            Quick Academic Demo Access
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => fillCredentials('user@cybershield.io', 'User@123')}
              className="flex items-center justify-center gap-2 p-2 bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700 rounded-lg text-xs font-medium text-cyan-300 transition-colors"
            >
              <FaUserCheck />
              <span>Demo Analyst</span>
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('admin@cybershield.io', 'Admin@123')}
              className="flex items-center justify-center gap-2 p-2 bg-amber-950/30 hover:bg-amber-950/50 border border-amber-800/60 rounded-lg text-xs font-medium text-amber-300 transition-colors"
            >
              <FaUserShield />
              <span>Demo Admin</span>
            </button>
          </div>
        </div>

        {/* Register link */}
        <p className="mt-6 text-center text-xs text-gray-400">
          New security analyst?{' '}
          <Link to="/register" className="text-cyan-400 hover:underline font-medium">
            Register new credentials
          </Link>
        </p>
      </div>
    </div>
  );
}
