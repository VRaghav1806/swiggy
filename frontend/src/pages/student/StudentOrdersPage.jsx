import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { studentApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function StudentOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentApi.getOrders();
      setOrders(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold text-slate-900">My BreakSure Orders</h1>
      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading your orders..." />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Book your first break meal from Break Slots." />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/student/orders/${o.id}`}
              className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-swiggy-orange transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{o.orderRef}</span>
                <StatusBadge status={o.status} />
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
              </div>
              <div className="text-sm font-semibold text-slate-800 mt-2">
                ₹{(o.totalAmountPaise / 100).toFixed(2)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

