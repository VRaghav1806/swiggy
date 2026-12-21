import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, PiggyBank, SkipForward, Utensils } from 'lucide-react';
import { mealPlanApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function MonthlyBillPage() {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [settling, setSettling] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await mealPlanApi.getMonthlyBill(month);
      setBill(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [month]);

  const handleSettle = async () => {
    setSettling(true);
    setError('');
    try {
      const res = await mealPlanApi.settleMonthlyBill(month);
      setBill(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSettling(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-title-1">Monthly Meal Statement</h1>
        <div className="flex items-center gap-2.5">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="input-3d w-auto"
          />
          {bill?.status === 'OPEN' && (bill?.totalAmountPaise ?? 0) > 0 && (
            <button onClick={handleSettle} disabled={settling} className="btn-3d-primary text-xs sm:text-sm">
              <CreditCard className="w-4 h-4" />
              {settling ? 'Paying' : `Pay ₹${(bill.totalAmountPaise / 100).toFixed(2)}`}
            </button>
          )}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading statement" />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-3d p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-heading font-bold text-[#9A3412]">
                <span>Meals Taken</span>
                <Utensils className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div className="font-display text-3xl font-extrabold text-[#7C2D12]">{bill?.mealsEatenCount ?? 0}</div>
            </div>

            <div className="card-3d p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-heading font-bold text-[#9A3412]">
                <span>Days Skipped</span>
                <SkipForward className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div className="font-display text-3xl font-extrabold text-[#7C2D12]">{bill?.mealsSkippedCount ?? 0}</div>
            </div>

            <div className="card-3d p-5 space-y-1 bg-emerald-50/70 border-emerald-200">
              <div className="flex items-center justify-between text-xs font-heading font-bold text-emerald-800">
                <span>Saved</span>
                <PiggyBank className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="font-display text-3xl font-extrabold text-emerald-700">
                ₹{((bill?.savedAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>

            <div className="card-3d-tint p-5 space-y-1 border-orange-300">
              <div className="flex items-center justify-between text-xs font-heading font-bold text-[#9A3412]">
                <span>Total Payable</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-white border border-orange-200">
                  {bill?.status}
                </span>
              </div>
              <div className="font-display text-3xl font-extrabold text-[#EA580C]">
                ₹{((bill?.totalAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>
          </div>

          {bill?.status === 'PAID' && (
            <div className="card-3d bg-emerald-50 border-emerald-200 p-4 flex items-center gap-3 text-emerald-900 text-sm font-heading font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              Bill Paid | <span className="font-mono">{bill.paymentReference}</span>
            </div>
          )}

          <div className="card-3d p-5 space-y-4">
            <h2 className="text-title-2">Meal Ledger</h2>
            {!bill?.entries?.length ? (
              <EmptyState title="No entries for this month" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-orange-200 text-left text-xs font-heading font-bold uppercase text-[#9A3412]">
                      <th className="py-3">Date</th>
                      <th className="py-3">Window</th>
                      <th className="py-3">Kitchen &amp; Meal</th>
                      <th className="py-3">Status</th>
                      <th className="py-3 text-right">Billed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-100">
                    {bill.entries.map((e) => (
                      <tr key={e.id} className="hover:bg-[#FFF7ED]/60">
                        <td className="py-3 text-code-4 whitespace-nowrap">{e.slotDate}</td>
                        <td className="py-3 text-xs font-heading font-bold text-[#9A3412]">{e.windowName}</td>
                        <td className="py-3">
                          <div className="font-heading font-bold text-[#7C2D12]">
                            {e.mealNameSnapshot} × {e.quantity}
                          </div>
                          <div className="text-xs text-[#7C4A2D]">{e.restaurantNameSnapshot}</div>
                        </td>
                        <td className="py-3">
                          <StatusBadge status={e.status} />
                        </td>
                        <td className="py-3 text-right font-display font-extrabold text-[#7C2D12]">
                          {e.status === 'SKIPPED'
                            ? '₹0.00'
                            : `₹${((e.unitPricePaise * e.quantity) / 100).toFixed(2)}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
