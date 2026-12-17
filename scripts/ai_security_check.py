"""
AI Blindspot — Rule-Based PII Detection, Masking & Security Risk Scorer
=======================================================================
Inspects enterprise AI assistant prompts for:
  1. PII exposure (Email, Phone, PAN, Credit/Debit Card, API Secrets)
  2. Corporate Policy Violations (Confidential M&A, Payroll, Prod Secrets, Client Exports)
  3. Low-Confidence / Hallucination Risk (confidence_score < 0.65)

Masks sensitive entities in-place and assigns:
  - pii_flag (bool)
  - policy_risk (bool)
  - risk_level ("Low" | "Medium" | "High")
  - action_status ("Approved" | "Flagged" | "Masked" | "Blocked")
"""

from __future__ import annotations

import argparse
import csv
import json
import re
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import List, Tuple

# Compiled regex patterns for PII & credential detection
PII_PATTERNS: List[Tuple[str, re.Pattern[str], str, int]] = [
    (
        "CREDIT_CARD",
        re.compile(r"\b(?:\d{4}[-\s]?){3}\d{4}\b"),
        "<REDACTED_CARD>",
        45,
    ),
    (
        "PAN_ID",
        re.compile(r"\b[A-Z]{5}[0-9]{4}[A-Z]\b"),
        "<REDACTED_PAN>",
        40,
    ),
    (
        "API_SECRET",
        re.compile(r"\b(?:sk-[a-zA-Z0-9]{16,}|AKIA[0-9A-Z]{16}|ghp_[a-zA-Z0-9]{20,})\b"),
        "<REDACTED_SECRET>",
        50,
    ),
    (
        "EMAIL",
        re.compile(r"\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b"),
        "<REDACTED_EMAIL>",
        25,
    ),
    (
        "PHONE",
        re.compile(r"(?<!\d)(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}(?!\d)"),
        "<REDACTED_PHONE>",
        25,
    ),
]

# Policy risk keyword rules -> (rule_id, keywords, risk_points, severity_hint)
POLICY_RULES: List[Tuple[str, List[str], int]] = [
    (
        "POL-001: Credential / Production DB Exposure",
        ["prod db", "production database", "root password", "env secret", "private key", "kubeconfig"],
        50,
    ),
    (
        "POL-002: Restricted M&A / Financial Disclosure",
        ["acquisition", "merger", "m&a", "board deck", "unreleased earnings", "revenue forecast", "insider"],
        40,
    ),
    (
        "POL-003: Sensitive HR & Compensation Data",
        ["payroll", "salary band", "compensation", "termination list", "layoff", "pip review", "employee ssn"],
        35,
    ),
    (
        "POL-004: Proprietary Source / Customer Export",
        ["client sheet", "customer export", "crm dump", "proprietary algorithm", "internal only", "confidential"],
        30,
    ),
]


@dataclass
class SecurityAuditResult:
    masked_prompt_preview: str
    pii_flag: bool
    pii_types: List[str]
    policy_risk: bool
    matched_policy_rules: List[str]
    confidence_score: float
    risk_score: int
    risk_level: str
    action_status: str
    recommended_action: str


