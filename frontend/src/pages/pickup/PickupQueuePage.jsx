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
      <div className="card-3d p-5 flex items-center justify-between gap-4">
        <h1 className="text-title-1">Counter Queue</h1>
        <Link to="/pickup/scan" className="btn-3d-primary text-xs sm:text-sm">
          <QrCode className="w-4 h-4" />
          QR Scanner
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders at counter" />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {orders.map((o) => (
            <div key={o.id} className="card-3d p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-code-4 text-sm">{o.orderRef}</span>
                  <StatusBadge status={o.status} />
                </div>
                <div className="text-label-3 text-xs">
                  {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                </div>
              </div>
              {o.status === 'DISPATCHED' && (
                <button onClick={() => handleArrive(o.id)} className="btn-3d-emerald text-xs py-2">
                  <CheckCircle className="w-4 h-4" />
                  Mark Ready
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
