import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { restaurantApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function SlotPrepSummaryPage() {
  const { slotId } = useParams();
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
      dispatchReference = window.prompt('Optional Rider / Batch Reference:', 'Batch-1') || '';
    }
    try {
      await restaurantApi.updateOrderStatus(orderId, { status, dispatchReference });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">Slot Preparation Summary</h1>
        <div className="flex gap-2">
          <button
            onClick={() => handleBulk('PREPARING')}
            className="bg-indigo-600 text-white text-xs font-semibold px-3 py-2 rounded-lg"
          >
            Start Preparing All
          </button>
          <button
            onClick={() => handleBulk('READY_FOR_DISPATCH')}
            className="bg-purple-600 text-white text-xs font-semibold px-3 py-2 rounded-lg"
          >
            Mark All Packed
          </button>
          <button
            onClick={() => handleBulk('DISPATCHED')}
            className="bg-cyan-700 text-white text-xs font-semibold px-3 py-2 rounded-lg"
          >
            Dispatch All
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h2 className="text-sm font-bold text-slate-800 mb-3">Consolidated Meal Quantities</h2>
        {!data?.summary?.length ? (
          <EmptyState title="No confirmed meals to prepare yet" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                <th className="py-2">Meal</th>
                <th className="py-2 text-right">Confirmed Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.summary.map((row) => (
                <tr key={row.menuItemId}>
                  <td className="py-2 font-medium text-slate-900">{row.mealName}</td>
                  <td className="py-2 text-right font-bold text-swiggy-orange">{row.confirmedQuantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <h2 className="text-sm font-bold text-slate-800">Individual Orders (Pack & Label Separately)</h2>
        {!data?.orders?.length ? (
          <EmptyState title="No orders in this slot" />
        ) : (
          <div className="divide-y divide-slate-100">
            {data.orders.map((o) => (
              <div key={o.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{o.orderRef}</span>
                    <StatusBadge status={o.status} />
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {o.items?.map((i) => `${i.itemNameSnapshot} × ${i.quantity}`).join(', ')}
                  </div>
                </div>
                <div className="flex gap-2">
                  {o.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleSingle(o.id, 'PREPARING')}
                      className="text-xs bg-indigo-50 text-indigo-700 font-semibold px-3 py-1.5 rounded-lg"
                    >
                      Preparing
                    </button>
                  )}
                  {o.status === 'PREPARING' && (
                    <button
                      onClick={() => handleSingle(o.id, 'READY_FOR_DISPATCH')}
                      className="text-xs bg-purple-50 text-purple-700 font-semibold px-3 py-1.5 rounded-lg"
                    >
                      Ready for Dispatch
                    </button>
                  )}
                  {o.status === 'READY_FOR_DISPATCH' && (
                    <button
                      onClick={() => handleSingle(o.id, 'DISPATCHED')}
                      className="text-xs bg-cyan-50 text-cyan-800 font-semibold px-3 py-1.5 rounded-lg"
                    >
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
  );
}

