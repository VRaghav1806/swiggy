import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Clock, MapPin, ShieldCheck, Store } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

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

  if (loading) return <div className="max-w-xl mx-auto p-4"><LoadingSpinner label="Loading pass" /></div>;
  if (!detail) return <div className="max-w-xl mx-auto p-4"><ErrorBanner message={error} onRetry={load} /></div>;

  const { order, restaurantName, pickupPointName, pickupPointLocation, windowStartAt, windowEndAt, orderCutoffAt, pickupToken, history } = detail;
  const canCancel = order.status === 'CONFIRMED' && new Date(orderCutoffAt) > new Date();

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-[#9A3412] hover:text-[#EA580C]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <ErrorBanner message={error} onRetry={load} />

      <div className="card-3d overflow-hidden">
        <div className="bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#FC8019] text-white p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-heading font-bold uppercase tracking-widest opacity-90">Pickup Pass</div>
            <h1 className="font-mono text-xl font-bold mt-0.5">{order.orderRef}</h1>
          </div>
          <div className="bg-white/95 rounded-full px-1 py-0.5">
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FFF7ED] p-4 rounded-2xl border border-orange-200">
            <div className="flex items-start gap-2">
              <Store className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
              <div>
                <div className="font-heading font-bold text-[#7C2D12]">Kitchen</div>
                <div className="text-[#7C4A2D]">{restaurantName}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
              <div>
                <div className="font-heading font-bold text-[#7C2D12]">{pickupPointName}</div>
                <div className="text-[#7C4A2D]">{pickupPointLocation}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Clock className="w-4 h-4 text-[#EA580C] shrink-0" />
              <span className="font-heading font-bold text-[#7C2D12]">Window:</span>
              <span className="text-code-4">
                {new Date(windowStartAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} to{' '}
                {new Date(windowEndAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {pickupToken && (
            <div className="border-2 border-dashed border-orange-300 bg-[#FFF7ED] rounded-2xl p-6 flex flex-col items-center gap-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-heading font-bold uppercase tracking-wider text-[#EA580C]">
                <ShieldCheck className="w-4 h-4" />
                One-Time QR Code
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-md border border-orange-200">
                <QRCodeSVG value={pickupToken} size={185} />
              </div>
              <div className="text-code-4 bg-white px-3 py-1 rounded-lg border border-orange-200 break-all text-center">
                {pickupToken}
              </div>
            </div>
          )}

          <div className="border-t border-orange-100 pt-4 space-y-2">
            <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-[#9A3412]">Items</h2>
            {order.items?.map((i) => (
              <div key={i.id} className="flex justify-between text-sm font-semibold text-[#7C2D12]">
                <span>
                  {i.itemNameSnapshot} × {i.quantity}
                </span>
                <span>₹{((i.unitPricePaise * i.quantity) / 100).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {canCancel && (
            <button onClick={handleCancel} disabled={cancelling} className="btn-3d-danger w-full py-3 text-sm">
              {cancelling ? 'Cancelling' : 'Cancel Before Cutoff'}
            </button>
          )}
        </div>
      </div>

      <div className="card-3d p-5 space-y-3">
        <h2 className="text-title-2">Status History</h2>
        <div className="space-y-2">
          {history?.map((h) => (
            <div
              key={h.id}
              className="flex justify-between items-center text-xs bg-[#FFF7ED] px-3.5 py-2.5 rounded-xl border border-orange-200/70"
            >
              <span className="font-heading font-bold text-[#7C2D12]">
                {h.toStatus.replaceAll('_', ' ')}
                {h.note ? <span className="font-body font-normal text-[#7C4A2D]"> | {h.note}</span> : ''}
              </span>
              <span className="text-code-4">{new Date(h.changedAt).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
