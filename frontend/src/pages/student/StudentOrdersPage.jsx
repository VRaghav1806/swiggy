import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Plus, QrCode } from 'lucide-react';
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
        <h1 className="text-title-1">My Orders</h1>
        <Link to="/student/slots" className="btn-3d-primary text-xs">
          <Plus className="w-4 h-4" />
          New Order
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading orders" />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {orders.map((o) => (
            <Link key={o.id} to={`/student/orders/${o.id}`} className="card-3d-interactive p-5 flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-code-4 text-sm">{o.orderRef}</span>
                  <StatusBadge status={o.status} />
                  {o.billingMode === 'MONTHLY_TIEUP' && (
                    <span className="text-[11px] font-heading font-bold px-2 py-0.5 rounded-full bg-[#FFF7ED] text-[#EA580C] border border-orange-200">
                      Monthly Tie-Up
                    </span>
                  )}
                </div>
                <div className="text-label-3">
                  {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                </div>
                <div className="font-display text-base font-extrabold text-[#7C2D12]">
                  ₹{(o.totalAmountPaise / 100).toFixed(2)}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-heading font-bold text-[#EA580C] bg-[#FFF7ED] px-3 py-1.5 rounded-xl border border-orange-200">
                  <QrCode className="w-3.5 h-3.5" />
                  QR Pass
                </span>
                <ChevronRight className="w-5 h-5 text-orange-400" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
