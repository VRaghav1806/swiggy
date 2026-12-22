import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  ChefHat,
  Lock,
  Mail,
  QrCode,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { authApi } from '../api/endpoints';
import { DEMO_USERS } from '../api/mockDemoData';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/ProtectedRoute';
import { ErrorBanner } from '../components/UiStates';
import AnimatedVideoBanner from '../components/AnimatedVideoBanner';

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

const FEATURED_DISHES = [
  { label: 'Paneer Thali', src: '/media/dishes/thali.jpg' },
  { label: 'Masala Dosa', src: '/media/dishes/dosa.jpg' },
  { label: 'Dum Biryani', src: '/media/dishes/biryani.jpg' },
  { label: 'Kulhad Chai', src: '/media/dishes/chai.jpg' },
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
      {/* LEFT PANEL — Full-Bleed Edge-to-Edge Cinema Video Showcase */}
      <section className="lg:col-span-7 relative">
        <AnimatedVideoBanner
          variant="fullbleed"
          mp4Src="/media/login-showcase.mp4"
          posterSrc="/media/hero-thali.jpg"
          badge="Campus Meal Tie-Up PWA"
        >
          <div className="space-y-4 max-w-3xl animate-fade-up">
            <h1 className="font-display text-3xl sm:text-4xl xl:text-[2.75rem] font-extrabold tracking-tight text-white leading-[1.12] drop-shadow-sm">
              Break Meals Ready On Time,{' '}
              <span className="text-[#FC8019]">Billed Only When Eaten</span>
            </h1>

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5">
              {VALUE_PILLARS.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.title}
                    className="rounded-xl bg-zinc-950/55 backdrop-blur-md border border-white/15 p-3 flex flex-col justify-between gap-2 transition-colors hover:bg-zinc-950/70"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="w-7 h-7 rounded-md bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white/10 text-white/90 border border-white/15 whitespace-nowrap">
                        {p.tag}
                      </span>
                    </div>
                    <h3 className="text-xs font-semibold text-white leading-snug">{p.title}</h3>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/85">
              {CAMPUSES.map((campus) => (
                <span key={campus} className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FC8019]" />
                  {campus}
                </span>
              ))}
            </div>
          </div>
        </AnimatedVideoBanner>
      </section>

      {/* RIGHT PANEL — Clean Pure White Sign-In Stage + 4-Dish Strip */}
      <section className="lg:col-span-5 flex items-center justify-center px-6 sm:px-10 lg:px-12 py-10 lg:py-10 bg-white border-t lg:border-t-0 lg:border-l border-stone-200/90">
        <div className="w-full max-w-sm space-y-6 animate-fade-up stagger-1">
          {/* Compact Visual Trust Bar */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#FAF8F5] border border-stone-200/80">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800">
              <span className="w-7 h-7 rounded-md bg-orange-50 border border-orange-200/80 text-[#EA580C] flex items-center justify-center">
                <Building2 className="w-3.5 h-3.5" />
              </span>
              4 Live Campuses
            </div>
            <div className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
              <ShieldCheck className="w-3 h-3" />
              5 Partner Kitchens
            </div>
          </div>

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

          <div className="pt-5 border-t border-stone-200/80 space-y-3">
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

          {/* Sleek Compact 4-Dish Visual Strip */}
          <div className="grid grid-cols-4 gap-2 pt-2">
            {FEATURED_DISHES.map((dish) => (
              <div
                key={dish.label}
                className="group relative h-16 rounded-lg overflow-hidden border border-stone-200/90"
                title={dish.label}
              >
                <img
                  src={dish.src}
                  alt={dish.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-transparent"
                />
                <span className="absolute bottom-1 left-1.5 right-1 text-[9px] font-semibold text-white truncate">
                  {dish.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
