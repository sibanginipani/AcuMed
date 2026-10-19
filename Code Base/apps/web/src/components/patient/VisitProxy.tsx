import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { User, Users, Baby, HeartHandshake, ArrowLeft, CheckCircle2, ArrowRight } from 'lucide-react';

interface VisitProxyProps {
  language: Language;
  onSelect: (isProxy: boolean, proxyRelation?: string) => void;
  onBack: () => void;
}

/**
 * Screen 3: Visit Proxy Selection (Responsive Civic Layout)
 */
export const VisitProxy: React.FC<VisitProxyProps> = ({
  language,
  onSelect,
  onBack,
}) => {
  const t = TRANSLATIONS[language].proxy;
  const common = TRANSLATIONS[language].common;
  const [selectedProxy, setSelectedProxy] = useState<boolean | null>(null);
  const [proxyRelation, setProxyRelation] = useState<string>('CHILD');

  const relations = [
    { id: 'CHILD', label: t.child, sub: t.childSub, icon: Baby },
    { id: 'PARENT', label: t.parent, sub: t.parentSub, icon: HeartHandshake },
    { id: 'SPOUSE', label: t.spouse, sub: t.spouseSub, icon: Users },
    { id: 'OTHER', label: t.other, sub: t.otherSub, icon: User },
  ];

  const handleContinue = () => {
    if (selectedProxy === false) {
      onSelect(false);
    } else if (selectedProxy === true) {
      onSelect(true, proxyRelation);
    }
  };

  return (
    <div className="flex flex-col justify-between select-none max-w-4xl mx-auto p-4 sm:p-6 md:p-8 space-y-6">
      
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
            {common.step} 3 {common.of} 12
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.subtitle}
        </p>
      </div>

      {/* Main Selection Cards (Responsive 2-Column on Tablet/Desktop) */}
      <div className="space-y-4 py-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* For Myself */}
          <div
            onClick={() => setSelectedProxy(false)}
            className={`p-6 rounded-3xl border-2 cursor-pointer transition-all duration-200 active:scale-[0.99] flex items-center justify-between gap-4 ${
              selectedProxy === false
                ? 'bg-teal-50/80 border-teal-600 shadow-md shadow-teal-700/10 ring-2 ring-teal-600/20'
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`p-4 rounded-2xl ${
                  selectedProxy === false
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <User size={30} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-heading font-black text-slate-900">
                  {t.myselfTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                  {t.myselfDesc}
                </p>
              </div>
            </div>
            {selectedProxy === false && (
              <CheckCircle2 size={26} className="text-teal-600 shrink-0" />
            )}
          </div>

          {/* For Someone Else */}
          <div
            onClick={() => setSelectedProxy(true)}
            className={`p-6 rounded-3xl border-2 cursor-pointer transition-all duration-200 active:scale-[0.99] flex items-center justify-between gap-4 ${
              selectedProxy === true
                ? 'bg-teal-50/80 border-teal-600 shadow-md shadow-teal-700/10 ring-2 ring-teal-600/20'
                : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`p-4 rounded-2xl ${
                  selectedProxy === true
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Users size={30} />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-heading font-black text-slate-900">
                  {t.otherTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                  {t.otherDesc}
                </p>
              </div>
            </div>
            {selectedProxy === true && (
              <CheckCircle2 size={26} className="text-teal-600 shrink-0" />
            )}
          </div>
        </div>

        {/* Sub-relationship Chips if 'Other' is picked */}
        {selectedProxy === true && (
          <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3 animate-fadeIn">
            <p className="text-sm font-bold text-slate-800">
              {t.relationQuestion}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {relations.map((rel) => {
                const Icon = rel.icon;
                const isRelSelected = proxyRelation === rel.id;
                return (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => setProxyRelation(rel.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all flex flex-col gap-1.5 ${
                      isRelSelected
                        ? 'bg-white border-teal-600 text-teal-900 shadow-sm ring-1 ring-teal-600/20'
                        : 'bg-white/80 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon size={18} className={isRelSelected ? 'text-teal-600' : 'text-slate-500'} />
                      <span className="text-sm font-bold">{rel.label}</span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{rel.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Next Button */}
      <div className="pt-2">
        <button
          type="button"
          disabled={selectedProxy === null}
          onClick={handleContinue}
          className={`w-full py-4 sm:py-5 px-6 rounded-2xl font-heading font-bold text-base sm:text-lg transition-all flex items-center justify-center gap-2.5 ${
            selectedProxy !== null
              ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-700/20 active:scale-[0.99]'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <span>{common.continue}</span>
          <ArrowRight size={22} />
        </button>
      </div>

    </div>
  );
};

export default VisitProxy;
