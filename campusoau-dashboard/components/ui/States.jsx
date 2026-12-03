import { AlertTriangle, CheckCircle2, Inbox, Loader2, Lock, WifiOff } from "lucide-react";
import Button from "./Button";

export function Spinner({ className = "h-5 w-5" }) {
  return <Loader2 className={`animate-spin text-indigo-600 ${className}`} aria-hidden />;
}

export function LoadingBlock({ label = "Loading…" }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-2xl bg-white py-16 text-sm text-slate-500 shadow-card">
      <Spinner /> {label}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-14 text-center shadow-card">
      <div className="mb-4 rounded-2xl bg-indigo-50 p-3 text-indigo-600"><Icon className="h-6 w-6" aria-hidden /></div>
      <h3 className="font-bold text-slate-900">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// 403 -> forbidden, network -> offline, anything else -> generic. 401 never renders (the client redirects).
export function ErrorState({ error, onRetry }) {
  const forbidden = error?.status === 403;
  const Icon = forbidden ? Lock : error?.network ? WifiOff : AlertTriangle;
  const title = forbidden ? "You don't have access to this" : error?.network ? "You appear to be offline" : "Something went wrong";
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl bg-white px-6 py-14 text-center shadow-card">
      <div className="mb-4 rounded-2xl bg-red-50 p-3 text-red-600"><Icon className="h-6 w-6" aria-hidden /></div>
      <h3 className="font-bold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{error?.message}</p>
      {onRetry && !forbidden && <div className="mt-5"><Button variant="secondary" onClick={onRetry}>Try again</Button></div>}
    </div>
  );
}

export function Alert({ tone = "error", children }) {
  const styles = {
    error: ["border-red-200 bg-red-50 text-red-800", AlertTriangle],
    success: ["border-emerald-200 bg-emerald-50 text-emerald-800", CheckCircle2],
    info: ["border-indigo-200 bg-indigo-50 text-indigo-800", AlertTriangle],
  }[tone];
  const Icon = styles[1];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${styles[0]}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
