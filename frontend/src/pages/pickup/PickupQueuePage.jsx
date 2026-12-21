import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode } from 'lucide-react';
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
    <div className="max-w-4xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Pickup Point Order Queue</h1>
        <Link
          to="/pickup/scan"
          className="inline-flex items-center gap-1.5 bg-swiggy-orange text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
        >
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
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{o.orderRef}</span>
                  <StatusBadge status={o.status} />
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                </div>
              </div>
              {o.status === 'DISPATCHED' && (
                <button
                  onClick={() => handleArrive(o.id)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg"
                >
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

