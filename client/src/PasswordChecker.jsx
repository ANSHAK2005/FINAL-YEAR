import React, { useState } from 'react';

function PasswordChecker() {
  const [password, setPassword] = useState('');
  const [strength, setStrength] = useState('');

  const checkStrength = (val) => {
    setPassword(val);
    if (!val) { setStrength(''); return; }
    
    let score = 0;
    if (val.length >= 8) score += 1;
    if (val.length >= 12) score += 1;
    if (/[A-Z]/.test(val)) score += 1;
    if (/[a-z]/.test(val)) score += 1;
    if (/[0-9]/.test(val)) score += 1;
    if (/[^A-Za-z0-9]/.test(val)) score += 1;

    if (score < 3) setStrength('Weak');
    else if (score < 5) setStrength('Medium');
    else setStrength('Strong');
  };

  return (
    <div className="p-6 bg-gray-800 rounded-lg text-white max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold mb-4">Password Strength Checker</h2>
      <p className="text-sm text-gray-400 mb-4">We do not store or transmit your password.</p>
      <input 
        type="password" 
        value={password}
        onChange={(e) => checkStrength(e.target.value)}
        className="w-full p-2 text-black rounded mb-4"
        placeholder="Enter password to test"
      />
      {strength && (
        <div className={`p-2 rounded font-bold ${strength === 'Weak' ? 'bg-red-500' : strength === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}>
          Strength: {strength}
        </div>
      )}
    </div>
  );
}

export default PasswordChecker;
