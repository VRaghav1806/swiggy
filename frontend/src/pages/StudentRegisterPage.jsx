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
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-lg card-3d p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-100 text-swiggy-orange flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Student Campus Verification</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify with your college email domain (e.g. @iitb.ac.in) or campus access code.
            </p>
          </div>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-3d"
                placeholder="Aarav Sharma"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Campus / PG Hub</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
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
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Campus Access Code (if using personal email)
            </label>
            <input
              value={form.accessCode}
              onChange={(e) => setForm({ ...form, accessCode: e.target.value })}
              placeholder="e.g. IITB2026"
              className="input-3d"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-3d-primary w-full py-3 text-sm">
            {submitting ? 'Verifying & Registering...' : 'Verify Campus & Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600">
          Already verified?{' '}
          <Link to="/login" className="text-swiggy-orange font-bold hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
