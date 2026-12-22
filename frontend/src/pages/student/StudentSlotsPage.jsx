import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Store, Users } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import AnimatedVideoBanner from '../../components/AnimatedVideoBanner';
import { getRestaurantImage } from '../../utils/mealMedia';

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

  const openSlots = slots.filter(
    (s) => s.status === 'OPEN' && s.remainingCapacity > 0 && new Date(s.orderCutoffAt) > new Date()
  ).length;
  const seatsLeft = slots.reduce((sum, s) => sum + Math.max(0, s.remainingCapacity || 0), 0);
  const kitchenCount = new Set(slots.map((s) => s.restaurantId)).size;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      {/* Clean Split-Hero: White Command Card + Dedicated 16:9 Video Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 card-3d p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-orange-50 border border-orange-200/80 text-[#C2410C] text-[11px] font-semibold">
              {user?.campusName || 'Campus Break Windows'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              Break Slots
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Pre-book your break meal before cutoff for 10-second campus counter pickup.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Open Now</span>
                <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-emerald-700 mt-1">{openSlots}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Seats Left</span>
                <Users className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-[#EA580C] mt-1">{seatsLeft}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Kitchens</span>
                <Store className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-zinc-900 mt-1">{kitchenCount}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => setDate(today)}
                className={date === today ? 'btn-3d-primary py-2 px-4 text-xs' : 'btn-3d-outline py-2 px-4 text-xs'}
              >
                Today
              </button>
              <button
                onClick={() => setDate(tomorrow)}
                className={
                  date === tomorrow ? 'btn-3d-primary py-2 px-4 text-xs' : 'btn-3d-outline py-2 px-4 text-xs'
                }
              >
                Tomorrow
              </button>
            </div>
            <span className="text-xs font-semibold text-zinc-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-1.5">
              {slots.length} Slot(s)
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center">
          <AnimatedVideoBanner
            variant="card"
            mp4Src="/media/pickup-scan-reel.mp4"
            posterSrc="/media/dishes/pickup-counter.jpg"
            badge="Capacity-Controlled"
            caption="Reserve Before Cutoff · Express QR Handover"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadSlots} />

      {loading ? (
        <LoadingSpinner label="Loading slots" />
      ) : slots.length === 0 ? (
        <EmptyState title="No slots available" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {slots.map((slot) => {
            const cutoffPassed = new Date(slot.orderCutoffAt) <= new Date();
            const isFull = slot.remainingCapacity <= 0;
            const disabled = cutoffPassed || isFull || slot.status !== 'OPEN';
            const fillPct =
              slot.maxCapacity > 0
                ? Math.round(((slot.maxCapacity - slot.remainingCapacity) / slot.maxCapacity) * 100)
                : 100;

            return (
              <div key={slot.id} className="group card-3d-interactive overflow-hidden flex flex-col justify-between">
                {/* Top Photographic Visual Strip */}
                <div className="relative h-28 overflow-hidden bg-stone-100">
                  <img
                    src={getRestaurantImage(slot.restaurantName)}
                    alt={slot.restaurantName}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-900/25 to-transparent"
                  />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-white bg-zinc-950/60 backdrop-blur-sm px-2.5 py-0.5 rounded-md border border-white/20">
                      {slot.windowName}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border backdrop-blur-sm ${
                        isFull
                          ? 'bg-rose-600/90 text-white border-rose-400/50'
                          : cutoffPassed
                          ? 'bg-zinc-900/75 text-zinc-200 border-white/20'
                          : 'bg-emerald-600/90 text-white border-emerald-400/50'
                      }`}
                    >
                      {isFull ? 'Full' : cutoffPassed ? 'Closed' : `${slot.remainingCapacity} left`}
                    </span>
                  </div>
                  <h2 className="absolute bottom-2.5 left-3 right-3 font-heading font-bold text-sm text-white flex items-center gap-1.5 truncate">
                    <Store className="w-3.5 h-3.5 text-[#FC8019] shrink-0" />
                    <span className="truncate">{slot.restaurantName}</span>
                  </h2>
                </div>

                <div className="p-4 flex flex-col justify-between gap-3.5 flex-1">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-medium text-zinc-500">
                        <span>Capacity</span>
                        <span className="text-code-4">
                          {slot.maxCapacity - slot.remainingCapacity}/{slot.maxCapacity}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-stone-100 overflow-hidden border border-stone-200/70">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isFull ? 'bg-rose-500' : 'bg-[#EA580C]'
                          }`}
                          style={{ width: `${Math.min(100, fillPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="bg-[#FAF8F5] rounded-lg p-3 border border-stone-200/80 text-xs text-zinc-600 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-medium text-zinc-800">
                          <Clock className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                          {formatTime(slot.windowStartAt)} to {formatTime(slot.windowEndAt)}
                        </span>
                        <span className="text-code-4 text-[11px]">Cutoff {formatTime(slot.orderCutoffAt)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                        <span className="font-medium truncate">{slot.pickupPointName}</span>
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
