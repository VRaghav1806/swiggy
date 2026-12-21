import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading' }) {
  return (
    <div className="card-3d p-10 flex flex-col items-center justify-center gap-3">
      <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] border border-orange-200 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#EA580C]" />
      </div>
      <span className="text-label-3 font-semibold">{label}</span>
    </div>
  );
}

export function EmptyState({ title, action }) {
  return (
    <div className="card-3d p-10 text-center space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-[#FFF7ED] border border-orange-200 flex items-center justify-center mx-auto">
        <Inbox className="w-6 h-6 text-[#EA580C]" />
      </div>
      <h3 className="text-title-2">{title}</h3>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="bg-rose-50 border border-rose-200 border-b-2 border-b-rose-300 text-rose-900 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-sm">
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
        <span className="font-medium">{message}</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-white text-rose-700 border border-rose-200 px-3 py-1 rounded-lg text-xs font-bold hover:bg-rose-100 transition"
        >
          Retry
        </button>
      )}
    </div>
  );
}
