import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading' }) {
  return (
    <div className="card-3d p-12 flex flex-col items-center justify-center gap-3 animate-fade-in">
      <Loader2 className="w-6 h-6 animate-spin text-[#EA580C]" />
      <span className="text-label-3 font-medium">{label}</span>
    </div>
  );
}

export function EmptyState({ title, action }) {
  return (
    <div className="card-3d p-12 text-center space-y-3 animate-fade-in">
      <div className="w-11 h-11 rounded-xl bg-stone-100 border border-stone-200/80 flex items-center justify-center mx-auto">
        <Inbox className="w-5 h-5 text-zinc-500" />
      </div>
      <h3 className="text-title-2">{title}</h3>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg px-3.5 py-3 flex items-center justify-between gap-3 text-sm animate-fade-in">
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
        <span className="font-medium">{message}</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-white text-rose-700 border border-rose-200 px-2.5 py-1 rounded-md text-xs font-semibold hover:bg-rose-100 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
