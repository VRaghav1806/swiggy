import { useEffect, useState } from 'react';
import { Building2, Clock, MapPin, Plus } from 'lucide-react';
import { campusAdminApi } from '../../api/endpoints';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function CampusAdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ppForm, setPpForm] = useState({ name: '', locationDetails: '', openTime: '08:00', closeTime: '20:00', maxConcurrentOrders: 50 });
  const [winForm, setWinForm] = useState({ name: '', startTime: '15:00', endTime: '15:20', defaultCutoffMinutes: 120, gracePeriodMinutes: 15 });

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
      setWinForm({ name: '', startTime: '15:00', endTime: '15:20', defaultCutoffMinutes: 120, gracePeriodMinutes: 15 });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto p-4"><LoadingSpinner /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFEDD5] text-[#EA580C] flex items-center justify-center shrink-0 border border-orange-200">
            <Building2 className="w-5 h-5" />
          </div>
          <h1 className="text-title-1">{overview?.campus?.name}</h1>
        </div>
        <span className="text-code-4 px-3 py-1 rounded-full bg-[#FFF7ED] border border-orange-200">
          {overview?.campus?.code}
        </span>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-3d p-5 space-y-4">
          <h2 className="text-title-2 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#EA580C]" />
            Pickup Points
          </h2>
          <div className="space-y-2.5">
            {overview?.pickupPoints?.map((p) => (
              <div key={p.id} className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-heading font-bold text-[#7C2D12]">{p.name}</div>
                  <div className="text-[#7C4A2D]">{p.locationDetails}</div>
                </div>
                <span className="text-code-4 bg-white border border-orange-200 px-2.5 py-1 rounded-lg">
                  Cap {p.maxConcurrentOrders}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={addPickupPoint} className="pt-3 border-t border-orange-100 space-y-2.5">
            <input
              required
              placeholder="Counter Name"
              value={ppForm.name}
              onChange={(e) => setPpForm({ ...ppForm, name: e.target.value })}
              className="input-3d"
            />
            <input
              required
              placeholder="Location Details"
              value={ppForm.locationDetails}
              onChange={(e) => setPpForm({ ...ppForm, locationDetails: e.target.value })}
              className="input-3d"
            />
            <button type="submit" className="btn-3d-primary text-xs py-2.5 w-full">
              <Plus className="w-4 h-4" />
              Add Pickup Point
            </button>
          </form>
        </div>

        <div className="card-3d p-5 space-y-4">
          <h2 className="text-title-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#EA580C]" />
            Collection Windows
          </h2>
          <div className="space-y-2.5">
            {overview?.collectionWindows?.map((w) => (
              <div key={w.id} className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-heading font-bold text-[#7C2D12]">{w.name}</div>
                  <div className="text-code-4">
                    {w.startTime} to {w.endTime}
                  </div>
                </div>
                <span className="text-code-4 bg-white border border-orange-200 px-2.5 py-1 rounded-lg">
                  Cutoff {w.defaultCutoffMinutes}m
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={addWindow} className="pt-3 border-t border-orange-100 space-y-2.5">
            <input
              required
              placeholder="Window Name"
              value={winForm.name}
              onChange={(e) => setWinForm({ ...winForm, name: e.target.value })}
              className="input-3d"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="time"
                value={winForm.startTime}
                onChange={(e) => setWinForm({ ...winForm, startTime: e.target.value })}
                className="input-3d"
              />
              <input
                type="time"
                value={winForm.endTime}
                onChange={(e) => setWinForm({ ...winForm, endTime: e.target.value })}
                className="input-3d"
              />
            </div>
            <button type="submit" className="btn-3d-primary text-xs py-2.5 w-full">
              <Plus className="w-4 h-4" />
              Add Window
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
