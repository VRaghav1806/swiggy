import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="card-3d p-12 flex flex-col items-center justify-center text-slate-500 gap-3">
      <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center shadow-inner">
        <Loader2 className="w-6 h-6 animate-spin text-swiggy-orange" />
      </div>
      <span className="text-sm font-semibold text-slate-600">{label}</span>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="card-3d p-10 text-center space-y-3">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto shadow-inner">
        <Inbox className="w-7 h-7 text-slate-400" />
      </div>
      <div>
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        {description && <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">{description}</p>}
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="bg-rose-50 border border-rose-200 border-b-2 border-b-rose-300 text-rose-900 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-sm shadow-sm">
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
