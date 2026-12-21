const STATUS_STYLES = {
  PENDING_PAYMENT: 'bg-amber-100 text-amber-900 border-amber-300',
  CONFIRMED: 'bg-orange-100 text-[#9A3412] border-orange-300',
  PREPARING: 'bg-amber-100 text-[#9A3412] border-amber-300',
  READY_FOR_DISPATCH: 'bg-orange-200 text-[#7C2D12] border-orange-300',
  DISPATCHED: 'bg-sky-100 text-sky-900 border-sky-300',
  READY_FOR_COLLECTION: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  COLLECTED: 'bg-emerald-200 text-emerald-950 border-emerald-400',
  SCHEDULED: 'bg-orange-100 text-[#9A3412] border-orange-300',
  SWAPPED: 'bg-amber-100 text-amber-900 border-amber-300',
  SKIPPED: 'bg-orange-50 text-[#9A3412] border-orange-200',
  CANCELLED: 'bg-rose-50 text-rose-800 border-rose-200',
  REFUNDED: 'bg-rose-50 text-rose-800 border-rose-200',
  PAYMENT_FAILED: 'bg-rose-100 text-rose-900 border-rose-300',
  EXPIRED: 'bg-rose-100 text-rose-900 border-rose-300',
  MISSED_COLLECTION: 'bg-rose-100 text-rose-900 border-rose-300',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-orange-50 text-[#9A3412] border-orange-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-heading font-bold tracking-wide border shadow-sm ${style}`}
    >
      {status?.replaceAll('_', ' ')}
    </span>
  );
}
