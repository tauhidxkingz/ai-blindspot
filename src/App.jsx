import { useMemo, useState } from 'react';
import aiLogs from './data/aiLogs.json';
import HeaderFilters from './components/HeaderFilters';
import OverviewFlowBanner from './components/OverviewFlowBanner';
import BusinessOverviewTab from './components/BusinessOverviewTab';
import SecurityMonitorTab from './components/SecurityMonitorTab';
import AuditDetailModal from './components/AuditDetailModal';
import ErrorBoundary from './components/ErrorBoundary';
import { filterLogs } from './utils/analytics';

export default function App() {
  const [activeTab, setActiveTab] = useState('business');
  const [department, setDepartment] = useState('All');
  const [riskLevel, setRiskLevel] = useState('All');
  const [selectedLog, setSelectedLog] = useState(null);

  const filteredLogs = useMemo(
    () => filterLogs(aiLogs, department, riskLevel),
    [department, riskLevel]
  );

  const handleReset = () => {
    setDepartment('All');
    setRiskLevel('All');
    setSelectedLog(null);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <HeaderFilters
        activeTab={activeTab}
        onTabChange={setActiveTab}
        department={department}
        onDepartmentChange={setDepartment}
        riskLevel={riskLevel}
        onRiskLevelChange={setRiskLevel}
        filteredCount={filteredLogs.length}
        totalCount={aiLogs.length}
        onReset={handleReset}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <OverviewFlowBanner
          filteredLogs={filteredLogs}
          department={department}
          riskLevel={riskLevel}
        />

        <ErrorBoundary onReset={handleReset}>
          {activeTab === 'business' ? (
            <BusinessOverviewTab
              filteredLogs={filteredLogs}
              allLogs={aiLogs}
            />
          ) : (
            <SecurityMonitorTab
              filteredLogs={filteredLogs}
              riskLevel={riskLevel}
              onSelectLog={setSelectedLog}
            />
          )}
        </ErrorBoundary>
      </main>

      <footer className="mx-auto max-w-7xl border-t border-slate-900 px-4 py-5 text-center text-xs text-slate-500 sm:flex sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-8">
        <p>
          <span className="font-semibold text-slate-400">AI Blindspot</span> · Safe Enterprise AI Adoption &amp; Savings
        </p>
        <p className="mt-1 text-[11px] text-slate-500 sm:mt-0">
          Powered by automated activity logs, safety masking &amp; risk scoring
        </p>
      </footer>

      <ErrorBoundary onReset={() => setSelectedLog(null)}>
        <AuditDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />
      </ErrorBoundary>
    </div>
  );
}
