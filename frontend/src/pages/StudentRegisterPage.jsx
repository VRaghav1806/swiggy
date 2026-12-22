import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ShieldCheck } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { ErrorBanner } from '../components/UiStates';
import AnimatedVideoBanner from '../components/AnimatedVideoBanner';
import { getCampusImage } from '../utils/mealMedia';

const CAMPUS_SHOWCASE = [
  { name: 'IIT Bombay', city: 'Mumbai', code: 'IITB2026' },
  { name: 'IIT Madras', city: 'Chennai', code: 'IITM2026' },
  { name: 'VIT Vellore', city: 'Vellore', code: 'VITV2026' },
  { name: 'BITS Pilani', city: 'Pilani', code: 'BITS2026' },
];

export default function StudentRegisterPage() {
  const [campuses, setCampuses] = useState([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    campusId: '',
    accessCode: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    authApi
      .publicCampuses()
      .then((res) => {
        setCampuses(res.data || []);
        if (res.data?.length > 0) {
          setForm((f) => ({ ...f, campusId: String(res.data[0].id) }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await authApi.registerStudent({
        ...form,
        campusId: Number(form.campusId),
      });
      loginSuccess(res.data.token, res.data.user);
      navigate('/student/meal-plan', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const campusCards =
    campuses.length > 0
      ? campuses.map((c) => ({ name: c.name, city: c.city, code: c.code }))
      : CAMPUS_SHOWCASE;

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full grid grid-cols-1 lg:grid-cols-12">
      {/* LEFT PANEL — Full-Bleed Edge-to-Edge Campus Cinema Video */}
      <section className="lg:col-span-6 relative">
        <AnimatedVideoBanner
          variant="fullbleed"
          mp4Src="/media/pickup-scan-reel.mp4"
          posterSrc="/media/dishes/campus-hub.jpg"
          badge="4 Active Campuses"
        >
          <div className="space-y-4 max-w-2xl animate-fade-up">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.14] drop-shadow-sm">
              Join Your Campus{' '}
              <span className="text-[#FC8019]">BreakSure Hub</span>
            </h1>

            <div className="grid grid-cols-2 gap-3">
              {campusCards.slice(0, 4).map((c) => (
                <div
                  key={c.name}
                  className="rounded-xl bg-zinc-950/55 backdrop-blur-md border border-white/15 flex items-center gap-3 p-2.5"
                >
                  <div className="w-12 h-12 rounded-lg bg-white p-1.5 shrink-0 border border-white/20 flex items-center justify-center">
                    <img src={getCampusImage(c.name)} alt={c.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{c.name}</div>
                    <div className="text-[11px] text-white/75 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-[#FC8019] shrink-0" />
                      {c.city}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AnimatedVideoBanner>
      </section>

      {/* RIGHT PANEL — Clean Pure White Registration Form */}
      <section className="lg:col-span-6 flex items-center justify-center px-6 sm:px-10 lg:px-12 py-10 lg:py-12 bg-white border-t lg:border-t-0 lg:border-l border-stone-200/90">
        <div className="w-full max-w-md space-y-6 animate-fade-up stagger-1">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-200/80 text-[#EA580C] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-title-1">Campus Registration</h2>
            </div>
            <Link
              to="/login"
              className="text-xs font-semibold text-[#EA580C] hover:text-[#C2410C] transition-colors"
            >
              Sign In
            </Link>
          </div>

          <ErrorBanner message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700">Full Name</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="input-3d"
                  placeholder="Aarav Sharma"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700">Phone</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-3d"
                  placeholder="9876543210"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700">Campus Hub</label>
              <select
                required
                value={form.campusId}
                onChange={(e) => setForm({ ...form, campusId: e.target.value })}
                className="input-3d"
              >
                {campuses.length === 0 && <option value="1">IIT Bombay (Mumbai)</option>}
                {campuses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-3d"
                  placeholder="you@iitb.ac.in"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-700">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-3d"
                  placeholder="Min 6 chars"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700">Campus Access Code</label>
              <input
                value={form.accessCode}
                onChange={(e) => setForm({ ...form, accessCode: e.target.value })}
                placeholder="IITB2026"
                className="input-3d"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-3d-primary w-full h-11 mt-1">
              {submitting ? 'Verifying' : 'Verify & Register'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
