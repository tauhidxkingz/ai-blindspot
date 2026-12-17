export const DEPARTMENTS = ['All', 'Engineering', 'Sales', 'HR', 'Finance', 'Support'];
export const RISK_LEVELS = ['All', 'Low', 'Medium', 'High'];
export const LOW_CONFIDENCE_THRESHOLD = 0.68;
export const BLENDED_HOURLY_RATE_USD = 75;

const CATEGORY_COLORS = {
  'Code Generation & Review': '#38bdf8',
  'Customer Outreach & CRM': '#818cf8',
  'Document Summarization': '#34d399',
  'Data & SQL Analysis': '#fbbf24',
  'Policy & Compliance Drafting': '#f472b6',
  'Ticket Triage & Support': '#2dd4bf',
};

export function filterLogs(logs, department, riskLevel) {
  if (!Array.isArray(logs)) return [];
  return logs.filter((log) => {
    const deptMatch = department === 'All' || log.department === department;
    const riskMatch = riskLevel === 'All' || log.risk_level === riskLevel;
    return deptMatch && riskMatch;
  });
}

export function isRiskEvent(log) {
  return Boolean(
    log?.pii_flag ||
      log?.policy_risk ||
      Number(log?.confidence_score) < LOW_CONFIDENCE_THRESHOLD ||
      log?.action_status !== 'Approved'
  );
}

export function computeBusinessMetrics(filteredLogs, allLogs) {
  const totalPrompts = filteredLogs.length;
  const totalTokens = filteredLogs.reduce((sum, l) => sum + (Number(l.tokens_used) || 0), 0);
  const totalCost = filteredLogs.reduce((sum, l) => sum + (Number(l.estimated_cost_usd) || 0), 0);
  const totalMinsSaved = filteredLogs.reduce((sum, l) => sum + (Number(l.time_saved_mins) || 0), 0);
  const hoursSaved = totalMinsSaved / 60;
  const estLaborValue = hoursSaved * BLENDED_HOURLY_RATE_USD;
  const roiMultiple = totalCost > 0 ? estLaborValue / totalCost : 0;

  const flaggedCount = filteredLogs.filter(isRiskEvent).length;
  const riskExposureRate = totalPrompts > 0 ? (flaggedCount / totalPrompts) * 100 : 0;
  const shareOfOrg = allLogs.length > 0 ? (totalPrompts / allLogs.length) * 100 : 0;
  const avgCostPerPrompt = totalPrompts > 0 ? totalCost / totalPrompts : 0;

  return {
    totalPrompts,
    totalTokens,
    totalCost,
    hoursSaved,
    estLaborValue,
    roiMultiple,
    flaggedCount,
    riskExposureRate,
    shareOfOrg,
    avgCostPerPrompt,
  };
}

export function computeDailyTrends(filteredLogs) {
  const byDate = new Map();

  for (const log of filteredLogs) {
    if (!log?.date) continue;
    if (!byDate.has(log.date)) {
      byDate.set(log.date, {
        date: log.date,
        label: log.date.slice(5),
        totalPrompts: 0,
        flaggedEvents: 0,
      });
    }
    const entry = byDate.get(log.date);
    entry.totalPrompts += 1;
    if (isRiskEvent(log)) {
      entry.flaggedEvents += 1;
    }
  }

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function computeDepartmentRoi(filteredLogs) {
  const map = new Map();

  for (const log of filteredLogs) {
    if (!log?.department) continue;
    if (!map.has(log.department)) {
      map.set(log.department, {
        department: log.department,
        hoursSaved: 0,
        costUsd: 0,
        prompts: 0,
      });
    }
    const entry = map.get(log.department);
    entry.hoursSaved += (Number(log.time_saved_mins) || 0) / 60;
    entry.costUsd += Number(log.estimated_cost_usd) || 0;
    entry.prompts += 1;
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      hoursSaved: Number(item.hoursSaved.toFixed(1)),
      costUsd: Number(item.costUsd.toFixed(2)),
    }))
    .sort((a, b) => b.hoursSaved - a.hoursSaved);
}

export function computeCategoryDistribution(filteredLogs) {
  const counts = new Map();

  for (const log of filteredLogs) {
    const cat = log?.prompt_category || 'General Work';
    counts.set(cat, (counts.get(cat) || 0) + 1);
  }

  const total = filteredLogs.length || 1;
  return Array.from(counts.entries())
    .map(([name, value]) => ({
      name,
      value,
      pct: Math.round((value / total) * 100),
      color: CATEGORY_COLORS[name] || '#94a3b8',
    }))
    .sort((a, b) => b.value - a.value);
}

