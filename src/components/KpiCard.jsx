export default function KpiCard({
  title,
  value,
  badge,
  badgeTone = 'neutral',
  subtitle,
  icon: Icon,
  accent = 'sky',
}) {
  const accentStyles = {
    sky: 'border-sky-500/25 bg-sky-500/10 text-sky-400',
    emerald: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
    amber: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
    rose: 'border-rose-500/25 bg-rose-500/10 text-rose-400',
    indigo: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-400',
  };

  const badgeStyles = {
    positive: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    danger: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    info: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    neutral: 'border-slate-700 bg-slate-800/80 text-slate-300',
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-900/75 p-4 transition-colors hover:border-slate-700 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {title}
        </span>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
              accentStyles[accent] || accentStyles.sky
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          {value}
        </span>
        {badge && (
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
              badgeStyles[badgeTone] || badgeStyles.neutral
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-2 text-xs text-slate-400">{subtitle}</p>}
    </div>
  );
}
