interface StatCardProps {
  label: string;
  value: string;
  sublabel: string;
  trendPoints?: number[];
  accentColor?: string;
}

export function StatCard({
  label,
  value,
  sublabel,
  trendPoints = [40, 48, 45, 56, 52, 65, 72],
  accentColor = '#F59E0B',
}: StatCardProps) {
  const min = Math.min(...trendPoints);
  const max = Math.max(...trendPoints);
  const range = Math.max(max - min, 1);
  const width = 76;
  const height = 26;

  const polyline = trendPoints
    .map((pt, idx) => {
      const x = (idx / Math.max(trendPoints.length - 1, 1)) * width;
      const y = height - ((pt - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="p-5 rounded-xl bg-[#111724] border border-slate-800/80 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 truncate">{label}</p>
          <p className="mt-1.5 text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight text-white whitespace-nowrap">
            {value}
          </p>
        </div>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="shrink-0 overflow-visible mt-1"
          aria-hidden="true"
        >
          <polyline
            fill="none"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        </svg>
      </div>
      <div className="pt-2.5 border-t border-slate-800/70 flex items-center justify-between text-xs text-slate-400">
        <span className="truncate font-mono tabular-nums">{sublabel}</span>
      </div>
    </div>
  );
}
