import React, { useState } from 'react';
import { Language } from '../../types';
import { I18N_STRINGS } from '../../data/mockData';
import { User, Users, Baby, HeartHandshake, ArrowLeft, CheckCircle } from 'lucide-react';

interface VisitProxyProps {
  language: Language;
  onSelect: (isProxy: boolean, proxyRelation?: string) => void;
  onBack: () => void;
}

/**
 * Visit Proxy Screen (Screen 3)
 * 
 * Clinical & Legal Purpose:
 * In Indian public district hospitals, over 40% of kiosk interactions are conducted by family
 * members on behalf of an ailing elder or young child.
 * 
 * Medical and safety algorithms must know whether symptoms are reported firsthand or secondhand:
 * 1. Pediatric encounters automatically route to pediatric emergency thresholds.
 * 2. Secondhand symptom reports carry lower epistemic certainty, requiring nurse bedside confirmation.
 */
export const VisitProxy: React.FC<VisitProxyProps> = ({
  language,
  onSelect,
  onBack,
}) => {
  const strings = I18N_STRINGS[language];
  const [selectedProxy, setSelectedProxy] = useState<boolean | null>(null);
  const [proxyRelation, setProxyRelation] = useState<string>('CHILD');

  const relations = [
    { id: 'CHILD', label: 'My Child / ଶିଶୁ', icon: Baby, description: 'Pediatric dosing protocols active' },
    { id: 'PARENT', label: 'Elderly Parent / ବାପା-ମା', icon: HeartHandshake, description: 'Senior citizen priority screening' },
    { id: 'SPOUSE', label: 'Spouse / ଜୀବନସାଥୀ', icon: Users, description: 'Family member escort' },
    { id: 'OTHER', label: 'Other Relative / Patient Escort', icon: User, description: 'Guardian or neighbor' },
  ];

  const handleContinue = () => {
    if (selectedProxy === false) {
      onSelect(false);
    } else if (selectedProxy === true) {
      onSelect(true, proxyRelation);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-md mx-auto p-6 justify-between select-none">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs font-mono text-neutral-500">Step 3 of 10</span>
        </div>

        <h2 className="text-xl font-heading font-bold text-white tracking-tight">
          {strings.whoIsThisFor}
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          କାହା ପାଇଁ ଡାକ୍ତରୀ ପରାମର୍ଶ ନିଆଯାଉଛି? • Select patient recipient
        </p>
      </div>

      {/* Main Selection Cards */}
      <div className="space-y-4 my-auto py-2">
        {/* For Myself */}
        <div
          onClick={() => setSelectedProxy(false)}
          className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 active:scale-[0.98] ${
            selectedProxy === false
              ? 'bg-teal-950/40 border-teal-500 shadow-[0_0_20px_rgba(20,184,166,0.25)]'
              : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`p-3.5 rounded-xl ${selectedProxy === false ? 'bg-teal-500 text-neutral-950' : 'bg-neutral-800 text-neutral-300'}`}>
              <User size={28} />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-heading font-bold text-white">
                {strings.forMyself}
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                ମୁଁ ନିଜେ ଡାକ୍ତରଙ୍କୁ ଦେଖାଇବାକୁ ଆସିଛି • Patient is present
              </p>
            </div>
            {selectedProxy === false && (
              <CheckCircle size={22} className="text-teal-400 shrink-0" />
            )}
          </div>
        </div>

        {/* For Someone Else */}
        <div
          onClick={() => setSelectedProxy(true)}
          className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 active:scale-[0.98] ${
            selectedProxy === true
              ? 'bg-teal-950/40 border-teal-500 shadow-[0_0_20px_rgba(20,184,166,0.25)]'
              : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`p-3.5 rounded-xl ${selectedProxy === true ? 'bg-teal-500 text-neutral-950' : 'bg-neutral-800 text-neutral-300'}`}>
              <Users size={28} />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-heading font-bold text-white">
                {strings.forOther}
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                ପରିବାର ସଦସ୍ୟ ବା ଶିଶୁ ପାଇଁ • Accompanying family or dependent
              </p>
            </div>
            {selectedProxy === true && (
              <CheckCircle size={22} className="text-teal-400 shrink-0" />
            )}
          </div>
        </div>

        {/* Proxy Sub-options if 'For Someone Else' is picked */}
        {selectedProxy === true && (
          <div className="mt-4 p-3 rounded-2xl bg-neutral-900/90 border border-teal-500/30 space-y-2 animate-fadeIn">
            <p className="text-xs font-semibold text-teal-300 px-1">
              ରୋଗୀଙ୍କ ସହିତ ଆପଣଙ୍କ ସମ୍ପର୍କ କ’ଣ? / Relationship:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {relations.map((rel) => {
                const Icon = rel.icon;
                const isRelSelected = proxyRelation === rel.id;
                return (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => setProxyRelation(rel.id)}
                    className={`p-2.5 rounded-xl border text-left transition-colors flex flex-col gap-1 ${
                      isRelSelected
                        ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                        : 'bg-neutral-950/50 border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon size={16} />
                      <span className="text-xs font-bold">{rel.label}</span>
                    </div>
                    <span className="text-[10px] text-neutral-500">{rel.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer Next Button */}
      <div className="pb-4">
        <button
          type="button"
          disabled={selectedProxy === null}
          onClick={handleContinue}
          className={`w-full py-4 rounded-2xl font-heading font-bold text-base transition-all duration-200 ${
            selectedProxy !== null
              ? 'bg-gradient-to-r from-teal-500 to-emerald-400 text-neutral-950 shadow-[0_8px_25px_rgba(20,184,166,0.35)] active:scale-[0.98]'
              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
          }`}
        >
          {selectedProxy === null ? 'Select an option' : 'ଆଗକୁ ଯାଆନ୍ତୁ / Continue &rarr;'}
        </button>
      </div>
    </div>
  );
};

export default VisitProxy;
