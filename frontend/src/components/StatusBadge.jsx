const STATUS_STYLES = {
  PENDING_PAYMENT: 'bg-amber-100 text-amber-900 border-amber-200',
  CONFIRMED: 'bg-blue-100 text-blue-900 border-blue-200',
  PREPARING: 'bg-indigo-100 text-indigo-900 border-indigo-200',
  READY_FOR_DISPATCH: 'bg-purple-100 text-purple-900 border-purple-200',
  DISPATCHED: 'bg-cyan-100 text-cyan-900 border-cyan-200',
  READY_FOR_COLLECTION: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  COLLECTED: 'bg-green-100 text-green-900 border-green-300',
  SCHEDULED: 'bg-blue-100 text-blue-900 border-blue-200',
  SWAPPED: 'bg-purple-100 text-purple-900 border-purple-200',
  SKIPPED: 'bg-slate-200 text-slate-700 border-slate-300',
  CANCELLED: 'bg-slate-200 text-slate-700 border-slate-300',
  REFUNDED: 'bg-slate-200 text-slate-700 border-slate-300',
  PAYMENT_FAILED: 'bg-rose-100 text-rose-900 border-rose-200',
  EXPIRED: 'bg-rose-100 text-rose-900 border-rose-200',
  MISSED_COLLECTION: 'bg-rose-100 text-rose-900 border-rose-200',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-800 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide border shadow-xs ${style}`}
    >
      {status?.replaceAll('_', ' ')}
    </span>
  );
}
