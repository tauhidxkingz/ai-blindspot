export default function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-700/90 bg-slate-950/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      {label && <p className="mb-1.5 font-semibold text-slate-200">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => {
          const displayVal = formatter
            ? formatter(entry.value, entry.name)
            : entry.value;
          return (
            <div key={entry.dataKey || entry.name} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color || entry.payload?.color || '#38bdf8' }}
                />
                {entry.name}
              </span>
              <span className="font-mono font-semibold text-slate-50">{displayVal}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
