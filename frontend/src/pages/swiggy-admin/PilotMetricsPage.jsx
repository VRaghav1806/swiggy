import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { swiggyAdminApi } from '../../api/endpoints';
import { ErrorBanner, LoadingSpinner } from '../../components/UiStates';

export default function PilotMetricsPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    swiggyAdminApi
      .getPilotMetrics()
      .then((res) => setMetrics(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-5xl mx-auto p-4"><LoadingSpinner /></div>;

  const cards = [
    { label: 'Confirmed Orders', value: metrics?.totalOrders ?? 0, accent: 'text-slate-900' },
    { label: 'Collected Orders', value: metrics?.collectedOrders ?? 0, accent: 'text-emerald-700' },
    { label: 'Collection Rate', value: `${metrics?.collectionRatePercent ?? 0}%`, accent: 'text-swiggy-orange' },
    { label: 'Active In-Flight', value: metrics?.activeOrders ?? 0, accent: 'text-blue-700' },
    { label: 'Missed Collections', value: metrics?.missedCollections ?? 0, accent: 'text-rose-700' },
    { label: 'Cancelled / Refunded', value: metrics?.refundedOrCancelled ?? 0, accent: 'text-slate-600' },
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
    </div>
  );
}
