import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';
import { DEMO_USERS } from '../api/mockDemoData';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/ProtectedRoute';
import { ErrorBanner } from '../components/UiStates';

const DEMO_ACCOUNTS = [
  { label: 'Student (IITB)', email: 'aarav@iitb.ac.in' },
  { label: 'Restaurant (FreshBowls)', email: 'owner1@freshbowls.in' },
  { label: 'Pickup Staff', email: 'staff@iitb.ac.in' },
  { label: 'Campus Admin', email: 'campus@iitb.ac.in' },
  { label: 'Swiggy Admin', email: 'admin@swiggy.in' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { loginSuccess, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await authApi.login({ email, password });
      loginSuccess(res.data.token, res.data.user);
      navigate(getHomePathForRole(res.data.user.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoEnter = (accEmail) => {
    const profile = DEMO_USERS[accEmail];
    loginDemo(profile);
    navigate(getHomePathForRole(profile.role), { replace: true });
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Sign in to BreakSure</h1>
          <p className="text-sm text-slate-500 mt-1">
            Reserve your college break meal and collect with a QR pass.
          </p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-swiggy-orange"
              placeholder="you@iitb.ac.in"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-swiggy-orange"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-swiggy-orange hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-slate-200 pt-4 space-y-2">
          <p className="text-xs font-bold text-slate-700">
            Instant UI Preview (Offline Demo — No Backend Needed)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => handleDemoEnter(acc.email)}
                className="text-xs bg-orange-50 hover:bg-orange-100 text-swiggy-orange border border-orange-200 font-semibold px-2.5 py-1.5 rounded-md"
              >
                Open as {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-slate-600">
          New student?{' '}
          <Link to="/register" className="text-swiggy-orange font-semibold hover:underline">
            Verify campus & register
          </Link>
        </p>
      </div>
    </div>
  );
}
