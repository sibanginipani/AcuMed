import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { ArrowRight, Check } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface BodyRegionMapProps {
  language: Language;
  onSelectRegions: (regions: string[]) => void;
  onBack: () => void;
}

interface RegionItem {
  id: string;
  code: string;
  nameEn: string;
  nameOr: string;
  nameHi: string;
}

const FRONT_REGIONS: RegionItem[] = [
  { id: 'HEAD', code: 'BM_01', nameEn: 'Head', nameOr: 'ମୁଣ୍ଡ', nameHi: 'सिर' },
  { id: 'FACE', code: 'BM_02', nameEn: 'Face', nameOr: 'ମୁହଁ', nameHi: 'चेहरा' },
  { id: 'NECK', code: 'BM_03', nameEn: 'Neck', nameOr: 'ବେକ', nameHi: 'गर्दन' },
  { id: 'CHEST', code: 'BM_04', nameEn: 'Chest', nameOr: 'ଛାତି', nameHi: 'सीना' },
  { id: 'BELLY', code: 'BM_05', nameEn: 'Belly', nameOr: 'ପେଟ', nameHi: 'पेट' },
  { id: 'PELVIS', code: 'BM_06', nameEn: 'Pelvis', nameOr: 'କଟି / ନାଭି', nameHi: 'कमर' },
  { id: 'SHOULDER', code: 'BM_07', nameEn: 'Shoulder', nameOr: 'କାନ୍ଧ', nameHi: 'कंधा' },
  { id: 'UPPER_ARM', code: 'BM_08', nameEn: 'Upper arm', nameOr: 'ଉପର ବାହୁ', nameHi: 'ऊपरी बांह' },
  { id: 'FOREARM', code: 'BM_09', nameEn: 'Forearm', nameOr: 'ବାହୁ', nameHi: 'अग्रबाहु' },
  { id: 'HAND', code: 'BM_10', nameEn: 'Hand', nameOr: 'ହାତ', nameHi: 'हाथ' },
  { id: 'THIGH', code: 'BM_11', nameEn: 'Thigh', nameOr: 'ଜଙ୍ଘ', nameHi: 'जांघ' },
  { id: 'LOWER_LEG', code: 'BM_12', nameEn: 'Lower leg', nameOr: 'ଗୋଡ଼', nameHi: 'निचला पैर' },
];

const BACK_REGIONS: RegionItem[] = [
  { id: 'BACK_HEAD', code: 'BM_13', nameEn: 'Head', nameOr: 'ମୁଣ୍ଡ ପଛ', nameHi: 'सिर का पिछला भाग' },
  { id: 'BACK_NECK', code: 'BM_14', nameEn: 'Neck', nameOr: 'ବେକ ପଛ', nameHi: 'गर्दन का पिछला भाग' },
  { id: 'UPPER_BACK', code: 'BM_15', nameEn: 'Upper back', nameOr: 'ଉପର ପିଠି', nameHi: 'ऊपरी पीठ' },
  { id: 'LOWER_BACK', code: 'BM_16', nameEn: 'Lower back', nameOr: 'ତଳ ପିଠି / କମର', nameHi: 'निचली पीठ' },
  { id: 'BACK_SHOULDER', code: 'BM_17', nameEn: 'Shoulder', nameOr: 'କାନ୍ଧ ପଛ', nameHi: 'कंधा' },
  { id: 'BACK_UPPER_ARM', code: 'BM_18', nameEn: 'Upper arm', nameOr: 'ବାହୁ ପଛ', nameHi: 'बांह' },
  { id: 'ELBOW', code: 'BM_19', nameEn: 'Elbow', nameOr: 'କହୁଣୀ', nameHi: 'कोहनी' },
  { id: 'BACK_FOREARM', code: 'BM_20', nameEn: 'Forearm', nameOr: 'ଅଗ୍ରବାହୁ ପଛ', nameHi: 'अग्रबाहु' },
  { id: 'BACK_HAND', code: 'BM_21', nameEn: 'Hand', nameOr: 'ହାତ ପଛ', nameHi: 'हाथ' },
  { id: 'BUTTOCK', code: 'BM_22', nameEn: 'Buttock', nameOr: 'ନିତମ୍ବ', nameHi: 'कूल्हा' },
  { id: 'BACK_THIGH', code: 'BM_23', nameEn: 'Thigh', nameOr: 'ଜଙ୍ଘ ପଛ', nameHi: 'जांघ' },
  { id: 'BACK_LOWER_LEG', code: 'BM_24', nameEn: 'Lower leg', nameOr: 'ଗୋଇଠି / ପିଣ୍ଡୁଳା', nameHi: 'पिंडली' },
];

/**
 * Screen 7: Body Region Selection
 * Exact 1:1 implementation of Figma 'Body region selection.svg'
 */
