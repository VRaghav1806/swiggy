import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { swiggyAdminApi } from '../../api/endpoints';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function PilotMetricsPage() {
  const [metrics, setMetrics] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([swiggyAdminApi.getPilotMetrics(), swiggyAdminApi.getKitchenPayouts()])
      .then(([mRes, pRes]) => {
        setMetrics(mRes.data);
        setPayouts(pRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-5xl mx-auto p-4"><LoadingSpinner /></div>;

  const cards = [
    { label: 'Confirmed Orders', value: metrics?.totalOrders ?? 0, accent: 'text-slate-900' },
    { label: 'Collected Orders', value: metrics?.collectedOrders ?? 0, accent: 'text-emerald-700' },
    { label: 'Collection Rate', value: `${metrics?.collectionRatePercent ?? 0}%`, accent: 'text-swiggy-orange' },
    { label: 'Monthly Tie-Up Meals', value: metrics?.tieUpOrdersCount ?? 0, accent: 'text-indigo-700' },
    { label: 'Tie-Up Gross Billing', value: `₹${((metrics?.monthlyTieUpRevenuePaise ?? 0) / 100).toFixed(0)}`, accent: 'text-emerald-700' },
    { label: 'Missed / Cancelled', value: `${metrics?.missedCollections ?? 0} / ${metrics?.refundedOrCancelled ?? 0}`, accent: 'text-rose-700' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="card-3d p-5 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-orange-100 text-swiggy-orange flex items-center justify-center shrink-0">
          <BarChart3 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">BreakSure Pilot Metrics</h1>
          <p className="text-xs sm:text-sm text-slate-500">Live collection SLA and campus operational health.</p>
        </div>
      </div>

      <ErrorBanner message={error} />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card-3d p-5 space-y-1">
            <div className="text-xs font-bold text-slate-500">{c.label}</div>
            <div className={`text-3xl font-black ${c.accent}`}>{c.value}</div>
          </div>
        ))}
      </div>

      <div className="card-3d p-5 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">Partnered Kitchen Monthly Payout Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs font-bold uppercase text-slate-500">
                <th className="py-2.5">Partner Kitchen</th>
                <th className="py-2.5">Meals Served</th>
                <th className="py-2.5">Skipped (₹0)</th>
                <th className="py-2.5 text-right">Monthly Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.map((p) => (
                <tr key={p.restaurantId}>
                  <td className="py-3 font-bold text-slate-900">{p.restaurantName}</td>
                  <td className="py-3 font-semibold text-emerald-700">{p.mealsServed}</td>
                  <td className="py-3 text-slate-500">{p.mealsSkipped}</td>
                  <td className="py-3 text-right font-black text-swiggy-orange">
                    ₹{(p.totalPayablePaise / 100).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
