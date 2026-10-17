import React, { useState } from 'react';
import axios from 'axios';
import { 
  FaFish, FaBrain, FaExclamationTriangle, FaCheckCircle, 
  FaInfoCircle, FaShieldAlt, FaExternalLinkAlt, FaListUl 
} from 'react-icons/fa';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function PhishingDetector() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const samplePhishing = [
    { label: 'Paypal Typosquatting', url: 'http://secure-login-update-paypal.com/verify' },
    { label: 'Direct IP Bank Spoof', url: 'http://192.168.1.100/admin/bank-login.php' },
    { label: 'Legitimate Site', url: 'https://developer.mozilla.org/en-US' }
  ];

  const handlePredict = async (e) => {
    e?.preventDefault();
    setError('');
    setResult(null);

    if (!url || !url.trim()) {
      setError('Please enter a target URL to evaluate.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/scans/phishing-check`, { url: url.trim() });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Phishing prediction service failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FaBrain className="text-purple-400" />
          <span>AI-Powered Phishing URL Threat Classifier</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Utilizes a trained Scikit-Learn Random Forest model to analyze lexical URL properties, domain depth, 
          and credential-harvesting signatures in real-time.
        </p>
      </div>

      {/* Input Box */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8 shadow-xl">
        <form onSubmit={handlePredict} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <FaFish />
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste suspicious link to analyze (e.g., http://login-paypal-verify.xyz)"
              className="w-full pl-10 pr-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>Inferring...</span>
              </>
            ) : (
              <>
                <FaBrain />
                <span>Classify URL</span>
              </>
            )}
          </button>
        </form>

        {/* Quick select buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-400">
          <span>Benchmark Test Samples:</span>
          {samplePhishing.map((s) => (
            <button
              key={s.url}
              type="button"
              onClick={() => { setUrl(s.url); }}
              className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-purple-300 rounded-md border border-gray-700 transition-colors"
            >
              {s.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-950/70 border border-red-500/50 rounded-lg text-red-300 text-sm">
            {error}
          </div>
        )}
      </div>

      {/* Results View */}
      {result && (
        <div className="space-y-6">
          {/* Main Verdict Card */}
          <div className={`p-6 rounded-2xl border ${
            result.prediction === 'phishing'
              ? 'bg-rose-950/40 border-rose-500/50 shadow-rose-950/20'
              : 'bg-emerald-950/40 border-emerald-500/50 shadow-emerald-950/20'
          } shadow-xl backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-6`}>
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                <FaShieldAlt />
                <span>Machine Learning Evaluation</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                {result.prediction === 'phishing' ? (
                  <FaExclamationTriangle className="text-3xl text-rose-400" />
                ) : (
                  <FaCheckCircle className="text-3xl text-emerald-400" />
                )}
                <h2 className="text-2xl font-extrabold text-white">
                  {result.prediction === 'phishing' ? 'Phishing Threat Detected' : 'Legitimate URL Pattern'}
                </h2>
              </div>
              <p className="text-xs text-gray-400 mt-2 break-all font-mono">
                Evaluated Target: {result.url}
              </p>
            </div>

            <div className="flex items-center gap-6">
              {/* Confidence */}
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Model Confidence</p>
                <p className="text-3xl font-extrabold text-white">
                  {(result.confidence * 100).toFixed(1)}%
                </p>
              </div>

              {/* Risk */}
              <div className="text-center pl-6 border-l border-gray-700">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Threat Risk</p>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase text-white ${
                  result.risk === 'High' ? 'bg-rose-600' : result.risk === 'Medium' ? 'bg-yellow-600' : 'bg-emerald-600'
                }`}>
                  {result.risk} Risk
                </span>
              </div>
            </div>
          </div>

          {/* Diagnostic Reasons & Extracted Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Reasons */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <FaListUl className="text-purple-400" />
                <span>Feature Rationale & Risk Indicators</span>
              </h3>
              <ul className="space-y-2.5">
                {result.reasons?.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-300">
                    <span className="text-purple-400 mt-0.5">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature Vector */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <FaBrain className="text-cyan-400" />
                <span>Extracted Lexical Features Vector</span>
              </h3>
              {result.features ? (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-gray-950 rounded border border-gray-800 flex justify-between">
                    <span className="text-gray-400">Total Length:</span>
                    <span className="font-mono text-cyan-300">{result.features.length} chars</span>
                  </div>
                  <div className="p-2 bg-gray-950 rounded border border-gray-800 flex justify-between">
                    <span className="text-gray-400">Dots Count:</span>
                    <span className="font-mono text-cyan-300">{result.features.num_dots}</span>
                  </div>
                  <div className="p-2 bg-gray-950 rounded border border-gray-800 flex justify-between">
                    <span className="text-gray-400">Hyphen Count:</span>
                    <span className="font-mono text-cyan-300">{result.features.num_hyphens}</span>
                  </div>
                  <div className="p-2 bg-gray-950 rounded border border-gray-800 flex justify-between">
                    <span className="text-gray-400">HTTPS Scheme:</span>
                    <span className={`font-mono font-semibold ${result.features.has_https ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {result.features.has_https ? 'YES' : 'NO'}
                    </span>
                  </div>
                  <div className="p-2 bg-gray-950 rounded border border-gray-800 flex justify-between">
                    <span className="text-gray-400">IP Host Check:</span>
                    <span className={`font-mono font-semibold ${result.features.has_ip ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {result.features.has_ip ? 'DETECTED' : 'CLEAN'}
                    </span>
                  </div>
                  <div className="p-2 bg-gray-950 rounded border border-gray-800 flex justify-between">
                    <span className="text-gray-400">Trigger Words:</span>
                    <span className={`font-mono font-semibold ${result.features.has_suspicious_word ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {result.features.has_suspicious_word ? 'FLAGGED' : 'NONE'}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-500">Feature vector parsed on backend engine.</p>
              )}
            </div>
          </div>

          {/* Academic Disclaimer Box */}
          <div className="p-4 bg-gray-950 border border-gray-800 rounded-xl text-xs text-gray-400 flex items-center gap-3">
            <FaInfoCircle className="text-blue-400 text-lg flex-shrink-0" />
            <span>
              <strong>Academic Methodology Note:</strong> Machine learning threat classification is probabilistic 
              and based on statistical feature correlation. It functions as an alert mechanism alongside deterministic signature audits.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
