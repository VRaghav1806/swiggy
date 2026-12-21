import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading' }) {
  return (
    <div className="card-3d p-12 flex flex-col items-center justify-center gap-3.5 animate-fade-in">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <span className="absolute inset-0 rounded-2xl bg-[#FC8019]/15 animate-ping" />
        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border border-orange-200 flex items-center justify-center shadow-sm">
          <Loader2 className="w-6 h-6 animate-spin text-[#EA580C]" />
        </div>
      </div>
      <span className="text-label-3 font-semibold tracking-wide">{label}</span>
    </div>
  );
}

export function EmptyState({ title, action }) {
  return (
    <div className="card-3d p-12 text-center space-y-3.5 animate-scale-in">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border border-orange-200 flex items-center justify-center mx-auto shadow-[0_8px_18px_-6px_rgba(234,88,12,0.18)] animate-float">
        <Inbox className="w-6 h-6 text-[#EA580C]" />
      </div>
      <h3 className="text-title-2">{title}</h3>
      {action && <div className="pt-1.5">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="bg-rose-50/95 backdrop-blur-sm border border-rose-200 border-b-2 border-b-rose-300 text-rose-900 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-sm shadow-[0_6px_16px_-6px_rgba(225,29,72,0.16)] animate-scale-in">
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
        <span className="font-medium">{message}</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-white text-rose-700 border border-rose-200 px-3 py-1 rounded-lg text-xs font-bold hover:bg-rose-100 active:scale-95 transition-all"
        >
          Retry
        </button>
      )}
    </div>
  );
}
