const TONES = {
  indigo: "bg-violet-100 text-violet-800",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
  slate: "bg-slate-100 text-slate-600",
  navy: "bg-violet-900 text-white",
};

export default function Badge({ tone = "slate", children }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}

export const roleTone = { admin: "navy", organizer: "indigo", student: "slate" };
