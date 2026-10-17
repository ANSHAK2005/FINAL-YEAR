import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaShieldAlt, FaBrain, FaLock, FaBug, FaFileAlt, 
  FaCheckCircle, FaArrowRight, FaServer, FaCode, FaDatabase 
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-950 text-white selection:bg-cyan-500 selection:text-gray-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 border-b border-gray-800">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-cyan-600/10 to-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-6 shadow-sm shadow-cyan-500/10">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            Academic Final Year Cybersecurity Project
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            AI-Powered Web Application <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-400">
              Security & Threat Detection Platform
            </span>
          </h1>

          <p className="mt-6 text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
            A production-style defensive security platform integrating deterministic vulnerability auditing,
            machine-learning-based phishing detection, password entropy evaluation, and incident response tracking.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {user ? (
              <Link
                to="/dashboard"
                className="px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-2"
              >
                <span>Enter Security Console</span>
                <FaArrowRight />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-8 py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-2"
                >
                  <span>Launch Platform</span>
                  <FaArrowRight />
                </Link>
                <Link
                  to="/login"
                  className="px-8 py-3.5 bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 font-semibold rounded-xl transition-all"
                >
                  Sign In with Demo Account
                </Link>
              </>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="p-4 bg-gray-900/60 border border-gray-800 rounded-xl">
              <p className="text-2xl font-bold text-cyan-400">100%</p>
              <p className="text-xs text-gray-400 mt-1">Live Endpoint Auditing</p>
            </div>
            <div className="p-4 bg-gray-900/60 border border-gray-800 rounded-xl">
              <p className="text-2xl font-bold text-blue-400">RandomForest</p>
              <p className="text-xs text-gray-400 mt-1">Phishing URL Classifier</p>
            </div>
            <div className="p-4 bg-gray-900/60 border border-gray-800 rounded-xl">
              <p className="text-2xl font-bold text-emerald-400">Zero-Storage</p>
              <p className="text-xs text-gray-400 mt-1">Client Password Check</p>
            </div>
            <div className="p-4 bg-gray-900/60 border border-gray-800 rounded-xl">
              <p className="text-2xl font-bold text-amber-400">RBAC</p>
              <p className="text-xs text-gray-400 mt-1">Admin & Analyst Roles</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Security Features */}
      <section className="py-20 border-b border-gray-800 bg-gray-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">Platform Capabilities</h2>
            <p className="text-3xl font-bold text-white mt-2">Comprehensive Defensive Security Suite</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 bg-gray-900/70 border border-gray-800 rounded-2xl hover:border-cyan-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-xl mb-5 group-hover:scale-110 transition-transform">
                <FaShieldAlt />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Automated URL Security Scanner</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Evaluates transport layer security (HTTPS) and response security headers including HSTS, CSP, X-Frame-Options, 
                X-Content-Type-Options, and calculates a 0–100 security posture score with actionable fixes.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-gray-900/70 border border-gray-800 rounded-2xl hover:border-blue-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-blue-950/80 border border-blue-500/30 flex items-center justify-center text-blue-400 text-xl mb-5 group-hover:scale-110 transition-transform">
                <FaBrain />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">AI-Powered Phishing Detection</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Employs a trained Scikit-Learn Random Forest model hosted on FastAPI to inspect lexical URL features 
                such as IP usage, dot density, typosquatting hyphens, and credential-harvesting tokens.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-gray-900/70 border border-gray-800 rounded-2xl hover:border-emerald-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xl mb-5 group-hover:scale-110 transition-transform">
                <FaLock />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Password Security & Entropy</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Zero-knowledge client-side strength assessment evaluating character diversity, length, dictionary vulnerability, 
                and estimated brute-force complexity without storing or transmitting credentials.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 bg-gray-900/70 border border-gray-800 rounded-2xl hover:border-amber-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-amber-950/80 border border-amber-500/30 flex items-center justify-center text-amber-400 text-xl mb-5 group-hover:scale-110 transition-transform">
                <FaBug />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Incident Response Management</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Structured workflow allowing analysts to report threats and track lifecycle phases 
                from Open to Investigating, Resolved, and Closed with evidence metadata attachments.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 bg-gray-900/70 border border-gray-800 rounded-2xl hover:border-purple-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-purple-950/80 border border-purple-500/30 flex items-center justify-center text-purple-400 text-xl mb-5 group-hover:scale-110 transition-transform">
                <FaFileAlt />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Audit Report Generation</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Instantly compiles structured cybersecurity audit reports formatted with executive summaries, 
                severity distribution matrices, and remediation roadmaps ready for PDF export.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 bg-gray-900/70 border border-gray-800 rounded-2xl hover:border-rose-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-rose-950/80 border border-rose-500/30 flex items-center justify-center text-rose-400 text-xl mb-5 group-hover:scale-110 transition-transform">
                <FaServer />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Role-Based Administration</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Robust JWT authentication and backend role verification protecting administrative dashboards 
                with system-wide audit visibility and user access management.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section className="py-20 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">Engineering Design</h2>
            <p className="text-3xl font-bold text-white mt-2">Microservices System Architecture</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-6 bg-gray-900/60 border border-gray-800 rounded-xl">
              <FaCode className="text-3xl text-cyan-400 mx-auto mb-3" />
              <h4 className="font-bold text-white">Client Tier</h4>
              <p className="text-xs text-gray-400 mt-2">React 19, Vite, Tailwind CSS, Axios, React Router</p>
            </div>
            <div className="p-6 bg-gray-900/60 border border-gray-800 rounded-xl">
              <FaServer className="text-3xl text-blue-400 mx-auto mb-3" />
              <h4 className="font-bold text-white">API Gateway Tier</h4>
              <p className="text-xs text-gray-400 mt-2">Node.js, Express.js, JWT, Helmet, bcrypt</p>
            </div>
            <div className="p-6 bg-gray-900/60 border border-gray-800 rounded-xl">
              <FaBrain className="text-3xl text-purple-400 mx-auto mb-3" />
              <h4 className="font-bold text-white">Machine Learning Tier</h4>
              <p className="text-xs text-gray-400 mt-2">Python 3.12, FastAPI, Scikit-Learn Random Forest</p>
            </div>
            <div className="p-6 bg-gray-900/60 border border-gray-800 rounded-xl">
              <FaDatabase className="text-3xl text-emerald-400 mx-auto mb-3" />
              <h4 className="font-bold text-white">Persistence Tier</h4>
              <p className="text-xs text-gray-400 mt-2">MongoDB / Mongoose with zero-friction Embedded Fallback</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-gray-500 border-t border-gray-900">
        <p>CyberShield &copy; {new Date().getFullYear()} – Final Year Academic Project in Cyber Security</p>
        <p className="mt-1">Developed for academic research and defensive security analysis.</p>
      </footer>
    </div>
  );
}
