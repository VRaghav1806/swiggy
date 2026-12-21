import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, QrCode } from 'lucide-react';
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
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">My BreakSure Orders</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track live preparation status and open your one-time QR Pickup Pass.
          </p>
        </div>
        <Link to="/student/slots" className="btn-3d-primary text-xs">
          + New Order
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading your orders..." />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Book your first break meal from Daily Meal Plan or Break Slots." />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/student/orders/${o.id}`}
              className="card-3d-interactive p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-base text-slate-900">{o.orderRef}</span>
                  <StatusBadge status={o.status} />
                  {o.billingMode === 'MONTHLY_TIEUP' && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-swiggy-orange border border-orange-200">
                      Monthly Tie-Up
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-600">
                  {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                </div>
                <div className="text-sm font-black text-slate-900">
                  ₹{(o.totalAmountPaise / 100).toFixed(2)}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-swiggy-orange bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-200">
                  <QrCode className="w-3.5 h-3.5" />
                  View Pass
                </span>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
