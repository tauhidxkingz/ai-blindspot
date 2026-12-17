-- =============================================================================
-- AI Blindspot — Enterprise AI Usage, ROI & Security Analytics Queries
-- Compatible with PostgreSQL / DuckDB / Snowflake (standard ANSI CTE syntax)
-- Source table: ai_usage_logs (loaded from data/ai_usage_logs.csv)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Department Adoption, Productivity ROI & Net Cost Efficiency
-- Computes total prompts, average confidence, hours saved, token spend,
-- estimated labor value saved ($75/hr blended enterprise rate), and ROI multiple.
-- -----------------------------------------------------------------------------
WITH dept_metrics AS (
    SELECT
        department,
        COUNT(*) AS total_prompts,
        SUM(tokens_used) AS total_tokens,
        ROUND(SUM(estimated_cost_usd), 2) AS total_token_cost_usd,
        ROUND(SUM(time_saved_mins) / 60.0, 2) AS est_hours_saved,
        ROUND(AVG(confidence_score), 3) AS avg_confidence_score,
        SUM(CASE WHEN action_status = 'Approved' THEN 1 ELSE 0 END) AS approved_prompts
    FROM ai_usage_logs
    GROUP BY department
)
SELECT
    department,
    total_prompts,
    total_tokens,
    total_token_cost_usd,
    est_hours_saved,
    ROUND(est_hours_saved * 75.0, 2) AS est_labor_value_usd,
    ROUND((est_hours_saved * 75.0) - total_token_cost_usd, 2) AS net_business_value_usd,
    CASE
        WHEN total_token_cost_usd > 0
        THEN ROUND((est_hours_saved * 75.0) / total_token_cost_usd, 1)
        ELSE 0
    END AS roi_multiple,
    ROUND(100.0 * approved_prompts / NULLIF(total_prompts, 0), 1) AS safe_prompt_rate_pct,
    avg_confidence_score
FROM dept_metrics
ORDER BY est_hours_saved DESC;


-- -----------------------------------------------------------------------------
-- 2. Daily AI Usage Volume vs. Flagged Security & Hallucination Events
-- Feeds the time-series trend chart to spot spikes in shadow AI risk.
-- -----------------------------------------------------------------------------
WITH daily_rollup AS (
    SELECT
        date,
        COUNT(*) AS total_prompts,
        SUM(
            CASE
                WHEN pii_flag = TRUE
                  OR policy_risk = TRUE
                  OR confidence_score < 0.68
                THEN 1
                ELSE 0
            END
        ) AS flagged_risk_events,
        SUM(CASE WHEN action_status = 'Blocked' THEN 1 ELSE 0 END) AS blocked_count,
        ROUND(SUM(time_saved_mins) / 60.0, 2) AS hours_saved
    FROM ai_usage_logs
    GROUP BY date
)
SELECT
    date,
    total_prompts,
    flagged_risk_events,
    blocked_count,
    hours_saved,
    ROUND(100.0 * flagged_risk_events / NULLIF(total_prompts, 0), 1) AS risk_exposure_rate_pct
FROM daily_rollup
ORDER BY date ASC;


-- -----------------------------------------------------------------------------
-- 3. PII Leak Rate, Policy Violation Rate & Low-Confidence Breakdown by Dept
-- Powers the AI Security & Blindspot Monitor governance view.
-- -----------------------------------------------------------------------------
WITH security_counts AS (
    SELECT
        department,
        COUNT(*) AS total_prompts,
        SUM(CASE WHEN pii_flag = TRUE THEN 1 ELSE 0 END) AS pii_incidents,
        SUM(CASE WHEN policy_risk = TRUE THEN 1 ELSE 0 END) AS policy_violations,
        SUM(CASE WHEN confidence_score < 0.68 THEN 1 ELSE 0 END) AS low_confidence_outputs,
        SUM(CASE WHEN risk_level = 'High' THEN 1 ELSE 0 END) AS high_risk_prompts,
        SUM(CASE WHEN action_status = 'Masked' THEN 1 ELSE 0 END) AS masked_prompts,
        SUM(CASE WHEN action_status = 'Blocked' THEN 1 ELSE 0 END) AS blocked_prompts
    FROM ai_usage_logs
    GROUP BY department
)
SELECT
    department,
    total_prompts,
    pii_incidents,
    policy_violations,
    low_confidence_outputs,
    high_risk_prompts,
    masked_prompts,
    blocked_prompts,
    ROUND(100.0 * pii_incidents / NULLIF(total_prompts, 0), 1) AS pii_leak_rate_pct,
    ROUND(100.0 * policy_violations / NULLIF(total_prompts, 0), 1) AS policy_violation_rate_pct
FROM security_counts
ORDER BY high_risk_prompts DESC, pii_incidents DESC;


-- -----------------------------------------------------------------------------
-- 4. High-Risk & Actionable Security Alert Queue (Triage Feed)
-- Surfaces unapproved prompts with classification tags for SOC / SecOps triage.
-- -----------------------------------------------------------------------------
WITH categorized_alerts AS (
    SELECT
        date,
        department,
        role,
        prompt_category,
        risk_level,
        action_status,
        confidence_score,
        masked_prompt_preview,
        CASE
            WHEN pii_flag = TRUE AND policy_risk = TRUE THEN 'Critical: PII + Policy Violation'
            WHEN pii_flag = TRUE THEN 'DLP: PII Detected & Masked'
            WHEN policy_risk = TRUE THEN 'Governance: Restricted Policy Keyword'
            WHEN confidence_score < 0.68 THEN 'Reliability: Low-Confidence Output'
            ELSE 'Compliant'
        END AS alert_classification
    FROM ai_usage_logs
    WHERE risk_level IN ('High', 'Medium')
       OR action_status IN ('Blocked', 'Masked', 'Flagged')
)
SELECT
    date,
    department,
    role,
    prompt_category,
    risk_level,
    action_status,
    alert_classification,
    confidence_score,
    masked_prompt_preview
FROM categorized_alerts
ORDER BY
    CASE risk_level
        WHEN 'High' THEN 1
        WHEN 'Medium' THEN 2
        ELSE 3
    END,
    date DESC
LIMIT 50;
