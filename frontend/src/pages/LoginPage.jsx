import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck2, ChefHat, QrCode, Receipt, Smartphone, Sparkles } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { DEMO_USERS } from '../api/mockDemoData';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/ProtectedRoute';
import { ErrorBanner } from '../components/UiStates';

const DEMO_ACCOUNTS = [
  { label: 'Student (IITB)', desc: 'Daily Meal Plan, Monthly Bill & QR Pass', email: 'aarav@iitb.ac.in' },
  { label: 'Restaurant (FreshBowls)', desc: 'Consolidated Kitchen Prep & Dispatch', email: 'owner1@freshbowls.in' },
  { label: 'Pickup Staff', desc: 'Counter Arrival & QR Handover Scanner', email: 'staff@iitb.ac.in' },
  { label: 'Campus Admin', desc: 'Pickup Points & Break Timetables', email: 'campus@iitb.ac.in' },
  { label: 'Swiggy Admin', desc: 'Partner Governance & Pilot Metrics', email: 'admin@swiggy.in' },
];

const VALUE_PILLARS = [
  {
    icon: CalendarCheck2,
    title: 'Daily Kitchen Tie-Up',
    desc: 'Set your default daily meals across partnered kitchens — skip or swap 1–3 hrs before meal time.',
  },
  {
    icon: Receipt,
    title: 'Pay Only For What You Eat',
    desc: 'Skipped days cost ₹0. Settle one transparent monthly bill at the end of the month.',
  },
  {
    icon: ChefHat,
    title: 'Batch Kitchen Prep',
    desc: 'Kitchens receive confirmed dish counts before cutoff — zero rush, zero wastage.',
  },
  {
    icon: QrCode,
    title: '10-Second QR Handover',
    desc: 'Collect sealed meals at your approved campus counter without canteen or gate queues.',
  },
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
      {/* Left Showcase Panel */}
      <div className="lg:col-span-7 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-900 border border-orange-200 text-xs font-bold shadow-sm">
          <Smartphone className="w-3.5 h-3.5 text-swiggy-orange" />
          Installable PWA • Works on Mobile &amp; Laptop
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
            Meals ready for your{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FC8019] to-[#EA580C]">
              college break
            </span>
            , billed only when you eat.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
            Swiggy BreakSure unites multiple nearby kitchens with campus students &amp; PG residents—combining daily
            mess-style meal tie-ups, flexible skip/swap cutoffs, and 10-second QR pickup.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {VALUE_PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="card-3d p-4 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200/80 text-swiggy-orange flex items-center justify-center shrink-0 shadow-inner">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Sign-In & Instant Role Preview Card */}
      <div className="lg:col-span-5">
        <div className="card-3d p-6 sm:p-7 space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Sign in to BreakSure</h2>
            <p className="text-xs text-slate-500 mt-1">
              Use your campus account or launch an instant offline preview below.
            </p>
          </div>

          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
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
              {submitting ? 'Signing in...' : 'Sign In to Account'}
            </button>
          </form>

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
              <Sparkles className="w-4 h-4 text-swiggy-orange" />
              Instant UI Preview (Offline Demo Mode)
            </div>
            <div className="grid grid-cols-1 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleDemoEnter(acc.email)}
                  className="w-full text-left bg-slate-50 hover:bg-orange-50/80 border border-slate-200 hover:border-orange-300 border-b-2 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all active:translate-y-[1px]"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">{acc.label}</div>
                    <div className="text-[11px] text-slate-500">{acc.desc}</div>
                  </div>
                  <span className="text-xs font-bold text-swiggy-orange shrink-0">Open →</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-slate-600">
            New student?{' '}
            <Link to="/register" className="text-swiggy-orange font-bold hover:underline">
              Verify campus &amp; register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
