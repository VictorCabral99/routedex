interface Props {
  value: number; // caught
  total: number;
  accent?: string;
  height?: number;
  showLabel?: boolean;
}

export function ProgressBar({
  value,
  total,
  accent = "#22c55e",
  height = 8,
  showLabel = false,
}: Props) {
  const pct = total === 0 ? 0 : Math.round((value / total) * 100);
  const complete = total > 0 && value >= total;
  return (
    <div className="flex items-center gap-2 w-full">
      <div
        className="relative flex-1 rounded-full bg-slate-700/60 overflow-hidden"
        style={{ height }}
      >
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: complete
              ? "linear-gradient(90deg,#facc15,#f59e0b)"
              : accent,
          }}
        />
      </div>
      {showLabel && (
        <span className="text-xs tabular-nums text-slate-300 w-20 text-right">
          {value}/{total} · {pct}%
        </span>
      )}
    </div>
  );
}
