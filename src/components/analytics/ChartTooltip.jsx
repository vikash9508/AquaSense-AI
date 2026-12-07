export default function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
  labelExtractor,
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const resolvedLabel = labelExtractor ? labelExtractor(payload, label) : label;

  return (
    <div className="rounded-xl border border-slate-400/20 bg-navy-950/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-md">
      {resolvedLabel ? (
        <p className="mb-1.5 font-display font-semibold text-aqua-ink">
          {resolvedLabel}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const name = entry.name ?? entry.dataKey;
          const formatted = valueFormatter
            ? valueFormatter(entry.value, name, entry)
            : entry.value;
          return (
            <div
              key={`${name}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-1.5 text-aqua-muted">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: entry.color || entry.payload?.fill }}
                />
                {name}
              </span>
              <span className="font-semibold tabular-nums text-aqua-ink">
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
