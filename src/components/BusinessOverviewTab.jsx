import {
  Activity,
  Clock,
  DollarSign,
  ShieldAlert,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import KpiCard from './KpiCard';
import ChartTooltip from './ChartTooltip';
import {
  computeBusinessMetrics,
  computeCategoryDistribution,
  computeDailyTrends,
  computeDepartmentRoi,
} from '../utils/analytics';

export default function BusinessOverviewTab({
  filteredLogs,
  allLogs,
}) {
  const metrics = computeBusinessMetrics(filteredLogs, allLogs);
  const dailyTrends = computeDailyTrends(filteredLogs);
  const deptRoi = computeDepartmentRoi(filteredLogs);
  const categories = computeCategoryDistribution(filteredLogs);

  const exposureTone =
    metrics.riskExposureRate >= 45
      ? 'danger'
      : metrics.riskExposureRate >= 25
      ? 'warning'
      : 'positive';

  return (
    <div className="space-y-6">
      {/* 4 Business & Adoption KPI Cards */}
      <section aria-label="Business Value Key Numbers" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="AI Chats & Tasks"
          value={metrics.totalPrompts.toLocaleString()}
          badge={`${metrics.shareOfOrg.toFixed(0)}% of company`}
          badgeTone="info"
          subtitle="Total work requests teams ran through AI"
          icon={Activity}
          accent="sky"
        />
        <KpiCard
          title="Time Saved for Teams"
          value={`${metrics.hoursSaved.toFixed(1)} hrs`}
          badge={
            metrics.roiMultiple > 0
              ? `~$${Math.round(metrics.estLaborValue).toLocaleString()} value`
              : '0h realized'
          }
          badgeTone={metrics.hoursSaved > 0 ? 'positive' : 'neutral'}
          subtitle="Work hours saved compared to doing tasks manually"
          icon={Clock}
          accent="emerald"
        />
        <KpiCard
          title="AI Usage Cost"
          value={`$${metrics.totalCost.toFixed(2)}`}
          badge={`$${metrics.avgCostPerPrompt.toFixed(3)} / chat`}
          badgeTone="neutral"
          subtitle="Total AI service fee for the selected activity"
          icon={DollarSign}
          accent="indigo"
        />
        <KpiCard
          title="Chats Needing Safety Action"
          value={`${metrics.riskExposureRate.toFixed(1)}%`}
          badge={`${metrics.flaggedCount} caught early`}
          badgeTone={exposureTone}
          subtitle="Chats with private details, rule alerts, or low certainty"
          icon={ShieldAlert}
          accent={exposureTone === 'danger' ? 'rose' : 'amber'}
        />
      </section>

      {filteredLogs.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
          No records match your current filter selection. Try resetting filters above.
        </div>
      ) : (
        <>
          {/* Primary Trend Chart: Daily AI Activity vs. Risks Caught */}
          <section className="rounded-xl border border-slate-800/90 bg-slate-900/75 p-4 sm:p-5">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
                  Daily AI Activity vs. Risks Caught
                </h2>
                <p className="text-xs text-slate-400">
                  How often teams used AI each day vs. how many risky chats were stopped or flagged
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {dailyTrends.length} active days
              </span>
            </div>

            <div className="h-64 w-full sm:h-72 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyTrends}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="promptGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fb7185" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#fb7185" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={16}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    content={
                      <ChartTooltip
                        formatter={(val, name) =>
                          `${val} ${name === 'Total AI Chats' ? 'chats' : 'risks caught'}`
                        }
                      />
                    }
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                    iconType="circle"
                  />
                  <Area
                    type="monotone"
                    dataKey="totalPrompts"
                    name="Total AI Chats"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    fill="url(#promptGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="flaggedEvents"
                    name="Risks Caught"
                    stroke="#fb7185"
                    strokeWidth={2}
                    fill="url(#riskGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Bottom 2-Column Grid: Team Time Saved vs Cost + Category Donut */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Time Saved vs. AI Cost by Team */}
            <section className="rounded-xl border border-slate-800/90 bg-slate-900/75 p-4 sm:p-5 lg:col-span-7">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
                  Time Saved vs. AI Cost by Team
                </h2>
                <p className="text-xs text-slate-400">
                  Hours each team saved compared against what their AI usage cost
                </p>
              </div>

              <div className="h-64 w-full sm:h-72 lg:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={deptRoi}
                    margin={{ top: 8, right: 4, left: -16, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="department"
                      stroke="#64748b"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      tick={{ fill: '#94a3b8' }}
                    />
                    <YAxis
                      yAxisId="left"
                      stroke="#34d399"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      unit="h"
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#818cf8"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip
                      content={
                        <ChartTooltip
                          formatter={(val, name) =>
                            name === 'AI Cost ($)' ? `$${Number(val).toFixed(2)}` : `${val} hrs saved`
                          }
                        />
                      }
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                      iconType="circle"
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="hoursSaved"
                      name="Hours Saved"
                      fill="#34d399"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={34}
                    />
                    <Bar
                      yAxisId="right"
                      dataKey="costUsd"
                      name="AI Cost ($)"
                      fill="#818cf8"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={34}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* What Teams Use AI For (Donut) */}
            <section className="rounded-xl border border-slate-800/90 bg-slate-900/75 p-4 sm:p-5 lg:col-span-5">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
                  What Teams Use AI For
                </h2>
                <p className="text-xs text-slate-400">
                  Most common everyday tasks handled with AI assistants
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="h-56 w-full sm:h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categories}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="54%"
                        outerRadius="82%"
                        paddingAngle={3}
                        stroke="#0f172a"
                        strokeWidth={2}
                      >
                        {categories.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={
                          <ChartTooltip
                            formatter={(val) => `${val} chats`}
                          />
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Responsive Legend List */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  {categories.map((cat) => (
                    <div
                      key={cat.name}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/70 bg-slate-950/50 px-3 py-1.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate text-slate-300">{cat.name}</span>
                      </div>
                      <span className="shrink-0 font-mono font-semibold text-slate-100">
                        {cat.value} <span className="text-slate-500">({cat.pct}%)</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
