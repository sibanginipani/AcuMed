// ==============================================================================
// AcuMed Clinical Localization Engine — Pure Tri-Lingual Dictionaries
// Standard: NO cross-language pollution. If Odia is chosen, only Odia is rendered.
// ==============================================================================

export type Language = 'or' | 'hi' | 'en';

export interface TranslationDictionary {
  common: {
    hospitalName: string;
    subDistrict: string;
    emergencyCall: string;
    staffPortal: string;
    exitToKiosk: string;
    back: string;
    next: string;
    continue: string;
    confirm: string;
    edit: string;
    cancel: string;
    skip: string;
    step: string;
    of: string;
    listen: string;
    playingAudio: string;
    verified: string;
    alert: string;
    years: string;
    days: string;
    mins: string;
  };
  welcome: {
    badge: string;
    heading: string;
    subheading: string;
    choosePrompt: string;
    continueBtn: string;
    previewSpeech: string;
  };
  consent: {
    badge: string;
    title: string;
    subtitle: string;
    listenBtn: string;
    p1Title: string;
    p1Desc: string;
    p2Title: string;
    p2Desc: string;
    p3Title: string;
    p3Desc: string;
    agreeBtn: string;
    declineBtn: string;
  };
  proxy: {
    title: string;
    subtitle: string;
    myselfTitle: string;
    myselfDesc: string;
    otherTitle: string;
    otherDesc: string;
    relationQuestion: string;
    child: string;
    childSub: string;
    parent: string;
    parentSub: string;
    spouse: string;
    spouseSub: string;
    other: string;
    otherSub: string;
  };
  registration: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    ageLabel: string;
    childBadge: string;
    adultBadge: string;
    seniorBadge: string;
    sexLabel: string;
    male: string;
    female: string;
    otherSex: string;
    phoneLabel: string;
    phonePlaceholder: string;
    continueBtn: string;
  };
  safety: {
    badge: string;
    title: string;
    subtitle: string;
    listenPrompt: string;
    rfChestPain: string;
    rfChestPainDesc: string;
    rfBreathing: string;
    rfBreathingDesc: string;
    rfStroke: string;
    rfStrokeDesc: string;
    rfBleeding: string;
    rfBleedingDesc: string;
    rfPoison: string;
    rfPoisonDesc: string;
    rfSeizure: string;
    rfSeizureDesc: string;
    safeButton: string;
  };
  emergency: {
    badge: string;
    title: string;
    subtitle: string;
    tokenLabel: string;
    slaLabel: string;
    roomTitle: string;
    roomDesc: string;
    arrivedBtn: string;
  };
  complaints: {
    title: string;
    subtitle: string;
    durationTitle: string;
    categories: {
      pain: { title: string; desc: string };
      fever: { title: string; desc: string };
      respiratory: { title: string; desc: string };
      gastro: { title: string; desc: string };
      skin: { title: string; desc: string };
      trauma: { title: string; desc: string };
      general: { title: string; desc: string };
    };
  };
  bodyMap: {
    title: string;
    subtitle: string;
    front: string;
    back: string;
    selectedCount: string;
    cardiacAlert: string;
    continueBtn: string;
    regions: Record<string, string>;
  };
  painScale: {
    title: string;
    subtitle: string;
    scorePrefix: string;
    continueBtn: string;
    faces: Array<{ score: number; label: string; desc: string }>;
  };
  voice: {
    title: string;
    subtitle: string;
    listening: string;
    micReady: string;
    tapToSpeak: string;
    tapToStop: string;
    transcribedTitle: string;
    recordAgain: string;
    factsTitle: string;
    continueBtn: string;
    sampleOdia: string;
    sampleEnglish: string;
    sampleHindi: string;
  };
  document: {
    title: string;
    subtitle: string;
    tapToScan: string;
    scanning: string;
    scanPrompt: string;
    rxFound: string;
    confidence: string;
    contradictionAlert: string;
    continueBtn: string;
    skipBtn: string;
  };
  readBack: {
    title: string;
    subtitle: string;
    listenBtn: string;
    patientLabel: string;
    complaintLabel: string;
    painLabel: string;
    rxLabel: string;
    rxValue: string;
    confirmBtn: string;
    editBtn: string;
  };
  queue: {
    liveBadge: string;
    kioskNum: string;
    title: string;
    subtitle: string;
    tokenLabel: string;
    servingLabel: string;
    waitLabel: string;
    deteriorateTitle: string;
    deteriorateDesc: string;
    deteriorateBtn: string;
    walletBtn: string;
  };
  wallet: {
    badge: string;
    title: string;
    subtitle: string;
    morning: string;
    noon: string;
    night: string;
    qrTitle: string;
    qrDesc: string;
    downloadBtn: string;
    med1Name: string;
    med1Purpose: string;
    med1Food: string;
    med2Name: string;
    med2Purpose: string;
    med2Food: string;
    med3Name: string;
    med3Purpose: string;
    med3Food: string;
  };
  elderly: {
    badge: string;
    qPrefix: string;
    listenBtn: string;
    yes: string;
    no: string;
    helper: string;
    q1: string;
    q2: string;
    q3: string;
  };
  child: {
    badge: string;
    title: string;
    subtitle: string;
    ageLabel: string;
    months: string;
    weightLabel: string;
    dangerTitle: string;
    danger1: string;
    danger2: string;
    danger3: string;
    danger4: string;
    dangerCheck: string;
    continueBtn: string;
  };
  stepper: {
    language: string;
    consentIdentity: string;
    safetyCheck: string;
    symptomsPain: string;
    voiceStory: string;
    queueToken: string;
    stepCount: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  or: {
    common: {
      hospitalName: 'ଜିଲ୍ଲା ମୁଖ୍ୟ ଚିକିତ୍ସାଳୟ କେନ୍ଦ୍ରାପଡ଼ା',
      subDistrict: 'ଓପିଡି ଓ ଜରୁରୀକାଳୀନ ବିଭାଗ',
      emergencyCall: 'ଜରୁରୀକାଳୀନ: ୧୦୮',
      staffPortal: 'କର୍ମଚାରୀ ପ୍ରବେଶ 🔒',
      exitToKiosk: 'ରୋଗୀ କିଓସ୍କକୁ ଫେରନ୍ତୁ',
      back: 'ପଛକୁ',
      next: 'ଆଗକୁ',
      continue: 'ଆଗକୁ ବଢ଼ନ୍ତୁ',
      confirm: 'ନିଶ୍ଚିତ କରନ୍ତୁ',
      edit: 'ପରିବର୍ତ୍ତନ କରନ୍ତୁ',
      cancel: 'ବାତିଲ୍',
      skip: 'ଏହା ଛାଡ଼ି ଆଗକୁ ବଢ଼ନ୍ତୁ',
      step: 'ସୋପାନ',
      of: '/',
      listen: 'ଶୁଣନ୍ତୁ',
      playingAudio: 'ଶୁଣାଯାଉଛି...',
      verified: 'ଯାଞ୍ଚିତ',
      alert: 'ସତର୍କତା',
      years: 'ବର୍ଷ',
      days: 'ଦିନ',
      mins: 'ମିନିଟ୍',
    },
    welcome: {
      badge: 'ଓଡ଼ିଶା ସରକାର ସ୍ୱାସ୍ଥ୍ୟ ଓ ପରିବାର କଲ୍ୟାଣ ବିଭାଗ',
      heading: 'ସ୍ୱାଗତମ୍! ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ',
      subheading: 'ସହଜରେ ଡାକ୍ତରୀ ପରାମର୍ଶ ପାଇବା ପାଇଁ ଆପଣଙ୍କ ପସନ୍ଦର ଭାଷା ସ୍ପର୍ଶ କରନ୍ତୁ',
      choosePrompt: 'ଭାଷା ବାଛି ଆଗକୁ ବଢ଼ନ୍ତୁ',
      continueBtn: 'ଆଗକୁ ବଢ଼ନ୍ତୁ',
      previewSpeech: 'ଶୁଣିବା ପାଇଁ ଚିପନ୍ତୁ',
    },
    consent: {
      badge: 'ସୂଚନା ସୁରକ୍ଷା ନିୟମାବଳୀ (DPDP ଆଇନ ୨୦୨୩)',
      title: 'ଆପଣଙ୍କ ଗୋପନୀୟତା ଓ ତଥ୍ୟ ସୁରକ୍ଷା',
      subtitle: 'ଡାକ୍ତର ଦେଖିବା ପୂର୍ବରୁ ଆପଣଙ୍କ କଥା ସୁରକ୍ଷିତ ଭାବେ ରେକର୍ଡ ହେବ',
      listenBtn: 'ଏହି ନିୟମ ଶୁଣନ୍ତୁ',
      p1Title: 'କେବଳ ଡାକ୍ତରୀ ଚିକିତ୍ସା ପାଇଁ ବ୍ୟବହାର',
      p1Desc: 'ଆପଣଙ୍କ ସ୍ୱର କେବଳ ଡାକ୍ତରଙ୍କ ନିମନ୍ତେ ପରାମର୍ଶ ନୋଟ୍ ପ୍ରସ୍ତୁତ କରିବାକୁ ବ୍ୟବହୃତ ହେବ।',
      p2Title: 'ସମ୍ପୂର୍ଣ୍ଣ ଏନକ୍ରିପ୍ଟେଡ୍ ଓ ସୁରକ୍ଷିତ',
      p2Desc: 'ଆପଣଙ୍କ ତଥ୍ୟ ଡାକ୍ତରଖାନାର ସୁରକ୍ଷିତ ସର୍ଭରରେ ଗୋପନୀୟ ରହିବ।',
      p3Title: 'ପରାମର୍ଶ ପରେ ଅଡିଓ ସ୍ୱତଃ ବିଲୋପ',
      p3Desc: 'ଡାକ୍ତର ପ୍ରେସକ୍ରିପ୍ସନ୍ ଦେବା କ୍ଷଣି ରେକର୍ଡ ହୋଇଥିବା ଅଡିଓ ସମ୍ପୂର୍ଣ୍ଣ ଡିଲିଟ୍ ହୋଇଯିବ।',
      agreeBtn: '✓ ମୁଁ ସମ୍ମତ ଅଛି — ଆଗକୁ ବଢ଼ନ୍ତୁ',
      declineBtn: 'ନାହିଁ, ମୁଁ ଲାଇନରେ ହାତଲେଖା ଟୋକନ୍ ନେବି',
    },
    proxy: {
      title: 'ଏହି ଯାଞ୍ଚ କାହା ପାଇଁ କରାଯାଉଛି?',
      subtitle: 'ଡାକ୍ତରଙ୍କୁ କିଏ ଦେଖାଇବାକୁ ଆସିଛନ୍ତି ସ୍ପର୍ଶ କରି ବାଛନ୍ତୁ',
      myselfTitle: 'ମୋ ନିଜ ପାଇଁ',
      myselfDesc: 'ରୋଗୀ ନିଜେ ଉପସ୍ଥିତ ଅଛନ୍ତି ଏବଂ ପରାମର୍ଶ ନେଉଛନ୍ତି',
      otherTitle: 'ଅନ୍ୟ କାହା ପାଇଁ',
      otherDesc: 'ପରିବାର ସଦସ୍ୟ, ଶିଶୁ କିମ୍ବା ବୃଦ୍ଧଙ୍କ ପାଇଁ ସହାୟକ ଭାବେ ଆସିଛନ୍ତି',
      relationQuestion: 'ରୋଗୀଙ୍କ ସହ ଆପଣଙ୍କ ସମ୍ପର୍କ କ’ଣ?',
      child: 'ମୋର ଶିଶୁ / ସନ୍ତାନ',
      childSub: 'ଶିଶୁରୋଗ ବିଶେଷଜ୍ଞ ପଦ୍ଧତି',
      parent: 'ବୃଦ୍ଧ ବାପା / ମା’',
      parentSub: 'ବରିଷ୍ଠ ନାଗରିକ ଅଗ୍ରାଧିକାର',
      spouse: 'ଜୀବନସାଥୀ (ସ୍ୱାମୀ / ସ୍ତ୍ରୀ)',
      spouseSub: 'ପରିବାର ସଦସ୍ୟ',
      other: 'ଅନ୍ୟ ସମ୍ପର୍କୀୟ ବା ପଡ଼ୋଶୀ',
      otherSub: 'ସହାୟକ ବ୍ୟକ୍ତି',
    },
    registration: {
      title: 'ରୋଗୀ ପଞ୍ଜୀକରଣ ବିବରଣୀ',
      subtitle: 'ଟୋକନ୍ ଓ ଡାକ୍ତରୀ ଚିଠା ପ୍ରସ୍ତୁତି ପାଇଁ ସାଧାରଣ ତଥ୍ୟ ଦିଅନ୍ତୁ',
      nameLabel: 'ରୋଗୀଙ୍କ ପୂରା ନାମ',
      namePlaceholder: 'ଉଦାହରଣ: ରମେଶ ପଟେଲ',
      ageLabel: 'ବୟସ (ବର୍ଷ)',
      childBadge: 'ଶିଶୁ',
      adultBadge: 'ପ୍ରାପ୍ତବୟସ୍କ',
      seniorBadge: 'ବରିଷ୍ଠ ନାଗରିକ',
      sexLabel: 'ଲିଙ୍ଗ',
      male: 'ପୁରୁଷ',
      female: 'ମହିଳା',
      otherSex: 'ଅନ୍ୟାନ୍ୟ',
      phoneLabel: 'ମୋବାଇଲ୍ ନମ୍ବର (ଏସଏମଏସ ଟୋକନ୍ ପାଇଁ)',
      phonePlaceholder: '୧୦ ଅଙ୍କ ବିଶିଷ୍ଟ ନମ୍ବର',
      continueBtn: 'ଜରୁରୀକାଳୀନ ଯାଞ୍ଚକୁ ଯାଆନ୍ତୁ',
    },
    safety: {
      badge: 'ଜୀବନ ରକ୍ଷାକାରୀ ସତର୍କତା ଯାଞ୍ଚ',
      title: 'ଜରୁରୀକାଳୀନ ବିପଦ ଚିହ୍ନ ଯାଞ୍ଚ',
      subtitle: 'ଏବେ ଆପଣଙ୍କର ଏହି ବିପଜ୍ଜନକ ଲକ୍ଷଣଗୁଡ଼ିକ ମଧ୍ୟରୁ କୌଣସିଟି ଅଛି କି?',
      listenPrompt: 'ସମସ୍ତ ବିପଦ ଲକ୍ଷଣ ଶୁଣନ୍ତୁ',
      rfChestPain: 'ଛାତିରେ ଭୀଷଣ ଯନ୍ତ୍ରଣା ବା ଚାପ',
      rfChestPainDesc: 'ଛାତି ଚିପି ଧରିବା ଭଳି କଷ୍ଟ, ହାତ ବା ମାଢ଼ିକୁ ଯନ୍ତ୍ରଣା ଏବଂ ପ୍ରବଳ ଝାଳ',
      rfBreathing: 'ଶ୍ୱାସକ୍ରିୟାରେ ପ୍ରବଳ କଷ୍ଟ',
      rfBreathingDesc: 'ନିଶ୍ୱାସ ନେଇ ନପାରିବା, ନୀଳ ପଡ଼ିଯିବା ବା କଥା କହି ନପାରିବା',
      rfStroke: 'ହଠାତ୍ ମୁହଁ ବଙ୍କା ହେବା ବା ଅଙ୍ଗ ଅଚଳ',
      rfStrokeDesc: 'ଗୋଟିଏ ପଟ ହାତ-ଗୋଡ଼ ଦୁର୍ବଳ ହେବା କିମ୍ବା କଥା ଅସ୍ପଷ୍ଟ ହେବା',
      rfBleeding: 'ପ୍ରବଳ ରକ୍ତସ୍ରାବ ବା ରକ୍ତ ବାନ୍ତି',
      rfBleedingDesc: 'ରକ୍ତସ୍ରାବ ବନ୍ଦ ନହେବା କିମ୍ବା କଳା ଝାଡ଼ା ହେବା ସହ ମୁଣ୍ଡ ବୁଲାଇବା',
      rfPoison: 'ସାପ କାମୁଡ଼ା ବା ବିଷାକ୍ତ କିଛି ଖାଇବା',
      rfPoisonDesc: 'କୀଟନାଶକ, ବିଷ କିମ୍ବା ସନ୍ଦେହଜନକ ବିଷଧର ସର୍ପାଘାତ',
      rfSeizure: 'ବାତ ମାରିବା ବା ଅଚେତ ହୋଇପଡ଼ିବା',
      rfSeizureDesc: 'ହଠାତ୍ ମୂର୍ଚ୍ଛା ଯିବା, ଦେହ ଥରିବା ବା ଚେତା ହରାଇବା',
      safeButton: '✓ ଏଥିରୁ କୌଣସିଟି ନାହିଁ — ମୁଁ ସୁରକ୍ଷିତ ଅଛି',
    },
    emergency: {
      badge: 'ତୁରନ୍ତ ଡାକ୍ତରୀ ସହାୟତା ଆବଶ୍ୟକ',
      title: 'ଜରୁରୀକାଳୀନ କର୍ମଚାରୀ ଆସୁଛନ୍ତି!',
      subtitle: 'ଦୟାକରି ବସିରହନ୍ତୁ, ତୁରନ୍ତ ନର୍ସ ଆପଣଙ୍କ ନିକଟକୁ ଆସୁଛନ୍ତି',
      tokenLabel: 'ଜରୁରୀକାଳୀନ ଟୋକନ୍',
      slaLabel: 'ନର୍ସ ପହଞ୍ଚିବା ସମୟ ସୀମା:',
      roomTitle: '୧ ନମ୍ବର ଜରୁରୀକାଳୀନ କକ୍ଷ',
      roomDesc: 'କିଓସ୍କର ବାମ ପାର୍ଶ୍ୱକୁ ୧୦ ମିଟର ଦୂରରେ ଅବସ୍ଥିତ',
      arrivedBtn: 'ନର୍ସ ପହଞ୍ଚିଗଲେ — ଚିକିତ୍ସା ଆରମ୍ଭ କରନ୍ତୁ',
    },
    complaints: {
      title: 'ଆପଣଙ୍କ ମୁଖ୍ୟ ସମସ୍ୟା କ’ଣ?',
      subtitle: 'ଡାକ୍ତରଙ୍କୁ ଦେଖାଇବାର ମୁଖ୍ୟ କାରଣ ବାଛନ୍ତୁ',
      durationTitle: 'କେତେ ଦିନ ହେଲା ଏହି ସମସ୍ୟା ଅଛି?',
      categories: {
        pain: { title: 'ଛାତି ବା ଶରୀର ଯନ୍ତ୍ରଣା', desc: 'ତୀବ୍ର ବା ଧୀର ବିନ୍ଧାବିନ୍ଧି' },
        fever: { title: 'ଜ୍ୱର ଓ କମ୍ପନ', desc: 'ଗରମ ଦେହ, ଥରିବା ବା ଶୀତ ଲାଗିବା' },
        respiratory: { title: 'କାଶ ଓ ନିଶ୍ୱାସ କଷ୍ଟ', desc: 'କଫ, ସଁ ସଁ ଶବ୍ଦ ବା ଫୁଲା' },
        gastro: { title: 'ପେଟ ଯନ୍ତ୍ରଣା ଓ ବାନ୍ତି', desc: 'ପେଟ କାମୁଡ଼ା, ତରଳ ଝାଡ଼ା' },
        skin: { title: 'ଚର୍ମ କୁଣ୍ଡାଇ ଓ ଘା’', desc: 'ଆଲର୍ଜି, ଫୋଟକା, ଲାଲ ଦାଗ' },
        trauma: { title: 'ଆଘାତ ବା ଖଣ୍ଡିଆ', desc: 'ପଡ଼ିଯିବା, ମୋଡ଼ି ହେବା, କଟିଯିବା' },
        general: { title: 'ନିୟମିତ ଚେକଅପ୍ ଓ ପୁରୁଣା ଔଷଧ', desc: 'ବିପି ଯାଞ୍ଚ, ଔଷଧ ପତ୍ର ନବୀକରଣ' },
      },
    },
    bodyMap: {
      title: 'ଶରୀରର କେଉଁଠି କଷ୍ଟ ହେଉଛି?',
      subtitle: 'ଯେଉଁ ଅଙ୍ଗରେ କଷ୍ଟ ବା ଯନ୍ତ୍ରଣା ହେଉଛି ସେହି ସ୍ଥାନକୁ ସ୍ପର୍ଶ କରନ୍ତୁ',
      front: 'ଆଗ ପଟ',
      back: 'ପଛ ପଟ',
      selectedCount: 'ଅଙ୍ଗ ବଛାଗଲା',
      cardiacAlert: 'ସତର୍କତା: ବାମ ଛାତି ଓ ବାମ ହାତକୁ ଯନ୍ତ୍ରଣା ହୃଦରୋଗର ଲକ୍ଷଣ ହୋଇପାରେ।',
      continueBtn: 'ଯନ୍ତ୍ରଣାର ମାତ୍ରା ବାଛନ୍ତୁ',
      regions: {
        HEAD_FOREHEAD: 'ମୁଣ୍ଡ ଓ କପାଳ',
        FACE_JAW: 'ମୁହଁ ଓ ବାମ ମାଢ଼ି',
        NECK_THROAT: 'ବେକ ଓ ତଣ୍ଟି',
        CHEST_LEFT: 'ବାମ ଛାତି (ହୃତପିଣ୍ଡ)',
        CHEST_RIGHT: 'ଡାହାଣ ଛାତି',
        ABDOMEN_UPPER: 'ଉପର ପେଟ (କଲିଜା)',
        ABDOMEN_LOWER: 'ତଳ ପେଟ ଓ ନାଭି',
        PELVIS_GROIN: 'ଜଙ୍ଘ ଓ କଟି',
        SHOULDER_LEFT: 'ବାମ କାନ୍ଧ',
        ARM_LEFT: 'ବାମ ହାତ ଓ କଚଟି',
        SHOULDER_RIGHT: 'ଡାହାଣ କାନ୍ଧ',
        ARM_RIGHT: 'ଡାହାଣ ହାତ',
        KNEE_LEFT: 'ବାମ ଆଣ୍ଠୁ',
        KNEE_RIGHT: 'ଡାହାଣ ଆଣ୍ଠୁ',
        FOOT_LEFT: 'ବାମ ପାଦ ଓ ଗୋଇଠି',
        FOOT_RIGHT: 'ଡାହାଣ ପାଦ',
        BACK_UPPER: 'ଉପର ପିଠି',
        BACK_LOWER: 'ତଳ ପିଠି ଓ ଅଣ୍ଟା',
        SPINE_CERVICAL: 'ବେକ ହାଡ଼',
        GLUTEAL: 'ନିତମ୍ବ',
        CALF_LEFT: 'ବାମ ଗୋଡ଼ ପିଣ୍ଡୁଳା',
        CALF_RIGHT: 'ଡାହାଣ ଗୋଡ଼ ପିଣ୍ଡୁଳା',
      },
    },
    painScale: {
      title: 'ଯନ୍ତ୍ରଣାର ମାତ୍ରା କେତେ ପ୍ରବଳ?',
      subtitle: 'ଆପଣଙ୍କ କଷ୍ଟ ସହ ମିଶୁଥିବା ଚେହେରାକୁ ସ୍ପର୍ଶ କରନ୍ତୁ',
      scorePrefix: 'ସ୍କୋର:',
      continueBtn: 'ସ୍ୱରରେ ବର୍ଣ୍ଣନା କରନ୍ତୁ',
      faces: [
        { score: 0, label: 'ଜମା କଷ୍ଟ ନାହିଁ', desc: 'ଶାନ୍ତ ଓ ସୁସ୍ଥ' },
        { score: 2, label: 'ଅଳ୍ପ କଷ୍ଟ ହେଉଛି', desc: 'ହାଲୁକା ବିନ୍ଧାବିନ୍ଧି' },
        { score: 4, label: 'ଟିକେ ଅଧିକ କଷ୍ଟ', desc: 'ଅସୁବିଧା ଲାଗୁଛି' },
        { score: 6, label: 'ବେଶି ଯନ୍ତ୍ରଣା', desc: 'କଷ୍ଟ ବଢ଼ିଚାଲିଛି' },
        { score: 8, label: 'ପ୍ରବଳ ଯନ୍ତ୍ରଣା', desc: 'ଭୀଷଣ କଷ୍ଟ ହେଉଛି' },
        { score: 10, label: 'ଅସହ୍ୟ କଷ୍ଟ', desc: 'ସହି ହେଉନଥିବା ଯନ୍ତ୍ରଣା' },
      ],
    },
    voice: {
      title: 'ଆପଣଙ୍କ ଭାଷାରେ କୁହନ୍ତୁ',
      subtitle: 'ମାଇକ୍ ଚିପି ନିଜ ଭାଷାରେ ରୋଗ ବିଷୟରେ ବର୍ଣ୍ଣନା କରନ୍ତୁ (ସର୍ବାଧିକ ୩୦ ସେକେଣ୍ଡ)',
      listening: 'ଶୁଣୁଛି... କୁହନ୍ତୁ',
      micReady: 'ମାଇକ୍ ପ୍ରସ୍ତୁତ ଅଛି',
      tapToSpeak: 'କହିବା ପାଇଁ ମାଇକ୍ ଚିପନ୍ତୁ',
      tapToStop: 'କହିସାରିଲେ ଏଠାରେ ଚିପନ୍ତୁ',
      transcribedTitle: 'ଆପଣଙ୍କ କଥାର ଲିପିବଦ୍ଧ ରୂପ',
      recordAgain: 'ପୁଣି କୁହନ୍ତୁ',
      factsTitle: 'ଚିହ୍ନଟ ହୋଇଥିବା ଲକ୍ଷଣ:',
      continueBtn: 'ପୁରୁଣା କାଗଜପତ୍ର ଅପଲୋଡ୍ କରନ୍ତୁ',
      sampleOdia: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି, ବାମ ହାତକୁ ଯାଉଛି। ସାଙ୍ଗରେ ଝାଳ ବୋହୁଛି ଏବଂ ନିଶ୍ୱାସ ନେବାରେ କଷ୍ଟ ହେଉଛି।',
      sampleEnglish: 'I have severe chest pain since two days, radiating down my left arm. I am sweating and breathless.',
      sampleHindi: 'मेरे सीने में दो दिन से बहुत तेज दर्द हो रहा है जो बाएं हाथ तक जा रहा है। पसीना आ रहा है और सांस फूल रही है।',
    },
    document: {
      title: 'ପୁରୁଣା ପ୍ରେସକ୍ରିପ୍ସନ୍ ବା ଔଷଧ କାଗଜ',
      subtitle: 'ପୂର୍ବରୁ ଖାଉଥିବା ଔଷଧର ଫଟୋ ଉଠାନ୍ତୁ ବା କ୍ୟାମେରା ଆଗରେ ଦେଖାନ୍ତୁ',
      tapToScan: 'କାଗଜ ସ୍କାନ୍ କରିବାକୁ ଚିପନ୍ତୁ',
      scanning: 'ପ୍ରେସକ୍ରିପ୍ସନ୍ ପଢ଼ାଚାଲିଛି...',
      scanPrompt: 'କାଗଜଟିକୁ କ୍ୟାମେରା ସମ୍ମୁଖରେ ସିଧା ଧରନ୍ତୁ',
      rxFound: 'ଔଷଧ ଚିହ୍ନଟ ହେଲା',
      confidence: 'ସଠିକତା',
      contradictionAlert: 'ସତର୍କତା: ପ୍ରେସକ୍ରିପ୍ସନରେ ଡାଇବେଟିସ୍ ଔଷଧ (ମେଟଫର୍ମିନ୍) ମିଳିଛି, ଯାହା ଡାକ୍ତରଙ୍କୁ ଜଣାଯିବ।',
      continueBtn: 'ଫଳାଫଳ ଯାଞ୍ଚ କରନ୍ତୁ',
      skipBtn: 'ମୋ ପାଖରେ ପୁରୁଣା କାଗଜ ନାହିଁ — ଆଗକୁ ବଢ଼ନ୍ତୁ',
    },
    readBack: {
      title: 'ଆପଣଙ୍କ ବିବରଣୀ ଯାଞ୍ଚ କରନ୍ତୁ',
      subtitle: 'ଟୋକନ୍ ବାହାରିବା ପୂର୍ବରୁ ସବୁକିଛି ସଠିକ୍ ଅଛି କି ନାହିଁ ଦେଖନ୍ତୁ',
      listenBtn: 'ଏହି ସାରାଂଶ ସ୍ୱରରେ ଶୁଣନ୍ତୁ',
      patientLabel: 'ରୋଗୀଙ୍କ ନାମ ଓ ବୟସ',
      complaintLabel: 'ମୁଖ୍ୟ ସମସ୍ୟା',
      painLabel: 'ଯନ୍ତ୍ରଣାର ମାତ୍ରା',
      rxLabel: 'ପୁରୁଣା ଔଷଧ ଯାଞ୍ଚ',
      rxValue: 'ମେଟଫର୍ମିନ୍ ୫୦୦ ମି.ଗ୍ରା. ଚିହ୍ନଟ ହୋଇଛି',
      confirmBtn: '✓ ସବୁ ଠିକ୍ ଅଛି — ଟୋକନ୍ ବାହାର କରନ୍ତୁ',
      editBtn: 'କିଛି ଭୁଲ୍ ଅଛି? ସଂଶୋଧନ କରନ୍ତୁ',
    },
    queue: {
      liveBadge: 'ଧାଡ଼ି ସ୍ଥିତି ଲାଇଭ୍ ଯୋଡ଼ିହୋଇଛି',
      kioskNum: 'କିଓସ୍କ ନମ୍ବର ୧',
      title: 'ଆପଣଙ୍କ ଧାଡ଼ି ସ୍ଥିତି',
      subtitle: 'ଆପଣଙ୍କ ନମ୍ବର ଆସିଲେ ମାଇକ୍ରେ ଘୋଷଣା କରାଯିବ',
      tokenLabel: 'ଆପଣଙ୍କ ଓପିଡି ଟୋକନ୍',
      servingLabel: 'ବର୍ତ୍ତମାନ ଚିକିତ୍ସିତ ହେଉଛନ୍ତି',
      waitLabel: 'ଆନୁମାନିକ ଅପେକ୍ଷା ସମୟ',
      deteriorateTitle: 'ଅଧିକ ଅସୁସ୍ଥ ଅନୁଭବ କରୁଛନ୍ତି କି?',
      deteriorateDesc: 'ଯଦି ଅପେକ୍ଷା କରୁଥିବା ସମୟରେ କଷ୍ଟ ବଢୁଛି, ତୁରନ୍ତ ଡାକ୍ତରୀ ସହାୟତା ପାଇଁ ଏଠାରେ ଚିପନ୍ତୁ।',
      deteriorateBtn: 'ମୋର ଅବସ୍ଥା ବିଗିଡ଼ି ଯାଉଛି — ନର୍ସ ଡାକନ୍ତୁ',
      walletBtn: 'ଔଷଧ ସୂଚୀ ଓ ୱାଲେଟ୍ ଦେଖନ୍ତୁ',
    },
    wallet: {
      badge: 'ରୋଗୀ ସ୍ୱାସ୍ଥ୍ୟ ୱାଲେଟ୍',
      title: 'ଔଷଧ ସୂଚୀ (ସୂର୍ଯ୍ୟ ଓ ଚନ୍ଦ୍ର ନିୟମ)',
      subtitle: 'ସଠିକ୍ ସମୟରେ ଔଷଧ ସେବନ ପାଇଁ ଚିତ୍ର ସୂଚୀ ଦେଖନ୍ତୁ',
      morning: 'ସକାଳ',
      noon: 'ଦ୍ୱିପ୍ରହର',
      night: 'ରାତି',
      qrTitle: 'ଜନ ଔଷଧି କ୍ୟୁଆର କୋଡ୍',
      qrDesc: 'ଡାକ୍ତରଖାନା ଔଷଧ କାଉଣ୍ଟରରେ ଏହି କୋଡ୍ ଦେଖାନ୍ତୁ',
      downloadBtn: 'ପ୍ରେସକ୍ରିପ୍ସନ୍ କାଗଜ ସାଇତି ରଖନ୍ତୁ',
      med1Name: 'ଆସ୍ପିରିନ୍ ୭୫ ମି.ଗ୍ରା.',
      med1Purpose: 'ହୃତପିଣ୍ଡ ସୁରକ୍ଷା ଓ ରକ୍ତ ସଞ୍ଚାଳନ ପାଇଁ',
      med1Food: 'ସକାଳ ଜଳଖିଆ ଖାଇବା ପରେ',
      med2Name: 'ମେଟଫର୍ମିନ୍ ୫୦୦ ମି.ଗ୍ରା.',
      med2Purpose: 'ରକ୍ତ ଶର୍କରା ବା ମଧୁମେହ ନିୟନ୍ତ୍ରଣ ପାଇଁ',
      med2Food: 'ଦିନ ଓ ରାତି ଖାଦ୍ୟ ସହିତ',
      med3Name: 'ଆଟୋରଭାଷ୍ଟାଟିନ୍ ୨୦ ମି.ଗ୍ରା.',
      med3Purpose: 'ରକ୍ତ ଚର୍ବି ବା କୋଲେଷ୍ଟ୍ରଲ କମାଇବା ପାଇଁ',
      med3Food: 'ରାତିରେ ଶୋଇବା ପୂର୍ବରୁ',
    },
    elderly: {
      badge: 'ବରିଷ୍ଠ ନାଗରିକ ସହଜ ମୋଡ୍',
      qPrefix: 'ପ୍ରଶ୍ନ',
      listenBtn: 'ସ୍ୱରରେ ଶୁଣନ୍ତୁ',
      yes: 'ହଁ',
      no: 'ନା',
      helper: 'ସହଜରେ ଉତ୍ତର ଦେବା ପାଇଁ ବଡ଼ ବୋତାମ ଚିପନ୍ତୁ',
      q1: 'ଆପଣଙ୍କ ଛାତିରେ ଭାରୀ ଲାଗୁଛି କିମ୍ବା ଯନ୍ତ୍ରଣା ହେଉଛି କି?',
      q2: 'ଆପଣଙ୍କ ମୁଣ୍ଡ ବୁଲାଉଛି କିମ୍ବା ଚାଲିବାରେ ଦୁର୍ବଳ ଲାଗୁଛି କି?',
      q3: 'ଆଜି ସକାଳେ ନିଜର ନିୟମିତ ଔଷଧ ଖାଇଛନ୍ତି କି?',
    },
    child: {
      badge: 'ଶିଶୁ ସ୍ୱାସ୍ଥ୍ୟ ସହାୟକ',
      title: 'ଶିଶୁ ସ୍ୱାସ୍ଥ୍ୟ ଯାଞ୍ଚ ପଦ୍ଧତି',
      subtitle: 'ଶିଶୁର ସଠିକ୍ ଔଷଧ ମାତ୍ରା ନିର୍ଦ୍ଧାରଣ ପାଇଁ ଓଜନ ଓ ବୟସ ଦିଅନ୍ତୁ',
      ageLabel: 'ଶିଶୁର ବୟସ',
      months: 'ମାସ',
      weightLabel: 'ଶିଶୁର ଓଜନ (କିଲୋଗ୍ରାମ)',
      dangerTitle: 'କୌଣସି ଜରୁରୀ ବିପଦ ଲକ୍ଷଣ ଅଛି କି?',
      danger1: 'କ୍ଷୀର କିମ୍ବା ପାଣି ପିଇପାରୁ ନାହିଁ',
      danger2: 'ଯାହା ଖାଉଛି ସବୁ ବାନ୍ତି କରିଦେଉଛି',
      danger3: 'ଅତ୍ୟଧିକ ନିସ୍ତେଜ ବା ଅଚେତ ହୋଇପଡ଼ୁଛି',
      danger4: 'ଶ୍ୱାସ ନେଲାବେଳେ ଛାତି ଖାଲ ପଶିଯାଉଛି',
      dangerCheck: 'ହଁ, ଶିଶୁର ଏହି ବିପଦ ଲକ୍ଷଣଗୁଡ଼ିକ ମଧ୍ୟରୁ ଅଛି',
      continueBtn: 'ଶିଶୁ ଡାକ୍ତରୀ ଯାଞ୍ଚକୁ ଯାଆନ୍ତୁ',
    },
    stepper: {
      language: 'ଭାଷା',
      consentIdentity: 'ସମ୍ମତି ଓ ପରିଚୟ',
      safetyCheck: 'ସୁରକ୍ଷା ଯାଞ୍ଚ',
      symptomsPain: 'ଲକ୍ଷଣ ଓ ଯନ୍ତ୍ରଣା',
      voiceStory: 'ରୋଗ ବିବରଣୀ',
      queueToken: 'ଧାଡ଼ି ଟୋକନ୍',
      stepCount: 'ପର୍ଯ୍ୟାୟ',
    },
  },

  hi: {
    common: {
      hospitalName: 'जिला मुख्य चिकित्सालय केंद्रपाड़ा',
      subDistrict: 'ओपीडी एवं आपातकालीन विभाग',
      emergencyCall: 'आपातकालीन: 108',
      staffPortal: 'स्टाफ लॉगिन 🔒',
      exitToKiosk: 'मरीज कियोस्क पर लौटें',
      back: 'पीछे',
      next: 'आगे',
      continue: 'आगे बढ़ें',
      confirm: 'पुष्टि करें',
      edit: 'बदलें',
      cancel: 'रद्द करें',
      skip: 'छोड़ें और आगे बढ़ें',
      step: 'चरण',
      of: '/',
      listen: 'सुनें',
      playingAudio: 'सुनाई दे रहा है...',
      verified: 'सत्यापित',
      alert: 'चेतावनी',
      years: 'वर्ष',
      days: 'दिन',
      mins: 'मिनट',
    },
    welcome: {
      badge: 'स्वास्थ्य एवं परिवार कल्याण विभाग',
      heading: 'नमस्ते! अपनी भाषा चुनें',
      subheading: 'आसान चिकित्सीय सहायता के लिए अपनी पसंदीदा भाषा स्पर्श करें',
      choosePrompt: 'भाषा चुनकर आगे बढ़ें',
      continueBtn: 'आगे बढ़ें',
      previewSpeech: 'सुनने के लिए स्पर्श करें',
    },
    consent: {
      badge: 'डेटा सुरक्षा अधिनियम (DPDP 2023)',
      title: 'आपकी गोपनीयता और डेटा सुरक्षा',
      subtitle: 'डॉक्टर से परामर्श से पहले आपकी बातें सुरक्षित रूप से दर्ज की जाएंगी',
      listenBtn: 'यह नियम सुनें',
      p1Title: 'केवल चिकित्सीय परामर्श हेतु उपयोग',
      p1Desc: 'आपकी आवाज केवल डॉक्टर के लिए नैदानिक पर्ची तैयार करने हेतु उपयोग होगी।',
      p2Title: 'पूरी तरह सुरक्षित एवं एन्क्रिप्टेड',
      p2Desc: 'आपका डेटा अस्पताल के सुरक्षित सर्वर पर गोपनीय रूप से संग्रहित रहेगा।',
      p3Title: 'परामर्श उपरांत ऑडियो स्वतः नष्ट',
      p3Desc: 'डॉक्टर के पर्ची हस्ताक्षर करते ही रिकॉर्ड की गई आवाज हमेशा के लिए मिटा दी जाएगी।',
      agreeBtn: '✓ मैं सहमत हूँ — आगे बढ़ें',
      declineBtn: 'असहमत — पर्ची काउंटर पर जाऊँगा',
    },
    proxy: {
      title: 'यह जांच किसके लिए कराई जा रही है?',
      subtitle: 'कृपया बताएं कि मरीज स्वयं उपस्थित हैं या कोई सहायक मदद कर रहा है',
      myselfTitle: 'मेरे अपने लिए',
      myselfDesc: 'मरीज स्वयं मौजूद हैं और परामर्श लेना चाहते हैं',
      otherTitle: 'परिवार या बच्चे के लिए',
      otherDesc: 'परिवार के सदस्य, बच्चे या बुजुर्ग की सहायता हेतु आए हैं',
      relationQuestion: 'मरीज के साथ आपका क्या संबंध है?',
      child: 'मेरा बच्चा / शिशु',
      childSub: 'बाल रोग विशेषज्ञ प्रोटोकॉल',
      parent: 'बुजुर्ग माता / पिता',
      parentSub: 'वरिष्ठ नागरिक प्राथमिकता',
      spouse: 'जीवनसाथी (पति / पत्नी)',
      spouseSub: 'परिवार के सदस्य',
      other: 'अन्य रिश्तेदार या पड़ोसी',
      otherSub: 'सहायक व्यक्ति',
    },
    registration: {
      title: 'मरीज पंजीकरण विवरण',
      subtitle: 'टोकन एवं प्रारंभिक पर्ची हेतु सामान्य जानकारी दर्ज करें',
      nameLabel: 'मरीज का पूरा नाम',
      namePlaceholder: 'उदाहरण: रमेश पटेल',
      ageLabel: 'आयु (वर्ष)',
      childBadge: 'बच्चा',
      adultBadge: 'वयस्क',
      seniorBadge: 'वरिष्ठ नागरिक',
      sexLabel: 'लिंग',
      male: 'पुरुष',
      female: 'महिला',
      otherSex: 'अन्य',
      phoneLabel: 'मोबाइल नंबर (एसएमएस टोकन हेतु)',
      phonePlaceholder: '10 अंकों का नंबर',
      continueBtn: 'आपातकालीन जांच पर जाएं',
    },
    safety: {
      badge: 'जीवन रक्षक चेतावनी जांच',
      title: 'आपातकालीन खतरे के लक्षण',
      subtitle: 'क्या आपको अभी इनमें से कोई गंभीर समस्या महसूस हो रही है?',
      listenPrompt: 'सभी खतरे के लक्षण सुनें',
      rfChestPain: 'सीने में तेज दर्द या भारीपन',
      rfChestPainDesc: 'सीने में जकड़न, बाएं हाथ या जबड़े तक दर्द और ठंडा पसीना',
      rfBreathing: 'सांस लेने में अत्यधिक तकलीफ',
      rfBreathingDesc: 'सांस फूलना, होंठ नीले पड़ना या बोलने में कठिनाई',
      rfStroke: 'अचानक मुंह टेढ़ा होना या कमजोरी',
      rfStrokeDesc: 'एक तरफ का हाथ-पैर सुन्न होना या बोली लड़खड़ाना',
      rfBleeding: 'गंभीर रक्तस्राव या खून की उल्टी',
      rfBleedingDesc: 'अनियंत्रित खून बहना या काला मल आना व चक्कर',
      rfPoison: 'सांप का काटना या जहरीली वस्तु का सेवन',
      rfPoisonDesc: 'कीटनाशक, जहर या जहरीले जीव का दंश',
      rfSeizure: 'दौरा पड़ना या अचानक बेहोशी',
      rfSeizureDesc: 'शरीर में कंपन, अकड़न या सुध-बुध खोना',
      safeButton: '✓ इनमें से कोई नहीं — मैं सुरक्षित हूँ',
    },
    emergency: {
      badge: 'तत्काल चिकित्सीय सहायता आवश्यक',
      title: 'इमरजेंसी स्टाफ आ रहा है!',
      subtitle: 'कृपया वहीं बैठे रहें, नर्स तुरंत आपके पास पहुंच रही है',
      tokenLabel: 'आपातकालीन टोकन',
      slaLabel: 'नर्स रिस्पांस समय सीमा:',
      roomTitle: 'कमरा नंबर 1 (इमरजेंसी ट्रॉमा बे)',
      roomDesc: 'कियोस्क से बाईं ओर 10 मीटर की दूरी पर स्थित',
      arrivedBtn: 'नर्स पहुंच गई हैं — जांच शुरू करें',
    },
    complaints: {
      title: 'आपकी मुख्य समस्या क्या है?',
      subtitle: 'डॉक्टर से मिलने का प्रमुख कारण स्पर्श करें',
      durationTitle: 'यह समस्या कितने दिनों से है?',
      categories: {
        pain: { title: 'सीने या शरीर में दर्द', desc: 'तीखा या हल्का लगातार दर्द' },
        fever: { title: 'बुखार एवं कंपकंपी', desc: 'तेज तापमान, ठंड लगना' },
        respiratory: { title: 'खांसी एवं सांस की तकलीफ', desc: 'बलगम, घबराहट, सांस फूलना' },
        gastro: { title: 'पेट दर्द एवं उल्टी', desc: 'मरोड़, दस्त, जी मिचलाना' },
        skin: { title: 'त्वचा में खुजली या चकत्ते', desc: 'एलर्जी, दाने, लाल निशान' },
        trauma: { title: 'चोट, मोच या घाव', desc: 'गिरना, कटना या छिलना' },
        general: { title: 'नियमित जांच व पुरानी दवा', desc: 'बीपी जांच, पुरानी पर्ची रीफिल' },
      },
    },
    bodyMap: {
      title: 'शरीर में दर्द कहाँ हो रहा है?',
      subtitle: 'जिस अंग में दर्द या भारीपन है, उस भाग को स्पर्श करें',
      front: 'आगे का भाग',
      back: 'पीछे का भाग',
      selectedCount: 'अंग चुने गए',
      cardiacAlert: 'सावधानी: बाएं सीने और बाएं हाथ में दर्द दिल के दौरे का संकेत हो सकता है।',
      continueBtn: 'दर्द की तीव्रता बताएं',
      regions: {
        HEAD_FOREHEAD: 'सिर व माथा',
        FACE_JAW: 'चेहरा व बायां जबड़ा',
        NECK_THROAT: 'गर्दन व गला',
        CHEST_LEFT: 'बायां सीना (हृदय)',
        CHEST_RIGHT: 'दायां सीना',
        ABDOMEN_UPPER: 'ऊपरी पेट (यकृत/लिवर)',
        ABDOMEN_LOWER: 'निचला पेट व नाभि',
        PELVIS_GROIN: 'कमर व जांघ',
        SHOULDER_LEFT: 'बायां कंधा',
        ARM_LEFT: 'बायां हाथ व कलाई',
        SHOULDER_RIGHT: 'दायां कंधा',
        ARM_RIGHT: 'दायां हाथ',
        KNEE_LEFT: 'बायां घुटना',
        KNEE_RIGHT: 'दायां घुटना',
        FOOT_LEFT: 'बायां पैर व टखना',
        FOOT_RIGHT: 'दायां पैर',
        BACK_UPPER: 'ऊपरी पीठ',
        BACK_LOWER: 'निचली पीठ व कमर',
        SPINE_CERVICAL: 'गर्दन की रीढ़',
        GLUTEAL: 'नितंब',
        CALF_LEFT: 'बाईं पिंडली',
        CALF_RIGHT: 'दाईं पिंडली',
      },
    },
    painScale: {
      title: 'दर्द कितना तेज है?',
      subtitle: 'अपने दर्द के अनुसार चेहरे के भाव को स्पर्श करें',
      scorePrefix: 'स्कोर:',
      continueBtn: 'आवाज में विवरण दें',
      faces: [
        { score: 0, label: 'बिल्कुल दर्द नहीं', desc: 'शांत एवं सहज' },
        { score: 2, label: 'हल्का सा दर्द', desc: 'मामूली असहजता' },
        { score: 4, label: 'थोड़ा और दर्द', desc: 'परेशानी बढ़ रही है' },
        { score: 6, label: 'काफी तेज दर्द', desc: 'दर्द सहा नहीं जा रहा' },
        { score: 8, label: 'बहुत भयंकर दर्द', desc: 'अत्यधिक पीड़ा' },
        { score: 10, label: 'असहनीय दर्द', desc: 'चरम सीमा का दर्द' },
      ],
    },
    voice: {
      title: 'अपनी आवाज में बताएं',
      subtitle: 'माइक दबाकर अपनी भाषा में अपनी बीमारी का हाल कहें (अधिकतम 30 सेकंड)',
      listening: 'सुन रहे हैं... बोलिए',
      micReady: 'माइक तैयार है',
      tapToSpeak: 'बोलने के लिए माइक दबाएं',
      tapToStop: 'बोलने के बाद यहाँ दबाएं',
      transcribedTitle: 'आपकी आवाज से लिखा गया विवरण',
      recordAgain: 'दोबारा बोलें',
      factsTitle: 'पहचाने गए लक्षण:',
      continueBtn: 'पुरानी पर्ची या रिपोर्ट अपलोड करें',
      sampleOdia: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି।',
      sampleEnglish: 'I have severe chest pain for two days radiating to left arm with cold sweat.',
      sampleHindi: 'मेरे सीने में दो दिन से बहुत तेज दर्द हो रहा है जो बाएं हाथ तक जा रहा है। पसीना आ रहा है और सांस फूल रही है।',
    },
    document: {
      title: 'पुरानी पर्ची या दवा का पर्चा',
      subtitle: 'पहले ली गई दवाओं की फोटो खींचें या स्कैनर के सामने रखें',
      tapToScan: 'कागज स्कैन करने हेतु दबाएं',
      scanning: 'पर्चा पढ़ा जा रहा है...',
      scanPrompt: 'दवा का पर्चा कैमरे के सामने सीधा रखें',
      rxFound: 'दवा पहचानी गई',
      confidence: 'सटीकता',
      contradictionAlert: 'सावधानी: पर्चे पर डायबिटीज की दवा (मेटफॉर्मिन) पाई गई है, जिसे डॉक्टर को सूचित किया जाएगा।',
      continueBtn: 'विवरण की समीक्षा करें',
      skipBtn: 'मेरे पास कोई पुराना पर्चा नहीं है — आगे बढ़ें',
    },
    readBack: {
      title: 'अपने विवरण की जांच करें',
      subtitle: 'टोकन निकलने से पहले कृपया सुनिश्चित करें कि सभी जानकारी सही है',
      listenBtn: 'यह सारांश बोलकर सुनें',
      patientLabel: 'मरीज का नाम एवं उम्र',
      complaintLabel: 'मुख्य समस्या',
      painLabel: 'दर्द की तीव्रता',
      rxLabel: 'पुरानी दवा जांच',
      rxValue: 'मेटफॉर्मिन 500 मिलीग्राम सक्रिय पाई गई',
      confirmBtn: '✓ सब सही है — टोकन प्राप्त करें',
      editBtn: 'कुछ गलत है? सुधारें',
    },
    queue: {
      liveBadge: 'लाइव कतार स्थिति जुड़ी हुई है',
      kioskNum: 'कियोस्क नंबर 1',
      title: 'आपकी ओपीडी कतार स्थिति',
      subtitle: 'आपका नंबर आने पर लाउडस्पीकर पर पुकारा जाएगा',
      tokenLabel: 'आपका ओपीडी टोकन',
      servingLabel: 'अभी डॉक्टर के पास',
      waitLabel: 'अनुमानित प्रतीक्षा समय',
      deteriorateTitle: 'क्या तबीयत ज्यादा बिगड़ रही है?',
      deteriorateDesc: 'यदि प्रतीक्षा करते समय तकलीफ अचानक बढ़ रही है, तो तत्काल सहायता के लिए यहाँ दबाएं।',
      deteriorateBtn: 'मेरी तबीयत बिगड़ रही है — नर्स को बुलाएं',
      walletBtn: 'दवा अनुसूची एवं वॉलेट देखें',
    },
    wallet: {
      badge: 'मरीज स्वास्थ्य वॉलेट',
      title: 'दवा समय सारणी (सूर्य व चंद्रमा नियम)',
      subtitle: 'सही समय पर दवा सेवन हेतु चित्र आधारित समय सारणी',
      morning: 'सुबह',
      noon: 'दोपहर',
      night: 'रात',
      qrTitle: 'जन औषधि क्यूआर कोड',
      qrDesc: 'अस्पताल के दवा काउंटर पर यह कोड दिखाएं',
      downloadBtn: 'दवा पर्ची डाउनलोड करें',
      med1Name: 'एस्पिरिन 75 मि.ग्रा.',
      med1Purpose: 'दिल की सुरक्षा एवं खून के थक्के रोकने हेतु',
      med1Food: 'सुबह नाश्ते के बाद',
      med2Name: 'मेटफॉर्मिन 500 मि.ग्रा.',
      med2Purpose: 'ब्लड शुगर एवं मधुमेह नियंत्रण हेतु',
      med2Food: 'दिन व रात के खाने के साथ',
      med3Name: 'एटोरवास्टेटिन 20 मि.ग्रा.',
      med3Purpose: 'कोलेस्ट्रॉल कम करने हेतु',
      med3Food: 'रात को सोने से पहले',
    },
    elderly: {
      badge: 'वरिष्ठ नागरिक आसान मोड',
      qPrefix: 'प्रश्न',
      listenBtn: 'आवाज में सुनें',
      yes: 'हाँ',
      no: 'नहीं',
      helper: 'आसानी से जवाब देने के लिए बड़े बटन दबाएं',
      q1: 'क्या आपके सीने में भारीपन या दर्द महसूस हो रहा है?',
      q2: 'क्या आपको चक्कर आ रहा है या चलने में लड़खड़ाहट है?',
      q3: 'क्या आज सुबह आपने अपनी नियमित दवाइयां ली हैं?',
    },
    child: {
      badge: 'शिशु स्वास्थ्य सुरक्षा',
      title: 'शिशु ट्राइएज जांच',
      subtitle: 'बच्चे की सही दवा खुराक हेतु सही वजन एवं उम्र बताएं',
      ageLabel: 'बच्चे की उम्र',
      months: 'महीने',
      weightLabel: 'बच्चे का वजन (किलोग्राम)',
      dangerTitle: 'क्या इनमें से कोई गंभीर खतरा है?',
      danger1: 'दूध या पानी पीने में असमर्थ',
      danger2: 'जो भी पीता है उल्टी कर देता है',
      danger3: 'अत्यधिक सुस्त या बेहोश होना',
      danger4: 'सांस लेते समय छाती का धंसना',
      dangerCheck: 'हाँ, बच्चे में इनमें से 1 या अधिक खतरे के लक्षण हैं',
      continueBtn: 'शिशु जांच हेतु आगे बढ़ें',
    },
    stepper: {
      language: 'भाषा',
      consentIdentity: 'सहमति व पहचान',
      safetyCheck: 'सुरक्षा जांच',
      symptomsPain: 'लक्षण व दर्द',
      voiceStory: 'रोग विवरण',
      queueToken: 'कतार टोकन',
      stepCount: 'चरण',
    },
  },

  en: {
    common: {
      hospitalName: 'District Hospital Kendrapara',
      subDistrict: 'OPD & Emergency Resuscitation',
      emergencyCall: 'Emergency: 108',
      staffPortal: 'Staff Portal 🔒',
      exitToKiosk: 'Return to Patient Kiosk',
      back: 'Back',
      next: 'Next',
      continue: 'Continue',
      confirm: 'Confirm',
      edit: 'Edit Details',
      cancel: 'Cancel',
      skip: 'Skip & Continue',
      step: 'Step',
      of: 'of',
      listen: 'Listen Aloud',
      playingAudio: 'Playing voice prompt...',
      verified: 'Verified',
      alert: 'Alert',
      years: 'years',
      days: 'days',
      mins: 'mins',
    },
    welcome: {
      badge: 'Department of Health & Family Welfare',
      heading: 'Welcome! Choose Your Language',
      subheading: 'Touch any card below to proceed in your preferred tongue',
      choosePrompt: 'Select a language to begin',
      continueBtn: 'Continue',
      previewSpeech: 'Touch to hear voice',
    },
    consent: {
      badge: 'Data Protection Compliance (DPDP Act 2023)',
      title: 'Your Privacy & Clinical Consent',
      subtitle: 'Your spoken answers will assist the doctor in preparing your consultation chart',
      listenBtn: 'Listen to this privacy policy',
      p1Title: 'Used Solely for Medical Triage',
      p1Desc: 'Voice data is transcribed solely into clinical notes for doctor review.',
      p2Title: 'Fully Encrypted & Protected',
      p2Desc: 'Data is protected on secure hospital servers under strict privacy safeguards.',
      p3Title: 'Automatic Voice Erasure',
      p3Desc: 'Raw audio is permanently purged as soon as the physician signs your prescription.',
      agreeBtn: '✓ I Consent — Proceed to Intake',
      declineBtn: 'Decline — Get Manual Paper Slip',
    },
    proxy: {
      title: 'Who is this consultation for?',
      subtitle: 'Indicate whether the patient is self-reporting or assisted by a relative',
      myselfTitle: 'For Myself (Patient)',
      myselfDesc: 'Patient is present and self-reporting symptoms',
      otherTitle: 'For Someone Else (Family / Child)',
      otherDesc: 'Accompanying an elder, infant, or dependent relative',
      relationQuestion: 'What is your relationship to the patient?',
      child: 'My Child / Infant',
      childSub: 'Pediatric protocol active',
      parent: 'Elderly Parent',
      parentSub: 'Senior citizen priority',
      spouse: 'Spouse (Husband / Wife)',
      spouseSub: 'Immediate family',
      other: 'Other Relative / Escort',
      otherSub: 'Guardian or caregiver',
    },
    registration: {
      title: 'Patient Demographic Profile',
      subtitle: 'Enter basic details to print your OPD queue token',
      nameLabel: 'Patient Full Name',
      namePlaceholder: 'e.g. Ramesh Patel',
      ageLabel: 'Age (Years)',
      childBadge: 'Child',
      adultBadge: 'Adult',
      seniorBadge: 'Senior Citizen',
      sexLabel: 'Biological Sex',
      male: 'Male',
      female: 'Female',
      otherSex: 'Other',
      phoneLabel: 'Mobile Phone (For SMS Token)',
      phonePlaceholder: '10-digit mobile number',
      continueBtn: 'Proceed to Safety Screening',
    },
    safety: {
      badge: 'Life-Critical Safety Gate',
      title: 'Emergency Red-Flag Screening',
      subtitle: 'Are you experiencing any of these life-threatening symptoms right now?',
      listenPrompt: 'Listen to emergency symptoms aloud',
      rfChestPain: 'Crushing Chest Pain or Pressure',
      rfChestPainDesc: 'Tightness radiating to left arm/jaw, accompanied by cold sweats',
      rfBreathing: 'Severe Shortness of Breath',
      rfBreathingDesc: 'Gasping for air, blue lips, or unable to speak full sentences',
      rfStroke: 'Sudden Face Droop or Weakness',
      rfStrokeDesc: 'One-sided arm/leg weakness, confusion, or slurred speech',
      rfBleeding: 'Heavy Uncontrolled Bleeding',
      rfBleedingDesc: 'Vomiting dark blood or severe bleeding with lightheadedness',
      rfPoison: 'Snakebite, Poisoning, or Chemical Exposure',
      rfPoisonDesc: 'Suspected venomous snakebite or toxic ingestion',
      rfSeizure: 'Active Convulsion or Loss of Consciousness',
      rfSeizureDesc: 'Sudden collapse, uncontrollable shaking, or unresponsiveness',
      safeButton: '✓ None of these — I feel safe from immediate danger',
    },
    emergency: {
      badge: 'Immediate Medical Attention Required',
      title: 'Emergency Team Dispatched!',
      subtitle: 'Please remain seated. A triage nurse is arriving at your kiosk now.',
      tokenLabel: 'Emergency Token',
      slaLabel: 'Nurse Response Target SLA:',
      roomTitle: 'Room 1 (Emergency Trauma Bay)',
      roomDesc: 'Located 10 meters to your left',
      arrivedBtn: 'Nurse Has Arrived — Start Treatment',
    },
    complaints: {
      title: 'What is your primary complaint?',
      subtitle: 'Select the main issue that brought you to the hospital today',
      durationTitle: 'How long have you had this problem?',
      categories: {
        pain: { title: 'Chest or Body Pain', desc: 'Sharp, dull, or aching pain' },
        fever: { title: 'Fever & Chills', desc: 'High body temperature, shivering' },
        respiratory: { title: 'Cough & Breathing Issue', desc: 'Phlegm, wheezing, breathlessness' },
        gastro: { title: 'Stomach Ache & Vomiting', desc: 'Cramps, nausea, loose motions' },
        skin: { title: 'Skin Rash or Itching', desc: 'Allergies, boils, redness' },
        trauma: { title: 'Injury, Fall or Cut', desc: 'Sprains, cuts, minor trauma' },
        general: { title: 'Routine Checkup & Refill', desc: 'Blood pressure check, medicine renewal' },
      },
    },
    bodyMap: {
      title: 'Where does it hurt?',
      subtitle: 'Touch the anatomical areas where you feel pain or discomfort',
      front: 'Anterior View (Front)',
      back: 'Posterior View (Back)',
      selectedCount: 'regions selected',
      cardiacAlert: 'Alert: Left chest pain radiating to left arm/jaw is flagged for Acute Coronary Syndrome.',
      continueBtn: 'Rate Pain Severity',
      regions: {
        HEAD_FOREHEAD: 'Head & Forehead',
        FACE_JAW: 'Face & Left Jaw',
        NECK_THROAT: 'Neck & Throat',
        CHEST_LEFT: 'Left Chest (Heart Area)',
        CHEST_RIGHT: 'Right Chest',
        ABDOMEN_UPPER: 'Upper Abdomen (Epigastric)',
        ABDOMEN_LOWER: 'Lower Abdomen & Umbilicus',
        PELVIS_GROIN: 'Pelvis & Groin',
        SHOULDER_LEFT: 'Left Shoulder',
        ARM_LEFT: 'Left Arm & Wrist',
        SHOULDER_RIGHT: 'Right Shoulder',
        ARM_RIGHT: 'Right Arm',
        KNEE_LEFT: 'Left Knee',
        KNEE_RIGHT: 'Right Knee',
        FOOT_LEFT: 'Left Foot & Ankle',
        FOOT_RIGHT: 'Right Foot',
        BACK_UPPER: 'Upper Back & Scapula',
        BACK_LOWER: 'Lower Back & Lumbar',
        SPINE_CERVICAL: 'Cervical Spine',
        GLUTEAL: 'Gluteal / Hip',
        CALF_LEFT: 'Left Calf',
        CALF_RIGHT: 'Right Calf',
      },
    },
    painScale: {
      title: 'How severe is your pain?',
      subtitle: 'Touch the face that best represents your current level of hurt',
      scorePrefix: 'Score:',
      continueBtn: 'Describe in Your Own Words',
      faces: [
        { score: 0, label: 'No Hurt', desc: 'Calm, completely comfortable' },
        { score: 2, label: 'Hurts Little Bit', desc: 'Mild noticeable ache' },
        { score: 4, label: 'Hurts Little More', desc: 'Uncomfortable ache' },
        { score: 6, label: 'Hurts Even More', desc: 'Moderate intense pain' },
        { score: 8, label: 'Hurts Whole Lot', desc: 'Severe debilitating pain' },
        { score: 10, label: 'Hurts Worst Possible', desc: 'Unbearable agony' },
      ],
    },
    voice: {
      title: 'Tell Your Story in Voice',
      subtitle: 'Press and hold to describe your illness in your natural dialect (Up to 30s)',
      listening: 'Listening to your voice...',
      micReady: 'Microphone is ready',
      tapToSpeak: 'Press to Speak',
      tapToStop: 'Press to Finish',
      transcribedTitle: 'Voice Transcription',
      recordAgain: 'Record Again',
      factsTitle: 'Identified Clinical Facts:',
      continueBtn: 'Upload Old Prescriptions / Reports',
      sampleOdia: 'ମୋ ଛାତିରେ ଦୁଇ ଦିନ ହେଲା ପ୍ରବଳ ଯନ୍ତ୍ରଣା ହେଉଛି।',
      sampleEnglish: 'I have had crushing chest pain for two days radiating to my left arm, with cold sweating and shortness of breath.',
      sampleHindi: 'मेरे सीने में दो दिन से बहुत तेज दर्द हो रहा है जो बाएं हाथ तक जा रहा है।',
    },
    document: {
      title: 'Previous Prescriptions & Reports',
      subtitle: 'Hold your old paper prescription in front of the camera to verify past medications',
      tapToScan: 'Touch to Scan Document',
      scanning: 'Reading prescription...',
      scanPrompt: 'Align prescription inside the guide box',
      rxFound: 'Prescription Recognized',
      confidence: 'OCR Confidence',
      contradictionAlert: 'Note: Detected Metformin 500mg indicates diabetes therapy, flagged for doctor reconciliation.',
      continueBtn: 'Review Full Summary',
      skipBtn: 'I do not have past documents — Continue',
    },
    readBack: {
      title: 'Verify Your Information',
      subtitle: 'Please confirm that your symptoms have been recorded correctly before printing token',
      listenBtn: 'Listen to spoken summary',
      patientLabel: 'Patient Name & Age',
      complaintLabel: 'Primary Complaint',
      painLabel: 'Reported Pain Score',
      rxLabel: 'Document Verification',
      rxValue: 'Metformin 500mg active on prescription',
      confirmBtn: '✓ Everything is Correct — Print OPD Token',
      editBtn: 'Something is Wrong? Edit Details',
    },
    queue: {
      liveBadge: 'Live Queue Connected',
      kioskNum: 'Kiosk #01',
      title: 'Your OPD Queue Status',
      subtitle: 'You will be called over the audio speaker when it is your turn',
      tokenLabel: 'Your OPD Token',
      servingLabel: 'Currently Consulting',
      waitLabel: 'Estimated Wait Time',
      deteriorateTitle: 'Feeling suddenly worse?',
      deteriorateDesc: 'If your pain or breathlessness is intensifying while waiting, alert the care team immediately.',
      deteriorateBtn: 'My Condition is Worsening — Call Nurse',
      walletBtn: 'View Medicine Schedule & Health Wallet',
    },
    wallet: {
      badge: 'Patient Health Wallet',
      title: 'Medication Schedule (Sun & Moon)',
      subtitle: 'Visual timing schedule to take medications properly',
      morning: 'Morning',
      noon: 'Afternoon',
      night: 'Night',
      qrTitle: 'Jan Aushadhi Pharmacy QR',
      qrDesc: 'Present this QR code at the hospital dispensary counter',
      downloadBtn: 'Download Prescription Card',
      med1Name: 'Tab Aspirin 75mg',
      med1Purpose: 'Heart protection and clot prevention',
      med1Food: 'After morning breakfast',
      med2Name: 'Tab Metformin 500mg',
      med2Purpose: 'Blood sugar and diabetes control',
      med2Food: 'With lunch and dinner',
      med3Name: 'Tab Atorvastatin 20mg',
      med3Purpose: 'Cholesterol and lipid reduction',
      med3Food: 'At night before sleep',
    },
    elderly: {
      badge: 'Senior Citizen Assisted Mode',
      qPrefix: 'Question',
      listenBtn: 'Listen Aloud',
      yes: 'YES',
      no: 'NO',
      helper: 'Large tactile buttons for easy touch interaction',
      q1: 'Do you feel heavy pressure, tightness, or pain in your chest?',
      q2: 'Are you feeling dizzy, unsteady, or difficulty standing?',
      q3: 'Did you take your prescribed morning medications today?',
    },
    child: {
      badge: 'Pediatric Care Mode',
      title: 'Child Health Triage Intake',
      subtitle: 'Provide child weight and age for accurate pediatric dosing',
      ageLabel: 'Child Age',
      months: 'Months',
      weightLabel: 'Child Weight (Kilograms)',
      dangerTitle: 'Does the child have any of these danger signs?',
      danger1: 'Unable to drink liquids or breastfeed',
      danger2: 'Vomits everything swallowed',
      danger3: 'Lethargic, unusually sleepy, or unconscious',
      danger4: 'Chest indrawing (sucking in) while breathing',
      dangerCheck: 'Yes, child has one or more of these danger signs',
      continueBtn: 'Proceed to Pediatric Triage',
    },
    stepper: {
      language: 'Language',
      consentIdentity: 'Consent & Identity',
      safetyCheck: 'Safety Check',
      symptomsPain: 'Symptoms & Pain',
      voiceStory: 'Narrative',
      queueToken: 'Queue Token',
      stepCount: 'Step',
    },
  },
};
