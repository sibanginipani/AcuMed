import React, { useState } from 'react';
import { Language, TRANSLATIONS } from '../../data/translations';
import { ArrowLeft, RotateCw, Check, AlertCircle, ArrowRight } from 'lucide-react';

interface BodyRegionMapProps {
  language: Language;
  onSelectRegions: (regions: string[]) => void;
  onBack: () => void;
}

interface AnatomicalRegionDef {
  id: string;
  view: 'FRONT' | 'BACK';
  category: 'HEAD_NECK' | 'CHEST' | 'ABDOMEN' | 'EXTREMITY' | 'BACK';
  isRedFlagAcuity?: boolean;
}

const REGION_DEFINITIONS: AnatomicalRegionDef[] = [
  // Front View Regions
  { id: 'HEAD_FOREHEAD', view: 'FRONT', category: 'HEAD_NECK' },
  { id: 'FACE_JAW', view: 'FRONT', category: 'HEAD_NECK', isRedFlagAcuity: true },
  { id: 'NECK_THROAT', view: 'FRONT', category: 'HEAD_NECK' },
  { id: 'CHEST_LEFT', view: 'FRONT', category: 'CHEST', isRedFlagAcuity: true },
  { id: 'CHEST_RIGHT', view: 'FRONT', category: 'CHEST' },
  { id: 'ABDOMEN_UPPER', view: 'FRONT', category: 'ABDOMEN' },
  { id: 'ABDOMEN_LOWER', view: 'FRONT', category: 'ABDOMEN' },
  { id: 'PELVIS_GROIN', view: 'FRONT', category: 'ABDOMEN' },
  { id: 'SHOULDER_LEFT', view: 'FRONT', category: 'EXTREMITY', isRedFlagAcuity: true },
  { id: 'ARM_LEFT', view: 'FRONT', category: 'EXTREMITY', isRedFlagAcuity: true },
  { id: 'SHOULDER_RIGHT', view: 'FRONT', category: 'EXTREMITY' },
  { id: 'ARM_RIGHT', view: 'FRONT', category: 'EXTREMITY' },
  { id: 'KNEE_LEFT', view: 'FRONT', category: 'EXTREMITY' },
  { id: 'KNEE_RIGHT', view: 'FRONT', category: 'EXTREMITY' },
  { id: 'FOOT_LEFT', view: 'FRONT', category: 'EXTREMITY' },
  { id: 'FOOT_RIGHT', view: 'FRONT', category: 'EXTREMITY' },

  // Back View Regions
  { id: 'BACK_UPPER', view: 'BACK', category: 'BACK' },
  { id: 'BACK_LOWER', view: 'BACK', category: 'BACK' },
  { id: 'SPINE_CERVICAL', view: 'BACK', category: 'BACK' },
  { id: 'GLUTEAL', view: 'BACK', category: 'BACK' },
  { id: 'CALF_LEFT', view: 'BACK', category: 'EXTREMITY' },
  { id: 'CALF_RIGHT', view: 'BACK', category: 'EXTREMITY' },
];

/**
 * 24-Region Anatomical Pain Locator (Screen 7) - Responsive Civic Layout
 */
export const BodyRegionMap: React.FC<BodyRegionMapProps> = ({
  language,
  onSelectRegions,
  onBack,
}) => {
  const t = TRANSLATIONS[language];
  const [activeView, setActiveView] = useState<'FRONT' | 'BACK'>('FRONT');
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['CHEST_LEFT', 'ARM_LEFT']);

  const toggleRegion = (id: string) => {
    setSelectedRegions((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const currentRegions = REGION_DEFINITIONS.filter((r) => r.view === activeView);

  const hasCardiacPattern =
    selectedRegions.includes('CHEST_LEFT') &&
    (selectedRegions.includes('ARM_LEFT') || selectedRegions.includes('FACE_JAW') || selectedRegions.includes('SHOULDER_LEFT'));

  return (
    <div className="flex flex-col justify-between select-none max-w-5xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <span className="text-xs sm:text-sm font-bold text-slate-500 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200">
            {t.common.step} 7 {t.common.of} 12
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
              {t.bodyMap.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              {t.bodyMap.subtitle}
            </p>
          </div>

          {/* Front / Back Flip Button */}
          <button
            type="button"
            onClick={() => setActiveView(activeView === 'FRONT' ? 'BACK' : 'FRONT')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs sm:text-sm font-bold transition-all shadow-xs self-start sm:self-auto shrink-0"
          >
            <RotateCw size={16} />
            <span>{activeView === 'FRONT' ? t.bodyMap.back : t.bodyMap.front}</span>
          </button>
        </div>
      </div>

      {/* Cardiac Radiation Alert if detected */}
      {hasCardiacPattern && (
        <div className="p-4 rounded-3xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm flex items-start gap-3 shadow-xs">
          <AlertCircle size={22} className="text-amber-700 shrink-0 mt-0.5" />
          <span className="font-semibold leading-relaxed">
            {t.bodyMap.cardiacAlert}
          </span>
        </div>
      )}

      {/* Interactive Anatomical Grid */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
          <span className="font-bold text-slate-900">
            {activeView === 'FRONT' ? t.bodyMap.front : t.bodyMap.back}
          </span>
          <span className="font-bold text-teal-800 bg-white px-3 py-1 rounded-full border border-teal-200 shadow-xs">
            {selectedRegions.length} {t.bodyMap.selectedCount}
          </span>
        </div>

        {/* Region Chips: 4 Columns on Desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {currentRegions.map((region) => {
            const isSelected = selectedRegions.includes(region.id);
            const localizedName = t.bodyMap.regions[region.id] || region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => toggleRegion(region.id)}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all active:scale-[0.98] flex items-center justify-between gap-2 min-h-[58px] ${
                  isSelected
                    ? region.isRedFlagAcuity
                      ? 'bg-red-50 border-red-500 text-red-950 font-bold shadow-xs'
                      : 'bg-teal-50 border-teal-600 text-teal-950 font-bold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <p className="text-xs sm:text-sm font-semibold leading-snug">
                  {localizedName}
                </p>
                {isSelected && (
                  <span className={`p-1 rounded-full text-white shrink-0 ${region.isRedFlagAcuity ? 'bg-red-600' : 'bg-teal-600'}`}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => onSelectRegions(selectedRegions)}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 transition-all flex items-center justify-center gap-2.5"
        >
          <span>{t.bodyMap.continueBtn}</span>
          <ArrowRight size={22} />
        </button>
      </div>
    </div>
  );
};

export default BodyRegionMap;
