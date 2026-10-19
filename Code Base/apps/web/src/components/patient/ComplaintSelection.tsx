import React, { useState } from 'react';
import { Language } from '../../types';
import { 
  Thermometer, 
  Activity, 
  Wind, 
  AlertCircle, 
  Sparkles, 
  Bandage, 
  Stethoscope, 
  ArrowLeft, 
  Check 
} from 'lucide-react';

interface ComplaintSelectionProps {
  language: Language;
  onSelectComplaint: (category: string, durationDays: number) => void;
  onBack: () => void;
}

/**
 * Complaint Category Selection Screen (Screen 6)
 * 
 * Clinical Triage Context:
 * Categorizes chief complaints into organ systems / syndromes to guide subsequent
 * targeted questions (e.g. Body pain routes to Anatomogram; Cough routes to respiratory checks).
 */
export const ComplaintSelection: React.FC<ComplaintSelectionProps> = ({
  language,
  onSelectComplaint,
  onBack,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('PAIN');
  const [durationDays, setDurationDays] = useState<number>(2);

  const categories = [
    {
      id: 'PAIN',
      nameOdia: 'ଛାତି ବା ଶରୀର ଯନ୍ତ୍ରଣା',
      nameEnglish: 'Chest or Body Pain',
      icon: Activity,
      desc: 'Severe or dull aching pain',
    },
    {
      id: 'FEVER',
      nameOdia: 'ଜ୍ୱର ଓ କମ୍ପନ',
      nameEnglish: 'Fever & Chills',
      icon: Thermometer,
      desc: 'High temperature, shivering',
    },
    {
      id: 'RESPIRATORY',
      nameOdia: 'କାଶ ଓ ନିଶ୍ୱାସ କଷ୍ଟ',
      nameEnglish: 'Cough & Breathing Issue',
      icon: Wind,
      desc: 'Phlegm, wheezing, breathless',
    },
    {
      id: 'GASTRO',
      nameOdia: 'ପେଟ କାମୁଡ଼ା ଓ ବାନ୍ତି',
      nameEnglish: 'Stomach Ache & Vomiting',
      icon: AlertCircle,
      desc: 'Abdominal cramps, diarrhea',
    },
    {
      id: 'SKIN',
      nameOdia: 'ଚର୍ମ କୁଣ୍ଡାଇ ଓ ଘା’',
      nameEnglish: 'Skin Itching or Rash',
      icon: Sparkles,
      desc: 'Allergic rashes, boils, spots',
    },
    {
      id: 'TRAUMA',
      nameOdia: 'ଆଘାତ ବା ଖଣ୍ଡିଆ',
      nameEnglish: 'Injury, Fall or Cut',
      icon: Bandage,
      desc: 'Sprains, cuts, minor falls',
    },
    {
      id: 'GENERAL',
      nameOdia: 'ନିୟମିତ ଚେକଅପ୍ ଓ ପୁରୁଣା ଔଷଧ',
      nameEnglish: 'Routine Follow-up / Refill',
      icon: Stethoscope,
      desc: 'Prescription refill, BP check',
    },
  ];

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
          <span className="text-xs font-mono text-neutral-500">Step 6 of 10</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          ମୁଖ୍ୟ ସମସ୍ୟା ବାଛନ୍ତୁ (Chief Complaint)
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          ଆପଣଙ୍କର କେଉଁ ସମସ୍ୟା ପାଇଁ ଆଜି ଡାକ୍ତରଙ୍କୁ ଦେଖାଉଛନ୍ତି? • Primary Reason for Visit
        </p>
      </div>

      {/* Grid of Complaints */}
      <div className="grid grid-cols-2 gap-2.5 my-3">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all duration-200 active:scale-[0.98] flex flex-col justify-between ${
                isSelected
                  ? 'bg-teal-950/40 border-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.25)] text-teal-300'
                  : 'bg-neutral-900/70 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className={`p-2 rounded-xl ${isSelected ? 'bg-teal-500 text-neutral-950' : 'bg-neutral-800 text-neutral-300'}`}>
                  <Icon size={18} />
                </div>
                {isSelected && <Check size={16} className="text-teal-400 font-bold" />}
              </div>
              <div>
                <p className="text-xs font-heading font-bold text-white leading-tight">
                  {cat.nameOdia}
                </p>
                <p className="text-[10px] text-neutral-400 mt-0.5 font-medium">
                  {cat.nameEnglish}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Duration Slider: How many days? */}
      <div className="p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 mb-2">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-neutral-300">
            କେତେ ଦିନ ଧରି ଏହି ସମସ୍ୟା ଅଛି? (Duration)
          </span>
          <span className="text-sm font-bold text-teal-400 font-mono">
            {durationDays} {durationDays === 1 ? 'Day' : 'Days'} ({durationDays === 2 ? 'ଦୁଇ ଦିନ' : `${durationDays} ଦିନ`})
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={30}
          value={durationDays}
          onChange={(e) => setDurationDays(parseInt(e.target.value, 10))}
          className="w-full accent-teal-400 bg-neutral-800 h-2 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-neutral-500 mt-1 font-mono">
          <span>Today (1)</span>
          <span>3 Days</span>
          <span>1 Week</span>
          <span>2 Weeks</span>
          <span>1 Month+</span>
        </div>
      </div>

      {/* Next Button */}
      <div className="pt-2 pb-2">
        <button
          type="button"
          onClick={() => onSelectComplaint(selectedCategory, durationDays)}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-neutral-950 font-heading font-bold text-base shadow-[0_8px_25px_rgba(20,184,166,0.35)] transition-all duration-200 active:scale-[0.98]"
        >
          ଆଗକୁ ଯାଆନ୍ତୁ / Locate on Body Map &rarr;
        </button>
      </div>
    </div>
  );
};

export default ComplaintSelection;
