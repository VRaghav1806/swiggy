import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck2, ChefHat, QrCode, Receipt, Smartphone, Sparkles } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { DEMO_USERS } from '../api/mockDemoData';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/ProtectedRoute';
import { ErrorBanner } from '../components/UiStates';

const DEMO_ACCOUNTS = [
  { label: 'Student', email: 'aarav@iitb.ac.in' },
  { label: 'Kitchen', email: 'owner1@freshbowls.in' },
  { label: 'Pickup', email: 'staff@iitb.ac.in' },
  { label: 'Campus', email: 'campus@iitb.ac.in' },
  { label: 'Swiggy', email: 'admin@swiggy.in' },
];

const VALUE_PILLARS = [
  { icon: CalendarCheck2, title: 'Daily Kitchen Tie-Up', tag: '1-3h Cutoff' },
  { icon: Receipt, title: 'Monthly Pay-As-You-Eat', tag: '₹0 on Skips' },
  { icon: ChefHat, title: 'Confirmed Batch Prep', tag: 'Zero Wastage' },
  { icon: QrCode, title: '10-Second QR Pickup', tag: 'Zero Queue' },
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
    <div className="min-h-[calc(100vh-4rem)] max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      {/* Left Brand Showcase */}
      <div className="lg:col-span-6 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFEDD5] text-[#9A3412] border border-orange-300 text-xs font-heading font-bold">
          <Smartphone className="w-3.5 h-3.5 text-[#EA580C]" />
          Campus Meal Tie-Up PWA
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#7C2D12] leading-tight">
          Break Meals Ready On Time,{' '}
          <span className="text-[#EA580C]">Billed Only When Eaten</span>
        </h1>

        <div className="grid grid-cols-2 gap-4">
          {VALUE_PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="card-3d p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-heading font-bold px-2 py-0.5 rounded-full bg-[#FFF7ED] text-[#9A3412] border border-orange-200">
                    {p.tag}
                  </span>
                </div>
                <h3 className="text-title-2 text-sm">{p.title}</h3>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Sign In & Single-Row 5-Role Demo Switcher */}
      <div className="lg:col-span-6">
        <div className="card-3d p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-title-1">Sign In</h2>
            <Link to="/register" className="text-xs font-heading font-bold text-[#EA580C] hover:underline">
              Student Sign Up
            </Link>
          </div>

          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-3d"
                placeholder="you@iitb.ac.in"
              />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-3d"
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-3d-primary w-full py-3 text-sm">
              {submitting ? 'Signing In' : 'Sign In'}
            </button>
          </form>

          <div className="border-t border-orange-100 pt-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#7C2D12]">
              <Sparkles className="w-4 h-4 text-[#EA580C]" />
              Instant Demo Preview
            </div>
            <div className="grid grid-cols-5 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleDemoEnter(acc.email)}
                  className="btn-3d-outline px-1.5 py-2 text-[11px] justify-center"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
