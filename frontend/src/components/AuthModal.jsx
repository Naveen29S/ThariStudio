import React, { useState } from 'react';
import { Scissors, UserCheck, ShieldCheck, ArrowRight, X, Check } from 'lucide-react';
import { api } from '../api';

export default function AuthModal({ users, currentUser, onSelectUser, onClose }) {
  const [mode, setMode] = useState('demo');
  const [email, setEmail] = useState('ananya@stitchcraft.ai');
  const [password, setPassword] = useState('demo123');
  const [name, setName] = useState('');
  const [role, setRole] = useState('customer');
  const [city, setCity] = useState('Coimbatore');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.login(email, password);
      onSelectUser(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.register({ name, email, password, role, city });
      onSelectUser(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#121316]/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-modal max-w-2xl w-full overflow-hidden border border-[#E4E1D8]">
        <div className="bg-[#16181D] text-white px-6 py-4 flex items-center justify-between border-b border-[#E4E1D8]">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo-mark.png"
              alt="தறி Studio"
              className="w-11 h-11 rounded-full object-contain bg-[#FAF7F2] ring-1 ring-[#9C7A3C]/50 shrink-0"
            />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF6A]">
                Workspace Access & Role Switcher
              </div>
              <h2 className="font-display text-2xl font-bold mt-0.5">தறி Studio</h2>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-6">
          <div className="inline-flex gap-1 mb-5 bg-[#F7F6F2] p-1 rounded-lg border border-[#E4E1D8]">
            {[
              { id: 'demo', label: 'Demo Accounts' },
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setMode(tab.id);
                  setError('');
                }}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
                  mode === tab.id
                    ? 'bg-[#16181D] text-white'
                    : 'text-[#52565E] hover:text-[#121316]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
              {error}
            </div>
          )}

          {mode === 'demo' && (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#52565E]">
                Switch between Customer and Verified Tailor accounts to test the full order, tech-pack, and OpenCV stage-gate pipeline:
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {users.map((u) => {
                  const isCurrent = currentUser?.id === u.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => onSelectUser(u)}
                      className={`text-left p-4 rounded-xl border transition group ${
                        isCurrent
                          ? 'border-[#16181D] bg-[#F7F6F2] ring-1 ring-[#16181D]'
                          : 'border-[#E4E1D8] hover:border-[#16181D] bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                            u.role === 'customer'
                              ? 'bg-[#F1EFE9] text-[#6A1B2E] border-[#E4E1D8]'
                              : 'bg-emerald-50 text-[#165B49] border-emerald-200'
                          }`}
                        >
                          {u.role === 'customer' ? 'Customer' : 'Verified Tailor'}
                        </span>
                        {isCurrent ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16181D]">
                            <Check className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[#52565E] group-hover:text-[#121316]" />
                        )}
                      </div>
                      <div className="mt-2.5 font-display text-lg font-bold text-[#121316] flex items-center gap-2">
                        {u.role === 'customer' ? (
                          <UserCheck className="w-4 h-4 text-[#6A1B2E]" />
                        ) : (
                          <Scissors className="w-4 h-4 text-[#165B49]" />
                        )}
                        {u.name}
                      </div>
                      <div className="text-xs font-semibold text-[#52565E] mt-1 tabular-nums">
                        {u.city} • ★ {u.rating} • {u.completed_orders} orders
                      </div>
                      {u.name === 'Master Karthik' && (
                        <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#165B49] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          <ShieldCheck className="w-3 h-3" /> Repeat Partner w/ Ananya (0% Fee)
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#52565E] mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#52565E] mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#16181D] text-white font-bold text-sm hover:bg-black transition"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#52565E] mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya / Master Ravi"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#52565E] mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                  >
                    <option value="customer">Customer</option>
                    <option value="tailor">Verified Tailor</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#52565E] mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#52565E] mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#52565E] mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#16181D] text-white font-bold text-sm hover:bg-black transition"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
