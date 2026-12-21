import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Clock, PauseCircle, PlayCircle, SlidersHorizontal, Users } from 'lucide-react';
import { restaurantApi } from '../../api/endpoints';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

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

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-title-1">Kitchen Slots</h1>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-bold bg-[#FFEDD5] text-[#9A3412] border border-orange-300">
            <Users className="w-3.5 h-3.5 text-[#EA580C]" />
            {tieUpSubscribers} Daily Tie-Ups
          </span>
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input-3d w-auto"
        />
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
