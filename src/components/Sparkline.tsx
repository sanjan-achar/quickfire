import { formatShortDate } from '../utils/date';

interface WeightPoint {
  dateISO: string;
  weightKg: number;
}

export function Sparkline({ points }: { points: WeightPoint[] }) {
  if (points.length === 0) {
    return (
      <div
        className="flex h-20 items-center justify-center rounded-xl border border-dashed text-xs"
        style={{ borderColor: 'var(--border-strong)', color: 'var(--muted)' }}
      >
        Log at least 2 weigh-ins to view your trend line.
      </div>
    );
  }

  if (points.length === 1) {
    return (
      <div
        className="flex h-20 items-center justify-between rounded-xl px-4 text-xs"
        style={{ backgroundColor: 'var(--elevated)' }}
      >
        <span style={{ color: 'var(--muted)' }}>First weigh-in ({formatShortDate(points[0].dateISO)})</span>
        <span className="tabular-nums text-sm font-bold" style={{ color: 'var(--accent-light)' }}>
          {points[0].weightKg.toFixed(1)} kg
        </span>
      </div>
    );
  }

  const width = 320;
  const height = 84;
  const padX = 12;
  const padY = 14;
  const values = points.map((p) => p.weightKg);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = Math.max(0.5, maxVal - minVal);

  const coords = points.map((pt, idx) => {
    const x = padX + (idx / (points.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (pt.weightKg - minVal) / range) * (height - padY * 2);
    return { ...pt, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`;

  const delta = points[points.length - 1].weightKg - points[0].weightKg;

  return (
    <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--elevated)' }}>
      <div className="mb-1 flex items-center justify-between text-[11px]" style={{ color: 'var(--muted)' }}>
        <span>
          {formatShortDate(points[0].dateISO)} – {formatShortDate(points[points.length - 1].dateISO)}
        </span>
        <span
          className="tabular-nums font-semibold"
          style={{
            color: delta === 0 ? 'var(--muted)' : delta < 0 ? 'var(--emerald)' : 'var(--amber)',
          }}
        >
          {delta > 0 ? '+' : ''}
          {delta.toFixed(1)} kg
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-16 w-full overflow-visible"
        role="img"
        aria-label="Body weight trend sparkline"
      >
        <defs>
          <linearGradient id="qf-spark-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10a1cb" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#10a1cb" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#qf-spark-fill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#10a1cb"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c, idx) => (
          <circle
            key={c.dateISO}
            cx={c.x}
            cy={c.y}
            r={idx === coords.length - 1 ? 4.5 : 2.8}
            fill={idx === coords.length - 1 ? '#FFFFFF' : '#10a1cb'}
            stroke="#10a1cb"
            strokeWidth={idx === coords.length - 1 ? 2.5 : 0}
          />
        ))}
      </svg>
      <div className="tabular-nums mt-1 flex justify-between text-[10px]" style={{ color: 'var(--muted)' }}>
        <span>Low {minVal.toFixed(1)} kg</span>
        <span>High {maxVal.toFixed(1)} kg</span>
      </div>
    </div>
  );
}
