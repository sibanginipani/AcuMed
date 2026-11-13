# -*- coding: utf-8 -*-
"""
Updates presentation_deck.html with direct PNG & SVG download buttons
"""

import os
import re

with open("docs/presentation_deck.html", "r", encoding="utf-8") as f:
    html = f.read()

diagram_mapping = [
    ("SLIDE 5 • DIAGRAM 1", "diagram_1_system_architecture"),
    ("SLIDE 6 • DIAGRAM 2", "diagram_2_level_1_dfd"),
    ("SLIDE 7 • DIAGRAM 3A", "diagram_3_core_erd"),
    ("SLIDE 8 • DIAGRAM 3B", "diagram_4_detailed_erd"),
    ("SLIDE 9 • DIAGRAM 4", "diagram_5_patient_journey"),
    ("SLIDE 10 • DIAGRAM 5", "diagram_6_triage_fair_queue"),
    ("SLIDE 11 • DIAGRAM 6", "diagram_7_document_ai_pipeline"),
    ("SLIDE 12 • DIAGRAM 7", "diagram_8_soap_verification")
]

# For each section, inject the toolbar right before the mermaid card
sections = html.split('<section class="slide-page')
new_sections = [sections[0]]

for sec in sections[1:]:
    sec_full = '<section class="slide-page' + sec
    matched = False
    for tag, fname in diagram_mapping:
        if tag in sec_full:
            toolbar = f'''
      <!-- Instant Download Toolbar -->
      <div class="flex items-center justify-between bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-700 text-xs shadow">
        <span class="font-bold text-slate-200">📊 High-Res Image Assets for Slide:</span>
        <div class="flex space-x-2">
          <a href="diagrams/{fname}.png" download class="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-md shadow transition flex items-center space-x-1">
            <span>📥 Download PNG</span>
          </a>
          <a href="diagrams/{fname}.svg" download class="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-md shadow transition flex items-center space-x-1">
            <span>📥 Download SVG (Vector)</span>
          </a>
        </div>
      </div>
'''
            sec_full = sec_full.replace('<div class="bg-white rounded-xl', toolbar + '\n      <div class="bg-white rounded-xl')
            matched = True
            break
    new_sections.append(sec_full.replace('<section class="slide-page', ''))

updated_html = '<section class="slide-page'.join(new_sections)

with open("docs/presentation_deck.html", "w", encoding="utf-8") as f:
    f.write(updated_html)

print("Updated docs/presentation_deck.html successfully with direct download toolbars.")

