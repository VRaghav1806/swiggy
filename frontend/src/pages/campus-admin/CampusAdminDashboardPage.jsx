import { useEffect, useState } from 'react';
import { campusAdminApi } from '../../api/endpoints';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function CampusAdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ppForm, setPpForm] = useState({ name: '', locationDetails: '', openTime: '08:00', closeTime: '20:00', maxConcurrentOrders: 50 });
  const [winForm, setWinForm] = useState({ name: '', startTime: '15:00', endTime: '15:20', defaultCutoffMinutes: 30, gracePeriodMinutes: 15 });

  const load = async () => {
    setLoading(true);
    try {
      const res = await campusAdminApi.getOverview();
      setOverview(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addPickupPoint = async (e) => {
    e.preventDefault();
    try {
      await campusAdminApi.createPickupPoint({ ...ppForm, maxConcurrentOrders: Number(ppForm.maxConcurrentOrders) });
      setPpForm({ name: '', locationDetails: '', openTime: '08:00', closeTime: '20:00', maxConcurrentOrders: 50 });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const addWindow = async (e) => {
    e.preventDefault();
    try {
      await campusAdminApi.createWindow({
        ...winForm,
        defaultCutoffMinutes: Number(winForm.defaultCutoffMinutes),
        gracePeriodMinutes: Number(winForm.gracePeriodMinutes),
      });
      setWinForm({ name: '', startTime: '15:00', endTime: '15:20', defaultCutoffMinutes: 30, gracePeriodMinutes: 15 });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <h1 className="text-xl font-bold text-slate-900">
        Campus Admin — {overview?.campus?.name} ({overview?.campus?.code})
      </h1>
      <ErrorBanner message={error} onRetry={load} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <h2 className="text-sm font-bold text-slate-800">Authorised Pickup Points</h2>
          <ul className="divide-y divide-slate-100 text-xs">
            {overview?.pickupPoints?.map((p) => (
              <li key={p.id} className="py-2 flex justify-between">
                <span><strong>{p.name}</strong> — {p.locationDetails}</span>
                <span className="text-slate-500">Cap: {p.maxConcurrentOrders}</span>
              </li>
            ))}
          </ul>
          <form onSubmit={addPickupPoint} className="pt-2 border-t border-slate-100 space-y-2">
            <input required placeholder="Counter Name" value={ppForm.name} onChange={(e) => setPpForm({ ...ppForm, name: e.target.value })} className="w-full border rounded-lg px-2.5 py-1.5 text-xs" />
            <input required placeholder="Location Details" value={ppForm.locationDetails} onChange={(e) => setPpForm({ ...ppForm, locationDetails: e.target.value })} className="w-full border rounded-lg px-2.5 py-1.5 text-xs" />
            <button type="submit" className="bg-swiggy-orange text-white text-xs font-semibold px-3 py-1.5 rounded-lg">Add Pickup Point</button>
          </form>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <h2 className="text-sm font-bold text-slate-800">Collection Windows</h2>
          <ul className="divide-y divide-slate-100 text-xs">
            {overview?.collectionWindows?.map((w) => (
              <li key={w.id} className="py-2 flex justify-between">
                <span><strong>{w.name}</strong> ({w.startTime} – {w.endTime})</span>
                <span className="text-slate-500">Cutoff: -{w.defaultCutoffMinutes}m</span>
              </li>
            ))}
          </ul>
          <form onSubmit={addWindow} className="pt-2 border-t border-slate-100 space-y-2">
            <input required placeholder="Window Name (e.g. Afternoon Break)" value={winForm.name} onChange={(e) => setWinForm({ ...winForm, name: e.target.value })} className="w-full border rounded-lg px-2.5 py-1.5 text-xs" />
            <div className="flex gap-2">
              <input type="time" value={winForm.startTime} onChange={(e) => setWinForm({ ...winForm, startTime: e.target.value })} className="border rounded-lg px-2 py-1.5 text-xs" />
              <input type="time" value={winForm.endTime} onChange={(e) => setWinForm({ ...winForm, endTime: e.target.value })} className="border rounded-lg px-2 py-1.5 text-xs" />
            </div>
            <button type="submit" className="bg-swiggy-orange text-white text-xs font-semibold px-3 py-1.5 rounded-lg">Add Window</button>
          </form>
        </div>
      </div>
    </div>
  );
}

