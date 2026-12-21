import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { ErrorBanner } from '../components/UiStates';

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

  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-4.25rem)] flex items-center justify-center p-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-72 h-72 rounded-full bg-[#FC8019]/10 blur-3xl"
      />

      <div className="relative w-full max-w-lg card-3d p-6 sm:p-8 space-y-6 shadow-[0_24px_50px_-20px_rgba(194,65,12,0.20),0_4px_12px_-4px_rgba(194,65,12,0.08)] animate-scale-in">
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-orange-100/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#EA580C] text-white flex items-center justify-center shrink-0 shadow-[0_8px_16px_-4px_rgba(234,88,12,0.42),inset_0_1px_0_rgba(255,255,255,0.3)]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-title-1">Campus Registration</h1>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFF7ED] border border-orange-200 text-xs font-heading font-bold text-[#EA580C] hover:bg-[#FFEDD5] hover:border-orange-300 transition-all"
          >
            Sign In
          </Link>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-3d"
                placeholder="Aarav Sharma"
              />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Phone</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-3d"
                placeholder="9876543210"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Campus Hub</label>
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
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-3d"
                placeholder="you@iitb.ac.in"
              />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Password</label>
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

          <div>
            <label className="block text-xs font-heading font-bold text-[#7C2D12] mb-1.5">Campus Access Code</label>
            <input
              value={form.accessCode}
              onChange={(e) => setForm({ ...form, accessCode: e.target.value })}
              placeholder="IITB2026"
              className="input-3d"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-3d-primary w-full py-3 text-sm mt-1">
            {submitting ? 'Verifying' : 'Verify & Register'}
          </button>
        </form>
      </div>
    </div>
  );
}
