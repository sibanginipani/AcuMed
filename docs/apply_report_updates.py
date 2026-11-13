# -*- coding: utf-8 -*-
"""
Applies humanized, comprehensive project report content to AcuMed_Report.docx.
Preserves all 10 images, all 13 tables, font styling, and document structure.
"""

import docx
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
import sys
import os

sys.path.append(r"AcuMed\docs")
import build_report_content as C

DOCX_IN = r"AcuMed\docs\AcuMed_Report_backup.docx"
TARGET_MAIN = r"AcuMed\docs\AcuMed_Report.docx"
TARGET_HUMANIZED = r"AcuMed\docs\AcuMed_Report_Humanized.docx"
TARGET_MODIFIED = r"AcuMed\docs\AcuMed_Report_Modified.docx"

def set_para(p, text, font_name="Times New Roman", size_pt=12, bold=None, italic=None):
    p.text = text
    for r in p.runs:
        r.font.name = font_name
        if size_pt:
            r.font.size = Pt(size_pt)
        if bold is not None:
            r.bold = bold
        if italic is not None:
            r.italic = italic

def update_table_1_functional_requirements(doc):
    """Adds FR13 and FR14 to Table 1 (Functional Requirements) if not already present."""
    tbl = doc.tables[1]
    existing_ids = [row.cells[0].text.strip() for row in tbl.rows]
    print("Table 1 existing IDs:", existing_ids)
    
    if "FR13" not in existing_ids:
        r13 = tbl.add_row()
        r13.cells[0].text = "FR13"
        r13.cells[1].text = "Insurance"
        r13.cells[2].text = (
            "Verify BSKY (Biju Swasthya Kalyan Yojana) and PM-JAY cashless card eligibility via automated "
            "card OCR, package balance validation, pre-authorization, and digital health pass generation."
        )
        for cell in r13.cells:
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.name = "Times New Roman"
                    r.font.size = Pt(10)
        print("Added FR13 to Table 1.")

    if "FR14" not in existing_ids:
        r14 = tbl.add_row()
        r14.cells[0].text = "FR14"
        r14.cells[1].text = "Upload Abort"
        r14.cells[2].text = (
            "Enforce client-side AbortController cancellation for all document scans and AI vision pipelines "
            "to prevent background network/memory leaks upon modal close or navigation exit."
        )
        for cell in r14.cells:
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.name = "Times New Roman"
                    r.font.size = Pt(10)
        print("Added FR14 to Table 1.")

