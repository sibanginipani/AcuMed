"""
AcuMed Clinical Backend Service - Deterministic Triage Engine
File: app/engine/triage_scorer.py

Implements Manchester Triage System (MTS) & AcuMed Clinical Pilot Rules.
CRITICAL SAFETY RULE: Zero LLM / AI calls inside this module.
Every decision is 100% deterministic, traceable, and unit-testable.
"""

from typing import Dict, List, Optional, Tuple, Any


class TriageScorer:
    """
    Two-stage clinical triage evaluator:
    - Stage 1: Subjective symptoms, red-flags, and Wong-Baker pain score.
    - Stage 2: Objective nurse vital signs (SpO2, SBP/DBP, HR, RR, Temp, Glucose).
    """

    # MTS Acuity Tiers
    TIER_RED = "RED"         # Immediate resuscitation (0 min wait)
    TIER_ORANGE = "ORANGE"   # Very urgent (<= 10-15 min wait)
    TIER_YELLOW = "YELLOW"   # Urgent (<= 60 min wait)
    TIER_GREEN = "GREEN"     # Standard non-urgent OPD (<= 120 min wait)

    @classmethod
    def evaluate_stage1_symptoms(
        cls,
        chief_complaint: str,
        pain_score: int = 0,
        is_emergency: bool = False,
        emergency_rule: Optional[str] = None,
        duration: Optional[str] = None,
    ) -> Tuple[str, List[str]]:
        """
        Evaluates Stage-1 subjective red-flags and symptoms.
        Returns (acuity_tier, fired_rules_list).
        """
        fired_rules: List[str] = []
        complaint_lower = chief_complaint.lower()

        # 1. Direct Emergency Triage Trigger or Explicit Red-Flag Rule
        if is_emergency:
            rule_id = emergency_rule or "RF_EMERGENCY_DIRECT: Patient reported immediate life-threat"
            fired_rules.append(rule_id)
            return cls.TIER_RED, fired_rules

        # 2. Acute Coronary Syndrome (Heart Attack) Symptoms
        if any(term in complaint_lower for term in [
            "chest discomfort", "chest pain", "crushing", "heart", "radiating",
            "chest tightness", "tightness", "chest heaviness", "heaviness",
            "chest aching", "retrosternal",
        ]):
            if pain_score >= 8:
                fired_rules.append("RF_ACS_01: Severe acute chest discomfort with high pain intensity")
                return cls.TIER_RED, fired_rules
            elif pain_score >= 5:
                fired_rules.append("RF_ACS_02: Moderate chest discomfort requiring expedited evaluation")
                return cls.TIER_ORANGE, fired_rules
            else:
                fired_rules.append("RF_ACS_03: Mild chest discomfort")
                return cls.TIER_YELLOW, fired_rules

        # 3. Stroke Signs (FAST Criteria)
        if any(term in complaint_lower for term in [
            "stroke", "facial droop", "slurred speech", "speech slurring",
            "slurring", "numbness", "weakness", "hemiplegia", "acute confusion",
        ]):
            fired_rules.append("RF_STROKE_01: Acute focal neurological deficits")
            return cls.TIER_RED, fired_rules

        # 4. Severe Respiratory Distress
        if any(term in complaint_lower for term in ["shortness of breath", "trouble breathing", "wheezing", "breathlessness"]):
            if pain_score >= 7 or duration == "TODAY":
                fired_rules.append("RF_RESP_01: Acute onset respiratory compromise")
                return cls.TIER_RED, fired_rules
            else:
                fired_rules.append("RF_RESP_02: Persistent dyspnea requiring clinical priority")
                return cls.TIER_YELLOW, fired_rules

        # 5. Snakebite / Envenomation / Severe Poisoning
        if any(term in complaint_lower for term in ["snake", "viper", "bite", "poison", "toxin"]):
            fired_rules.append("RF_SNAKE_01: Suspected snakebite or acute envenomation")
            return cls.TIER_RED, fired_rules

        # 6. Unconscious / Collapse
        if any(term in complaint_lower for term in ["unconscious", "faint", "collapse", "syncope"]):
            fired_rules.append("RF_SYNCOPE_01: Loss of consciousness or sudden collapse")
            return cls.TIER_RED, fired_rules

        # 7. Maternal / Pregnancy Emergencies
        if any(term in complaint_lower for term in ["pregnancy", "maternal", "bleeding"]):
            if "bleeding" in complaint_lower or pain_score >= 6:
                fired_rules.append("RF_OB_01: Acute pregnancy hemorrhage or severe abdominal pain")
                return cls.TIER_RED, fired_rules
            fired_rules.append("RF_OB_02: Maternal consultation priority")
            return cls.TIER_YELLOW, fired_rules

        # 8. Wong-Baker Pain Score General Mapping
        if pain_score >= 8:
            fired_rules.append(f"RF_PAIN_VERY_SEVERE: Reported pain scale {pain_score}/10")
            return cls.TIER_ORANGE, fired_rules
        elif pain_score >= 5:
            fired_rules.append(f"RF_PAIN_MODERATE: Reported pain scale {pain_score}/10")
            return cls.TIER_YELLOW, fired_rules

        # Default Green Standard OPD Care
        fired_rules.append("STANDARD_OPD: Routine outpatient clinical care")
        return cls.TIER_GREEN, fired_rules

    @classmethod
    def evaluate_stage2_vitals(
        cls,
        base_tier: str,
        vitals: Dict[str, Any],
    ) -> Tuple[str, List[str]]:
        """
        Recalculates triage tier using objective nurse vitals measurements.
        Vitals can only maintain or ESCALATE acuity, never unsafely downgrade a red flag.
        """
        fired_rules: List[str] = []
        highest_tier = base_tier

        def escalate_to(target_tier: str, rule: str):
            nonlocal highest_tier
            tier_weights = {cls.TIER_GREEN: 1, cls.TIER_YELLOW: 2, cls.TIER_ORANGE: 3, cls.TIER_RED: 4}
            if tier_weights.get(target_tier, 1) > tier_weights.get(highest_tier, 1):
                highest_tier = target_tier
            fired_rules.append(rule)

        # 1. Oxygen Saturation (SpO2)
        spo2 = vitals.get("spo2_percent")
        if spo2 is not None:
            if spo2 < 90.0:
                escalate_to(cls.TIER_RED, f"VITAL_SPO2_CRITICAL: SpO2 {spo2}% < 90%")
            elif spo2 <= 93.0:
                escalate_to(cls.TIER_ORANGE, f"VITAL_SPO2_URGENT: SpO2 {spo2}% (90-93%)")
            elif spo2 <= 95.0:
                escalate_to(cls.TIER_YELLOW, f"VITAL_SPO2_SUBOPTIMAL: SpO2 {spo2}% (94-95%)")

        # 2. Systolic Blood Pressure (SBP)
        sbp = vitals.get("systolic_bp")
        if sbp is not None:
            if sbp >= 200 or sbp < 80:
                escalate_to(cls.TIER_RED, f"VITAL_BP_CRITICAL: SBP {sbp} mmHg")
            elif sbp >= 180 or sbp < 90:
                escalate_to(cls.TIER_ORANGE, f"VITAL_BP_URGENT: SBP {sbp} mmHg")
            elif sbp >= 140:
                escalate_to(cls.TIER_YELLOW, f"VITAL_BP_ELEVATED: SBP {sbp} mmHg")

        # 3. Heart Rate / Pulse (HR)
        hr = vitals.get("heart_rate_bpm")
        if hr is not None:
            if hr >= 130 or hr < 40:
                escalate_to(cls.TIER_RED, f"VITAL_HR_CRITICAL: Pulse {hr} BPM")
            elif hr >= 110 or hr < 50:
                escalate_to(cls.TIER_ORANGE, f"VITAL_HR_URGENT: Pulse {hr} BPM")

        # 4. Blood Glucose (GRBS)
        glucose = vitals.get("blood_glucose_mg_dl")
        if glucose is not None:
            if glucose < 50.0 or glucose >= 400.0:
                escalate_to(cls.TIER_RED, f"VITAL_GLUCOSE_CRITICAL: GRBS {glucose} mg/dL")
            elif glucose < 70.0 or glucose >= 250.0:
                escalate_to(cls.TIER_ORANGE, f"VITAL_GLUCOSE_URGENT: GRBS {glucose} mg/dL")

        # 5. Body Temperature
        temp = vitals.get("temp_celsius")
        if temp is not None:
            if temp >= 40.0 or temp < 35.0:
                escalate_to(cls.TIER_ORANGE, f"VITAL_TEMP_EXTREME: Core temp {temp}°C")
            elif temp >= 38.3:
                escalate_to(cls.TIER_YELLOW, f"VITAL_TEMP_FEVER: High temp {temp}°C")

        return highest_tier, fired_rules

