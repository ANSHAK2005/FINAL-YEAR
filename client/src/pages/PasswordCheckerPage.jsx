import React, { useState } from 'react';
import { 
  FaKey, FaLock, FaShieldAlt, FaEye, FaEyeSlash, 
  FaCheck, FaTimes, FaInfoCircle, FaRegLightbulb 
} from 'react-icons/fa';

export default function PasswordCheckerPage() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Criteria validation
  const hasMinLength = password.length >= 8;
  const hasOptimalLength = password.length >= 12;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const hasCommonPattern = /(?:password|123456|admin|qwerty|welcome|letmein)/i.test(password);

  // Score calculation
  let score = 0;
  if (hasMinLength) score += 1;
  if (hasOptimalLength) score += 1;
  if (hasUppercase) score += 1;
  if (hasLowercase) score += 1;
  if (hasNumber) score += 1;
  if (hasSpecial) score += 1;
  if (hasCommonPattern) score = Math.max(1, score - 2);

  // Entropy estimation: E = L * log2(R)
  let poolSize = 0;
  if (hasLowercase) poolSize += 26;
  if (hasUppercase) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSpecial) poolSize += 32;

  const entropy = password.length > 0 && poolSize > 0
    ? Math.round(password.length * Math.log2(poolSize))
    : 0;

  const getStrengthMeta = () => {
    if (!password) return { label: 'Empty', color: 'text-gray-500', barColor: 'bg-gray-700', percent: 0, crackTime: 'Instant' };
    if (score <= 2 || entropy < 35) return { label: 'Weak', color: 'text-rose-400', barColor: 'bg-rose-500', percent: 25, crackTime: '< 1 second' };
    if (score <= 4 || entropy < 60) return { label: 'Medium', color: 'text-amber-400', barColor: 'bg-amber-500', percent: 65, crackTime: 'Hours to Days' };
    return { label: 'Strong', color: 'text-emerald-400', barColor: 'bg-emerald-500', percent: 100, crackTime: 'Centuries' };
  };

  const strength = getStrengthMeta();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FaKey className="text-cyan-400" />
          <span>Zero-Knowledge Password Strength & Entropy Evaluator</span>
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Assesses credential robustness and cryptographic entropy entirely client-side.
        </p>
      </div>

      {/* Security Privacy Notice */}
      <div className="mb-8 p-4 bg-cyan-950/40 border border-cyan-800/40 rounded-xl text-xs text-cyan-300 flex items-center gap-3">
        <FaShieldAlt className="text-xl flex-shrink-0 text-cyan-400" />
        <span>
          <strong>Defensive Guarantee:</strong> This tool operates exclusively in your browser memory. 
          Entered passwords are never transmitted over HTTP, logged in server consoles, or stored in any database.
        </span>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        {/* Input */}
        <div className="mb-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
            Test Password Credential
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Type or paste password to evaluate..."
              className="w-full pl-4 pr-12 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-white"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
        </div>

        {/* Strength Meter Bar */}
        <div className="mb-8 p-4 bg-gray-950 rounded-xl border border-gray-800">
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-gray-400">Security Assessment:</span>
            <span className={`font-bold ${strength.color}`}>
              {strength.label} {entropy > 0 && `(${entropy} bits entropy)`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full ${strength.barColor} transition-all duration-300`}
              style={{ width: `${strength.percent}%` }}
            ></div>
          </div>
          <div className="mt-3 flex justify-between items-center text-xs text-gray-400">
            <span>Estimated Brute Force Resistance:</span>
            <span className="font-mono text-white font-semibold">{strength.crackTime}</span>
          </div>
        </div>

        {/* Requirements Checklist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          <CheckItem pass={hasMinLength} text="Minimum 8 characters length" />
          <CheckItem pass={hasOptimalLength} text="Optimal length (12+ characters)" />
          <CheckItem pass={hasUppercase} text="Contains uppercase letters (A-Z)" />
          <CheckItem pass={hasLowercase} text="Contains lowercase letters (a-z)" />
          <CheckItem pass={hasNumber} text="Contains numerical digits (0-9)" />
          <CheckItem pass={hasSpecial} text="Contains symbols / special characters" />
          <CheckItem pass={!hasCommonPattern && password.length > 0} text="No common predictable dictionary words" />
          <CheckItem pass={entropy >= 60} text="Cryptographic entropy >= 60 bits" />
        </div>

        {/* Best Practices */}
        <div className="p-4 bg-gray-950/80 border border-gray-800 rounded-xl text-xs text-gray-400 space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold">
            <FaRegLightbulb />
            <span>Cyber Security Best Practice: Passphrases</span>
          </div>
          <p>
            Rather than complex short passwords, security standards (NIST SP 800-63B) recommend using multi-word 
            passphrases such as <span className="font-mono text-cyan-300">"correct-horse-battery-staple"</span>. 
            They offer exponential search-space entropy while remaining easy to remember.
          </p>
        </div>
      </div>
    </div>
  );
}

function CheckItem({ pass, text }) {
  return (
    <div className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs transition-colors ${
      pass 
        ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' 
        : 'bg-gray-950 border-gray-800 text-gray-400'
    }`}>
      {pass ? (
        <FaCheck className="text-emerald-400 flex-shrink-0" />
      ) : (
        <FaTimes className="text-gray-600 flex-shrink-0" />
      )}
      <span>{text}</span>
    </div>
  );
}
