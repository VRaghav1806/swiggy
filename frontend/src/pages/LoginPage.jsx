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
  Sparkles,
  UtensilsCrossed,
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
  { icon: Clock, label: 'Cutoff Lock', sub: 'Pre-break slot' },
  { icon: ChefHat, label: 'Batch Prep', sub: 'Fresh kitchen run' },
  { icon: QrCode, label: 'QR Handover', sub: '10s pickup' },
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
    <div className="relative min-h-[calc(100vh-4.2rem)] w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
      {/* LEFT PANEL — Full-Height Editorial Brand Showcase */}
      <section className="relative lg:col-span-7 flex flex-col justify-between px-6 sm:px-10 lg:px-14 xl:px-20 py-10 lg:py-12 bg-gradient-to-br from-[#FFF7ED] via-[#FFFBF7] to-[#FFEDD5]/65 overflow-hidden">
        {/* Subtle warm radial glows & dot matrix */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#FC8019]/12 blur-3xl animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-10 w-80 h-80 rounded-full bg-[#FB923C]/12 blur-3xl animate-float-reverse"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage: 'radial-gradient(#EA580C 0.75px, transparent 0.75px)',
            backgroundSize: '26px 26px',
          }}
        />

        {/* Top & Hero Heading */}
        <div className="relative space-y-6 max-w-2xl animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-[#9A3412] border border-orange-300/80 shadow-sm text-xs font-heading font-bold">
            <Smartphone className="w-3.5 h-3.5 text-[#EA580C]" />
            Campus Meal Tie-Up PWA
            <span className="w-1.5 h-1.5 rounded-full bg-[#EA580C] animate-pulse-soft ml-0.5" />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl xl:text-[3.1rem] font-extrabold tracking-tight text-[#7C2D12] leading-[1.12]">
            Break Meals Ready On Time,{' '}
            <span className="bg-gradient-to-r from-[#FC8019] via-[#EA580C] to-[#C2410C] bg-clip-text text-transparent">
              Billed Only When Eaten
            </span>
          </h1>
        </div>

        {/* Middle — Animated 3-Step Flow Strip + 4 Value Pillars */}
        <div className="relative my-8 space-y-5 max-w-2xl">
          {/* Animated Live Flow Visualizer */}
          <div className="card-3d p-4 sm:p-5 bg-white/85 backdrop-blur-md animate-fade-up stagger-1">
            <div className="relative grid grid-cols-3 gap-3 items-center">
              {/* Animated connecting flow beam behind steps */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-5 left-[16%] right-[16%] h-[2px] bg-orange-100 overflow-hidden rounded-full"
              >
                <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-[#FC8019] to-transparent animate-flow-line" />
              </div>

              {LIVE_STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="relative flex flex-col items-center text-center gap-1.5 group">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(234,88,12,0.45)] border border-orange-300/40 transition-transform duration-300 group-hover:scale-110 ${
                        i === 1 ? 'animate-float' : ''
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-heading font-bold text-[#7C2D12]">{step.label}</div>
                    <div className="text-[11px] font-medium text-[#9A3412]/75">{step.sub}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4 Value Pillar Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {VALUE_PILLARS.map((p, idx) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className={`group card-3d-interactive p-4 sm:p-5 space-y-3 bg-white/90 animate-fade-up stagger-${idx + 1}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white flex items-center justify-center shadow-[0_8px_16px_-4px_rgba(234,88,12,0.42),inset_0_1px_0_rgba(255,255,255,0.3)] group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 ease-out">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-heading font-bold px-2.5 py-0.5 rounded-full bg-[#FFF7ED] text-[#9A3412] border border-orange-200/90">
                      {p.tag}
                    </span>
                  </div>
                  <h3 className="text-title-2 text-sm sm:text-[15px]">{p.title}</h3>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Anchor Strip */}
        <div className="relative flex flex-wrap items-center gap-2 text-xs font-heading font-semibold text-[#9A3412]/80 animate-fade-up stagger-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-orange-200/80 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
            IIT Bombay
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-orange-200/80 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
            IIT Madras
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-orange-200/80 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
            VIT Vellore
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-orange-200/80 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
            BITS Pilani
          </span>
        </div>
      </section>

      {/* RIGHT PANEL — Full-Height Animated Sign-In Stage */}
      <section className="relative lg:col-span-5 flex items-center justify-center px-6 sm:px-10 lg:px-12 py-10 lg:py-12 bg-gradient-to-bl from-[#FFEDD5]/60 via-[#FFFBF7] to-[#FFF7ED] border-t lg:border-t-0 lg:border-l border-orange-200/75 overflow-hidden">
        {/* Animated Floating Accent Elements around the Sign-In Card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 w-72 h-72 rounded-full bg-[#FC8019]/15 blur-3xl animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 w-72 h-72 rounded-full bg-[#EA580C]/10 blur-3xl animate-float-reverse"
        />
        {/* Decorative floating warm orbit ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 right-12 w-24 h-24 rounded-3xl border border-orange-300/40 bg-white/30 backdrop-blur-sm rotate-12 animate-float-slow hidden sm:flex items-center justify-center"
        >
          <UtensilsCrossed className="w-8 h-8 text-[#FC8019]/35" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-12 left-10 w-20 h-20 rounded-2xl border border-orange-300/40 bg-white/30 backdrop-blur-sm -rotate-12 animate-float-reverse hidden sm:flex items-center justify-center"
        >
          <QrCode className="w-7 h-7 text-[#EA580C]/35" />
        </div>

        {/* Elevated Sign-In Card */}
        <div className="relative w-full max-w-md animate-scale-in">
          <div className="card-3d overflow-hidden shadow-[0_28px_60px_-22px_rgba(194,65,12,0.24),0_6px_16px_-6px_rgba(194,65,12,0.10)]">
            {/* Top gradient accent bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FC8019] via-[#EA580C] to-[#FB923C]" />

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-orange-100/90">
                <h2 className="text-title-1">Sign In</h2>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFF7ED] border border-orange-200 text-xs font-heading font-bold text-[#EA580C] hover:bg-[#FFEDD5] hover:border-orange-300 transition-all"
                >
                  Student Sign Up
                </Link>
              </div>

              <ErrorBanner message={error} />

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#EA580C]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                <div>
                  <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#EA580C]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                <button type="submit" disabled={submitting} className="btn-3d-primary w-full py-3 text-sm mt-1 group">
                  <span>{submitting ? 'Signing In' : 'Sign In'}</span>
                  {!submitting && (
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  )}
                </button>
              </form>

              <div className="border-t border-orange-100 pt-5 space-y-3">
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
      </section>
    </div>
  );
}
