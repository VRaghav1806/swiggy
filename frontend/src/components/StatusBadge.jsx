const STATUS_STYLES = {
  PENDING_PAYMENT: 'bg-amber-50 text-amber-800 border-amber-200',
  CONFIRMED: 'bg-orange-50 text-[#C2410C] border-orange-200',
  PREPARING: 'bg-amber-50 text-amber-800 border-amber-200',
  READY_FOR_DISPATCH: 'bg-orange-50 text-[#9A3412] border-orange-200',
  DISPATCHED: 'bg-sky-50 text-sky-800 border-sky-200',
  READY_FOR_COLLECTION: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  COLLECTED: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  SCHEDULED: 'bg-orange-50 text-[#C2410C] border-orange-200',
  SWAPPED: 'bg-amber-50 text-amber-800 border-amber-200',
  SKIPPED: 'bg-stone-100 text-zinc-600 border-stone-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
  REFUNDED: 'bg-rose-50 text-rose-700 border-rose-200',
  PAYMENT_FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  EXPIRED: 'bg-rose-50 text-rose-700 border-rose-200',
  MISSED_COLLECTION: 'bg-rose-50 text-rose-700 border-rose-200',
};

const DOT_STYLES = {
  PENDING_PAYMENT: 'bg-amber-500',
  CONFIRMED: 'bg-[#EA580C]',
  PREPARING: 'bg-amber-500',
  READY_FOR_DISPATCH: 'bg-[#EA580C]',
  DISPATCHED: 'bg-sky-500',
  READY_FOR_COLLECTION: 'bg-emerald-500',
  COLLECTED: 'bg-emerald-600',
  SCHEDULED: 'bg-[#EA580C]',
  SWAPPED: 'bg-amber-500',
  SKIPPED: 'bg-zinc-400',
  CANCELLED: 'bg-rose-500',
  REFUNDED: 'bg-rose-500',
  PAYMENT_FAILED: 'bg-rose-500',
  EXPIRED: 'bg-rose-500',
  MISSED_COLLECTION: 'bg-rose-500',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-stone-100 text-zinc-700 border-stone-200';
  const dot = DOT_STYLES[status] || 'bg-[#EA580C]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold tracking-wide border ${style}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} aria-hidden="true" />
      {status?.replaceAll('_', ' ')}
    </span>
  );
}
