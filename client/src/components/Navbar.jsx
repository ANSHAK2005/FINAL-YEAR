import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FaShieldAlt, FaTachometerAlt, FaSearch, FaFish,
  FaKey, FaHistory, FaExclamationTriangle, FaUser,
  FaUserShield, FaSignOutAlt, FaBars, FaTimes
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <FaTachometerAlt /> },
    { name: 'URL Scanner', path: '/scanner', icon: <FaSearch /> },
    { name: 'Phishing AI', path: '/phishing', icon: <FaFish /> },
    { name: 'Password', path: '/password-checker', icon: <FaKey /> },
    { name: 'Incidents', path: '/incidents', icon: <FaExclamationTriangle /> },
    { name: 'History', path: '/history', icon: <FaHistory /> },
    { name: 'Profile', path: '/profile', icon: <FaUser /> },
  ];

  if (user?.role === 'admin') {
    navLinks.push({ name: 'Admin', path: '/admin', icon: <FaUserShield />, adminOnly: true });
  }

  return (
    <nav className="bg-[#080D16] border-b border-[#1E2D40] sticky top-0 z-50">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex items-center h-14 gap-6">

          {/* Logo */}
          <Link
            to={user ? '/dashboard' : '/'}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded bg-cyan-500/10 border border-cyan-500/20">
              <FaShieldAlt className="text-cyan-400 text-sm" />
            </div>
            <span className="text-[13px] font-bold tracking-widest text-white uppercase">
              Cyber<span className="text-cyan-400">Shield</span>
            </span>
            <span className="hidden sm:inline text-[9px] font-semibold uppercase tracking-wider text-cyan-400/60 border border-cyan-500/20 px-1.5 py-0.5 rounded bg-cyan-950/30">
              AI
            </span>
          </Link>

          {/* Desktop Nav Links */}
          {user && (
            <div className="hidden lg:flex items-center gap-0.5 flex-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap
                      ${isActive
                        ? 'text-cyan-400 bg-cyan-950/40'
                        : link.adminOnly
                        ? 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-950/20'
                        : 'text-[#9AA8BA] hover:text-white hover:bg-white/5'
                      }`}
                  >
                    <span className={`text-[11px] ${isActive ? 'text-cyan-400' : link.adminOnly ? 'text-amber-400/70' : 'text-[#6B7A8D]'}`}>
                      {link.icon}
                    </span>
                    {link.name}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Spacer */}
          <div className="flex-1 lg:flex-none" />

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                {/* User chip */}
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-2 py-1 rounded hover:bg-white/5 transition-colors group"
                  title="View profile"
                >
                  <div className="w-6 h-6 rounded-full bg-cyan-700/60 border border-cyan-500/30 flex items-center justify-center text-[10px] font-bold text-cyan-200 uppercase shrink-0">
                    {user.username ? user.username.charAt(0) : 'U'}
                  </div>
                  <div className="text-left leading-none">
                    <p className="text-[12px] font-medium text-[#D8E2EF] group-hover:text-white transition-colors">{user.username}</p>
                    <span className={`text-[9px] font-semibold uppercase tracking-wider ${user.role === 'admin' ? 'text-amber-400/80' : 'text-cyan-400/60'}`}>
                      {user.role}
                    </span>
                  </div>
                </Link>

                {/* Divider */}
                <div className="w-px h-5 bg-[#1E2D40]" />

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[12px] font-medium text-[#9AA8BA] hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
                >
                  <FaSignOutAlt className="text-[11px]" />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-[12px] font-medium text-[#9AA8BA] hover:text-white transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-gray-950 font-semibold text-[12px] rounded transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded text-[#6B7A8D] hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <FaTimes className="text-base" /> : <FaBars className="text-base" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0B111C] border-t border-[#1E2D40] px-4 pt-3 pb-4">
          {user ? (
            <>
              {/* Mobile user row */}
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#1E2D40]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-cyan-700/60 border border-cyan-500/30 flex items-center justify-center text-xs font-bold text-cyan-200 uppercase">
                    {user.username ? user.username.charAt(0) : 'U'}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-white">{user.username}</p>
                    <p className="text-[10px] text-[#6B7A8D]">{user.email}</p>
                  </div>
                </div>
                <span className={`text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${user.role === 'admin' ? 'bg-amber-950/60 text-amber-400 border border-amber-800/40' : 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/40'}`}>
                  {user.role}
                </span>
              </div>

              {/* Mobile nav links */}
              <div className="space-y-0.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded text-[13px] font-medium transition-colors
                      ${location.pathname === link.path
                        ? 'bg-cyan-950/40 text-cyan-400'
                        : link.adminOnly
                        ? 'text-amber-400/80 hover:bg-amber-950/20'
                        : 'text-[#9AA8BA] hover:bg-white/5 hover:text-white'
                      }`}
                  >
                    <span className="text-[11px] text-[#6B7A8D]">{link.icon}</span>
                    {link.name}
                  </Link>
                ))}
              </div>

              {/* Mobile logout */}
              <div className="mt-3 pt-3 border-t border-[#1E2D40]">
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded text-[13px] font-medium text-rose-400/80 hover:bg-rose-950/20 hover:text-rose-300 transition-colors"
                >
                  <FaSignOutAlt className="text-[11px]" />
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-[13px] font-medium text-[#9AA8BA] hover:text-white bg-white/5 rounded transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-cyan-600 text-gray-950 rounded text-[13px] font-semibold"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
