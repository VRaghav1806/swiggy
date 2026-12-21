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
    <div className="max-w-5xl mx-auto p-4 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            BreakSure Windows — {user?.campusName || 'Campus'}
          </h1>
          <p className="text-xs text-slate-500">
            Pick a collection window and restaurant. Pay individually and collect with QR.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDate(today)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              date === today ? 'bg-swiggy-orange text-white border-swiggy-orange' : 'bg-white text-slate-700'
            }`}
          >
            Today ({today})
          </button>
          <button
            onClick={() => setDate(tomorrow)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              date === tomorrow ? 'bg-swiggy-orange text-white border-swiggy-orange' : 'bg-white text-slate-700'
            }`}
          >
            Tomorrow ({tomorrow})
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadSlots} />

      {loading ? (
        <LoadingSpinner label="Loading campus collection windows..." />
      ) : slots.length === 0 ? (
        <EmptyState
          title="No collection slots available"
          description="Try selecting tomorrow or ask your Campus Admin to publish break windows."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {slots.map((slot) => {
            const cutoffPassed = new Date(slot.orderCutoffAt) <= new Date();
            const isFull = slot.remainingCapacity <= 0;
            const disabled = cutoffPassed || isFull || slot.status !== 'OPEN';

            return (
              <div
                key={slot.id}
                className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3 shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wide text-swiggy-orange">
                        {slot.windowName}
                      </span>
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                        <Store className="w-4 h-4 text-slate-500" />
                        {slot.restaurantName}
                      </h2>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        isFull
                          ? 'bg-red-100 text-red-700'
                          : cutoffPassed
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isFull ? 'Full' : cutoffPassed ? 'Cutoff Passed' : `${slot.remainingCapacity} slots left`}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Collection: {formatTime(slot.windowStartAt)} – {formatTime(slot.windowEndAt)} (Cutoff:{' '}
                      {formatTime(slot.orderCutoffAt)})
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {slot.pickupPointName} — {slot.pickupPointLocation}
                    </p>
                  </div>
                </div>

                <button
                  disabled={disabled}
                  onClick={() => navigate(`/student/menu/${slot.restaurantId}`, { state: { slot } })}
                  className="w-full py-2 rounded-lg text-sm font-semibold bg-swiggy-orange text-white hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-500 transition"
                >
                  {disabled ? 'Unavailable' : 'View Break Menu'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

