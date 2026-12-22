import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Building2, CalendarPlus, ShoppingBag, Store } from 'lucide-react';
import { swiggyAdminApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import AnimatedVideoBanner from '../../components/AnimatedVideoBanner';
import { getCampusImage, getRestaurantImage } from '../../utils/mealMedia';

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

  if (loading) return <div className="max-w-7xl mx-auto p-4"><LoadingSpinner /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      {/* Clean Split-Hero: White Command Card + Dedicated 16:9 Network Video */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 card-3d p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-orange-50 border border-orange-200/80 text-[#C2410C] text-[11px] font-semibold">
              Multi-Campus Control
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              Swiggy Operations
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Manage multi-campus slots, partner kitchens, and live order recovery across hubs.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Active Campuses</span>
                <Building2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-zinc-900 mt-1">{campuses.length}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Partner Kitchens</span>
                <Store className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-[#EA580C] mt-1">{restaurants.length}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Platform Orders</span>
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-emerald-700 mt-1">{orders.length}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Link to="/swiggy-admin/metrics" className="btn-3d-outline text-xs py-2 px-3.5">
                <BarChart3 className="w-4 h-4 text-[#EA580C]" />
                Pilot Metrics
              </Link>
              <button onClick={handleGenerateSlots} className="btn-3d-primary text-xs py-2 px-3.5">
                <CalendarPlus className="w-4 h-4" />
                Generate Slots
              </button>
            </div>
            <span className="text-xs font-semibold text-zinc-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-1.5">
              {campuses.length} Campuses · {restaurants.length} Kitchens
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center">
          <AnimatedVideoBanner
            variant="card"
            mp4Src="/media/admin-network-reel.mp4"
            posterSrc="/media/dishes/campus-hub.jpg"
            badge="Multi-Campus Network"
            caption="4 Campuses · Live Slot & Order Ops"
          />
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
          <div className="space-y-2.5">
            {campuses.map((c) => (
              <div
                key={c.id}
                className="group bg-[#FAF8F5] border border-stone-200/80 hover:border-orange-300/80 rounded-xl p-2.5 flex items-center justify-between gap-3 text-xs transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-white p-1.5 shrink-0 border border-stone-200/90 flex items-center justify-center">
                    <img
                      src={getCampusImage(c.name)}
                      alt={c.name}
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="font-semibold text-zinc-900 truncate">
                    {c.name} ({c.code}) | {c.city}
                  </span>
                </div>
                <span className="text-code-4 shrink-0">{c.allowedEmailDomains}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-3d p-5 space-y-3">
          <h2 className="text-title-2 flex items-center gap-2">
            <Store className="w-4 h-4 text-[#EA580C]" />
            Partner Kitchens ({restaurants.length})
          </h2>
          <div className="space-y-2.5">
            {restaurants.map((r) => (
              <div
                key={r.id}
                className="group bg-[#FAF8F5] border border-stone-200/80 hover:border-orange-300/80 rounded-xl p-2.5 flex items-center justify-between gap-3 text-xs transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-stone-200/80">
                    <img
                      src={getRestaurantImage(r.name)}
                      alt={r.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <span className="font-semibold text-zinc-900 truncate">{r.name}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200 shrink-0">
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
