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
    { label: 'Confirmed Orders', value: metrics?.totalOrders ?? 0, accent: 'text-[#7C2D12]' },
    { label: 'Collected Orders', value: metrics?.collectedOrders ?? 0, accent: 'text-emerald-700' },
    { label: 'Collection Rate', value: `${metrics?.collectionRatePercent ?? 0}%`, accent: 'text-[#EA580C]' },
    { label: 'Tie-Up Meals', value: metrics?.tieUpOrdersCount ?? 0, accent: 'text-[#9A3412]' },
    { label: 'Tie-Up Billing', value: `₹${((metrics?.monthlyTieUpRevenuePaise ?? 0) / 100).toFixed(0)}`, accent: 'text-emerald-700' },
    { label: 'Missed / Cancelled', value: `${metrics?.missedCollections ?? 0} / ${metrics?.refundedOrCancelled ?? 0}`, accent: 'text-rose-700' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <div className="card-3d p-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#FFEDD5] text-[#EA580C] flex items-center justify-center shrink-0 border border-orange-200">
          <BarChart3 className="w-5 h-5" />
        </div>
        <h1 className="text-title-1">Pilot Metrics</h1>
      </div>

      <ErrorBanner message={error} />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card-3d p-5 space-y-1">
            <div className="text-xs font-heading font-bold text-[#9A3412]">{c.label}</div>
            <div className={`font-display text-3xl font-extrabold ${c.accent}`}>{c.value}</div>
          </div>
        ))}
      </div>

      <div className="card-3d p-5 space-y-4">
        <h2 className="text-title-2">Kitchen Monthly Payouts</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-orange-200 text-left text-xs font-heading font-bold uppercase text-[#9A3412]">
                <th className="py-2.5">Partner Kitchen</th>
                <th className="py-2.5">Meals Served</th>
                <th className="py-2.5">Skipped (₹0)</th>
                <th className="py-2.5 text-right">Monthly Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {payouts.map((p) => (
                <tr key={p.restaurantId} className="hover:bg-[#FFF7ED]/60">
                  <td className="py-3 font-heading font-bold text-[#7C2D12]">{p.restaurantName}</td>
                  <td className="py-3 font-bold text-emerald-700">{p.mealsServed}</td>
                  <td className="py-3 text-[#7C4A2D]">{p.mealsSkipped}</td>
                  <td className="py-3 text-right font-display font-extrabold text-[#EA580C]">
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
