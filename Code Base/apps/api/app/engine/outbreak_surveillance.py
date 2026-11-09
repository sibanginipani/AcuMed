"""
AcuMed Clinical Backend Service - Syndromic Outbreak Surveillance Engine
File: app/engine/outbreak_surveillance.py

Features:
- Algorithmic disease cluster & outbreak surveillance for District Hospital Kendrapara
- Covers all 9 administrative blocks of Kendrapara district
- Detects syndromic surges in:
  * Acute Diarrheal Disease (ADD) / Cholera
  * Acute Febrile Illness (AFI) / Dengue / Malaria
  * Acute Respiratory Infection (ARI) / Influenza
  * Acute Encephalitis Syndrome (AES)
- Evaluates spatial-temporal clustering against baseline thresholds
- Deterministic, zero-hallucination statistical screening
"""

from datetime import datetime, timezone
import re
from typing import Any, Dict, List, Optional

# ==============================================================================
# Kendrapara District Administrative Blocks & Pin Codes
# ==============================================================================
KENDRAPARA_BLOCKS = {
    "754211": {"name": "Kendrapara Sadar", "phc_count": 6, "baseline_daily_cases": 12},
    "754213": {"name": "Marshaghai", "phc_count": 5, "baseline_daily_cases": 8},
    "754215": {"name": "Pattamundai", "phc_count": 7, "baseline_daily_cases": 10},
    "754208": {"name": "Derabish", "phc_count": 4, "baseline_daily_cases": 6},
    "754224": {"name": "Mahakalapada", "phc_count": 6, "baseline_daily_cases": 7},
    "754225": {"name": "Rajnagar", "phc_count": 5, "baseline_daily_cases": 5},
    "754219": {"name": "Aul", "phc_count": 5, "baseline_daily_cases": 6},
    "754221": {"name": "Garadpur", "phc_count": 4, "baseline_daily_cases": 5},
    "754227": {"name": "Rajkanika", "phc_count": 6, "baseline_daily_cases": 7},
}

DEFAULT_BLOCK = {"name": "Kendrapara Sadar", "phc_count": 6, "baseline_daily_cases": 12}

# ==============================================================================
# Syndromic Surveillance Syndrome Definitions & Keywords
# ==============================================================================
SYNDROME_DEFINITIONS = {
    "ADD": {
        "code": "ADD",
        "name": "Acute Diarrheal Disease / Cholera Alert",
        "keywords": [
            "diarrhea", "diarrhoea", "loose stool", "vomiting", "watery stool",
            "cholera", "rice water", "dehydration", "jhada", "banti"
        ],
        "alert_threshold": 3,
        "critical_threshold": 5,
        "action_plan": "Deploy District Rapid Response Water Testing Team. Mobilize IV Ringer Lactate & ORS depots to block CHC.",
        "icd10": "A09",
    },
    "AFI": {
        "code": "AFI",
        "name": "Acute Febrile Illness / Vector-Borne Surge",
        "keywords": [
            "high fever", "fever", "chills", "rigors", "dengue", "malaria",
            "joint pain", "thrombocytopenia", "petechiae", "jwara"
        ],
        "alert_threshold": 4,
        "critical_threshold": 7,
        "action_plan": "Initiate vector fogging and indoor residual spraying. Deploy NS1 Dengue & Malaria RDT kits.",
        "icd10": "A90 / B54",
    },
    "ARI": {
        "code": "ARI",
        "name": "Acute Respiratory Infection / SARI Cluster",
        "keywords": [
            "breathlessness", "severe cough", "stridor", "wheeze", "pneumonia",
            "hypoxia", "respiratory distress", "kasha", "swasa"
        ],
        "alert_threshold": 5,
        "critical_threshold": 8,
        "action_plan": "Stock pediatric oxygen concentrators and bronchodilators. Alert Isolation Ward 2.",
        "icd10": "J22",
    },
    "AES": {
        "code": "AES",
        "name": "Acute Encephalitis Syndrome Protocol",
        "keywords": [
            "altered sensorium", "seizure", "convulsion", "neck stiffness",
            "loss of consciousness", "coma"
        ],
        "alert_threshold": 2,
        "critical_threshold": 3,
        "action_plan": "Immediate ICU notification. Lumbar puncture kit preparation and mannitol standby.",
        "icd10": "G04.9",
    },
}

# In-memory storage for simulated cluster cases (for demo & exam evaluation)
_SIMULATED_CLUSTER_EVENTS: List[Dict[str, Any]] = []


def map_pincode_to_block(pincode: Optional[str]) -> Dict[str, Any]:
    """Resolves an Odisha PIN code to a Kendrapara administrative block."""
    if not pincode:
        return DEFAULT_BLOCK
    pin_clean = str(pincode).strip()
    return KENDRAPARA_BLOCKS.get(pin_clean, DEFAULT_BLOCK)