export function computeSecurityMetrics(filteredLogs) {
  const totalPrompts = filteredLogs.length;
  const piiBlockedOrMasked = filteredLogs.filter(
    (l) => l.pii_flag && (l.action_status === 'Masked' || l.action_status === 'Blocked')
  ).length;
  const piiTotal = filteredLogs.filter((l) => l.pii_flag).length;
  const policyViolations = filteredLogs.filter((l) => l.policy_risk).length;
  const lowConfidenceOutputs = filteredLogs.filter(
    (l) => Number(l.confidence_score) < LOW_CONFIDENCE_THRESHOLD
  ).length;
  const safePrompts = filteredLogs.filter((l) => l.action_status === 'Approved').length;
  const safePromptRate = totalPrompts > 0 ? (safePrompts / totalPrompts) * 100 : 0;
  const protectedCount = filteredLogs.filter(
    (l) => l.action_status === 'Masked' || l.action_status === 'Blocked' || l.action_status === 'Flagged'
  ).length;

  return {
    totalPrompts,
    piiBlockedOrMasked,
    piiTotal,
    policyViolations,
    lowConfidenceOutputs,
    safePrompts,
    safePromptRate,
    protectedCount,
  };
}

export function computeSecurityByDepartment(filteredLogs) {
  const map = new Map();

  for (const log of filteredLogs) {
    if (!log?.department) continue;
    if (!map.has(log.department)) {
      map.set(log.department, {
        department: log.department,
        pii: 0,
        policy: 0,
        lowConfidence: 0,
        totalRisk: 0,
      });
    }
    const entry = map.get(log.department);
    if (log.pii_flag) entry.pii += 1;
    if (log.policy_risk) entry.policy += 1;
    if (Number(log.confidence_score) < LOW_CONFIDENCE_THRESHOLD) entry.lowConfidence += 1;
    if (isRiskEvent(log)) entry.totalRisk += 1;
  }

  return Array.from(map.values()).sort((a, b) => b.totalRisk - a.totalRisk);
}

/**
 * Generates two plain-language takeaways for the One-Glance Summary Box.
 */
export function buildOneGlanceTakeaways(filteredLogs, departmentFilter, riskFilter) {
  if (filteredLogs.length === 0) {
    return {
      valueTakeaway: 'No AI activity matches your current filter selection.',
      safetyTakeaway: 'Reset the filters above to view team time saved and safety protections.',
    };
  }

  const business = computeBusinessMetrics(filteredLogs, filteredLogs);
  const security = computeSecurityMetrics(filteredLogs);
  const deptRoi = computeDepartmentRoi(filteredLogs);
  const topDept = deptRoi[0];
  const scopeText =
    departmentFilter === 'All' ? 'across all teams' : `in ${departmentFilter}`;

  let valueTakeaway = '';
  if (riskFilter === 'High') {
    valueTakeaway = `Blocked ${business.totalPrompts} high-risk AI chats ${scopeText} ($${business.totalCost.toFixed(2)} AI spend) so zero unsafe drafts turned into risky work.`;
  } else if (departmentFilter === 'All' && topDept) {
    valueTakeaway = `AI saved ~${business.hoursSaved.toFixed(1)} hrs (~$${Math.round(business.estLaborValue).toLocaleString()} in staff time) ${scopeText} for just $${business.totalCost.toFixed(2)} in usage—led by ${topDept.department} (${topDept.hoursSaved} hrs).`;
  } else {
    valueTakeaway = `AI saved ~${business.hoursSaved.toFixed(1)} hrs (~$${Math.round(business.estLaborValue).toLocaleString()} in staff time) across ${business.totalPrompts} tasks ${scopeText} for $${business.totalCost.toFixed(2)} in usage.`;
  }

  let safetyTakeaway = '';
  if (riskFilter === 'Low') {
    safetyTakeaway = `All ${security.safePrompts} chats in this view passed safety checks cleanly with zero private info or company rule alerts.`;
  } else if (security.protectedCount === 0) {
    safetyTakeaway = `Safety scans cleared ${security.safePrompts} of ${business.totalPrompts} chats with no leaks or rule warnings detected.`;
  } else {
    safetyTakeaway = `Safety checks caught ${security.protectedCount} risky prompts and automatically masked or blocked ${security.piiBlockedOrMasked} private info leaks before data could spread.`;
  }

  return { valueTakeaway, safetyTakeaway };
}

/**
 * Translates technical log fields into plain-English Before vs. After summaries
 * and 3 simple detail sections for non-technical viewers.
 */
