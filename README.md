# AI Blindspot — Enterprise AI Usage, Business Value & Security Analytics Dashboard

An executive-grade dark-slate analytics dashboard built for **Data Analytics**, **Business ROI**, and **AI Security & Governance** visibility.

> **The "AI Blindspot" Problem:** Employees rapidly adopt generative AI tools for coding, CRM outreach, finance, HR, and support—but leadership lacks unified visibility into **realized ROI** versus **shadow AI risk** (PII leakage, restricted policy exposure, and low-confidence hallucinations).

---

## Architecture Flow

```text
data/ai_usage_logs.csv  ──▶  scripts/ai_security_check.py  ──▶  sql/analytics_queries.sql  ──▶  src/ (React Dashboard)
  Raw Enterprise Logs          Regex PII Masking & Rules         CTEs, ROI & Leak Rates          Interactive Telemetry
```

1. **Raw Telemetry (`data/ai_usage_logs.csv`)**: 120 realistic enterprise AI assistant logs across 5 departments (`Engineering`, `Sales`, `HR`, `Finance`, `Support`) over a 21-day window.
2. **Security & DLP Engine (`scripts/ai_security_check.py`)**: Python regex + rule-based risk scorer that detects and redacts Emails, Phones, PAN IDs, Credit Cards, and API Secrets (`<REDACTED_EMAIL>`, `<REDACTED_CARD>`, etc.), evaluates corporate policy keywords (M&A, Payroll, Production DBs), checks model confidence thresholds (`< 0.68`), and outputs `risk_level` and `action_status`.
3. **Analytical SQL Layer (`sql/analytics_queries.sql`)**: ANSI SQL queries using CTEs, `GROUP BY`, and `CASE WHEN` to aggregate department adoption, ROI multiples, daily risk spikes, and SOC triage queues.
4. **Command Center UI (`src/`)**: Mobile-first React + Vite + Tailwind CSS + Recharts dashboard with global Department & Risk Level filters, dynamic executive insights, and an interactive audit log inspector.

---

## Key Insights (Sample 120-Event Telemetry)

- **Business Value**: `45.1` realized engineering & operations hours saved (`~$3,383` labor value at `$75/hr`) on just `$1.79` in LLM token spend.
- **Security & DLP Governance**: `28` PII leaks detected and masked/blocked pre-egress, `17` corporate policy violations flagged, and `22` high-risk prompts blocked from external transmission.
- **Reliability Guardrails**: `8` low-confidence outputs (`score < 0.68`) surfaced for human-in-the-loop verification.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Recharts, Lucide Icons
- **Security & Data Pipeline**: Python 3 (`re`, `csv`, `dataclasses`), ANSI SQL (CTEs & aggregations)
- **Deployment**: Static-bundle ready for 1-click **Vercel** deployment (`npm run build` -> `dist/`)

---

## Project Structure

```text
ai-blindspot/
├── data/
│   └── ai_usage_logs.csv          # 120 enterprise AI log rows (13 schema columns)
├── scripts/
│   └── ai_security_check.py       # Regex PII masking + rule-based risk scorer
├── sql/
│   └── analytics_queries.sql      # CTEs for ROI, adoption, leak rates & triage
├── src/
│   ├── components/
│   │   ├── AuditDetailModal.jsx   # Responsive bottom-sheet / detail modal
│   │   ├── BusinessOverviewTab.jsx# Business KPIs, trends, ROI & category charts
│   │   ├── ChartTooltip.jsx       # Shared dark-slate Recharts tooltip
│   │   ├── HeaderFilters.jsx      # Sticky header, global filters & tab switcher
│   │   ├── KpiCard.jsx            # Executive KPI card component
│   │   └── SecurityMonitorTab.jsx # Security KPIs, dept risk chart & audit log
│   ├── data/
│   │   └── aiLogs.json            # Bundled dataset synchronized with CSV
│   ├── utils/
│   │   └── analytics.js           # Client-side filtering & metric aggregations
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Local Setup & Vercel Deployment

### Run Locally
```bash
npm install
npm run dev
```

### Run Python Security Scanner
```bash
python scripts/ai_security_check.py
python scripts/ai_security_check.py --csv data/ai_usage_logs.csv
```

### Production Build & Vercel
```bash
npm run build
```
Deploy directly to Vercel by importing this repository (or setting the Root Directory to `ai-blindspot`); Vercel auto-detects **Vite** (`npm run build` / output directory `dist`).
