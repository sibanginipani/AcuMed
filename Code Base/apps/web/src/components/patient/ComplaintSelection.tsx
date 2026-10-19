import React, { useState } from 'react';
import { Language, TRANSLATIONS } from '../../data/translations';
import { 
  Thermometer, 
  Activity, 
  Wind, 
  AlertCircle, 
  Sparkles, 
  Bandage, 
  Stethoscope, 
  ArrowLeft, 
  Check,
  ArrowRight
} from 'lucide-react';

interface ComplaintSelectionProps {
  language: Language;
  onSelectComplaint: (category: string, durationDays: number) => void;
  onBack: () => void;
}

/**
 * Complaint Category Selection Screen (Screen 6) - Responsive Civic Layout
 */
export const ComplaintSelection: React.FC<ComplaintSelectionProps> = ({
  language,
  onSelectComplaint,
  onBack,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedCategory, setSelectedCategory] = useState<string>('PAIN');
  const [durationDays, setDurationDays] = useState<number>(2);

  const categories = [
    {
      id: 'PAIN',
      title: t.complaints.categories.pain.title,
      desc: t.complaints.categories.pain.desc,
      icon: Activity,
    },
    {
      id: 'FEVER',
      title: t.complaints.categories.fever.title,
      desc: t.complaints.categories.fever.desc,
      icon: Thermometer,
    },
    {
      id: 'RESPIRATORY',
      title: t.complaints.categories.respiratory.title,
      desc: t.complaints.categories.respiratory.desc,
      icon: Wind,
    },
    {
      id: 'GASTRO',
      title: t.complaints.categories.gastro.title,
      desc: t.complaints.categories.gastro.desc,
      icon: AlertCircle,
    },
    {
      id: 'SKIN',
      title: t.complaints.categories.skin.title,
      desc: t.complaints.categories.skin.desc,
      icon: Sparkles,
    },
    {
      id: 'TRAUMA',
      title: t.complaints.categories.trauma.title,
      desc: t.complaints.categories.trauma.desc,
      icon: Bandage,
    },
    {
      id: 'GENERAL',
      title: t.complaints.categories.general.title,
      desc: t.complaints.categories.general.desc,
      icon: Stethoscope,
    },
  ];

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
            {t.common.step} 6 {t.common.of} 12
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900 tracking-tight">
          {t.complaints.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
          {t.complaints.subtitle}
        </p>
      </div>

      {/* Grid of Complaints (Responsive 4-Column on Desktop) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 py-1">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`p-4 sm:p-5 rounded-3xl border-2 text-left transition-all duration-200 active:scale-[0.98] flex flex-col justify-between min-h-[130px] ${
                isSelected
                  ? 'bg-teal-50/80 border-teal-600 shadow-md shadow-teal-700/10 ring-2 ring-teal-600/20'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50/80 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className={`p-2.5 rounded-2xl ${isSelected ? 'bg-teal-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700'}`}>
                  <Icon size={22} strokeWidth={2.2} />
                </div>
                {isSelected && (
                  <span className="h-6 w-6 rounded-full bg-teal-600 text-white flex items-center justify-center shadow-xs">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </div>
              <div>
                <p className={`text-sm sm:text-base font-bold leading-tight ${isSelected ? 'text-teal-950' : 'text-slate-900'}`}>
                  {cat.title}
                </p>
                <p className={`text-xs mt-1 line-clamp-1 ${isSelected ? 'text-teal-800' : 'text-slate-500'}`}>
                  {cat.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Duration Slider with Quick Selection Chips */}
      <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-sm font-bold text-slate-800">
            {t.complaints.durationTitle}
          </span>
          <span className="text-sm font-bold text-teal-800 bg-white px-3.5 py-1 rounded-full border border-teal-200 w-fit shadow-xs font-mono">
            {durationDays} {t.common.days}
          </span>
        </div>

        <input
          type="range"
          min={1}
          max={30}
          value={durationDays}
          onChange={(e) => setDurationDays(parseInt(e.target.value, 10))}
          className="w-full accent-teal-600 bg-slate-200 h-2.5 rounded-lg cursor-pointer"
        />

        {/* Quick Chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[1, 2, 3, 5, 7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDurationDays(d)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                durationDays === d
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {d} {t.common.days}
            </button>
          ))}
        </div>
      </div>

      {/* Next Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => onSelectComplaint(selectedCategory, durationDays)}
          className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-heading font-bold text-base sm:text-lg shadow-lg shadow-teal-700/20 transition-all flex items-center justify-center gap-2.5"
        >
          <span>{t.common.continue}</span>
          <ArrowRight size={22} />
        </button>
      </div>
    </div>
  );
};

export default ComplaintSelection;
