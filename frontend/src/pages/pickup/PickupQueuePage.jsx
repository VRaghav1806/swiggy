import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, QrCode } from 'lucide-react';
import { pickupApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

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

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">Pickup Counter Queue</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Check in arriving kitchen batches and scan student QR passes during the break.
          </p>
        </div>
        <Link to="/pickup/scan" className="btn-3d-primary text-xs sm:text-sm">
          <QrCode className="w-4 h-4" />
          Open QR Scanner
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders assigned to your pickup point yet" />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {orders.map((o) => (
            <div key={o.id} className="card-3d p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-black text-base text-slate-900">{o.orderRef}</span>
                  <StatusBadge status={o.status} />
                </div>
                <div className="text-xs text-slate-600">
                  {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                </div>
              </div>
              {o.status === 'DISPATCHED' && (
                <button onClick={() => handleArrive(o.id)} className="btn-3d-emerald text-xs py-2">
                  <CheckCircle className="w-4 h-4" />
                  Mark Ready for Collection
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
