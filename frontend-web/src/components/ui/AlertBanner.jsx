import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const STYLES = {
  error: {
    container: 'border-rose-200/80 bg-rose-50/80 text-rose-700',
    Icon: AlertCircle,
  },
  success: {
    container: 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700',
    Icon: CheckCircle2,
  },
  info: {
    container: 'border-sky-200/80 bg-sky-50/80 text-sky-700',
    Icon: Info,
  },
};

export default function AlertBanner({ type = 'info', message, children, className = '' }) {
  if (!message && !children) return null;

  const { container, Icon } = STYLES[type] || STYLES.info;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm backdrop-blur-md ${container} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">
        {message && <p>{message}</p>}
        {children}
      </div>
    </div>
  );
}