export const BodyRegionMap: React.FC<BodyRegionMapProps> = ({
  language,
  onSelectRegions,
}) => {
  const [viewSide, setViewSide] = useState<'FRONT' | 'BACK'>('FRONT');
  const [selectedRegionId, setSelectedRegionId] = useState<string>('CHEST');

  const activeRegions = viewSide === 'FRONT' ? FRONT_REGIONS : BACK_REGIONS;
  const currentSelection = [...FRONT_REGIONS, ...BACK_REGIONS].find((r) => r.id === selectedRegionId) || FRONT_REGIONS[3];

  const handleContinue = () => {
    onSelectRegions([selectedRegionId]);
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Title */}
        <div className="mb-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? 'ଆପଣଙ୍କ ରୋଗ ବିବରଣୀ • ସ୍ଥାନ' : language === 'hi' ? 'आपकी समस्या • स्थान' : 'YOUR STORY • LOCATION'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight">
            {language === 'or' ? 'ଶରୀରର କେଉଁଠି ଯନ୍ତ୍ରଣା ହେଉଛି?' : language === 'hi' ? 'दर्द कहाँ हो रहा है?' : 'Where does it hurt?'}
          </h1>
          <p className="text-xs text-[#657671] font-medium mt-1">
            {language === 'or' ? 'ଶରୀରର ଅଙ୍ଗ ସ୍ପର୍ଶ କରନ୍ତୁ କିମ୍ବା ତଳେ ବାଛନ୍ତୁ।' : language === 'hi' ? 'एक क्षेत्र को स्पर्श करें या नीचे चुनें।' : 'Tap a region or choose below.'}
          </p>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଶରୀରର କେଉଁ ଅଙ୍ଗରେ କଷ୍ଟ ହେଉଛି ବାଛନ୍ତୁ।' : 'Select the area of pain on the body.'}
          language={language}
        />

        {/* Front / Back Toggle Tabs (Exact Figma Switcher) */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-200/60 border border-[#DCE5DE] my-3">
          <button
            type="button"
            onClick={() => setViewSide('FRONT')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              viewSide === 'FRONT'
                ? 'bg-[#28665C] text-white shadow-xs font-black'
                : 'text-[#203B38] hover:bg-white/60'
            }`}
          >
            {language === 'or' ? 'ଆଗ ପଟ (Front)' : language === 'hi' ? 'आगे (Front)' : 'Front'}
          </button>
          <button
            type="button"
            onClick={() => setViewSide('BACK')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              viewSide === 'BACK'
                ? 'bg-[#28665C] text-white shadow-xs font-black'
                : 'text-[#203B38] hover:bg-white/60'
            }`}
          >
            {language === 'or' ? 'ପଛ ପଟ (Back)' : language === 'hi' ? 'पीछे (Back)' : 'Back'}
          </button>
        </div>

        {/* Body Visual Guide & Active Info Card (Exact Figma Side-by-Side Diagram) */}
        <div className="p-4 rounded-2xl bg-white border border-[#DCE5DE] shadow-xs my-3 flex items-center justify-between gap-4">
          {/* Human Outline SVG (Clean stroke figure matching Figma) */}
          <div className="relative h-32 w-20 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 200" className="h-full w-full stroke-[#28665C] fill-none stroke-[3] stroke-linecap-round stroke-linejoin-round">
              {/* Head */}
              <circle cx="50" cy="22" r="16" />
              {/* Neck & Torso */}
              <path d="M50 38 L50 48 M30 52 L70 52 L64 120 L36 120 Z" />
              {/* Arms */}
              <path d="M30 52 L14 110 M70 52 L86 110" />
              {/* Legs */}
              <path d="M42 120 L34 190 M58 120 L66 190" />
            </svg>
            {/* Active Pain Hotspot (Solid green circle on chest) */}
            <div className="absolute top-10 left-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#28665C] border-2 border-white shadow-md animate-ping opacity-75" />
            <div className="absolute top-10 left-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#203B38] border-2 border-white shadow-sm flex items-center justify-center text-[8px] text-white font-bold">
              ●
            </div>
          </div>

          {/* Region Details Box */}
          <div className="flex-1 space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[#203B38] text-[10px] font-bold uppercase border border-[#DCE5DE]">
              {language === 'or' ? 'ଚୟନ କରାଗଲା' : language === 'hi' ? 'चयनित' : 'Selected'}
            </span>
            <h3 className="text-lg font-heading font-black text-[#203B38]">
              {language === 'or' ? currentSelection.nameOr : language === 'hi' ? currentSelection.nameHi : currentSelection.nameEn}
            </h3>
            <span className="text-xs font-mono font-bold text-[#657671] block">
              {currentSelection.code} • {language === 'or' ? 'ଆପଣଙ୍କ ଚୟନ' : 'Your selection'}
            </span>
            <p className="text-[10px] text-[#657671] leading-tight pt-1">
              {language === 'or' ? 'ସାଧାରଣ ଶରୀର ଗାଇଡ୍, କୌଣସି ନିର୍ଦ୍ଦିଷ୍ଟ ରୋଗ ନିର୍ଣ୍ଣୟ ନୁହେଁ।' : 'Simple body guide, not a diagnosis.'}
            </p>
          </div>
        </div>

        {/* Region Quick Selection Chips (Exact Figma 4-column chip matrix) */}
        <div className="grid grid-cols-4 gap-1.5 my-2">
          {activeRegions.map((r) => {
            const isSelected = selectedRegionId === r.id;
            const label = language === 'or' ? r.nameOr : language === 'hi' ? r.nameHi : r.nameEn;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRegionId(r.id)}
                className={`p-2 rounded-xl text-center border transition-all ${
                  isSelected
                    ? 'bg-[#E8F1EC] border-2 border-[#203B38] text-[#203B38] font-black shadow-xs'
                    : 'bg-white border-[#DCE5DE] text-[#203B38] hover:bg-slate-50 text-xs font-medium'
                }`}
              >
                <div className="text-[10px] font-mono text-[#657671] leading-none mb-0.5">{r.code}</div>
                <div className="text-xs font-bold leading-tight truncate">{label}</div>
              </button>
            );
          })}
        </div>

      </div>

      {/* Primary Action Button (Exact Figma Screen 7 CTA) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-[#28665C] hover:bg-[#203B38] active:scale-[0.99] text-white font-heading font-bold text-base shadow-lg shadow-[#28665C]/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <ArrowRight size={20} />
          <span>{language === 'or' ? 'ଏହି ଅଙ୍ଗ ଚୟନ କରନ୍ତୁ' : language === 'hi' ? 'यह क्षेत्र चुनें' : 'Use selected region'}</span>
        </button>
      </div>

    </div>
  );
};

export default BodyRegionMap;
