import { useEffect, useState } from 'react';
import { Building2, Clock, MapPin, Plus, Users } from 'lucide-react';
import { campusAdminApi } from '../../api/endpoints';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import AnimatedVideoBanner from '../../components/AnimatedVideoBanner';
import { getCampusImage } from '../../utils/mealMedia';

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

  const ppCount = overview?.pickupPoints?.length ?? 0;
  const winCount = overview?.collectionWindows?.length ?? 0;
  const totalCounterCap = (overview?.pickupPoints || []).reduce((sum, p) => sum + (p.maxConcurrentOrders || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      {/* Clean Split-Hero: White Command Card + Dedicated 16:9 Network Video */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 card-3d p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {overview?.campus?.name ? (
                <div className="w-12 h-12 rounded-xl bg-white p-1.5 border border-stone-200/90 shadow-sm shrink-0 flex items-center justify-center mt-0.5">
                  <img
                    src={getCampusImage(overview.campus.name)}
                    alt={overview.campus.name}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center shrink-0 border border-orange-200/80 mt-0.5">
                  <Building2 className="w-5 h-5" />
                </div>
              )}
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#EA580C]">
                  Campus Hub
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                  {overview?.campus?.name}
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500">
                  Configure approved campus pickup counters and break collection windows.
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold px-3 py-1 rounded-md bg-[#FAF8F5] text-zinc-700 border border-stone-200 shrink-0">
              {overview?.campus?.code}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Pickup Points</span>
                <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-zinc-900 mt-1">{ppCount}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Break Windows</span>
                <Clock className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-[#EA580C] mt-1">{winCount}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Max Concurrent</span>
                <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-emerald-700 mt-1">{totalCounterCap}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <span className="text-zinc-500">
              Domain:{' '}
              <span className="font-mono font-semibold text-zinc-800">
                {overview?.campus?.allowedEmailDomains || '—'}
              </span>
            </span>
            {overview?.campus?.accessCode && (
              <span className="bg-orange-50 border border-orange-200/80 text-[#C2410C] font-mono font-semibold rounded-md px-2.5 py-1">
                Code: {overview.campus.accessCode}
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center">
          <AnimatedVideoBanner
            variant="card"
            mp4Src="/media/admin-network-reel.mp4"
            posterSrc="/media/dishes/campus-hub.jpg"
            badge="Campus Operations"
            caption="Pickup Counters & Break Windows"
          />
        </div>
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