def run_update():
    print("Loading input document:", DOCX_IN)
    doc = docx.Document(DOCX_IN)
    
    # 1. Update Abstract
    set_para(doc.paragraphs[42], C.ABSTRACT_P1, size_pt=11)
    set_para(doc.paragraphs[43], C.ABSTRACT_P2, size_pt=11)
    set_para(doc.paragraphs[44], C.ABSTRACT_P3, size_pt=11)
    set_para(
        doc.paragraphs[45],
        "Keywords: triage, clinical decision support, Manchester Triage System, fair queue, SOAP note, "
        "provenance, OCR, BSKY, PM-JAY, Odia, FHIR R4, ABDM, DPDP Act 2023, public healthcare.",
        size_pt=11,
        italic=True
    )
    print("Updated Abstract.")

    # 2. Update Chapter 1: Introduction (P117 to P168)
    # 1.1 Background
    set_para(doc.paragraphs[117], C.CH1_1_BACKGROUND[0])
    set_para(doc.paragraphs[118], C.CH1_1_BACKGROUND[1])
    set_para(doc.paragraphs[119], C.CH1_1_BACKGROUND[2])
    set_para(doc.paragraphs[120], C.CH1_1_BACKGROUND[3])
    set_para(doc.paragraphs[121], "") # cleared

    # 1.2 Problem Statement
    set_para(doc.paragraphs[123], C.CH1_2_PROBLEM_STATEMENT[0])
    set_para(doc.paragraphs[124], C.CH1_2_PROBLEM_STATEMENT[1])
    set_para(doc.paragraphs[125], "")
    set_para(doc.paragraphs[126], C.CH1_2_PROBLEM_STATEMENT[2])
    set_para(doc.paragraphs[127], "")
    set_para(doc.paragraphs[128], C.CH1_2_PROBLEM_STATEMENT[3])
    set_para(doc.paragraphs[129], "")
    set_para(doc.paragraphs[130], C.CH1_2_PROBLEM_STATEMENT[4])
    set_para(doc.paragraphs[131], "")
    set_para(doc.paragraphs[132], C.CH1_2_PROBLEM_STATEMENT[5])
    set_para(doc.paragraphs[133], "")
    set_para(doc.paragraphs[134], C.CH1_2_PROBLEM_STATEMENT[6])

    # 1.3 Objectives
    set_para(doc.paragraphs[136], C.CH1_3_OBJECTIVES[0])
    set_para(doc.paragraphs[137], C.CH1_3_OBJECTIVES[1])
    set_para(doc.paragraphs[138], "")
    set_para(doc.paragraphs[139], C.CH1_3_OBJECTIVES[2])
    set_para(doc.paragraphs[140], "")
    set_para(doc.paragraphs[141], C.CH1_3_OBJECTIVES[3])
    set_para(doc.paragraphs[142], "")
    set_para(doc.paragraphs[143], C.CH1_3_OBJECTIVES[4])
    set_para(doc.paragraphs[144], "")
    set_para(doc.paragraphs[145], C.CH1_3_OBJECTIVES[5])
    set_para(doc.paragraphs[146], "")
    set_para(doc.paragraphs[147], C.CH1_3_OBJECTIVES[6])
    set_para(doc.paragraphs[148], "")
    set_para(doc.paragraphs[149], C.CH1_3_OBJECTIVES[7])
    set_para(doc.paragraphs[150], C.CH1_3_OBJECTIVES[8])

    # 1.4 Scope and Limitations
    set_para(doc.paragraphs[152], C.CH1_4_SCOPE[0], bold=True)
    set_para(doc.paragraphs[153], C.CH1_4_SCOPE[1])
    set_para(doc.paragraphs[154], C.CH1_4_SCOPE[2])
    set_para(doc.paragraphs[155], C.CH1_4_SCOPE[3])
    set_para(doc.paragraphs[156], C.CH1_4_SCOPE[4])
    set_para(doc.paragraphs[157], C.CH1_4_SCOPE[5])
    set_para(doc.paragraphs[158], C.CH1_4_SCOPE[6])
    set_para(doc.paragraphs[159], C.CH1_4_SCOPE[7])
    set_para(doc.paragraphs[160], C.CH1_4_SCOPE[8])
    set_para(doc.paragraphs[161], C.CH1_4_SCOPE[9], bold=True)
    set_para(doc.paragraphs[162], C.CH1_4_SCOPE[10])
    set_para(doc.paragraphs[163], C.CH1_4_SCOPE[11])
    set_para(doc.paragraphs[164], C.CH1_4_SCOPE[12])
    set_para(doc.paragraphs[165], "")
    set_para(doc.paragraphs[166], "")
    set_para(doc.paragraphs[167], "")
    set_para(doc.paragraphs[168], "")
    print("Updated Chapter 1.")

    # 3. Update Chapter 2: Literature Review
    set_para(doc.paragraphs[171], C.CH2_1_HIS[0])
    set_para(doc.paragraphs[172], C.CH2_1_HIS[1])
    set_para(doc.paragraphs[173], C.CH2_1_HIS[2])
    set_para(doc.paragraphs[175], C.CH2_2_TRIAGE[0])
    set_para(doc.paragraphs[176], C.CH2_2_TRIAGE[1])
    set_para(doc.paragraphs[177], C.CH2_2_TRIAGE[2])
    set_para(doc.paragraphs[178], "")
    set_para(doc.paragraphs[180], C.CH2_3_AI_SCRIBES[0])
    set_para(doc.paragraphs[181], C.CH2_3_AI_SCRIBES[1])
    set_para(doc.paragraphs[182], C.CH2_3_AI_SCRIBES[2])
    set_para(doc.paragraphs[184], C.CH2_4_SPEECH_VISION[0])
    set_para(doc.paragraphs[185], C.CH2_4_SPEECH_VISION[1] + "\n\n" + C.CH2_4_SPEECH_VISION[2])
    set_para(doc.paragraphs[187], C.CH2_5_STANDARDS_SCHEMES[0])
    set_para(doc.paragraphs[188], C.CH2_5_STANDARDS_SCHEMES[1])
    set_para(doc.paragraphs[189], C.CH2_5_STANDARDS_SCHEMES[2])
    set_para(doc.paragraphs[191], C.CH2_6_GAPS[0])
    set_para(doc.paragraphs[194], C.CH2_6_GAPS[1])
    print("Updated Chapter 2.")

    # 4. Update Chapter 3: System Analysis and Design
    # 3.1 Principles
    set_para(doc.paragraphs[197], C.CH3_1_PRINCIPLES[0])
    set_para(doc.paragraphs[198], C.CH3_1_PRINCIPLES[1])
    set_para(doc.paragraphs[199], C.CH3_1_PRINCIPLES[2])
    set_para(doc.paragraphs[200], C.CH3_1_PRINCIPLES[3])
    set_para(doc.paragraphs[201], C.CH3_1_PRINCIPLES[4])
    set_para(doc.paragraphs[202], C.CH3_1_PRINCIPLES[5])
    set_para(doc.paragraphs[203], C.CH3_1_PRINCIPLES[6])
    set_para(doc.paragraphs[204], "")

    # 3.2 Requirements
    update_table_1_functional_requirements(doc)
    set_para(doc.paragraphs[210], C.CH3_2_REQUIREMENTS[2])
    set_para(doc.paragraphs[211], C.CH3_2_REQUIREMENTS[3])
    set_para(doc.paragraphs[212], C.CH3_2_REQUIREMENTS[4])
    set_para(doc.paragraphs[213], C.CH3_2_REQUIREMENTS[5])
    set_para(doc.paragraphs[214], C.CH3_2_REQUIREMENTS[6])
    set_para(doc.paragraphs[215], "")

    # 3.3 Architecture (P221 is Figure 3.1, P229 is Figure 3.2)
    set_para(doc.paragraphs[220], C.CH3_3_ARCHITECTURE[0])
    set_para(doc.paragraphs[223], C.CH3_3_ARCHITECTURE[1])
    set_para(doc.paragraphs[228], C.CH3_3_ARCHITECTURE[3])

    # 3.4 Patient Journey (P233 is Figure 3.3)
    set_para(doc.paragraphs[232], C.CH3_4_PATIENT_JOURNEY[0] + "\n\n" + C.CH3_4_PATIENT_JOURNEY[1])
    modal_text = "\n".join(C.CH3_4_PATIENT_JOURNEY[2:14])
    set_para(doc.paragraphs[235], modal_text)

    # 3.5 Triage Engine (P238 is Figure 3.4)
    set_para(doc.paragraphs[237], C.CH3_5_TRIAGE_ENGINE[0] + "\n\n" + C.CH3_5_TRIAGE_ENGINE[1])
    set_para(doc.paragraphs[243], C.CH3_5_TRIAGE_ENGINE[2])
    set_para(doc.paragraphs[244], "")

    # 3.6 Fair Queue (P249 is Figure 3.5)
    set_para(doc.paragraphs[246], C.CH3_6_FAIR_QUEUE[0])
    set_para(doc.paragraphs[248], C.CH3_6_FAIR_QUEUE[1] + "\n\n" + C.CH3_6_FAIR_QUEUE[2])
    set_para(doc.paragraphs[251], C.CH3_6_FAIR_QUEUE[3])

    # 3.7 SOAP Pipeline (P254 is Figure 3.6)
    set_para(doc.paragraphs[253], C.CH3_7_SOAP_PIPELINE[0] + "\n\n" + C.CH3_7_SOAP_PIPELINE[1] + "\n\n" + C.CH3_7_SOAP_PIPELINE[2])
    soap_rules = "\n".join(C.CH3_7_SOAP_PIPELINE[3:10])
    set_para(doc.paragraphs[258], soap_rules)

    # 3.8 Database & Audit (P261 is Figure 3.7, P265 is Figure 3.8)
    set_para(doc.paragraphs[260], C.CH3_8_DATABASE_LEDGER[0])
    set_para(doc.paragraphs[264], C.CH3_8_DATABASE_LEDGER[1] + "\n\n" + C.CH3_8_DATABASE_LEDGER[2] + "\n\n" + C.CH3_8_DATABASE_LEDGER[3])

    # 3.9 Specialized Modules
    set_para(doc.paragraphs[268], C.CH3_9_SPECIALIZED_MODULES[0], bold=True)
    set_para(doc.paragraphs[269], C.CH3_9_SPECIALIZED_MODULES[1])
    set_para(doc.paragraphs[270], C.CH3_9_SPECIALIZED_MODULES[2], bold=True)
    set_para(doc.paragraphs[271], C.CH3_9_SPECIALIZED_MODULES[3])
    set_para(doc.paragraphs[272], C.CH3_9_SPECIALIZED_MODULES[4], bold=True)
    set_para(doc.paragraphs[273], C.CH3_9_SPECIALIZED_MODULES[5])
    print("Updated Chapter 3.")

    # 5. Update Chapter 4: Implementation
    set_para(doc.paragraphs[276], C.CH4_1_APPROACH[0] + "\n\n" + C.CH4_1_APPROACH[1])
    set_para(doc.paragraphs[280], C.CH4_2_PATIENT_INTAKE[0])
    set_para(doc.paragraphs[281], C.CH4_2_PATIENT_INTAKE[1] + "\n\n" + C.CH4_2_PATIENT_INTAKE[2])
    set_para(doc.paragraphs[282], C.CH4_2_PATIENT_INTAKE[3] + "\n\n" + C.CH4_2_PATIENT_INTAKE[4])
    set_para(doc.paragraphs[284], C.CH4_3_TRIAGE_QUEUE[0] + "\n\n" + C.CH4_3_TRIAGE_QUEUE[1])
    set_para(doc.paragraphs[286], C.CH4_3_TRIAGE_QUEUE[2])
    set_para(doc.paragraphs[287], "")
    set_para(doc.paragraphs[288], "")
    set_para(doc.paragraphs[290], C.CH4_4_VOICE_DOCUMENT[0])
    set_para(doc.paragraphs[291], C.CH4_4_VOICE_DOCUMENT[1] + "\n\n" + C.CH4_4_VOICE_DOCUMENT[2] + "\n\n" + C.CH4_4_VOICE_DOCUMENT[3])
    set_para(doc.paragraphs[293], C.CH4_5_INSURANCE_PIPELINE[0] + "\n\n" + C.CH4_5_INSURANCE_PIPELINE[1])
    set_para(doc.paragraphs[294], C.CH4_6_SOAP_STUDIO[0] + "\n\n" + C.CH4_6_SOAP_STUDIO[1])
    set_para(doc.paragraphs[295], "")
    set_para(doc.paragraphs[297], C.CH4_7_AUDIT_SECURITY[0] + "\n\n" + C.CH4_7_AUDIT_SECURITY[1])
    set_para(doc.paragraphs[299], C.CH4_7_AUDIT_SECURITY[2])
    set_para(doc.paragraphs[301], C.CH4_7_AUDIT_SECURITY[3])
    set_para(doc.paragraphs[302], "")
    set_para(doc.paragraphs[303], "")
    print("Updated Chapter 4.")

    # 6. Update Chapter 5: Testing and Results (P312 is Figure 5.1, P324 is Figure 5.2)
    set_para(doc.paragraphs[306], C.CH5_1_STRATEGY[0])
    set_para(doc.paragraphs[307], C.CH5_1_STRATEGY[1])
    set_para(doc.paragraphs[309], C.CH5_2_AUTOMATED_SUITE[0])
    set_para(doc.paragraphs[314], C.CH5_2_AUTOMATED_SUITE[1])
    set_para(doc.paragraphs[316], C.CH5_3_CLINICAL_EVALUATION[0])
    set_para(doc.paragraphs[319], C.CH5_3_CLINICAL_EVALUATION[1])
    set_para(doc.paragraphs[320], "")
    set_para(doc.paragraphs[326], C.CH5_4_PERFORMANCE[0] + "\n\n" + C.CH5_4_PERFORMANCE[1])
    set_para(doc.paragraphs[328], C.CH5_5_DISCUSSION[0])
    set_para(doc.paragraphs[329], C.CH5_5_DISCUSSION[1])
    print("Updated Chapter 5.")

    # 7. Update Chapter 6: Conclusion
    set_para(doc.paragraphs[331], C.CH6_CONCLUSION[0])
    set_para(doc.paragraphs[332], C.CH6_CONCLUSION[1])
    set_para(doc.paragraphs[333], C.CH6_CONCLUSION[2])
    set_para(doc.paragraphs[334], "")
    print("Updated Chapter 6.")

    # 8. Update Chapter 7: Future Scope
    set_para(doc.paragraphs[336], C.CH7_FUTURE[1], bold=True)
    set_para(doc.paragraphs[337], C.CH7_FUTURE[2])
    set_para(doc.paragraphs[338], C.CH7_FUTURE[3], bold=True)
    set_para(doc.paragraphs[339], C.CH7_FUTURE[4])
    set_para(doc.paragraphs[340], C.CH7_FUTURE[5], bold=True)
    set_para(doc.paragraphs[341], C.CH7_FUTURE[6])
    set_para(doc.paragraphs[342], C.CH7_FUTURE[7], bold=True)
    set_para(doc.paragraphs[343], C.CH7_FUTURE[8])
    set_para(doc.paragraphs[344], C.CH7_FUTURE[9], bold=True)
    set_para(doc.paragraphs[345], C.CH7_FUTURE[10])
    set_para(doc.paragraphs[346], C.CH7_FUTURE[11], bold=True)
    set_para(doc.paragraphs[347], C.CH7_FUTURE[12])
    print("Updated Chapter 7.")

    # 1. Save directly to primary document AcuMed_Report.docx
    try:
        doc.save(TARGET_MAIN)
        print("Successfully saved updated report directly to:", TARGET_MAIN)
    except Exception as e:
        print("Notice: Could not write directly to", TARGET_MAIN, ":", e)

    # 2. Save to AcuMed_Report_Humanized.docx
    try:
        doc.save(TARGET_HUMANIZED)
        print("Successfully saved updated report to:", TARGET_HUMANIZED)
    except Exception as e:
        print("Notice: Could not write to", TARGET_HUMANIZED, ":", e)

    # 3. Save to AcuMed_Report_Modified.docx if unlocked
    try:
        doc.save(TARGET_MODIFIED)
        print("Successfully synchronized to:", TARGET_MODIFIED)
    except Exception as e:
        print("Notice: Word currently holds lock on", TARGET_MODIFIED, ":", e)

if __name__ == "__main__":
    run_update()
