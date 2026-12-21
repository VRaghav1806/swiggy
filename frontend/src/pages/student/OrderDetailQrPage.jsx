import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { studentApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function OrderDetailQrPage() {
  const { orderId } = useParams();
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

  if (loading) return <LoadingSpinner label="Loading order & QR pass..." />;
  if (!detail) return <div className="max-w-xl mx-auto p-4"><ErrorBanner message={error} onRetry={load} /></div>;

  const { order, restaurantName, pickupPointName, pickupPointLocation, windowStartAt, windowEndAt, orderCutoffAt, pickupToken, history } = detail;
  const canCancel = order.status === 'CONFIRMED' && new Date(orderCutoffAt) > new Date();

  return (
    <div className="max-w-xl mx-auto p-4 space-y-4">
      <ErrorBanner message={error} onRetry={load} />

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Order Reference</div>
            <h1 className="text-lg font-bold text-slate-900">{order.orderRef}</h1>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="text-xs text-slate-600 space-y-1">
          <p><strong>Restaurant:</strong> {restaurantName}</p>
          <p><strong>Pickup Point:</strong> {pickupPointName} ({pickupPointLocation})</p>
          <p>
            <strong>Collection Window:</strong>{' '}
            {new Date(windowStartAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
            {new Date(windowEndAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {pickupToken && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col items-center gap-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
              One-Time QR Pickup Pass
            </div>
            <div className="bg-white p-3 rounded-xl shadow-sm">
              <QRCodeSVG value={pickupToken} size={180} />
            </div>
            <div className="text-[11px] font-mono text-slate-500 break-all text-center">
              Token: {pickupToken}
            </div>
          </div>
        )}

        <div className="border-t border-slate-100 pt-3 space-y-1">
          {order.items?.map((i) => (
            <div key={i.id} className="flex justify-between text-sm">
              <span>{i.itemNameSnapshot} × {i.quantity}</span>
              <span>₹{((i.unitPricePaise * i.quantity) / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>

        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="w-full border border-red-300 text-red-700 hover:bg-red-50 font-semibold py-2 rounded-lg text-sm"
          >
            {cancelling ? 'Cancelling...' : 'Cancel Order Before Cutoff (Full Refund)'}
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-bold text-slate-800 mb-2">Status Timeline</h2>
        <div className="space-y-2">
          {history?.map((h) => (
            <div key={h.id} className="flex justify-between text-xs text-slate-600">
              <span>
                <strong>{h.toStatus.replaceAll('_', ' ')}</strong> {h.note ? `— ${h.note}` : ''}
              </span>
              <span>{new Date(h.changedAt).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

