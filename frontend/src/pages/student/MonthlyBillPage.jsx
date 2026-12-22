import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, PiggyBank, SkipForward, Utensils } from 'lucide-react';
import { mealPlanApi } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/UiStates';
import { getMealImage } from '../../utils/mealMedia';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-5">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#EA580C] flex items-center justify-center border border-orange-200/80 shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <h1 className="text-title-1">Monthly Meal Statement</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="input-3d w-auto h-10"
          />
          {bill?.status === 'OPEN' && (bill?.totalAmountPaise ?? 0) > 0 && (
            <button onClick={handleSettle} disabled={settling} className="btn-3d-primary text-xs sm:text-sm h-10">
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
            <div className="card-3d p-5 space-y-1.5 animate-fade-up stagger-1">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                <span>Meals Taken</span>
                <Utensils className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div className="font-display text-3xl font-extrabold text-zinc-900">{bill?.mealsEatenCount ?? 0}</div>
            </div>

            <div className="card-3d p-5 space-y-1.5 animate-fade-up stagger-2">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                <span>Days Skipped</span>
                <SkipForward className="w-4 h-4 text-[#EA580C]" />
              </div>
              <div className="font-display text-3xl font-extrabold text-zinc-900">{bill?.mealsSkippedCount ?? 0}</div>
            </div>

            <div className="card-3d p-5 space-y-1.5 bg-emerald-50/70 border-emerald-200 animate-fade-up stagger-3">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
                <span>Saved</span>
                <PiggyBank className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="font-display text-3xl font-extrabold text-emerald-700">
                ₹{((bill?.savedAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>

            <div className="card-3d-tint p-5 space-y-1.5 border-orange-200 animate-fade-up stagger-4">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
                <span>Total Payable</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white border border-orange-200/80 text-zinc-700">
                  {bill?.status}
                </span>
              </div>
              <div className="font-display text-3xl font-extrabold text-[#EA580C]">
                ₹{((bill?.totalAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>
          </div>

          {bill?.status === 'PAID' && (
            <div className="card-3d bg-emerald-50 border-emerald-200 p-4 flex items-center gap-3 text-emerald-900 text-sm font-semibold">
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
                    <tr className="border-b border-stone-200 text-left text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      <th className="py-3 pr-3">Date</th>
                      <th className="py-3 pr-3">Window</th>
                      <th className="py-3 pr-3">Kitchen &amp; Meal</th>
                      <th className="py-3 pr-3">Status</th>
                      <th className="py-3 text-right">Billed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bill.entries.map((e) => (
                      <tr key={e.id} className="hover:bg-[#FAF8F5] transition-colors">
                        <td className="py-3 pr-3 text-code-4 whitespace-nowrap">{e.slotDate}</td>
                        <td className="py-3 pr-3 text-xs font-semibold text-zinc-700">{e.windowName}</td>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-stone-200/80">
                              <img
                                src={getMealImage(e.mealNameSnapshot)}
                                alt={e.mealNameSnapshot}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <div className="font-semibold text-zinc-900">
                                {e.mealNameSnapshot} × {e.quantity}
                              </div>
                              <div className="text-xs text-zinc-500">{e.restaurantNameSnapshot}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge status={e.status} />
                        </td>
                        <td className="py-3 text-right font-display font-bold text-zinc-900">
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
