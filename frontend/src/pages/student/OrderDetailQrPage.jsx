import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Clock, MapPin, ShieldCheck, Store } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import { getMealImage } from '../../utils/mealMedia';

export default function OrderDetailQrPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const load = async () => {
    try {
      const res = await studentApi.getOrderDetail(orderId);
      setDetail(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [orderId]);

  const handleCancel = async () => {
    setCancelling(true);
    setError('');
    try {
      await studentApi.cancelOrder(orderId);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="max-w-6xl mx-auto p-4"><LoadingSpinner label="Loading pass" /></div>;
  if (!detail) return <div className="max-w-6xl mx-auto p-4"><ErrorBanner message={error} onRetry={load} /></div>;

  const {
    order,
    restaurantName,
    pickupPointName,
    pickupPointLocation,
    windowStartAt,
    windowEndAt,
    orderCutoffAt,
    pickupToken,
    history,
  } = detail;
  const canCancel = order.status === 'CONFIRMED' && new Date(orderCutoffAt) > new Date();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-[#EA580C] mb-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#EA580C]">Pickup Pass</span>
            <h1 className="font-mono text-2xl font-bold text-zinc-900">{order.orderRef}</h1>
          </div>
        </div>
        <div className="shrink-0 self-start sm:self-center">
          <StatusBadge status={order.status} />
        </div>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column — One-Time QR Pickup Pass Ticket */}
        <div className="lg:col-span-5 card-3d overflow-hidden">
          <div className="h-1.5 bg-[#EA580C]" />
          <div className="p-6 flex flex-col items-center gap-4 text-center">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
              <ShieldCheck className="w-4 h-4" />
              One-Time QR Code
            </div>

            {pickupToken ? (
              <>
                <div className="bg-white p-5 rounded-xl border-2 border-dashed border-orange-300 shadow-sm">
                  <QRCodeSVG value={pickupToken} size={200} />
                </div>
                <div className="text-code-4 bg-[#FAF8F5] px-3 py-1.5 rounded-lg border border-stone-200 break-all w-full">
                  {pickupToken}
                </div>
              </>
            ) : (
              <div className="w-full py-10 px-4 rounded-xl bg-[#FAF8F5] border border-stone-200 text-xs text-zinc-500">
                Pickup Pass: <span className="font-semibold text-zinc-800">{order.status.replaceAll('_', ' ')}</span>
              </div>
            )}

            {canCancel && (
              <button onClick={handleCancel} disabled={cancelling} className="btn-3d-danger w-full py-2.5 text-sm">
                {cancelling ? 'Cancelling' : 'Cancel Before Cutoff'}
              </button>
            )}
          </div>
        </div>

        {/* Right Column — Kitchen/Pickup Details, Items, & Status History */}
        <div className="lg:col-span-7 space-y-5">
          <div className="card-3d p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FAF8F5] p-4 rounded-xl border border-stone-200/80">
              <div className="flex items-start gap-2.5">
                <Store className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-zinc-900">Kitchen</div>
                  <div className="text-zinc-600">{restaurantName}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-zinc-900">{pickupPointName}</div>
                  <div className="text-zinc-600">{pickupPointLocation}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2 pt-2 border-t border-stone-200/70">
                <Clock className="w-4 h-4 text-[#EA580C] shrink-0" />
                <span className="font-semibold text-zinc-900">Window:</span>
                <span className="text-code-4">
                  {new Date(windowStartAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} to{' '}
                  {new Date(windowEndAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Items</h2>
              {order.items?.map((i) => (
                <div
                  key={i.id}
                  className="flex items-center justify-between gap-3 bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-stone-200/80">
                      <img src={getMealImage(i.itemNameSnapshot)} alt={i.itemNameSnapshot} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-sm font-semibold text-zinc-900 truncate">
                      {i.itemNameSnapshot} × {i.quantity}
                    </span>
                  </div>
                  <span className="font-display text-sm font-bold text-zinc-900 shrink-0 pr-1">
                    ₹{((i.unitPricePaise * i.quantity) / 100).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-3d p-5 space-y-3">
            <h2 className="text-title-2">Status History</h2>
            <div className="space-y-2">
              {history?.map((h) => (
                <div
                  key={h.id}
                  className="flex justify-between items-center text-xs bg-[#FAF8F5] px-3.5 py-2.5 rounded-lg border border-stone-200/80"
                >
                  <span className="font-semibold text-zinc-900">
                    {h.toStatus.replaceAll('_', ' ')}
                    {h.note ? <span className="font-normal text-zinc-500"> | {h.note}</span> : ''}
                  </span>
                  <span className="text-code-4">{new Date(h.changedAt).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
