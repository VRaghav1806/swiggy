const STATUS_STYLES = {
  PENDING_PAYMENT: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PREPARING: 'bg-indigo-100 text-indigo-800',
  READY_FOR_DISPATCH: 'bg-purple-100 text-purple-800',
  DISPATCHED: 'bg-cyan-100 text-cyan-800',
  READY_FOR_COLLECTION: 'bg-emerald-100 text-emerald-800',
  COLLECTED: 'bg-green-100 text-green-900',
  SCHEDULED: 'bg-blue-100 text-blue-800',
  SWAPPED: 'bg-purple-100 text-purple-800',
  SKIPPED: 'bg-slate-200 text-slate-700',
  CANCELLED: 'bg-slate-200 text-slate-700',
  REFUNDED: 'bg-slate-200 text-slate-700',
  PAYMENT_FAILED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-red-100 text-red-800',
  MISSED_COLLECTION: 'bg-rose-100 text-rose-800',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-800';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${style}`}>
      {status?.replaceAll('_', ' ')}
    </span>
  );
}

