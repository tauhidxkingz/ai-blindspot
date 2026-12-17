import { useEffect } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  EyeOff,
  Lightbulb,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { describeLogInPlainEnglish } from '../utils/analytics';

export function RiskBadge({ level }) {
  const styles = {
    High: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    Medium: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    Low: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  };
  const labels = {
    High: 'High Risk',
    Medium: 'Medium Risk',
    Low: 'Low Risk',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        styles[level] || styles.Low
      }`}
    >
      {labels[level] || level}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Blocked: 'border-rose-500/40 bg-rose-950/80 text-rose-300',
    Masked: 'border-sky-500/40 bg-sky-950/80 text-sky-300',
    Flagged: 'border-amber-500/40 bg-amber-950/80 text-amber-300',
    Approved: 'border-emerald-500/40 bg-emerald-950/80 text-emerald-300',
  };
  const labels = {
    Blocked: 'Blocked',
    Masked: 'Masked',
    Flagged: 'Flagged',
    Approved: 'Safe',
  };
  const Icons = {
    Blocked: AlertOctagon,
    Masked: EyeOff,
    Flagged: ShieldAlert,
    Approved: CheckCircle2,
  };
  const Icon = Icons[status] || ShieldCheck;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
        styles[status] || styles.Approved
      }`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {labels[status] || status}
    </span>
  );
}

export default function AuditDetailModal({ log, onClose }) {
  useEffect(() => {
    if (!log) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [log, onClose]);

  if (!log) return null;

  const plain = describeLogInPlainEnglish(log);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl border border-slate-700/90 bg-slate-900 shadow-2xl sm:max-w-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <RiskBadge level={log.risk_level} />
              <StatusBadge status={log.action_status} />
              <span className="font-mono text-[11px] text-slate-400">{log.id}</span>
            </div>
            <h3
              id="audit-modal-title"
              className="mt-1.5 text-base font-semibold text-slate-100"
            >
              {plain.originalRisk}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {log.date} · {log.department} ({log.role})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-950/70 text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Clean Plain-English Sections */}
        <div className="space-y-4 p-5">
          {/* 1. What Happened */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <MessageSquareWarning className="h-4 w-4 shrink-0" />
              1. What Happened
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {plain.whatHappened}
            </p>
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/90 p-3">
              <p className="mb-1 text-[11px] font-medium text-slate-400">
                Safely stored message (sensitive details hidden):
              </p>
              <p className="font-mono text-xs leading-relaxed text-slate-200 break-words">
                {log.masked_prompt_preview}
              </p>
            </div>
          </div>

          {/* 2. How AI Handled It */}
          <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                2. How AI Handled It
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                Answer Certainty: <span className="text-slate-200">{plain.confidenceLabel}</span>
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {plain.howAiHandledIt}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              <span className="font-medium text-slate-300">Why it matters:</span> {plain.whyItMatters}
            </p>
          </div>

          {/* 3. Suggested Next Step */}
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Lightbulb className="h-4 w-4 shrink-0" />
              3. Suggested Next Step
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {plain.suggestedNextStep}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full rounded-lg bg-slate-800 px-4 text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-700"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
