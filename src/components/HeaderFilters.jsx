import { ShieldAlert, TrendingUp, Filter, RotateCcw, Building2, AlertTriangle } from 'lucide-react';
import { DEPARTMENTS, RISK_LEVELS } from '../utils/analytics';

export default function HeaderFilters({
  activeTab,
  onTabChange,
  department,
  onDepartmentChange,
  riskLevel,
  onRiskLevelChange,
  filteredCount,
  totalCount,
  onReset,
}) {
  const isFiltered = department !== 'All' || riskLevel !== 'All';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand + Global Filters */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 shadow-sm shadow-sky-500/10">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
                    AI Blindspot
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Auto-Protected
                  </span>
                </div>
                <p className="text-xs text-slate-400 sm:text-sm">
                  How teams use AI safely — time saved, risks caught &amp; data protected
                </p>
              </div>
            </div>
          </div>

          {/* Global Filters */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:flex-wrap">
            <div className="grid grid-cols-1 gap-2.5 sm:flex sm:items-center">
              {/* Department Filter */}
              <label className="relative flex w-full items-center sm:w-48">
                <Building2 className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                <select
                  aria-label="Filter by Team"
                  value={department}
                  onChange={(e) => onDepartmentChange(e.target.value)}
                  className="min-h-[44px] w-full appearance-none rounded-lg border border-slate-800 bg-slate-900 pl-9 pr-8 text-sm font-medium text-slate-100 transition-colors hover:border-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept === 'All' ? 'Team: All Teams' : `Team: ${dept}`}
                    </option>
                  ))}
                </select>
                <Filter className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-500" />
              </label>

              {/* Risk Level Filter */}
              <label className="relative flex w-full items-center sm:w-44">
                <AlertTriangle className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                <select
                  aria-label="Filter by Risk Level"
                  value={riskLevel}
                  onChange={(e) => onRiskLevelChange(e.target.value)}
                  className="min-h-[44px] w-full appearance-none rounded-lg border border-slate-800 bg-slate-900 pl-9 pr-8 text-sm font-medium text-slate-100 transition-colors hover:border-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                >
                  {RISK_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level === 'All' ? 'Risk: All Levels' : `${level} Risk`}
                    </option>
                  ))}
                </select>
                <Filter className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-500" />
              </label>
            </div>

            {isFiltered && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Bottom Row: Segmented Tab Bar + Active Sample Count */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <nav
            aria-label="Dashboard Views"
            className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1 sm:inline-flex sm:w-auto"
          >
            <button
              type="button"
              onClick={() => onTabChange('business')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                activeTab === 'business'
                  ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="h-4 w-4 shrink-0" />
              <span className="truncate">Time Saved &amp; Usage</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('security')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                activeTab === 'security'
                  ? 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span className="truncate">Safety &amp; Risk Log</span>
            </button>
          </nav>

          <p className="text-xs text-slate-400">
            Showing <span className="font-mono font-semibold text-slate-200">{filteredCount}</span> of{' '}
            <span className="font-mono text-slate-300">{totalCount}</span> team AI chats
          </p>
        </div>
      </div>
    </header>
  );
}
