import React, { useState } from 'react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { User, Users, Heart, HelpingHand, ShieldAlert, ArrowRight, Check } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface VisitProxyProps {
  language: Language;
  onSelect: (isProxy: boolean, relationship?: string) => void;
  onBack: () => void;
}

/**
 * Screen 3: Visit and Proxy Selection
 * Exact 1:1 implementation of Figma 'Visit and proxy selection.svg'
 */
export const VisitProxy: React.FC<VisitProxyProps> = ({
  language,
  onSelect,
}) => {
  const [isProxy, setIsProxy] = useState(false);
  const [relationship, setRelationship] = useState<'FAMILY' | 'HELPER' | 'PARENT' | 'CHILD'>('FAMILY');

  const handleContinue = () => {
    onSelect(isProxy, isProxy ? relationship : undefined);
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1">
      
      <div>
        {/* Eyebrow & Title */}
        <div className="mb-3">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#657671] block mb-1">
            {language === 'or' ? 'ସ୍ୱାସ୍ଥ୍ୟ ଯାଞ୍ଚ ବିଷୟରେ' : language === 'hi' ? 'मुलाकात के बारे में' : 'ABOUT THE VISIT'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[#203B38] tracking-tight">
            {language === 'or' ? 'ଏହି ସ୍ୱାସ୍ଥ୍ୟ ଯାଞ୍ଚ କାହା ପାଇଁ?' : language === 'hi' ? 'यह मुलाकात किसके लिए है?' : 'Who is this visit for?'}
          </h1>
        </div>

        {/* Spoken Prompt Banner */}
        <SpokenPromptBanner
          promptText={language === 'or' ? 'ଏହା ଶୁଣନ୍ତୁ' : language === 'hi' ? 'इसे सुनें' : 'Listen to this'}
          speechText={language === 'or' ? 'ଏହି ଯାଞ୍ଚ ଆପଣ ନିଜ ପାଇଁ କରୁଛନ୍ତି ନା ପରିବାରର ଅନ୍ୟ କାହା ପାଇଁ କରୁଛନ୍ତି ଚୟନ କରନ୍ତୁ।' : 'Choose if this visit is for yourself or someone you care for.'}
          language={language}
        />

        {/* Option 1: Myself */}
        <div
          onClick={() => setIsProxy(false)}
          className={`w-full p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 active:scale-[0.99] my-3 ${
            !isProxy
              ? 'bg-[#E8F1EC] border-2 border-[#203B38] shadow-sm'
              : 'bg-white border border-[#DCE5DE] hover:border-slate-300 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${!isProxy ? 'bg-[#28665C] text-white' : 'bg-slate-100 text-[#657671]'}`}>
              <User size={20} />
            </div>
            <div>
              <h3 className="text-base font-heading font-bold text-[#203B38]">
                {language === 'or' ? 'ମୋ ନିଜ ପାଇଁ' : language === 'hi' ? 'मेरे स्वयं के लिए' : 'Myself'}
              </h3>
            </div>
          </div>
          <div className={`h-6 w-6 rounded-full flex items-center justify-center border ${
            !isProxy ? 'bg-[#203B38] border-[#203B38] text-white' : 'border-slate-300'
          }`}>
            {!isProxy && <Check size={14} strokeWidth={3.5} />}
          </div>
        </div>

        {/* Option 2: Someone I care for */}
        <div
          onClick={() => setIsProxy(true)}
          className={`w-full p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 active:scale-[0.99] my-3 ${
            isProxy
              ? 'bg-[#E8F1EC] border-2 border-[#203B38] shadow-sm'
              : 'bg-white border border-[#DCE5DE] hover:border-slate-300 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isProxy ? 'bg-[#28665C] text-white' : 'bg-slate-100 text-[#657671]'}`}>
              <Users size={20} />
            </div>
            <div>
              <h3 className="text-base font-heading font-bold text-[#203B38]">
                {language === 'or' ? 'ଅନ୍ୟ କାହା ପାଇଁ' : language === 'hi' ? 'किसी अन्य के लिए' : 'Someone I care for'}
              </h3>
              <p className="text-xs text-[#657671] font-medium mt-0.5">
                {language === 'or' ? 'ମୁଁ ରୋଗୀଙ୍କ ତରଫରୁ ଉତ୍ତର ଦେଉଛି' : language === 'hi' ? 'मैं मरीज की ओर से जवाब दे रहा हूँ' : "I'm answering for the patient"}
              </p>
            </div>
          </div>
          <div className={`h-6 w-6 rounded-full flex items-center justify-center border ${
            isProxy ? 'bg-[#203B38] border-[#203B38] text-white' : 'border-slate-300'
          }`}>
            {isProxy && <Check size={14} strokeWidth={3.5} />}
          </div>
        </div>

        {/* Relationship Selector (Visible if Proxy selected) */}
        {isProxy && (
          <div className="mt-4 pt-3 border-t border-[#DCE5DE]">
            <span className="text-xs font-bold text-[#203B38] block mb-2">
              {language === 'or' ? 'ରୋଗୀଙ୍କ ସହ ଆପଣଙ୍କ ସମ୍ପର୍କ' : language === 'hi' ? 'मरीज से आपका रिश्ता' : 'My relationship to the patient'}
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRelationship('FAMILY')}
                className={`p-3 rounded-2xl flex items-center justify-between border cursor-pointer transition-all ${
                  relationship === 'FAMILY'
                    ? 'bg-[#E8F1EC] border-2 border-[#203B38] text-[#203B38] font-bold'
                    : 'bg-white border-[#DCE5DE] text-[#657671]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Heart size={18} className={relationship === 'FAMILY' ? 'text-[#28665C]' : ''} />
                  <span className="text-sm">{language === 'or' ? 'ପରିବାର' : language === 'hi' ? 'परिवार' : 'Family'}</span>
                </div>
                {relationship === 'FAMILY' && <Check size={16} strokeWidth={3} className="text-[#203B38]" />}
              </button>

              <button
                type="button"
                onClick={() => setRelationship('HELPER')}
                className={`p-3 rounded-2xl flex items-center justify-between border cursor-pointer transition-all ${
                  relationship === 'HELPER'
                    ? 'bg-[#E8F1EC] border-2 border-[#203B38] text-[#203B38] font-bold'
                    : 'bg-white border-[#DCE5DE] text-[#657671]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <HelpingHand size={18} className={relationship === 'HELPER' ? 'text-[#28665C]' : ''} />
                  <span className="text-sm">{language === 'or' ? 'ସହାୟକ' : language === 'hi' ? 'सहायक' : 'Helper'}</span>
                </div>
                {relationship === 'HELPER' && <Check size={16} strokeWidth={3} className="text-[#203B38]" />}
              </button>
            </div>
          </div>
        )}

        {/* Notice Card */}
        <div className="p-3 rounded-2xl bg-white border border-[#DCE5DE] flex items-start gap-2.5 my-3 shadow-xs">
          <ShieldAlert size={16} className="text-[#657671] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#657671] font-medium leading-relaxed">
            {language === 'or' ? 'ଶିଶୁ ପାଇଁ ପିତାମାତା କିମ୍ବା ଅଭିଭାବକଙ୍କ ସମ୍ମତି ଆବଶ୍ୟକ। ପ୍ରଶ୍ନଗୁଡ଼ିକ "ରୋଗୀ"ଙ୍କୁ ସୂଚିତ କରିବ।' : 'For a child, a parent or guardian must consent. Questions will refer to "the patient".'}
          </p>
        </div>

      </div>

      {/* Primary Action Button */}
      <div className="pt-3">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-[#28665C] hover:bg-[#203B38] active:scale-[0.99] text-white font-heading font-bold text-base shadow-lg shadow-[#28665C]/20 flex items-center justify-center gap-2.5 transition-all"
        >
          <ArrowRight size={20} />
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ' : language === 'hi' ? 'आगे बढ़ें' : 'Continue'}</span>
        </button>
      </div>

    </div>
  );
};

export default VisitProxy;
