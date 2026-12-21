import { useEffect, useState } from 'react';
import { swiggyAdminApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function SwiggyAdminDashboardPage() {
  const [campuses, setCampuses] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [c, r, o] = await Promise.all([
        swiggyAdminApi.listCampuses(),
        swiggyAdminApi.listRestaurants(),
        swiggyAdminApi.listOrders(),
      ]);
      setCampuses(c.data || []);
      setRestaurants(r.data || []);
      setOrders(o.data || []);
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

  const handleGenerateSlots = async () => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const res = await swiggyAdminApi.generateSlots(today);
      setMsg(`Generated ${res.data} slot instances for ${today}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRecovery = async (orderId) => {
    const reason = window.prompt('Service recovery reason:', 'Restaurant delay');
    if (!reason) return;
    try {
      await swiggyAdminApi.serviceRecovery(orderId, reason);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Swiggy BreakSure Operations</h1>
        <button
          onClick={handleGenerateSlots}
          className="bg-swiggy-orange text-white text-xs font-semibold px-4 py-2 rounded-lg"
        >
          Generate Today&apos;s Slots
        </button>
      </div>

      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-lg">{msg}</div>}
      <ErrorBanner message={error} onRetry={load} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-bold text-slate-800 mb-2">Campuses ({campuses.length})</h2>
          <ul className="divide-y divide-slate-100 text-xs">
            {campuses.map((c) => (
              <li key={c.id} className="py-2 flex justify-between">
                <span><strong>{c.name}</strong> ({c.code}) — {c.city}</span>
                <span className="text-slate-500">{c.allowedEmailDomains}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-bold text-slate-800 mb-2">Participating Restaurants ({restaurants.length})</h2>
          <ul className="divide-y divide-slate-100 text-xs">
            {restaurants.map((r) => (
              <li key={r.id} className="py-2 flex items-center justify-between">
                <span><strong>{r.name}</strong> — {r.address}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  {r.approvalStatus}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-bold text-slate-800 mb-3">All Platform Orders ({orders.length})</h2>
        <div className="divide-y divide-slate-100">
          {orders.map((o) => (
            <div key={o.id} className="py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold">{o.orderRef}</span>
                <StatusBadge status={o.status} />
                <span className="text-slate-500">₹{(o.totalAmountPaise / 100).toFixed(2)}</span>
              </div>
              {['CONFIRMED', 'PREPARING', 'READY_FOR_DISPATCH', 'DISPATCHED'].includes(o.status) && (
                <button
                  onClick={() => handleRecovery(o.id)}
                  className="text-red-700 border border-red-200 px-2.5 py-1 rounded hover:bg-red-50 font-semibold"
                >
                  Service Recovery Refund
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

