import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  EyeOff,
  FileWarning,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import KpiCard from './KpiCard';
import ChartTooltip from './ChartTooltip';
import { RiskBadge, StatusBadge } from './AuditDetailModal';
import {
  computeSecurityByDepartment,
  computeSecurityMetrics,
  describeLogInPlainEnglish,
  isRiskEvent,
} from '../utils/analytics';

export default function SecurityMonitorTab({
  filteredLogs,
  riskLevel,
  onSelectLog,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFlagged, setOnlyFlagged] = useState(true);

  const secMetrics = computeSecurityMetrics(filteredLogs);
  const deptBreakdown = computeSecurityByDepartment(filteredLogs);

  const showApprovedFallback = riskLevel === 'Low';

  const visibleLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return filteredLogs.filter((log) => {
      if (onlyFlagged && !showApprovedFallback && !isRiskEvent(log)) {
        return false;
      }
      if (!q) return true;
      const plain = describeLogInPlainEnglish(log);
      return (
        log.masked_prompt_preview.toLowerCase().includes(q) ||
        log.department.toLowerCase().includes(q) ||
        log.role.toLowerCase().includes(q) ||
        log.action_status.toLowerCase().includes(q) ||
        plain.originalRisk.toLowerCase().includes(q) ||
        plain.whyItMatters.toLowerCase().includes(q) ||
        log.id.toLowerCase().includes(q)
      );
    });
  }, [filteredLogs, onlyFlagged, showApprovedFallback, searchQuery]);

  return (
    <div className="space-y-6">
      {/* 4 Plain-English Security KPI Cards */}
      <section aria-label="Safety and Protection Key Numbers" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Private Info Masked or Blocked"
          value={secMetrics.piiBlockedOrMasked.toLocaleString()}
          badge={`${secMetrics.piiTotal} leaks spotted`}
          badgeTone={secMetrics.piiBlockedOrMasked > 0 ? 'info' : 'neutral'}
          subtitle="Emails, phone numbers, card numbers & IDs hidden early"
          icon={EyeOff}
          accent="sky"
        />
        <KpiCard
          title="Company Rule Alerts"
          value={secMetrics.policyViolations.toLocaleString()}
          badge={secMetrics.policyViolations > 0 ? 'Protected early' : 'All clear'}
          badgeTone={secMetrics.policyViolations > 0 ? 'danger' : 'positive'}
          subtitle="Chats mentioning payroll, mergers, passwords, or exports"
          icon={FileWarning}
          accent="rose"
        />
        <KpiCard
          title="Uncertain AI Answers"
          value={secMetrics.lowConfidenceOutputs.toLocaleString()}
          badge="Double-check needed"
          badgeTone={secMetrics.lowConfidenceOutputs > 0 ? 'warning' : 'positive'}
          subtitle="Replies with low certainty flagged for human review"
          icon={AlertTriangle}
          accent="amber"
        />
        <KpiCard
          title="Safe & Ready-to-Use Chats"
          value={`${secMetrics.safePromptRate.toFixed(1)}%`}
          badge={`${secMetrics.safePrompts} safe chats`}
          badgeTone={secMetrics.safePromptRate >= 60 ? 'positive' : 'warning'}
          subtitle="AI chats cleared with zero privacy or rule warnings"
          icon={ShieldCheck}
          accent="emerald"
        />
      </section>

      {/* Horizontal Bar Chart: Safety Alerts by Team */}
      <section className="rounded-xl border border-slate-800/90 bg-slate-900/75 p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
            Sensitive Info &amp; Rule Alerts by Team
          </h2>
          <p className="text-xs text-slate-400">
            Emails, phone numbers, company rules, and uncertain answers spotted in each team&apos;s AI chats
          </p>
        </div>

        {deptBreakdown.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No safety alerts match your current filter selection.
          </div>
        ) : (
          <div className="h-64 w-full sm:h-72 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deptBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="department"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={82}
                />
                <Tooltip
                  content={
                    <ChartTooltip formatter={(val) => `${val} alerts`} />
                  }
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  iconType="circle"
                />
                <Bar
                  dataKey="pii"
                  name="Private Info Spotted"
                  stackId="risk"
                  fill="#38bdf8"
                  barSize={20}
                />
                <Bar
                  dataKey="policy"
                  name="Company Rule Alerts"
                  stackId="risk"
                  fill="#fb7185"
                  barSize={20}
                />
                <Bar
                  dataKey="lowConfidence"
                  name="Uncertain Answers"
                  stackId="risk"
                  fill="#fbbf24"
                  radius={[0, 4, 4, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Interactive Before vs. After Activity Log */}
      <section className="rounded-xl border border-slate-800/90 bg-slate-900/75 p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
              Safety Activity Log (Before vs. After)
            </h2>
            <p className="text-xs text-slate-400">
              See what risky info was spotted, how AI protected it, and tap any item for the full story
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {!showApprovedFallback && (
              <button
                type="button"
                onClick={() => setOnlyFlagged((prev) => !prev)}
                className={`min-h-[44px] rounded-lg border px-3 text-xs font-medium transition-colors ${
                  onlyFlagged
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                {onlyFlagged ? 'Showing Flagged Items' : 'Showing All Chats'}
              </button>
            )}

            <label className="relative flex w-full items-center sm:w-64">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search risk, team, or message..."
                aria-label="Search safety activity log"
                className="min-h-[44px] w-full rounded-lg border border-slate-800 bg-slate-950 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </label>
          </div>
        </div>

        {visibleLogs.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-8 text-center text-sm text-slate-400">
            No activity items match your current filter or search text.
          </div>
        ) : (
          <>
            {/* Mobile Stacked Card View (< md) */}
            <div className="space-y-3 md:hidden">
              {visibleLogs.map((log) => {
                const plain = describeLogInPlainEnglish(log);
                return (
                  <button
                    key={log.id}
                    type="button"
                    onClick={() => onSelectLog(log)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-left transition-colors hover:border-slate-700 active:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <RiskBadge level={log.risk_level} />
                        <StatusBadge status={log.action_status} />
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                          {log.department}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">{log.date}</span>
                    </div>

                    {/* Before -> After Summary */}
                    <div className="mt-3 space-y-1.5 text-xs">
                      <p className="text-slate-300">
                        <span className="font-semibold text-amber-300">Original Risk:</span>{' '}
                        {plain.originalRisk}
                      </p>
                      <p className="text-slate-300">
                        <span className="font-semibold text-sky-300">AI Action:</span>{' '}
                        {plain.aiActionLabel}
                      </p>
                      <p className="text-slate-400">
                        <span className="font-semibold text-emerald-300">Why It Matters:</span>{' '}
                        {plain.whyItMatters}
                      </p>
                    </div>

                    <p className="mt-2.5 line-clamp-2 rounded-md border border-slate-800/80 bg-slate-900/70 px-2.5 py-1.5 font-mono text-[11px] text-slate-300">
                      {log.masked_prompt_preview}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                      <span className="truncate">{log.role}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-sky-400">
                        Tap for story
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Desktop Clean Before vs. After Table (md+) */}
            <div className="hidden overflow-x-auto rounded-lg border border-slate-800 md:block">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-950/90 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Team &amp; Date</th>
                    <th className="px-4 py-3 font-semibold">Original Risk (Before)</th>
                    <th className="px-4 py-3 font-semibold">AI Action (After)</th>
                    <th className="px-4 py-3 font-semibold">Why It Matters</th>
                    <th className="px-4 py-3 font-semibold">Safely Stored Text</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-900/40">
                  {visibleLogs.map((log) => {
                    const plain = describeLogInPlainEnglish(log);
                    return (
                      <tr
                        key={log.id}
                        onClick={() => onSelectLog(log)}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectLog(log);
                          }
                        }}
                        className="cursor-pointer transition-colors hover:bg-slate-800/50 focus:bg-slate-800/60 focus:outline-none"
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="font-medium text-slate-200">{log.department}</div>
                          <div className="text-[11px] text-slate-400">
                            {log.role} · <span className="font-mono text-slate-500">{log.date}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-medium text-amber-200">{plain.originalRisk}</span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                            <StatusBadge status={log.action_status} />
                            <RiskBadge level={log.risk_level} />
                          </div>
                        </td>
                        <td className="max-w-xs px-4 py-3 text-slate-300">
                          {plain.whyItMatters}
                        </td>
                        <td className="max-w-xs px-4 py-3">
                          <p
                            className="truncate font-mono text-[11px] text-slate-400"
                            title={log.masked_prompt_preview}
                          >
                            {log.masked_prompt_preview}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