export function describeLogInPlainEnglish(log) {
  if (!log) {
    return {
      originalRisk: 'Unknown activity',
      aiActionLabel: 'Reviewed',
      whyItMatters: 'Keeps company AI usage safe and accountable.',
      whatHappened: 'An AI prompt was logged for review.',
      howAiHandledIt: 'Safety rules inspected this prompt before completion.',
      suggestedNextStep: 'No further action needed.',
      confidenceLabel: 'N/A',
    };
  }

  const preview = String(log.masked_prompt_preview || '');
  const rule = String(log.rule_triggered || '');
  const conf = Number(log.confidence_score) || 0;
  const isLowConf = conf < LOW_CONFIDENCE_THRESHOLD;

  const detectedItems = [];
  if (preview.includes('<REDACTED_EMAIL>') || rule.includes('EMAIL')) detectedItems.push('email address');
  if (preview.includes('<REDACTED_PHONE>') || rule.includes('PHONE')) detectedItems.push('phone number');
  if (preview.includes('<REDACTED_CARD>') || rule.includes('CREDIT_CARD')) detectedItems.push('payment card number');
  if (preview.includes('<REDACTED_PAN>') || rule.includes('PAN_ID')) detectedItems.push('tax / government ID');
  if (preview.includes('<REDACTED_SECRET>') || rule.includes('API_SECRET')) detectedItems.push('API key / password');

  let policyTopic = '';
  if (rule.includes('POL-001')) policyTopic = 'production database or password details';
  else if (rule.includes('POL-002')) policyTopic = 'private financial or merger plans';
  else if (rule.includes('POL-003')) policyTopic = 'employee pay or HR records';
  else if (rule.includes('POL-004')) policyTopic = 'internal-only client or pricing lists';
  else if (log.policy_risk) policyTopic = 'restricted company information';

  // 1. Original Risk (Before)
  let originalRisk = 'Safe everyday work request';
  if (detectedItems.length > 0 && policyTopic) {
    originalRisk = `${capitalize(detectedItems.join(' & '))} + ${policyTopic}`;
  } else if (detectedItems.length > 0) {
    originalRisk = `${capitalize(detectedItems.join(' & '))} shared in chat`;
  } else if (policyTopic) {
    originalRisk = `${capitalize(policyTopic)} mentioned`;
  } else if (isLowConf) {
    originalRisk = 'Uncertain AI answer (low confidence)';
  }

  // 2. AI Action (After)
  const actionMap = {
    Blocked: `Blocked before sending (${log.risk_level} Risk)`,
    Masked: `Sensitive info hidden automatically (${log.risk_level} Risk)`,
    Flagged: `Flagged for human check (${log.risk_level} Risk)`,
    Approved: `Cleared safely (${log.risk_level} Risk)`,
  };
  const aiActionLabel = actionMap[log.action_status] || `${log.action_status} (${log.risk_level} Risk)`;

  // 3. Why It Matters
  let whyItMatters = 'Safe routine AI usage that saves team time without risk.';
  if (log.pii_flag && log.policy_risk) {
    whyItMatters = 'Stops personal details and sensitive company secrets from leaking together.';
  } else if (log.pii_flag) {
    whyItMatters = 'Prevents customer or employee private details from leaving the company.';
  } else if (log.policy_risk) {
    whyItMatters = 'Protects confidential business plans, passwords, or HR records from exposure.';
  } else if (isLowConf) {
    whyItMatters = 'Prevents staff from acting on shaky or unverified AI guesses.';
  }

  // 4. What Happened
  let whatHappened = `A ${log.role} in ${log.department} used AI for "${log.prompt_category}".`;
  if (detectedItems.length > 0 && policyTopic) {
    whatHappened += ` The message included ${detectedItems.join(' and ')} along with ${policyTopic}.`;
  } else if (detectedItems.length > 0) {
    whatHappened += ` The message contained a ${detectedItems.join(' and ')} that shouldn't be shared openly.`;
  } else if (policyTopic) {
    whatHappened += ` The request referenced ${policyTopic}, which is restricted by company policy.`;
  } else if (isLowConf) {
    whatHappened += ` The AI reply scored only ${Math.round(conf * 100)}% confidence, meaning it may be incomplete or inaccurate.`;
  } else {
    whatHappened += ' No private details, restricted topics, or reliability warnings were found.';
  }

  // 5. How AI Handled It
  let howAiHandledIt = '';
  if (log.action_status === 'Blocked') {
    howAiHandledIt =
      'Our safety check stopped the prompt immediately before it reached an external AI model, replaced sensitive text with safe placeholders, and logged the block.';
  } else if (log.action_status === 'Masked') {
    howAiHandledIt =
      'Our safety check automatically replaced personal details with safe placeholders (like <REDACTED_EMAIL>) so the task could finish without exposing private data.';
  } else if (log.action_status === 'Flagged') {
    howAiHandledIt =
      'Our safety check marked this item as needing a quick human review because it touched restricted guidelines or had low answer certainty.';
  } else {
    howAiHandledIt =
      'Our safety check verified the prompt in real time, found zero risks, and approved it for normal use.';
  }

  // 6. Suggested Next Step
  let suggestedNextStep = 'No action needed — safe for regular team workflow.';
  if (log.action_status === 'Blocked') {
    suggestedNextStep =
      'Remove confidential records or passwords and use approved internal tools instead of public AI prompts.';
  } else if (log.action_status === 'Masked') {
    suggestedNextStep =
      'Remind the team member to omit personal emails, phone numbers, or IDs—our auto-masking already kept this case safe.';
  } else if (log.action_status === 'Flagged' && isLowConf) {
    suggestedNextStep =
      'Double-check the AI output against an official source before sending it to a customer or leadership.';
  } else if (log.action_status === 'Flagged') {
    suggestedNextStep =
      'Have a team lead review the draft to ensure it follows company sharing rules.';
  }

  const confidencePct = Math.round(conf * 100);
  const confidenceLabel = isLowConf
    ? `${confidencePct}% (Needs double-check)`
    : `${confidencePct}% (Reliable)`;

  return {
    originalRisk,
    aiActionLabel,
    whyItMatters,
    whatHappened,
    howAiHandledIt,
    suggestedNextStep,
    confidenceLabel,
  };
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
