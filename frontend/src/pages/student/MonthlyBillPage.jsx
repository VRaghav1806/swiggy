import { useEffect, useState } from 'react';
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
    <div className="max-w-4xl mx-auto p-4 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Monthly Pay-As-You-Eat Statement</h1>
          <p className="text-xs text-slate-500">
            You are billed only for meals taken. Skipped days before cutoff are ₹0.
          </p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
        />
      </div>

      <ErrorBanner message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Calculating monthly meal statement..." />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs text-slate-500">Meals Taken / Scheduled</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{bill?.mealsEatenCount ?? 0}</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs text-slate-500">Days Skipped (₹0)</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{bill?.mealsSkippedCount ?? 0}</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs text-slate-500">Saved by Skipping</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">
                ₹{((bill?.savedAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>
            <div className="bg-orange-50 rounded-xl border border-orange-200 p-4">
              <div className="text-xs text-orange-800 font-semibold">Monthly Total ({bill?.status})</div>
              <div className="text-2xl font-bold text-swiggy-orange mt-1">
                ₹{((bill?.totalAmountPaise ?? 0) / 100).toFixed(2)}
              </div>
            </div>
          </div>

          {bill?.status === 'OPEN' && (bill?.totalAmountPaise ?? 0) > 0 && (
            <div className="flex justify-end">
              <button
                onClick={handleSettle}
                disabled={settling}
                className="bg-swiggy-orange hover:bg-orange-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
              >
                {settling ? 'Processing...' : `Pay Monthly Bill (₹${(bill.totalAmountPaise / 100).toFixed(2)})`}
              </button>
            </div>
          )}

          {bill?.status === 'PAID' && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3 text-xs font-semibold">
              Monthly bill settled! Payment Ref: {bill.paymentReference}
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h2 className="text-sm font-bold text-slate-800 mb-3">Day-by-Day Meal Ledger</h2>
            {!bill?.entries?.length ? (
              <EmptyState title="No meal plan entries for this month" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                      <th className="py-2">Date</th>
                      <th className="py-2">Kitchen &amp; Meal</th>
                      <th className="py-2">Status</th>
                      <th className="py-2 text-right">Billed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bill.entries.map((e) => (
                      <tr key={e.id}>
                        <td className="py-2.5 font-medium text-slate-800">{e.slotDate}</td>
                        <td className="py-2.5">
                          <div className="font-semibold text-slate-900">{e.mealNameSnapshot} × {e.quantity}</div>
                          <div className="text-slate-500">{e.restaurantNameSnapshot}</div>
                        </td>
                        <td className="py-2.5">
                          <StatusBadge status={e.status} />
                        </td>
                        <td className="py-2.5 text-right font-bold">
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

