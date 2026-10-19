import React, { useState } from 'react';
import { Language } from '../../types';
import { ArrowLeft, RotateCw, Check, AlertCircle } from 'lucide-react';

interface BodyRegionMapProps {
  language: Language;
  onSelectRegions: (regions: string[]) => void;
  onBack: () => void;
}

interface AnatomicalRegion {
  id: string;
  nameOdia: string;
  nameEnglish: string;
  view: 'FRONT' | 'BACK';
  category: 'HEAD_NECK' | 'CHEST' | 'ABDOMEN' | 'EXTREMITY' | 'BACK';
  isRedFlagAcuity?: boolean;
}

/**
 * 24-Region Anatomical Pain Locator (Screen 7)
 * 
 * Diagnostic & Clinical Intent:
 * Non-literate patients frequently cannot articulate complex medical terms like "substernal"
 * or "epigastric". A touchable anatomogram bridges the language gap.
 * 
 * Clinical Safety Rule:
 * If a patient taps "Left Chest" + "Left Arm/Jaw", AcuMed immediately flags acute radiation
 * of ischemic cardiac pain (Angina / Myocardial Infarction) rather than localized chest wall pain.
 */
export const BodyRegionMap: React.FC<BodyRegionMapProps> = ({
  language,
  onSelectRegions,
  onBack,
}) => {
  const [activeView, setActiveView] = useState<'FRONT' | 'BACK'>('FRONT');
  // Default selected: Left Chest and Left Arm for Token #42 (Ramesh Patel)
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['CHEST_LEFT', 'ARM_LEFT']);

  const regions: AnatomicalRegion[] = [
    // Front View Regions
    { id: 'HEAD_FOREHEAD', nameOdia: 'ମୁଣ୍ଡ / କପାଳ', nameEnglish: 'Head / Forehead', view: 'FRONT', category: 'HEAD_NECK' },
    { id: 'FACE_JAW', nameOdia: 'ମୁହଁ ଓ ବାମ ମାଢ଼ି', nameEnglish: 'Face / Left Jaw', view: 'FRONT', category: 'HEAD_NECK', isRedFlagAcuity: true },
    { id: 'NECK_THROAT', nameOdia: 'ବେକ ଓ ତଣ୍ଟି', nameEnglish: 'Neck / Throat', view: 'FRONT', category: 'HEAD_NECK' },
    { id: 'CHEST_LEFT', nameOdia: 'ବାମ ଛାତି (ହୃତପିଣ୍ଡ)', nameEnglish: 'Left Chest (Precordium)', view: 'FRONT', category: 'CHEST', isRedFlagAcuity: true },
    { id: 'CHEST_RIGHT', nameOdia: 'ଡାହାଣ ଛାତି', nameEnglish: 'Right Chest', view: 'FRONT', category: 'CHEST' },
    { id: 'ABDOMEN_UPPER', nameOdia: 'ଉପର ପେଟ (କଲିଜା/ଗ୍ୟାସ୍)', nameEnglish: 'Upper Abdomen (Epigastric)', view: 'FRONT', category: 'ABDOMEN' },
    { id: 'ABDOMEN_LOWER', nameOdia: 'ତଳ ପେଟ / ନାଭି', nameEnglish: 'Lower Abdomen / Umbilical', view: 'FRONT', category: 'ABDOMEN' },
    { id: 'PELVIS_GROIN', nameOdia: 'ଜଙ୍ଘ ଓ କଟି', nameEnglish: 'Pelvis / Groin', view: 'FRONT', category: 'ABDOMEN' },
    { id: 'SHOULDER_LEFT', nameOdia: 'ବାମ କାନ୍ଧ', nameEnglish: 'Left Shoulder', view: 'FRONT', category: 'EXTREMITY', isRedFlagAcuity: true },
    { id: 'ARM_LEFT', nameOdia: 'ବାମ ହାତ ଓ କଚଟି', nameEnglish: 'Left Arm & Forearm', view: 'FRONT', category: 'EXTREMITY', isRedFlagAcuity: true },
    { id: 'SHOULDER_RIGHT', nameOdia: 'ଡାହାଣ କାନ୍ଧ', nameEnglish: 'Right Shoulder', view: 'FRONT', category: 'EXTREMITY' },
    { id: 'ARM_RIGHT', nameOdia: 'ଡାହାଣ ହାତ', nameEnglish: 'Right Arm', view: 'FRONT', category: 'EXTREMITY' },
    { id: 'KNEE_LEFT', nameOdia: 'ବାମ ଆଣ୍ଠୁ', nameEnglish: 'Left Knee', view: 'FRONT', category: 'EXTREMITY' },
    { id: 'KNEE_RIGHT', nameOdia: 'ଡାହାଣ ଆଣ୍ଠୁ', nameEnglish: 'Right Knee', view: 'FRONT', category: 'EXTREMITY' },
    { id: 'FOOT_LEFT', nameOdia: 'ବାମ ପାଦ ଓ ଗୋଇଠି', nameEnglish: 'Left Foot & Ankle', view: 'FRONT', category: 'EXTREMITY' },
    { id: 'FOOT_RIGHT', nameOdia: 'ଡାହାଣ ପାଦ', nameEnglish: 'Right Foot & Ankle', view: 'FRONT', category: 'EXTREMITY' },

    // Back View Regions
    { id: 'BACK_UPPER', nameOdia: 'ଉପର ପିଠି / କାନ୍ଧପଟି', nameEnglish: 'Upper Back / Scapula', view: 'BACK', category: 'BACK' },
    { id: 'BACK_LOWER', nameOdia: 'ତଳ ପିଠି / ଅଣ୍ଟା', nameEnglish: 'Lower Back / Lumbar', view: 'BACK', category: 'BACK' },
    { id: 'SPINE_CERVICAL', nameOdia: 'ବେକ ପଛପଟ ହାଡ଼', nameEnglish: 'Cervical Spine', view: 'BACK', category: 'BACK' },
    { id: 'GLUTEAL', nameOdia: 'ନିତମ୍ବ', nameEnglish: 'Gluteal / Hip', view: 'BACK', category: 'BACK' },
    { id: 'CALF_LEFT', nameOdia: 'ବାମ ଗୋଡ଼ ପିଣ୍ଡୁଳା', nameEnglish: 'Left Calf', view: 'BACK', category: 'EXTREMITY' },
    { id: 'CALF_RIGHT', nameOdia: 'ଡାହାଣ ଗୋଡ଼ ପିଣ୍ଡୁଳା', nameEnglish: 'Right Calf', view: 'BACK', category: 'EXTREMITY' },
  ];

  const toggleRegion = (id: string) => {
    setSelectedRegions((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const currentRegions = regions.filter((r) => r.view === activeView);

  // Check if chest + arm are selected together for cardiac alert
  const hasCardiacPattern =
    selectedRegions.includes('CHEST_LEFT') &&
    (selectedRegions.includes('ARM_LEFT') || selectedRegions.includes('FACE_JAW') || selectedRegions.includes('SHOULDER_LEFT'));

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none overflow-y-auto">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-neutral-500">Step 7 of 10</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-heading font-bold text-white tracking-tight">
              କେଉଁଠାରେ ଯନ୍ତ୍ରଣା ହେଉଛି?
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Touch body regions where you feel pain or discomfort
            </p>
          </div>

          {/* Front / Back Flip Button */}
          <button
            type="button"
            onClick={() => setActiveView(activeView === 'FRONT' ? 'BACK' : 'FRONT')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold transition-colors"
          >
            <RotateCw size={14} />
            <span>{activeView === 'FRONT' ? 'ପଛପଟ (Back)' : 'ଆଗପଟ (Front)'}</span>
          </button>
        </div>
      </div>

      {/* Cardiac Radiation Alert if detected */}
      {hasCardiacPattern && (
        <div className="my-2 p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle size={16} className="text-red-400 shrink-0" />
          <span>
            <strong>Radiation Pattern Detected:</strong> Left chest pain radiating to arm/jaw is flagged for Acute Coronary Syndrome.
          </span>
        </div>
      )}

      {/* Interactive Anatomical Grid / Body Map Silhouette */}
      <div className="my-2 p-3 rounded-2xl bg-neutral-900/80 border border-neutral-800">
        <div className="flex items-center justify-between text-xs text-neutral-400 mb-2 px-1">
          <span className="font-semibold text-neutral-200">
            {activeView === 'FRONT' ? 'ଆଗ ପଟ (Anterior View)' : 'ପଛ ପଟ (Posterior View)'}
          </span>
          <span className="font-mono text-teal-400 text-[11px]">
            {selectedRegions.length} Regions Selected
          </span>
        </div>

        {/* Region Chips */}
        <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
          {currentRegions.map((region) => {
            const isSelected = selectedRegions.includes(region.id);
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => toggleRegion(region.id)}
                className={`p-3 rounded-xl border text-left transition-all active:scale-95 flex items-start justify-between gap-1.5 ${
                  isSelected
                    ? region.isRedFlagAcuity
                      ? 'bg-red-500/20 border-red-500/60 text-red-300 shadow-[0_0_12px_rgba(239,68,68,0.25)]'
                      : 'bg-teal-500/20 border-teal-400 text-teal-300 shadow-[0_0_12px_rgba(20,184,166,0.2)]'
                    : 'bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                }`}
              >
                <div>
                  <p className="text-xs font-heading font-bold leading-tight">
                    {region.nameOdia}
                  </p>
                  <p className="text-[10px] opacity-80 mt-0.5">
                    {region.nameEnglish}
                  </p>
                </div>
                {isSelected && (
                  <Check size={14} className={region.isRedFlagAcuity ? 'text-red-400' : 'text-teal-400'} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={() => onSelectRegions(selectedRegions)}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          ଯନ୍ତ୍ରଣାର ତୀବ୍ରତା ଦର୍ଶାନ୍ତୁ / Rate Pain Severity &rarr;
        </button>
      </div>
    </div>
  );
};

export default BodyRegionMap;
