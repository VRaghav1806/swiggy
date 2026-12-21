import { useEffect, useState } from 'react';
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

  if (loading) return <LoadingSpinner />;

  const cards = [
    { label: 'Confirmed Orders', value: metrics?.totalOrders ?? 0 },
    { label: 'Collected Orders', value: metrics?.collectedOrders ?? 0 },
    { label: 'Collection Rate', value: `${metrics?.collectionRatePercent ?? 0}%` },
    { label: 'Active In-Flight', value: metrics?.activeOrders ?? 0 },
    { label: 'Missed Collections', value: metrics?.missedCollections ?? 0 },
    { label: 'Cancelled / Refunded', value: metrics?.refundedOrCancelled ?? 0 },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold text-slate-900">BreakSure Pilot Metrics</h1>
      <ErrorBanner message={error} />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

