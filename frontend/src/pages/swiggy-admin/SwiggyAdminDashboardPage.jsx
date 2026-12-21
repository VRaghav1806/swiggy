import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Building2, CalendarPlus, Store } from 'lucide-react';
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
      setMsg(`Generated ${res.data} slots for ${today}`);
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

  if (loading) return <div className="max-w-6xl mx-auto p-4"><LoadingSpinner /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-title-1">Swiggy Operations</h1>
        <div className="grid grid-cols-2 gap-2.5 shrink-0">
          <Link to="/swiggy-admin/metrics" className="btn-3d-outline text-xs py-2.5">
            <BarChart3 className="w-4 h-4 text-[#EA580C]" />
            Pilot Metrics
          </Link>
          <button onClick={handleGenerateSlots} className="btn-3d-primary text-xs py-2.5">
            <CalendarPlus className="w-4 h-4" />
            Generate Slots
          </button>
        </div>
      </div>

      {msg && <div className="card-3d bg-emerald-50 border-emerald-200 text-emerald-900 text-xs font-heading font-bold p-3.5">{msg}</div>}
      <ErrorBanner message={error} onRetry={load} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-3d p-5 space-y-3">
          <h2 className="text-title-2 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#EA580C]" />
            Campuses ({campuses.length})
          </h2>
          <div className="space-y-2">
            {campuses.map((c) => (
              <div key={c.id} className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3 flex justify-between text-xs">
                <span className="font-heading font-bold text-[#7C2D12]">
                  {c.name} ({c.code}) | {c.city}
                </span>
                <span className="text-code-4">{c.allowedEmailDomains}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-3d p-5 space-y-3">
          <h2 className="text-title-2 flex items-center gap-2">
            <Store className="w-4 h-4 text-[#EA580C]" />
            Partner Kitchens ({restaurants.length})
          </h2>
          <div className="space-y-2">
            {restaurants.map((r) => (
              <div key={r.id} className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3 flex items-center justify-between text-xs">
                <span className="font-heading font-bold text-[#7C2D12]">{r.name}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-heading font-bold border border-emerald-200">
                  {r.approvalStatus}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-3d p-5 space-y-4">
        <h2 className="text-title-2">Platform Orders ({orders.length})</h2>
        <div className="space-y-2.5">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-code-4 text-sm">{o.orderRef}</span>
                <StatusBadge status={o.status} />
                <span className="font-display font-extrabold text-sm text-[#7C2D12]">
                  ₹{(o.totalAmountPaise / 100).toFixed(2)}
                </span>
              </div>
              {['CONFIRMED', 'PREPARING', 'READY_FOR_DISPATCH', 'DISPATCHED'].includes(o.status) && (
                <button onClick={() => handleRecovery(o.id)} className="btn-3d-danger text-xs py-1.5 px-3">
                  Recovery Refund
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
