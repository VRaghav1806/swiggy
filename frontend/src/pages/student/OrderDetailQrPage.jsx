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

  if (loading) return <div className="max-w-xl mx-auto p-4"><LoadingSpinner label="Loading order & QR pass..." /></div>;
  if (!detail) return <div className="max-w-xl mx-auto p-4"><ErrorBanner message={error} onRetry={load} /></div>;

  const { order, restaurantName, pickupPointName, pickupPointLocation, windowStartAt, windowEndAt, orderCutoffAt, pickupToken, history } = detail;
  const canCancel = order.status === 'CONFIRMED' && new Date(orderCutoffAt) > new Date();

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-swiggy-orange"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <ErrorBanner message={error} onRetry={load} />

      {/* 3D Boarding-Pass Style QR Ticket */}
      <div className="card-3d overflow-hidden">
        <div className="bg-gradient-to-r from-[#FC8019] to-[#EA580C] text-white p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest opacity-90">BreakSure Pickup Pass</div>
            <h1 className="text-xl font-black mt-0.5">{order.orderRef}</h1>
          </div>
          <div className="bg-white/95 rounded-full px-1 py-0.5">
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
            <div className="flex items-start gap-2">
              <Store className="w-4 h-4 text-swiggy-orange shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">Kitchen</div>
                <div>{restaurantName}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-swiggy-orange shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-slate-900">{pickupPointName}</div>
                <div>{pickupPointLocation}</div>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:col-span-2">
              <Clock className="w-4 h-4 text-swiggy-orange shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900">Collection Window: </span>
                {new Date(windowStartAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                {new Date(windowEndAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>

          {pickupToken && (
            <div className="border-2 border-dashed border-orange-200 bg-orange-50/40 rounded-2xl p-6 flex flex-col items-center gap-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-swiggy-orange">
                <ShieldCheck className="w-4 h-4" />
                One-Time Verification QR
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-[0_12px_28px_-8px_rgba(15,23,42,0.16)] border border-slate-200">
                <QRCodeSVG value={pickupToken} size={190} />
              </div>
              <div className="text-[11px] font-mono bg-white px-3 py-1 rounded-lg border border-slate-200 text-slate-600 break-all text-center">
                {pickupToken}
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 pt-4 space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Order Items</h2>
            {order.items?.map((i) => (
              <div key={i.id} className="flex justify-between text-sm font-semibold text-slate-800">
                <span>
                  {i.itemNameSnapshot} × {i.quantity}
                </span>
                <span>₹{((i.unitPricePaise * i.quantity) / 100).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {canCancel && (
            <button onClick={handleCancel} disabled={cancelling} className="btn-3d-danger w-full py-3 text-sm">
              {cancelling ? 'Cancelling...' : 'Cancel Order Before Cutoff (Full Refund)'}
            </button>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      <div className="card-3d p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900">Live Status Timeline</h2>
        <div className="space-y-2.5">
          {history?.map((h) => (
            <div key={h.id} className="flex justify-between items-center text-xs bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200/60">
              <span>
                <strong className="text-slate-900">{h.toStatus.replaceAll('_', ' ')}</strong>
                {h.note ? <span className="text-slate-500"> — {h.note}</span> : ''}
              </span>
              <span className="font-mono text-slate-500">{new Date(h.changedAt).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
