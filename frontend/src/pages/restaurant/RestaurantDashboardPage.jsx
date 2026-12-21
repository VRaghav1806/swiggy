import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { restaurantApi } from '../../api/endpoints';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function RestaurantDashboardPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await restaurantApi.getSlots(date);
      setSlots(res.data || []);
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
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Restaurant Slots & Preparation</h1>
          <p className="text-xs text-slate-500">Manage per-window capacity and open confirmed prep summaries.</p>
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
        />
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner />
      ) : slots.length === 0 ? (
        <EmptyState title="No slots scheduled for this date" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {slots.map((s) => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-swiggy-orange uppercase">{s.windowName}</span>
                  <h2 className="text-base font-bold text-slate-900">{s.pickupPointName}</h2>
                  <p className="text-xs text-slate-500">
                    Cutoff: {new Date(s.orderCutoffAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800">
                  {s.confirmedCount} / {s.maxCapacity} Confirmed ({s.reservedCount} held)
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to={`/restaurant/slots/${s.id}/prep`}
                  className="flex-1 text-center bg-swiggy-orange hover:bg-orange-600 text-white text-xs font-semibold py-2 px-3 rounded-lg"
                >
                  Open Prep Summary
                </Link>
                <button
                  onClick={() => handleCapacityEdit(s)}
                  className="border border-slate-300 hover:bg-slate-50 text-xs font-semibold py-2 px-3 rounded-lg"
                >
                  Edit Cap
                </button>
                <button
                  onClick={() => togglePause(s)}
                  className="border border-slate-300 hover:bg-slate-50 text-xs font-semibold py-2 px-3 rounded-lg"
                >
                  {s.status === 'PAUSED' ? 'Resume' : 'Pause'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