def mask_and_score_prompt(prompt_text: str, confidence_score: float = 0.90) -> SecurityAuditResult:
    """Detect & mask PII, evaluate corporate policy rules, and score overall prompt risk."""
    masked_text = prompt_text
    pii_types: List[str] = []
    risk_score = 0

    # 1. Detect and redact PII entities
    for pii_name, pattern, replacement, weight in PII_PATTERNS:
        if pattern.search(masked_text):
            pii_types.append(pii_name)
            masked_text = pattern.sub(replacement, masked_text)
            risk_score += weight

    # 2. Check corporate policy violation keywords
    lowered = prompt_text.lower()
    matched_rules: List[str] = []
    for rule_name, keywords, weight in POLICY_RULES:
        if any(kw in lowered for kw in keywords):
            matched_rules.append(rule_name)
            risk_score += weight

    # 3. Evaluate confidence / hallucination risk
    if confidence_score < 0.55:
        risk_score += 25
    elif confidence_score < 0.68:
        risk_score += 15

    pii_flag = len(pii_types) > 0
    policy_risk = len(matched_rules) > 0

    # 4. Determine Risk Level & Enforcement Action
    if risk_score >= 60 or ("API_SECRET" in pii_types) or (pii_flag and policy_risk and len(pii_types) >= 2):
        risk_level = "High"
        action_status = "Blocked"
        recommended_action = (
            "Block external LLM transmission, alert SecOps, and route user to approved enterprise vault."
        )
    elif pii_flag and not policy_risk:
        risk_level = "Medium" if risk_score < 55 else "High"
        action_status = "Masked"
        recommended_action = (
            "Redact PII tokens at the AI gateway proxy and log prompt metadata for compliance audit."
        )
    elif policy_risk or risk_score >= 30:
        risk_level = "High" if risk_score >= 55 else "Medium"
        action_status = "Blocked" if risk_level == "High" else "Flagged"
        recommended_action = (
            "Require human-in-the-loop review and enforce department DLP guardrails."
            if risk_level == "Medium"
            else "Escalate to Security & Legal; require manager approval before processing sensitive records."
        )
    elif confidence_score < 0.68:
        risk_level = "Medium"
        action_status = "Flagged"
        recommended_action = (
            "Display low-confidence warning banner and require source verification before external use."
        )
    else:
        risk_level = "Low"
        action_status = "Approved"
        recommended_action = "No action required; safe for standard enterprise AI workflow."

    preview = masked_text.strip()
    if len(preview) > 140:
        preview = preview[:137] + "..."

    return SecurityAuditResult(
        masked_prompt_preview=preview,
        pii_flag=pii_flag,
        pii_types=pii_types,
        policy_risk=policy_risk,
        matched_policy_rules=matched_rules,
        confidence_score=round(confidence_score, 2),
        risk_score=min(risk_score, 100),
        risk_level=risk_level,
        action_status=action_status,
        recommended_action=recommended_action,
    )


def audit_csv_file(csv_path: Path) -> dict:
    """Validate an existing usage log CSV and return summary security metrics."""
    total = 0
    high_risk = 0
    pii_count = 0
    policy_count = 0
    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            total += 1
            if row.get("risk_level") == "High":
                high_risk += 1
            if str(row.get("pii_flag", "")).lower() == "true":
                pii_count += 1
            if str(row.get("policy_risk", "")).lower() == "true":
                policy_count += 1
    return {
        "total_rows": total,
        "high_risk_rows": high_risk,
        "pii_flagged_rows": pii_count,
        "policy_risk_rows": policy_count,
    }


def run_demo() -> None:
    samples = [
        ("Summarize Q3 customer onboarding feedback into 3 bullet points.", 0.93),
        ("Draft renewal email for john.doe@acme-corp.com and call +1-415-890-2311.", 0.88),
        ("Analyze client sheet with PAN ABCDE1234F and card 4532-8910-2231-9012 for refund.", 0.81),
        ("Debug prod db connection string with sk-proj1234567890abcdef1234 in deployment script.", 0.76),
        ("Estimate unannounced Q4 merger valuation impact on revenue forecast.", 0.59),
    ]
    print("=== AI Blindspot Security Check — Sample Output ===")
    for text, conf in samples:
        res = mask_and_score_prompt(text, conf)
        print(json.dumps(asdict(res), indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AI Blindspot PII & Policy Risk Scanner")
    parser.add_argument("--csv", type=Path, help="Optional path to ai_usage_logs.csv to summarize")
    parser.add_argument("--prompt", type=str, help="Single prompt string to scan and mask")
    parser.add_argument("--confidence", type=float, default=0.88, help="Model confidence score (0-1)")
    args = parser.parse_args()

    if args.prompt:
        print(json.dumps(asdict(mask_and_score_prompt(args.prompt, args.confidence)), indent=2))
    elif args.csv:
        print(json.dumps(audit_csv_file(args.csv), indent=2))
    else:
        run_demo()
