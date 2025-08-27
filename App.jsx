import React, { useState, useEffect } from 'react';
import ky from 'ky';
import { Smartphone, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function App() {
  const [phone, setPhone] = useState('');
  const [pairingCode, setPairingCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeList, setActiveList] = useState([]);

  async function generateCode() {
    if (!phone.trim()) {
      setError('Please enter a phone number');
      return;
    }
    setError(null);
    setLoading(true);
    setPairingCode(null);
    try {
      const res = await ky.post('http://localhost:3000/generate-code', {
        json: { phoneNumber: phone },
        timeout: 10000
      }).json();
      setPairingCode(res.pairingCode || res.pairing_code || res.code || null);
      await fetchStatus();
    } catch (err) {
      console.error(err);
      setError('Failed to generate code. Make sure backend is running on http://localhost:3000');
    } finally {
      setLoading(false);
    }
  }

  async function fetchStatus() {
    try {
      const status = await ky.get('http://localhost:3000/status', { timeout: 5000 }).json();
      setActiveList(status.activePairingRequests || []);
    } catch (err) {
      console.warn('Could not fetch status:', err);
    }
  }

  useEffect(() => {
    fetchStatus();
    const t = setInterval(fetchStatus, 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md">
        <div className="bg-white/90 rounded-2xl shadow-2xl p-6 backdrop-blur">
          <div className="text-center mb-4">
            <Smartphone className="mx-auto text-indigo-600" size={48} />
            <h1 className="text-2xl font-bold text-gray-800 mt-2">WhatsApp Pairing</h1>
            <p className="text-gray-500 text-sm">Enter phone number to generate a pairing code (using <span className="font-semibold">ky</span>).</p>
          </div>

          <div className="space-y-4">
            <input
              className="w-full p-3 rounded-lg border border-gray-200 focus:outline-none"
              placeholder="e.g. 2547XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <button
              onClick={generateCode}
              disabled={loading}
              className="w-full py-3 rounded-lg bg-indigo-600 text-white font-semibold disabled:opacity-60 flex items-center justify-center"
            >
              {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              {loading ? 'Generating...' : 'Generate Pairing Code'}
            </button>
          </div>

          {error && <div className="mt-4 text-sm text-red-600 text-center">{error}</div>}

          {pairingCode && (
            <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-6 p-4 rounded-xl bg-indigo-100 text-center">
              <p className="text-gray-700 font-medium">Your Pairing Code</p>
              <p className="text-3xl font-bold text-indigo-700 tracking-widest">{pairingCode}</p>
              <p className="text-xs text-gray-500 mt-2">Keep this window open while pairing completes.</p>
            </motion.div>
          )}

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Active Pairing Requests</h3>
            <div className="space-y-2 max-h-36 overflow-auto">
              {activeList.length === 0 && <div className="text-xs text-gray-500">No active requests</div>}
              {activeList.map((r, i) => (
                <div key={i} className="flex items-center justify-between bg-white p-3 rounded-lg border">
                  <div>
                    <div className="text-sm font-medium">{r.phoneNumber}</div>
                    <div className="text-xs text-gray-500">Code: {r.code}</div>
                  </div>
                  <div className="text-xs text-gray-400">{new Date(r.timestamp).toLocaleTimeString()}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
