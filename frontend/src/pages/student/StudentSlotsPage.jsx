import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Store } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function StudentSlotsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSlots = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentApi.getSlots(date);
      setSlots(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlots();
  }, [date]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            One-Off Break Slots — {user?.campusName || 'Campus'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Need an extra break meal today? Reserve an open kitchen slot and collect via QR.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDate(today)}
            className={date === today ? 'btn-3d-primary py-2 px-3.5 text-xs' : 'btn-3d-outline py-2 px-3.5 text-xs'}
          >
            Today
          </button>
          <button
            onClick={() => setDate(tomorrow)}
            className={
              date === tomorrow ? 'btn-3d-primary py-2 px-3.5 text-xs' : 'btn-3d-outline py-2 px-3.5 text-xs'
            }
          >
            Tomorrow
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadSlots} />

      {loading ? (
        <LoadingSpinner label="Loading campus collection windows..." />
      ) : slots.length === 0 ? (
        <EmptyState title="No collection slots available" description="Try selecting tomorrow." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {slots.map((slot) => {
            const cutoffPassed = new Date(slot.orderCutoffAt) <= new Date();
            const isFull = slot.remainingCapacity <= 0;
            const disabled = cutoffPassed || isFull || slot.status !== 'OPEN';
            const fillPct = slot.maxCapacity > 0 ? Math.round(((slot.maxCapacity - slot.remainingCapacity) / slot.maxCapacity) * 100) : 100;

            return (
              <div key={slot.id} className="card-3d-interactive p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-swiggy-orange bg-orange-50 px-2.5 py-0.5 rounded-md border border-orange-100">
                        {slot.windowName}
                      </span>
                      <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-1.5 mt-1">
                        <Store className="w-4 h-4 text-slate-400" />
                        {slot.restaurantName}
                      </h2>
                    </div>
                    <span
                      className={`text-xs font-extrabold px-3 py-1 rounded-full border ${
                        isFull
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : cutoffPassed
                          ? 'bg-slate-200 text-slate-600 border-slate-300'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {isFull ? 'Full' : cutoffPassed ? 'Cutoff Passed' : `${slot.remainingCapacity} slots left`}
                    </span>
                  </div>

                  {/* Capacity progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                      <span>Slot Capacity</span>
                      <span>
                        {slot.maxCapacity - slot.remainingCapacity} / {slot.maxCapacity} booked
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200/60">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? 'bg-rose-500' : 'bg-gradient-to-r from-[#FC8019] to-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, fillPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70 text-xs text-slate-600 space-y-1.5">
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-swiggy-orange shrink-0" />
                      <span>
                        Collection: <strong>{formatTime(slot.windowStartAt)} – {formatTime(slot.windowEndAt)}</strong>{' '}
                        (Cutoff {formatTime(slot.orderCutoffAt)})
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-swiggy-orange shrink-0" />
                      <span>
                        {slot.pickupPointName} — {slot.pickupPointLocation}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  disabled={disabled}
                  onClick={() => navigate(`/student/menu/${slot.restaurantId}`, { state: { slot } })}
                  className="btn-3d-primary w-full py-2.5 text-sm"
                >
                  {disabled ? 'Slot Unavailable' : 'Open Break Menu →'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
