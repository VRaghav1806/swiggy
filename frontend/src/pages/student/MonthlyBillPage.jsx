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
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">Monthly Pay-As-You-Eat Statement</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Transparent monthly billing across all partnered kitchens — skipped days before cutoff are ₹0.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="input-3d w-auto"
          />
          {bill?.status === 'OPEN' && (bill?.totalAmountPaise ?? 0) > 0 && (
            <button onClick={handleSettle} disabled={settling} className="btn-3d-primary text-xs sm:text-sm shrink-0">
              <CreditCard className="w-4 h-4" />
              {settling ? 'Paying...' : `Pay ₹${(bill.totalAmountPaise / 100).toFixed(2)}`}
            </button>
          )}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Calculating monthly meal statement..." />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-3d p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Meals Taken</span>
                <Utensils className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-3xl font-black text-slate-900">{bill?.mealsEatenCount ?? 0}</div>
            </div>

            <div className="card-3d p-5 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Days Skipped (₹0)</span>
                <SkipForward className="w-4 h-4 text-slate-500" />
              </div>
              <div className="text-3xl font-black text-slate-900">{bill?.mealsSkippedCount ?? 0}</div>
            </div>

            <div className="card-3d p-5 space-y-1 bg-gradient-to-br from-emerald-50 to-white border-emerald-200">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                <span>Saved by Skipping</span>
                <PiggyBank className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-3xl font-black text-emerald-700">
                ₹{((bill?.savedAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>

            <div className="card-3d p-5 space-y-1 bg-gradient-to-br from-orange-50 to-white border-orange-200">
              <div className="flex items-center justify-between text-xs font-bold text-orange-900">
                <span>Monthly Total</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-white border border-orange-200">
                  {bill?.status}
                </span>
              </div>
              <div className="text-3xl font-black text-swiggy-orange">
                ₹{((bill?.totalAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>
          </div>

          {bill?.status === 'PAID' && (
            <div className="card-3d bg-emerald-50 border-emerald-200 p-4 flex items-center gap-3 text-emerald-900 text-sm font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              Monthly bill settled! Reference: <span className="font-mono">{bill.paymentReference}</span>
            </div>
          )}

          <div className="card-3d p-5 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Day-by-Day Meal Ledger</h2>
            {!bill?.entries?.length ? (
              <EmptyState title="No meal entries recorded for this month" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs font-bold uppercase text-slate-500">
                      <th className="py-3">Date</th>
                      <th className="py-3">Window</th>
                      <th className="py-3">Kitchen &amp; Meal</th>
                      <th className="py-3">Status</th>
                      <th className="py-3 text-right">Billed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bill.entries.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50/80">
                        <td className="py-3 font-bold text-slate-800 whitespace-nowrap">{e.slotDate}</td>
                        <td className="py-3 text-xs font-semibold text-slate-600">{e.windowName}</td>
                        <td className="py-3">
                          <div className="font-bold text-slate-900">
                            {e.mealNameSnapshot} × {e.quantity}
                          </div>
                          <div className="text-xs text-slate-500">{e.restaurantNameSnapshot}</div>
                        </td>
                        <td className="py-3">
                          <StatusBadge status={e.status} />
                        </td>
                        <td className="py-3 text-right font-extrabold text-slate-900">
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
