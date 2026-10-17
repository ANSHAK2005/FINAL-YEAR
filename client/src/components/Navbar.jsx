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
    { name: 'Password Check', path: '/password-checker', icon: <FaKey /> },
    { name: 'Incidents', path: '/incidents', icon: <FaExclamationTriangle /> },
    { name: 'Scan History', path: '/history', icon: <FaHistory /> },
    { name: 'Profile', path: '/profile', icon: <FaUser /> },
  ];

  if (user?.role === 'admin') {
    navLinks.push({ name: 'Admin Panel', path: '/admin', icon: <FaUserShield />, adminOnly: true });
  }

  return (
    <nav className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2 text-cyan-400 font-bold text-xl tracking-wider">
            <div className="p-2 bg-cyan-950/80 border border-cyan-500/40 rounded-lg text-cyan-400">
              <FaShieldAlt className="text-xl animate-pulse" />
            </div>
            <span>CYBER<span className="text-blue-500">SHIELD</span></span>
            <span className="text-[10px] bg-blue-900/60 border border-blue-500/30 text-blue-300 px-1.5 py-0.5 rounded uppercase font-semibold">
              AI Security
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          {user && (
            <div className="hidden lg:flex items-center space-x-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive 
                        ? 'bg-blue-600/20 text-cyan-400 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                        : link.adminOnly
                        ? 'text-amber-400 hover:bg-amber-950/30 hover:text-amber-300'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    <span className="text-sm">{link.icon}</span>
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Right Header: User Info / Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/profile" className="flex items-center gap-2 px-2.5 py-1 bg-gray-900 border border-gray-700/80 rounded-lg hover:border-cyan-500/50 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-cyan-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                    {user.username ? user.username.charAt(0) : 'U'}
                  </div>
                  <div className="text-left text-xs">
                    <p className="text-gray-200 font-medium leading-none">{user.username}</p>
                    <span className={`text-[10px] font-semibold uppercase ${user.role === 'admin' ? 'text-amber-400' : 'text-cyan-400'}`}>
                      {user.role}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-950/40 border border-red-800/40 hover:bg-red-900/50 text-red-300 text-xs font-medium rounded-lg transition-colors"
                  title="Sign Out"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-1.5 text-sm font-medium text-gray-200 hover:text-cyan-400 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-gray-950 font-semibold text-sm rounded-lg shadow-md shadow-cyan-500/20 transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 focus:outline-none"
            >
              {mobileMenuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-gray-900 border-b border-gray-800 px-4 pt-2 pb-4 space-y-1">
          {user ? (
            <>
              <div className="p-2 mb-2 border-b border-gray-800 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{user.username}</p>
                  <p className="text-xs text-gray-400">{user.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded font-semibold uppercase ${user.role === 'admin' ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'bg-cyan-950 text-cyan-400 border border-cyan-800'}`}>
                  {user.role}
                </span>
              </div>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${
                    location.pathname === link.path
                      ? 'bg-blue-600/30 text-cyan-400'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  {link.icon}
                  <span>{link.name}</span>
                </Link>
              ))}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full mt-2 flex items-center gap-2 px-3 py-2 bg-red-950/40 border border-red-800/40 text-red-300 rounded-md text-sm font-medium"
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-gray-800 text-gray-200 rounded-md text-sm font-medium"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-cyan-600 text-gray-950 rounded-md text-sm font-semibold"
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
