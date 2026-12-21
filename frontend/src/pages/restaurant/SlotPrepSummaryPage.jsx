import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChefHat, PackageCheck, Truck } from 'lucide-react';
import { restaurantApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function SlotPrepSummaryPage() {
  const { slotId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await restaurantApi.getPrepSummary(slotId);
      setData(res.data);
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
  }, [slotId]);

  const handleBulk = async (status) => {
    try {
      await restaurantApi.bulkUpdateSlotStatus(slotId, { status });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSingle = async (orderId, status) => {
    let dispatchReference = null;
    if (status === 'DISPATCHED') {
      dispatchReference = window.prompt('Rider / Batch Reference:', 'Batch-1') || '';
    }
    try {
      await restaurantApi.updateOrderStatus(orderId, { status, dispatchReference });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto p-4"><LoadingSpinner /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#9A3412] hover:text-[#EA580C] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="text-title-1">Kitchen Prep Board</h1>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <button onClick={() => handleBulk('PREPARING')} className="btn-3d-deep text-xs py-2">
            <ChefHat className="w-4 h-4" />
            Start All
          </button>
          <button onClick={() => handleBulk('READY_FOR_DISPATCH')} className="btn-3d-outline text-xs py-2">
            <PackageCheck className="w-4 h-4 text-[#EA580C]" />
            Pack All
          </button>
          <button onClick={() => handleBulk('DISPATCHED')} className="btn-3d-primary text-xs py-2">
            <Truck className="w-4 h-4" />
            Dispatch All
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 card-3d p-5 space-y-4 h-fit">
          <h2 className="text-title-2">Batch Quantities</h2>
          {!data?.summary?.length ? (
            <EmptyState title="No confirmed meals" />
          ) : (
            <div className="space-y-2.5">
              {data.summary.map((row) => (
                <div
                  key={row.menuItemId}
                  className="bg-[#FFF7ED] border border-orange-200 rounded-xl px-4 py-3 flex items-center justify-between"
                >
                  <span className="font-heading font-bold text-sm text-[#7C2D12]">{row.mealName}</span>
                  <span className="font-display text-xl font-extrabold text-[#EA580C]">{row.confirmedQuantity}×</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 card-3d p-5 space-y-4">
          <h2 className="text-title-2">Individual Order Labels</h2>
          {!data?.orders?.length ? (
            <EmptyState title="No orders in slot" />
          ) : (
            <div className="space-y-3">
              {data.orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-[#FFF7ED] border border-orange-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-code-4 text-sm">{o.orderRef}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="text-label-3 text-xs mt-1">
                      {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {o.status === 'CONFIRMED' && (
                      <button onClick={() => handleSingle(o.id, 'PREPARING')} className="btn-3d-deep text-xs py-1.5 px-3">
                        Start Prep
                      </button>
                    )}
                    {o.status === 'PREPARING' && (
                      <button
                        onClick={() => handleSingle(o.id, 'READY_FOR_DISPATCH')}
                        className="btn-3d-outline text-xs py-1.5 px-3"
                      >
                        Mark Packed
                      </button>
                    )}
                    {o.status === 'READY_FOR_DISPATCH' && (
                      <button onClick={() => handleSingle(o.id, 'DISPATCHED')} className="btn-3d-primary text-xs py-1.5 px-3">
                        Dispatch
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
