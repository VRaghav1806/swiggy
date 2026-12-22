import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChefHat, Clock, Layers, PauseCircle, PlayCircle, SlidersHorizontal, Users } from 'lucide-react';
import { restaurantApi } from '../../api/endpoints';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import AnimatedVideoBanner from '../../components/AnimatedVideoBanner';

export default function RestaurantDashboardPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [tieUpSubscribers, setTieUpSubscribers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [slotsRes, statsRes] = await Promise.all([
        restaurantApi.getSlots(date),
        restaurantApi.getTieUpStats(),
      ]);
      setSlots(slotsRes.data || []);
      setTieUpSubscribers(statsRes.data?.activeSubscribersCount ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [date]);

  const handleCapacityEdit = async (slot) => {
    const val = window.prompt('Enter new max capacity:', String(slot.maxCapacity));
    if (!val) return;
    try {
      await restaurantApi.updateSlotCapacity(slot.id, { maxCapacity: Number(val) });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const togglePause = async (slot) => {
    const nextStatus = slot.status === 'PAUSED' ? 'OPEN' : 'PAUSED';
    try {
      await restaurantApi.updateSlotCapacity(slot.id, { status: nextStatus });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalConfirmed = slots.reduce((sum, s) => sum + (s.confirmedCount || 0), 0);
  const totalHeld = slots.reduce((sum, s) => sum + (s.reservedCount || 0), 0);
  const totalCap = slots.reduce((sum, s) => sum + (s.maxCapacity || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      {/* Clean Split-Hero: White Command Card + Dedicated 16:9 Kitchen Video */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 card-3d p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-orange-50 text-[#C2410C] border border-orange-200/80">
              <Users className="w-3.5 h-3.5 text-[#EA580C]" />
              {tieUpSubscribers} Daily Tie-Ups
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              Kitchen Slots
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Monitor live slot bookings, batch prep counts, and kitchen capacity per break.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Confirmed</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-[#EA580C] mt-1">{totalConfirmed}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Held / Pending</span>
                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-amber-700 mt-1">{totalHeld}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Total Capacity</span>
                <Layers className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-zinc-900 mt-1">{totalCap}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-3d w-auto h-10"
            />
            <span className="text-xs font-semibold text-zinc-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-1.5">
              {slots.length} Active Slot(s)
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center">
          <AnimatedVideoBanner
            variant="card"
            mp4Src="/media/kitchen-chef-reel.mp4"
            posterSrc="/media/dishes/chef-plating.jpg"
            badge="Live Kitchen Prep"
            caption="Consolidated Batch Prep · Zero Wastage"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner />
      ) : slots.length === 0 ? (
        <EmptyState title="No slots scheduled" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {slots.map((s) => {
            const pct = s.maxCapacity > 0 ? Math.round((s.confirmedCount / s.maxCapacity) * 100) : 0;
            return (
              <div key={s.id} className="card-3d-interactive p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block text-[11px] font-heading font-bold uppercase tracking-wider text-[#EA580C] bg-[#FFF7ED] px-2.5 py-0.5 rounded-md border border-orange-200">
                      {s.windowName}
                    </span>
                    <h2 className="text-title-2 mt-1">{s.pickupPointName}</h2>
                    <div className="text-label-3 text-xs flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                      Cutoff {new Date(s.orderCutoffAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <span className="text-code-4 px-3 py-1 rounded-full bg-[#FFF7ED] border border-orange-200">
                    {s.confirmedCount}/{s.maxCapacity} Confirmed
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-[#7C4A2D]">
                    <span>Kitchen Load</span>
                    <span>{s.reservedCount} Held</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#FFF7ED] overflow-hidden border border-orange-200/70">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FC8019] to-[#EA580C]"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  <Link to={`/restaurant/slots/${s.id}/prep`} className="btn-3d-primary col-span-2 text-xs py-2">
                    <ChefHat className="w-4 h-4" />
                    Prep Board
                  </Link>
                  <button onClick={() => handleCapacityEdit(s)} className="btn-3d-outline text-xs py-2 px-2">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Cap
                  </button>
                  <button onClick={() => togglePause(s)} className="btn-3d-outline text-xs py-2 px-2">
                    {s.status === 'PAUSED' ? (
                      <>
                        <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                        Open
                      </>
                    ) : (
                      <>
                        <PauseCircle className="w-3.5 h-3.5 text-[#EA580C]" />
                        Pause
                      </>
                    )}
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
