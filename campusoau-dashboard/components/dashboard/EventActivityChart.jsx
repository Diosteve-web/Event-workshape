export default function EventActivityChart({ data = [] }) {
  const values = data.map((item) => item.events);
  const max = Math.max(1, ...values);
  const points = values.map((value, index) => ({
    x: 28 + index * 64,
    y: 112 - (value / max) * 78,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = points.length
    ? `M ${points[0].x} 116 L ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} L ${points[points.length - 1].x} 116 Z`
    : "";
  const hasActivity = values.some((value) => value > 0);

  return (
    <section className="glass-panel p-5 sm:p-6">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">Live activity</p>
          <h2 className="mt-1 text-lg font-extrabold text-[#110d24]">Events created</h2>
        </div>
        <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-800">Last 6 months</span>
      </div>
      {data.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-500">Event activity will appear here when available.</p>
      ) : (
        <>
          {!hasActivity && <p className="mb-1 text-xs text-slate-500">No events were created in this period.</p>}
          <svg viewBox="0 0 400 148" role="img" aria-label="Number of events created by month" className="h-40 w-full overflow-visible">
            <defs>
              <linearGradient id="event-chart-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity=".32" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[34, 73, 112].map((y) => <line key={y} x1="25" x2="380" y1={y} y2={y} stroke="#ddd6fe" strokeDasharray="4 5" />)}
            {area && <path d={area} fill="url(#event-chart-fill)" />}
            {points.length > 1 && <polyline points={line} fill="none" stroke="#6d28d9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
            {points.map((point, index) => (
              <g key={`${data[index].month}-${index}`}>
                <circle cx={point.x} cy={point.y} r="4" fill="#6d28d9" stroke="white" strokeWidth="2" />
                <text x={point.x} y="140" textAnchor="middle" fill="#6b6480" fontSize="10">{data[index].month}</text>
              </g>
            ))}
          </svg>
          <div className="grid grid-cols-6 gap-1 border-t border-violet-100 pt-3">
            {data.map((item, index) => <p key={`${item.month}-${index}`} className="text-center text-[11px] font-semibold text-slate-500">{item.events}</p>)}
          </div>
        </>
      )}
    </section>
  );
}
