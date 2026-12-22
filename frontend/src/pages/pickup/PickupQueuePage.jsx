import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, CheckCircle2, PackageCheck, QrCode, Truck } from 'lucide-react';
import { pickupApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import AnimatedVideoBanner from '../../components/AnimatedVideoBanner';
import { getMealImage } from '../../utils/mealMedia';

export default function PickupQueuePage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await pickupApi.getOrders();
      setOrders(res.data || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  const handleArrive = async (orderId) => {
    try {
      await pickupApi.markArrived(orderId);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const incomingCount = orders.filter((o) => o.status === 'DISPATCHED').length;
  const readyCount = orders.filter((o) => o.status === 'READY_FOR_COLLECTION').length;
  const collectedCount = orders.filter((o) => o.status === 'COLLECTED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      {/* Clean Split-Hero: White Command Card + Dedicated 16:9 Counter Video */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 card-3d p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-orange-50 border border-orange-200/80 text-[#C2410C] text-[11px] font-semibold">
              Express Pickup Desk
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
              Counter Queue
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500">
              Receive dispatched kitchen batches and verify one-time student QR passes.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Incoming</span>
                <Truck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-sky-700 mt-1">{incomingCount}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Ready at Desk</span>
                <PackageCheck className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-[#EA580C] mt-1">{readyCount}</div>
            </div>
            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-zinc-500">
                <span>Collected</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              <div className="font-display text-2xl font-bold text-emerald-700 mt-1">{collectedCount}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
            <Link to="/pickup/scan" className="btn-3d-primary text-xs sm:text-sm">
              <QrCode className="w-4 h-4" />
              QR Scanner
            </Link>
            <span className="text-xs font-semibold text-zinc-600 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-1.5">
              {orders.length} Order(s)
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center">
          <AnimatedVideoBanner
            variant="card"
            mp4Src="/media/pickup-scan-reel.mp4"
            posterSrc="/media/dishes/pickup-counter.jpg"
            badge="Express Counter"
            caption="10-Second One-Time QR Handover"
          />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders at counter" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((o) => {
            const firstItem = o.items?.[0]?.itemNameSnapshot || '';
            return (
              <div
                key={o.id}
                className="group card-3d-interactive p-4 sm:p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-stone-200/80 bg-stone-100">
                    <img
                      src={getMealImage(firstItem)}
                      alt={firstItem || o.orderRef}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-code-4 text-sm font-semibold">{o.orderRef}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="text-label-3 text-xs truncate">
                      {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                    </div>
                  </div>
                </div>
                {o.status === 'DISPATCHED' && (
                  <button onClick={() => handleArrive(o.id)} className="btn-3d-emerald text-xs py-2 shrink-0">
                    <CheckCircle className="w-4 h-4" />
                    Mark Ready
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
