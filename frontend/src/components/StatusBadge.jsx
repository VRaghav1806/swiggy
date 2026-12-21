const STATUS_STYLES = {
  PENDING_PAYMENT: 'bg-amber-50 text-amber-900 border-amber-300/90',
  CONFIRMED: 'bg-orange-50 text-[#9A3412] border-orange-300/90',
  PREPARING: 'bg-amber-50 text-[#9A3412] border-amber-300/90',
  READY_FOR_DISPATCH: 'bg-orange-100 text-[#7C2D12] border-orange-300',
  DISPATCHED: 'bg-sky-50 text-sky-900 border-sky-300/90',
  READY_FOR_COLLECTION: 'bg-emerald-50 text-emerald-900 border-emerald-300/90',
  COLLECTED: 'bg-emerald-100 text-emerald-950 border-emerald-400/90',
  SCHEDULED: 'bg-orange-50 text-[#9A3412] border-orange-300/90',
  SWAPPED: 'bg-amber-50 text-amber-900 border-amber-300/90',
  SKIPPED: 'bg-orange-50/70 text-[#9A3412] border-orange-200',
  CANCELLED: 'bg-rose-50 text-rose-800 border-rose-200',
  REFUNDED: 'bg-rose-50 text-rose-800 border-rose-200',
  PAYMENT_FAILED: 'bg-rose-100 text-rose-900 border-rose-300',
  EXPIRED: 'bg-rose-100 text-rose-900 border-rose-300',
  MISSED_COLLECTION: 'bg-rose-100 text-rose-900 border-rose-300',
};

const DOT_STYLES = {
  PENDING_PAYMENT: 'bg-amber-500 animate-pulse-soft',
  CONFIRMED: 'bg-[#EA580C] animate-pulse-soft',
  PREPARING: 'bg-amber-500 animate-pulse-soft',
  READY_FOR_DISPATCH: 'bg-[#EA580C] animate-pulse-soft',
  DISPATCHED: 'bg-sky-500 animate-pulse-soft',
  READY_FOR_COLLECTION: 'bg-emerald-500 animate-pulse-soft',
  COLLECTED: 'bg-emerald-600',
  SCHEDULED: 'bg-[#FC8019]',
  SWAPPED: 'bg-amber-500',
  SKIPPED: 'bg-orange-300',
  CANCELLED: 'bg-rose-500',
  REFUNDED: 'bg-rose-500',
  PAYMENT_FAILED: 'bg-rose-600',
  EXPIRED: 'bg-rose-600',
  MISSED_COLLECTION: 'bg-rose-600',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-orange-50 text-[#9A3412] border-orange-200';
  const dot = DOT_STYLES[status] || 'bg-[#EA580C]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-heading font-bold tracking-wide border shadow-[0_1px_2px_rgba(154,52,18,0.06)] transition-transform duration-200 hover:scale-[1.03] ${style}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} aria-hidden="true" />
      {status?.replaceAll('_', ' ')}
    </span>
  );
}
