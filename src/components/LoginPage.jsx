import { useState } from 'react';
import { Trophy, Lock, User, ArrowRight, Sparkles } from 'lucide-react';

const LOCAL_USERS_KEY = 'levelup_local_users_v1';

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanUser = username.trim().toLowerCase();
    if (cleanUser.length < 3 || password.length < 4) {
      setError('Username must be at least 3 characters and password at least 4.');
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
      });

      if (res.ok) {
        const data = await res.json();
        onLogin(data.username);
        return;
      }

      if (res.status === 400 || res.status === 401 || res.status === 409) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.detail || 'Authentication failed.');
        return;
      }
      throw new Error('Backend unavailable');
    } catch {
      // Fallback to localStorage auth when backend is offline
      try {
        const raw = localStorage.getItem(LOCAL_USERS_KEY);
        const users = raw ? JSON.parse(raw) : {};
        if (mode === 'register') {
          if (users[cleanUser]) {
            setError('Username already exists locally.');
          } else {
            users[cleanUser] = btoa(password);
            localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
            onLogin(cleanUser);
          }
        } else {
          if (!users[cleanUser] || users[cleanUser] !== btoa(password)) {
            setError('Invalid username or password (or create an account first).');
          } else {
            onLogin(cleanUser);
          }
        }
      } catch {
        setError('Could not sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/25">
            <Trophy className="w-6 h-6 text-slate-950" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            LevelUp 2027
          </h1>
          <p className="text-xs text-slate-400">
            Jan 15, 2027 Job Switch · May 2027 Transformation
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              mode === 'login'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              mode === 'register'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Username
            </label>
            <div className="flex items-center bg-slate-950 border border-slate-800 focus-within:border-indigo-500 rounded-xl px-3">
              <User className="w-4 h-4 text-slate-500 mr-2 shrink-0" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., sushma"
                autoComplete="username"
                className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Password
            </label>
            <div className="flex items-center bg-slate-950 border border-slate-800 focus-within:border-indigo-500 rounded-xl px-3">
              <Lock className="w-4 h-4 text-slate-500 mr-2 shrink-0" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 4 characters"
                autoComplete={
                  mode === 'register' ? 'new-password' : 'current-password'
                }
                className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading
              ? 'Please wait...'
              : mode === 'register'
              ? 'Create Account & Start'
              : 'Sign In to Dashboard'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-slate-800 text-center">
          <button
            type="button"
            onClick={() => onLogin('default')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Continue as Guest (1-Click Quick Access)
          </button>
        </div>
      </div>
    </div>
  );
}
