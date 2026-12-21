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
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-title-1">Break Slots</h1>
          {user?.campusName && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-bold bg-[#FFF7ED] text-[#9A3412] border border-orange-200">
              {user.campusName}
            </span>
          )}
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
        <LoadingSpinner label="Loading slots" />
      ) : slots.length === 0 ? (
        <EmptyState title="No slots available" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {slots.map((slot) => {
            const cutoffPassed = new Date(slot.orderCutoffAt) <= new Date();
            const isFull = slot.remainingCapacity <= 0;
            const disabled = cutoffPassed || isFull || slot.status !== 'OPEN';
            const fillPct =
              slot.maxCapacity > 0 ? Math.round(((slot.maxCapacity - slot.remainingCapacity) / slot.maxCapacity) * 100) : 100;

            return (
              <div key={slot.id} className="card-3d-interactive p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block text-[11px] font-heading font-bold uppercase tracking-wider text-[#EA580C] bg-[#FFF7ED] px-2.5 py-0.5 rounded-md border border-orange-200">
                        {slot.windowName}
                      </span>
                      <h2 className="text-title-2 flex items-center gap-1.5 mt-1">
                        <Store className="w-4 h-4 text-[#EA580C]" />
                        {slot.restaurantName}
                      </h2>
                    </div>
                    <span
                      className={`text-xs font-heading font-bold px-3 py-1 rounded-full border ${
                        isFull
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : cutoffPassed
                          ? 'bg-orange-50 text-[#9A3412] border-orange-200'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {isFull ? 'Full' : cutoffPassed ? 'Closed' : `${slot.remainingCapacity} left`}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-[#7C4A2D]">
                      <span>Capacity</span>
                      <span className="text-code-4">
                        {slot.maxCapacity - slot.remainingCapacity}/{slot.maxCapacity}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#FFF7ED] overflow-hidden border border-orange-200/70">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? 'bg-rose-500' : 'bg-gradient-to-r from-[#FC8019] to-[#EA580C]'
                        }`}
                        style={{ width: `${Math.min(100, fillPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-[#FFF7ED] rounded-xl p-3 border border-orange-200/80 text-xs text-[#7C4A2D] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-semibold text-[#9A3412]">
                        <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                        {formatTime(slot.windowStartAt)} to {formatTime(slot.windowEndAt)}
                      </span>
                      <span className="text-code-4">Cutoff {formatTime(slot.orderCutoffAt)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                      <span className="font-medium">{slot.pickupPointName}</span>
                    </div>
                  </div>
                </div>

                <button
                  disabled={disabled}
                  onClick={() => navigate(`/student/menu/${slot.restaurantId}`, { state: { slot } })}
                  className="btn-3d-primary w-full py-2.5 text-sm"
                >
                  {disabled ? 'Unavailable' : 'Break Menu'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
