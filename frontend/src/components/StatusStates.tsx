import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function LoadingState({ label }: { label?: string }) {
  const { t } = useLanguage();
  return (
    <div className="wt-card flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ECE6FF]">
        <Loader2 className="h-7 w-7 animate-spin text-[#4F39B3]" />
      </div>
      <p className="mt-4 text-base font-bold text-[#2B2B33]">{label ?? t.loadingData}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-3 rounded-[22px] border-2 border-red-300 bg-red-50 p-4 text-red-950 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100">
          <AlertTriangle className="h-5 w-5 text-red-700" />
        </div>
        <p className="pt-1 text-[15px] font-bold leading-snug">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border-2 border-red-300 bg-white px-4 py-2 text-sm font-bold text-red-800 hover:bg-red-100"
        >
          <RefreshCw className="h-4 w-4" />
          {t.tryAgain}
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] border-2 border-dashed border-[#C8C8D4] bg-[#FAFAFC] px-6 py-10 text-center">
      <p className="text-base font-extrabold text-[#141417]">{title}</p>
      <p className="mt-1.5 max-w-lg text-[14.5px] font-medium leading-relaxed text-[#3F3F49]">
        {description}
      </p>
    </div>
  );
}
