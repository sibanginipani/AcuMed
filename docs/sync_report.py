# -*- coding: utf-8 -*-
import shutil
import sys
import os

src = r"AcuMed\docs\AcuMed_Report_Modified.docx"
dst = r"AcuMed\docs\AcuMed_Report.docx"

if not os.path.exists(src):
    print("Source modified file does not exist:", src)
    sys.exit(1)

try:
    shutil.copyfile(src, dst)
    print("Successfully synchronized AcuMed_Report_Modified.docx -> AcuMed_Report.docx!")
except Exception as e:
    print("Could not overwrite AcuMed_Report.docx (file is locked by Word):", e)
    print("Please close Microsoft Word and run this script again: python AcuMed/docs/sync_report.py")

