const TONES = {
  blue: "bg-sky-50 text-sky-600",
  purple: "bg-violet-50 text-violet-600",
  green: "bg-emerald-50 text-emerald-600",
  orange: "bg-orange-50 text-orange-600",
};

export default function StatCard({ icon: Icon, label, value, tone = "blue" }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/70 bg-white/75 p-5 shadow-card backdrop-blur-xl">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${TONES[tone]}`}><Icon className="h-6 w-6" aria-hidden /></span>
      <div>
        <p className="text-2xl font-extrabold text-slate-900">{value ?? "—"}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}
