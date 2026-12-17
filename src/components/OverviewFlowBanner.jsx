import { ArrowRight, EyeOff, ScanSearch, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { buildOneGlanceTakeaways } from '../utils/analytics';

const PROTECTION_STEPS = [
  {
    step: '1',
    title: '1. AI Scans Activity',
    description: 'Checks prompts & replies for leaks, rules, and low confidence',
    icon: ScanSearch,
    tone: 'border-sky-500/25 bg-sky-500/10 text-sky-300',
  },
  {
    step: '2',
    title: '2. Auto-Masks & Flags',
    description: 'Hides sensitive details & marks risky items early',
    icon: EyeOff,
    tone: 'border-amber-500/25 bg-amber-500/10 text-amber-300',
  },
  {
    step: '3',
    title: '3. Safer Business ROI',
    description: 'Tracks real time saved vs. risk kept low',
    icon: TrendingUp,
    tone: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300',
  },
];

export default function OverviewFlowBanner({
  filteredLogs,
  department,
  riskLevel,
}) {
  const { valueTakeaway, safetyTakeaway } = buildOneGlanceTakeaways(
    filteredLogs,
    department,
    riskLevel
  );

  return (
    <section aria-label="How AI Protects This and One-Glance Summary" className="space-y-4">
      {/* 3-Step "How AI Protects This" Strip */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5 sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            How AI Protects This
          </p>
          <span className="text-[11px] text-slate-500">
            Automatic 3-step safety net
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {PROTECTION_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative flex items-start gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${item.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-100 sm:text-sm">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>
                {idx < PROTECTION_STEPS.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden h-4 w-4 shrink-0 self-center text-slate-600 lg:block"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* One-Glance Summary Box (2 Simple Dynamic Takeaways) */}
      <div className="rounded-xl border border-sky-500/25 bg-gradient-to-r from-sky-500/10 via-slate-900/90 to-emerald-500/10 p-4">
        <div className="mb-2.5 flex items-center gap-2">
          <Sparkles className="h-4 w-4 shrink-0 text-sky-300" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-200">
            One-Glance Summary
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-800/70 bg-slate-950/55 p-3">
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <p className="text-sm leading-relaxed text-slate-100">{valueTakeaway}</p>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-800/70 bg-slate-950/55 p-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            <p className="text-sm leading-relaxed text-slate-100">{safetyTakeaway}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
