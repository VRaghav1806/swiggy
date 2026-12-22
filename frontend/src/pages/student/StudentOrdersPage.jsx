import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Plus, QrCode } from 'lucide-react';
import { studentApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import { getMealImage } from '../../utils/mealMedia';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      <div className="card-3d p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#EA580C] flex items-center justify-center border border-orange-200/80 shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <h1 className="text-title-1">My Orders</h1>
        </div>
        <Link to="/student/slots" className="btn-3d-primary text-xs shrink-0">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((o) => {
            const firstItem = o.items?.[0]?.itemNameSnapshot || '';
            return (
              <Link
                key={o.id}
                to={`/student/orders/${o.id}`}
                className="group card-3d-interactive p-4 sm:p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-stone-200/90 bg-stone-100">
                    <img
                      src={getMealImage(firstItem)}
                      alt={firstItem || o.orderRef}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-code-4 text-sm font-semibold">{o.orderRef}</span>
                      <StatusBadge status={o.status} />
                      {o.billingMode === 'MONTHLY_TIEUP' && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-orange-50 text-[#EA580C] border border-orange-200/80">
                          Monthly Tie-Up
                        </span>
                      )}
                    </div>
                    <div className="text-label-3 truncate">
                      {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                    </div>
                    <div className="font-display text-base font-bold text-zinc-900">
                      ₹{(o.totalAmountPaise / 100).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] bg-orange-50 px-2.5 py-1.5 rounded-lg border border-orange-200/80">
                    <QrCode className="w-3.5 h-3.5" />
                    QR Pass
                  </span>
                  <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-[#EA580C] transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
