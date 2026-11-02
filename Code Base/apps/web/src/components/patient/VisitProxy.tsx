import React, { useState } from 'react';
import { Language } from '../../types';
import { User, Users, Heart, Baby, UserPlus, HelpingHand, ShieldAlert, ArrowRight, Check } from 'lucide-react';
import { SpokenPromptBanner } from './SpokenPromptBanner';

interface VisitProxyProps {
  language: Language;
  onSelect: (isProxy: boolean, relationship?: 'FAMILY' | 'CHILD' | 'PARENT' | 'HELPER') => void;
  onBack: () => void;
}

/**
 * Screen 3: Visit and Proxy Selection (Kendrapara District Hospital Design)
 */
export const VisitProxy: React.FC<VisitProxyProps> = ({
  language,
  onSelect,
}) => {
  const [isProxy, setIsProxy] = useState(false);
  const [relationship, setRelationship] = useState<'FAMILY' | 'CHILD' | 'PARENT' | 'HELPER'>('FAMILY');

  const handleContinue = () => {
    onSelect(isProxy, isProxy ? relationship : undefined);
  };

  return (
    <div className="flex flex-col justify-between flex-1 py-1 space-y-4">
      <div className="space-y-3">
        {/* Eyebrow & Title */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2878C7] block mb-1">
            {language === 'or' ? 'ସ୍ୱାସ୍ଥ୍ୟ ଯାଞ୍ଚ ବିଷୟରେ • ପରିଚୟ' : language === 'hi' ? 'मुलाकात के बारे में • पहचान' : 'ABOUT THE VISIT • RECIPIENT'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B45] tracking-tight">
            {language === 'or' ? 'ଏହି ସ୍ୱାସ୍ଥ୍ୟ ଯାଞ୍ଚ କାହା ପାଇଁ?' : language === 'hi' ? 'यह मुलाकात किसके लिए है?' : 'Who is this visit for?'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium mt-1">
            {language === 'or' ? 'ରୋଗୀଙ୍କ ସଠିକ୍ ପରିଚୟ ସହିତ ଆଗକୁ ବଢ଼ନ୍ତୁ।' : language === 'hi' ? 'कृपया बताएं कि यह परामर्श किसके लिए है।' : 'Select whether this consultation is for yourself or someone you accompany.'}
          </p>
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
          className={`w-full p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 active:scale-[0.99] select-none ${
            !isProxy
              ? 'bg-[#EAF3FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/15'
              : 'bg-white border border-[#E4EAF2] hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${!isProxy ? 'bg-[#2878C7] text-white' : 'bg-slate-100 text-[#64748B]'}`}>
              <User size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172B45]">
                {language === 'or' ? 'ମୋ ନିଜ ପାଇଁ' : language === 'hi' ? 'मेरे स्वयं के लिए' : 'Myself'}
              </h3>
              <p className="text-xs text-[#64748B] font-medium">
                {language === 'or' ? 'ମୁଁ ନିଜେ ଡାକ୍ତରଙ୍କ ପରାମର୍ଶ ନେବି' : language === 'hi' ? 'मैं स्वयं डॉक्टर से परामर्श करूँगा' : 'I am the patient seeking consultation'}
              </p>
            </div>
          </div>
          <div className={`h-6 w-6 rounded-full flex items-center justify-center border ${
            !isProxy ? 'bg-[#2878C7] border-[#2878C7] text-white shadow-xs' : 'border-slate-300'
          }`}>
            {!isProxy && <Check size={14} strokeWidth={3.5} />}
          </div>
        </div>

        {/* Option 2: Someone I care for */}
        <div
          onClick={() => setIsProxy(true)}
          className={`w-full p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 active:scale-[0.99] select-none ${
            isProxy
              ? 'bg-[#EAF3FF] border-2 border-[#2878C7] shadow-xs ring-2 ring-[#2878C7]/15'
              : 'bg-white border border-[#E4EAF2] hover:border-slate-300 shadow-2xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${isProxy ? 'bg-[#2878C7] text-white' : 'bg-slate-100 text-[#64748B]'}`}>
              <Users size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172B45]">
                {language === 'or' ? 'ଅନ୍ୟ କାହା ପାଇଁ (ପରିବାର / ସହାୟକ)' : language === 'hi' ? 'किसी अन्य के लिए (परिवार / सहायक)' : 'Someone I care for (Proxy)'}
              </h3>
              <p className="text-xs text-[#64748B] font-medium mt-0.5">
                {language === 'or' ? 'ମୁଁ ରୋଗୀଙ୍କ ତରଫରୁ ଉତ୍ତର ଦେଉଛି' : language === 'hi' ? 'मैं मरीज की ओर से जवाब दे रहा हूँ' : "I am checking in on behalf of the patient"}
              </p>
            </div>
          </div>
          <div className={`h-6 w-6 rounded-full flex items-center justify-center border ${
            isProxy ? 'bg-[#2878C7] border-[#2878C7] text-white shadow-xs' : 'border-slate-300'
          }`}>
            {isProxy && <Check size={14} strokeWidth={3.5} />}
          </div>
        </div>

        {/* Relationship Selector (Visible if Proxy selected) */}
        {isProxy && (
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-[#E4EAF2] space-y-2.5 animate-in fade-in">
            <span className="text-xs font-bold text-[#172B45] block">
              {language === 'or' ? 'ରୋଗୀଙ୍କ ସହ ଆପଣଙ୍କ ସମ୍ପର୍କ ବାଛନ୍ତୁ:' : language === 'hi' ? 'मरीज से आपका रिश्ता चुनें:' : 'Select relationship to patient:'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRelationship('FAMILY')}
                className={`p-2.5 rounded-xl flex items-center justify-between border cursor-pointer transition-all text-left ${
                  relationship === 'FAMILY'
                    ? 'bg-white border-2 border-[#2878C7] text-[#172B45] font-bold shadow-xs'
                    : 'bg-white/70 border-slate-200 text-[#64748B]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Heart size={16} className={relationship === 'FAMILY' ? 'text-[#2878C7]' : ''} />
                  <span className="text-xs">{language === 'or' ? 'ପରିବାର' : language === 'hi' ? 'परिवार' : 'Family Member'}</span>
                </div>
                {relationship === 'FAMILY' && <Check size={14} strokeWidth={3} className="text-[#2878C7]" />}
              </button>

              <button
                type="button"
                onClick={() => setRelationship('CHILD')}
                className={`p-2.5 rounded-xl flex items-center justify-between border cursor-pointer transition-all text-left ${
                  relationship === 'CHILD'
                    ? 'bg-white border-2 border-[#2878C7] text-[#172B45] font-bold shadow-xs'
                    : 'bg-white/70 border-slate-200 text-[#64748B]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Baby size={16} className={relationship === 'CHILD' ? 'text-[#2878C7]' : ''} />
                  <span className="text-xs">{language === 'or' ? 'ଶିଶୁ ପିଲା' : language === 'hi' ? 'मेरा बच्चा' : 'My Child (< 14)'}</span>
                </div>
                {relationship === 'CHILD' && <Check size={14} strokeWidth={3} className="text-[#2878C7]" />}
              </button>

              <button
                type="button"
                onClick={() => setRelationship('PARENT')}
                className={`p-2.5 rounded-xl flex items-center justify-between border cursor-pointer transition-all text-left ${
                  relationship === 'PARENT'
                    ? 'bg-white border-2 border-[#2878C7] text-[#172B45] font-bold shadow-xs'
                    : 'bg-white/70 border-slate-200 text-[#64748B]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <UserPlus size={16} className={relationship === 'PARENT' ? 'text-[#2878C7]' : ''} />
                  <span className="text-xs">{language === 'or' ? 'ବୃଦ୍ଧ ପିତାମାତା' : language === 'hi' ? 'वरिष्ठ माता-पिता' : 'Elderly Parent'}</span>
                </div>
                {relationship === 'PARENT' && <Check size={14} strokeWidth={3} className="text-[#2878C7]" />}
              </button>

              <button
                type="button"
                onClick={() => setRelationship('HELPER')}
                className={`p-2.5 rounded-xl flex items-center justify-between border cursor-pointer transition-all text-left ${
                  relationship === 'HELPER'
                    ? 'bg-white border-2 border-[#2878C7] text-[#172B45] font-bold shadow-xs'
                    : 'bg-white/70 border-slate-200 text-[#64748B]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <HelpingHand size={16} className={relationship === 'HELPER' ? 'text-[#2878C7]' : ''} />
                  <span className="text-xs">{language === 'or' ? 'ଆଶା / ସହାୟକ' : language === 'hi' ? 'आशा / सहायक' : 'Caregiver/ASHA'}</span>
                </div>
                {relationship === 'HELPER' && <Check size={14} strokeWidth={3} className="text-[#2878C7]" />}
              </button>
            </div>
          </div>
        )}

        {/* Notice Card */}
        <div className="p-3 rounded-2xl bg-white border border-[#E4EAF2] flex items-start gap-2.5 shadow-2xs">
          <ShieldAlert size={16} className="text-[#64748B] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#64748B] font-medium leading-relaxed">
            {language === 'or' ? 'ଅଭିଭାବକଙ୍କ ସମ୍ମତି ଲିପିବଦ୍ଧ ହୋଇଛି। ପ୍ରଶ୍ନଗୁଡ଼ିକ ରୋଗୀଙ୍କ ସ୍ୱାସ୍ଥ୍ୟ ଲକ୍ଷଣ ଉପରେ ଆଧାରିତ ହେବ।' : 'Guardian and proxy consent is logged securely. Questions will refer to the patient.'}
          </p>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-4 px-6 rounded-2xl bg-[#2878C7] hover:bg-[#1F67B5] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <span>{language === 'or' ? 'ଆଗକୁ ବଢ଼ନ୍ତୁ' : language === 'hi' ? 'आगे बढ़ें' : 'Continue'}</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default VisitProxy;
