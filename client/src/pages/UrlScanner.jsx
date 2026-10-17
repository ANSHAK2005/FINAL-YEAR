import React, { useState } from 'react';
import axios from 'axios';
import { 
  FaSearch, FaShieldAlt, FaExclamationTriangle, FaCheckCircle, 
  FaTimesCircle, FaInfoCircle, FaFileDownload, FaLock, FaGlobe 
} from 'react-icons/fa';
import ReportModal from '../components/ReportModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function UrlScanner() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState('');
  const [showReport, setShowReport] = useState(false);

  const sampleUrls = [
    { label: 'Secure Portal', url: 'https://github.com' },
    { label: 'Missing Headers', url: 'http://demo-banking-service.test' },
    { label: 'IP Address Target', url: 'http://192.168.1.1/login.php' }
  ];

  const handleScan = async (e) => {
    e?.preventDefault();
    setError('');
    setScanResult(null);

    if (!url || !url.trim()) {
      setError('Please provide a URL or hostname to scan.');
      return;
    }

    setLoading(true);
    setScanStep('Initializing network probe & verifying domain...');

    try {
      setTimeout(() => setScanStep('Performing TLS handshake & HTTPS verification...'), 400);
      setTimeout(() => setScanStep('Auditing HTTP security headers (HSTS, CSP, X-Frame)...'), 800);
      setTimeout(() => setScanStep('Evaluating MIME sniffing & Referrer policies...'), 1200);

      const res = await axios.post(`${API_BASE}/scans`, { url: url.trim() });
      setScanResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Scan failed. Check if endpoint is valid.');
    } finally {
      setLoading(false);
      setScanStep('');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return { text: 'text-emerald-400', bg: 'bg-emerald-950/60', border: 'border-emerald-500/40', badge: 'bg-emerald-500' };
    if (score >= 50) return { text: 'text-amber-400', bg: 'bg-amber-950/60', border: 'border-amber-500/40', badge: 'bg-amber-500' };
    return { text: 'text-rose-400', bg: 'bg-rose-950/60', border: 'border-rose-500/40', badge: 'bg-rose-500' };
  };

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'Critical':
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-950 text-rose-400 border border-rose-800">Critical</span>;
      case 'High':
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-950 text-amber-400 border border-amber-800">High</span>;
      case 'Medium':
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-950 text-yellow-400 border border-yellow-800">Medium</span>;
      case 'Low':
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-950 text-blue-400 border border-blue-800">Low</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs font-bold bg-gray-800 text-gray-300">Informational</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FaShieldAlt className="text-cyan-400" />
          <span>Deterministic URL Security Scanner</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Performs live defensive inspection of transport layer security (HTTPS) and essential HTTP response headers.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8 shadow-xl">
        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <FaGlobe />
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter target URL (e.g. https://example.com or domain.org)"
              className="w-full pl-10 pr-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-sm"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-gray-950 font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin"></span>
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <FaSearch />
                <span>Start Security Scan</span>
              </>
            )}
          </button>
        </form>

        {/* Quick select buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-400">
          <span>Quick Test Endpoints:</span>
          {sampleUrls.map((s) => (
            <button
              key={s.url}
              type="button"
              onClick={() => { setUrl(s.url); }}
              className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-cyan-300 rounded-md border border-gray-700 transition-colors"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Loading Progress */}
        {loading && (
          <div className="mt-6 p-4 bg-cyan-950/40 border border-cyan-800/40 rounded-xl">
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></span>
              <span className="text-sm text-cyan-300 font-medium">{scanStep}</span>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mt-4 p-3 bg-red-950/70 border border-red-500/50 rounded-lg text-red-300 text-sm">
            {error}
          </div>
        )}
      </div>

      {/* Results Section */}
      {scanResult && (
        <div className="space-y-6">
          {/* Overview Score Card */}
          {(() => {
            const sc = getScoreColor(scanResult.score);
            return (
              <div className={`p-6 rounded-2xl border ${sc.border} ${sc.bg} shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6`}>
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    <FaLock />
                    <span>Target Endpoint Audited</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mt-1 break-all">
                    {scanResult.url}
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Scan recorded at {new Date(scanResult.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  {/* Score */}
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Security Score</p>
                    <div className="flex items-baseline justify-end gap-1">
                      <span className={`text-4xl font-extrabold ${sc.text}`}>{scanResult.score}</span>
                      <span className="text-gray-400 text-sm">/100</span>
                    </div>
                  </div>

                  {/* Risk Badge */}
                  <div className="text-center pl-6 border-l border-gray-700/60">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Risk Level</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase text-white ${sc.badge}`}>
                      {scanResult.riskLevel} Risk
                    </span>
                  </div>

                  {/* Report Download CTA */}
                  <button
                    onClick={() => setShowReport(true)}
                    className="ml-2 px-4 py-2.5 bg-gray-900 hover:bg-gray-800 text-cyan-400 border border-cyan-500/40 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <FaFileDownload />
                    <span>Generate Report</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Findings List */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-between">
              <span>Security Findings & Remediation ({scanResult.findings?.length || 0})</span>
              <span className="text-xs font-normal text-gray-400">
                {scanResult.findings?.length === 0 ? 'No critical vulnerabilities detected' : 'Action required to reach 100% security score'}
              </span>
            </h3>

            {scanResult.findings && scanResult.findings.length > 0 ? (
              <div className="space-y-4">
                {scanResult.findings.map((f, idx) => (
                  <div key={idx} className="p-4 bg-gray-950/80 border border-gray-800 rounded-xl hover:border-gray-700 transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex items-center gap-2">
                        <FaExclamationTriangle className="text-amber-400 flex-shrink-0" />
                        <h4 className="font-semibold text-white text-sm">{f.title}</h4>
                      </div>
                      {getSeverityBadge(f.severity)}
                    </div>
                    <p className="text-xs text-gray-400 mb-3">{f.description}</p>
                    
                    <div className="p-2.5 bg-gray-900 rounded-lg border border-gray-800 text-xs">
                      <span className="font-semibold text-cyan-400">Remediation: </span>
                      <span className="text-gray-300 font-mono text-[11px]">{f.recommendation}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-emerald-400">
                <FaCheckCircle className="text-4xl mx-auto mb-2" />
                <p className="font-bold text-base">All Standard Defensive Headers Present</p>
                <p className="text-xs text-gray-400 mt-1">
                  HTTPS, HSTS, CSP, and Frame protection are properly configured on this domain.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Security Report Modal */}
      {showReport && scanResult && (
        <ReportModal scan={scanResult} onClose={() => setShowReport(false)} />
      )}
    </div>
  );
}
