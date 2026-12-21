import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  ChefHat,
  Clock,
  Lock,
  Mail,
  QrCode,
  Receipt,
  Smartphone,
} from 'lucide-react';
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

const LIVE_STEPS = [
  { num: '01', icon: Clock, label: 'Cutoff Lock', sub: 'Pre-break slot' },
  { num: '02', icon: ChefHat, label: 'Batch Prep', sub: 'Fresh kitchen run' },
  { num: '03', icon: QrCode, label: 'QR Handover', sub: '10s pickup' },
];

const CAMPUSES = ['IIT Bombay', 'IIT Madras', 'VIT Vellore', 'BITS Pilani'];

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
    <div className="min-h-[calc(100vh-4rem)] w-full grid grid-cols-1 lg:grid-cols-12">
      {/* LEFT PANEL — Clean Editorial Product Showcase */}
      <section className="lg:col-span-7 flex flex-col justify-between px-6 sm:px-10 lg:px-14 xl:px-20 py-10 lg:py-14 bg-[#FAF8F5]">
        {/* Top Brand Eyebrow & Headline */}
        <div className="space-y-5 max-w-2xl animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-orange-50 text-[#C2410C] border border-orange-200/80 text-xs font-semibold">
            <Smartphone className="w-3.5 h-3.5 text-[#EA580C]" />
            Campus Meal Tie-Up PWA
          </div>

          <h1 className="font-display text-3xl sm:text-4xl xl:text-[2.85rem] font-extrabold tracking-tight text-zinc-900 leading-[1.12]">
            Break Meals Ready On Time,{' '}
            <span className="text-[#EA580C]">Billed Only When Eaten</span>
          </h1>
        </div>

        {/* Middle — Precision 3-Step Workflow + 4 Value Pillars */}
        <div className="my-10 space-y-5 max-w-2xl">
          {/* 3-Step Horizontal Process Bar */}
          <div className="bg-white rounded-xl border border-stone-200/90 p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] animate-fade-up stagger-1">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/80">
              {LIVE_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.label}
                    className="flex items-center gap-3 py-2.5 sm:py-0 sm:px-4 first:pt-0 sm:first:pl-0 last:pb-0 sm:last:pr-0"
                  >
                    <div className="w-9 h-9 rounded-lg bg-orange-50 border border-orange-200/70 text-[#EA580C] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] font-semibold text-[#EA580C]">{step.num}</span>
                        <span className="text-xs font-semibold text-zinc-900 truncate">{step.label}</span>
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">{step.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4 Value Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {VALUE_PILLARS.map((p, idx) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className={`group card-3d-interactive p-4 sm:p-5 flex flex-col justify-between gap-4 animate-fade-up stagger-${idx + 1}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-lg bg-orange-50 group-hover:bg-[#EA580C] text-[#EA580C] group-hover:text-white border border-orange-200/70 group-hover:border-[#EA580C] flex items-center justify-center transition-colors duration-200">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-zinc-600 border border-stone-200/70">
                      {p.tag}
                    </span>
                  </div>
                  <h3 className="text-title-2">{p.title}</h3>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Campus Footer Strip */}
        <div className="pt-6 border-t border-stone-200/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 max-w-2xl animate-fade-up stagger-4">
          {CAMPUSES.map((campus) => (
            <span key={campus} className="inline-flex items-center gap-1.5 font-medium text-zinc-600">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C]" />
              {campus}
            </span>
          ))}
        </div>
      </section>

      {/* RIGHT PANEL — Clean Pure White Enterprise Sign-In Panel */}
      <section className="lg:col-span-5 flex items-center justify-center px-6 sm:px-10 lg:px-12 py-10 lg:py-14 bg-white border-t lg:border-t-0 lg:border-l border-stone-200/90">
        <div className="w-full max-w-sm space-y-7 animate-fade-up stagger-1">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900">Sign In</h2>
            <Link
              to="/register"
              className="text-xs font-semibold text-[#EA580C] hover:text-[#C2410C] transition-colors"
            >
              Student Sign Up
            </Link>
          </div>

          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-3d pl-10"
                  placeholder="you@iitb.ac.in"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-3d pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-3d-primary w-full h-11 mt-2 group">
              <span>{submitting ? 'Signing In' : 'Sign In'}</span>
              {!submitting && (
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              )}
            </button>
          </form>

          <div className="pt-6 border-t border-stone-200/80 space-y-3">
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Instant Demo Preview
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleDemoEnter(acc.email)}
                  className="btn-3d-outline px-1.5 py-2 text-xs justify-center"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