def classify_syndrome(text: str) -> Optional[str]:
    """Identifies syndromic pattern from chief complaint or clinical facts text."""
    clean_text = text.lower()
    for code, defn in SYNDROME_DEFINITIONS.items():
        for kw in defn["keywords"]:
            if re.search(r"\b" + re.escape(kw) + r"\b", clean_text):
                return code
    return None


def add_simulated_cluster(
    syndrome_code: str = "ADD",
    block_pincode: str = "754213",
    case_count: int = 5,
) -> List[Dict[str, Any]]:
    """Injects synthetic cluster cases for live outbreak detection demonstration."""
    global _SIMULATED_CLUSTER_EVENTS
    now = datetime.now(timezone.utc)
    block_info = map_pincode_to_block(block_pincode)

    event = {
        "id": f"sim-event-{len(_SIMULATED_CLUSTER_EVENTS) + 1}",
        "syndrome_code": syndrome_code,
        "pin_code": block_pincode,
        "block_name": block_info["name"],
        "cases_added": case_count,
        "created_at": now.isoformat(),
    }
    _SIMULATED_CLUSTER_EVENTS.append(event)
    return _SIMULATED_CLUSTER_EVENTS


def reset_simulated_clusters() -> None:
    """Clears simulated cluster events back to baseline."""
    global _SIMULATED_CLUSTER_EVENTS
    _SIMULATED_CLUSTER_EVENTS = []


def detect_outbreak_clusters(
    recent_encounters: List[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Analyzes recent patient intakes and detects abnormal geographic syndromic clusters.
    Combines real OPD intake complaints with any active simulated events.
    """
    # 1. Aggregate cases by (block_name, syndrome_code)
    cluster_counts: Dict[str, Dict[str, int]] = {
        block["name"]: {s_code: 0 for s_code in SYNDROME_DEFINITIONS}
        for block in KENDRAPARA_BLOCKS.values()
    }

    # Process real encounter records
    for enc in recent_encounters:
        complaint = enc.get("chief_complaint") or enc.get("chief_complaint_summary") or ""
        pincode = enc.get("pin_code") or "754211"
        block = map_pincode_to_block(pincode)
        syndrome = classify_syndrome(complaint)
        if syndrome and block["name"] in cluster_counts:
            cluster_counts[block["name"]][syndrome] += 1

    # Add simulated cluster events
    for sim in _SIMULATED_CLUSTER_EVENTS:
        b_name = sim["block_name"]
        s_code = sim["syndrome_code"]
        if b_name in cluster_counts and s_code in cluster_counts[b_name]:
            cluster_counts[b_name][s_code] += sim["cases_added"]

    # 2. Evaluate thresholds and raise alerts
    active_alerts: List[Dict[str, Any]] = []

    for block_name, syndromes in cluster_counts.items():
        for s_code, count in syndromes.items():
            defn = SYNDROME_DEFINITIONS[s_code]
            if count >= defn["alert_threshold"]:
                is_critical = count >= defn["critical_threshold"]
                alert_obj = {
                    "alert_id": f"ALERT-{s_code}-{block_name[:4].upper()}-{count}",
                    "syndrome_code": s_code,
                    "syndrome_name": defn["name"],
                    "block_name": block_name,
                    "case_count": count,
                    "threshold": defn["alert_threshold"],
                    "risk_level": "CRITICAL" if is_critical else "WARNING",
                    "action_plan": defn["action_plan"],
                    "icd10": defn["icd10"],
                    "detected_at": datetime.now(timezone.utc).isoformat(),
                }
                active_alerts.append(alert_obj)

    # Sort alerts: CRITICAL first, then by case count descending
    active_alerts.sort(key=lambda a: (0 if a["risk_level"] == "CRITICAL" else 1, -a["case_count"]))

    # 3. Build overall block status map
    block_summaries = []
    for pin, info in KENDRAPARA_BLOCKS.items():
        b_name = info["name"]
        total_syndromic_cases = sum(cluster_counts[b_name].values())
        b_alerts = [a for a in active_alerts if a["block_name"] == b_name]
        status = "CRITICAL" if any(a["risk_level"] == "CRITICAL" for a in b_alerts) else (
            "WARNING" if b_alerts else "NORMAL"
        )
        block_summaries.append({
            "pin_code": pin,
            "block_name": b_name,
            "status": status,
            "total_cases": total_syndromic_cases,
            "alerts_count": len(b_alerts),
            "phc_count": info["phc_count"],
        })

    return {
        "status": "SURVEILLANCE_ACTIVE",
        "has_active_outbreak": len(active_alerts) > 0,
        "critical_alerts_count": sum(1 for a in active_alerts if a["risk_level"] == "CRITICAL"),
        "total_alerts_count": len(active_alerts),
        "alerts": active_alerts,
        "blocks": block_summaries,
        "simulated_events_active": len(_SIMULATED_CLUSTER_EVENTS),
    }

