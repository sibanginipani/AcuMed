// ==============================================================================
// Complete Odisha Geographic Structure (All 30 Districts & Administrative Blocks)
// Standard tri-lingual support (Odia, English, Hindi) for clinical registration.
// ==============================================================================

export interface BlockInfo {
  id: string;
  nameEn: string;
  nameOr: string;
  nameHi?: string;
}

export interface DistrictInfo {
  id: string;
  nameEn: string;
  nameOr: string;
  nameHi?: string;
  blocks: BlockInfo[];
}

export interface DistrictOption {
  id: string;
  name: string;
  label: string;
  nameEn: string;
  nameOr: string;
  nameHi?: string;
}

export interface BlockOption {
  id: string;
  name: string;
  label: string;
  nameEn: string;
  nameOr: string;
  nameHi?: string;
}

export const ODISHA_DISTRICTS: DistrictInfo[] = [
  {
    id: 'Angul',
    nameEn: 'Angul',
    nameOr: 'ଅନୁଗୋଳ',
    nameHi: 'अनुगुल',
    blocks: [
      { id: 'Angul Sadar', nameEn: 'Angul Sadar', nameOr: 'ଅନୁଗୋଳ ସଦର', nameHi: 'अनुगुल सदर' },
      { id: 'Athmallik', nameEn: 'Athmallik', nameOr: 'ଆଠମଲ୍ଲିକ', nameHi: 'आठमल्लिक' },
      { id: 'Banarpal', nameEn: 'Banarpal', nameOr: 'ବଣରପାଳ', nameHi: 'बनारपाल' },
      { id: 'Chhendipada', nameEn: 'Chhendipada', nameOr: 'ଛେଣ୍ଡିପଦା', nameHi: 'छेंडीपदा' },
      { id: 'Kaniha', nameEn: 'Kaniha', nameOr: 'କଣିହାଁ', nameHi: 'कनिहा' },
      { id: 'Kishorenagar', nameEn: 'Kishorenagar', nameOr: 'କିଶୋରନଗର', nameHi: 'किशोरीनगर' },
      { id: 'Pallahara', nameEn: 'Pallahara', nameOr: 'ପାଲଲହଡ଼ା', nameHi: 'पल्लहरा' },
      { id: 'Talcher', nameEn: 'Talcher', nameOr: 'ତାଳଚେର', nameHi: 'तालचेर' },
    ],
  },
  {
    id: 'Balangir',
    nameEn: 'Balangir',
    nameOr: 'ବଲାଙ୍ଗୀର',
    nameHi: 'बलांगिर',
    blocks: [
      { id: 'Balangir Sadar', nameEn: 'Balangir Sadar', nameOr: 'ବଲାଙ୍ଗୀର ସଦର', nameHi: 'बलांगिर सदर' },
      { id: 'Agalpur', nameEn: 'Agalpur', nameOr: 'ଅଗଲପୁର', nameHi: 'अगलपुर' },
      { id: 'Bangomunda', nameEn: 'Bangomunda', nameOr: 'ବଙ୍ଗୋମୁଣ୍ଡା', nameHi: 'बंगामुंडा' },
      { id: 'Belpada', nameEn: 'Belpada', nameOr: 'ବେଲପଡ଼ା', nameHi: 'बेलपड़ा' },
      { id: 'Deogaon', nameEn: 'Deogaon', nameOr: 'ଦେଓଗାଁ', nameHi: 'देवगांव' },
      { id: 'Gudvella', nameEn: 'Gudvella (Tentulikhunti)', nameOr: 'ଗୁଡ଼ଭେଲ୍ଲା', nameHi: 'गुड़वेल्ला' },
      { id: 'Khaprakhol', nameEn: 'Khaprakhol', nameOr: 'ଖପ୍ରାଖୋଲ', nameHi: 'खपराखोल' },
      { id: 'Loisingha', nameEn: 'Loisingha', nameOr: 'ଲୋଇସିଂହା', nameHi: 'लोइसिंघा' },
      { id: 'Muribahal', nameEn: 'Muribahal', nameOr: 'ମୁରିବାହାଲ', nameHi: 'मुरीबहाल' },
      { id: 'Patnagarh', nameEn: 'Patnagarh', nameOr: 'ପାଟଣାଗଡ଼', nameHi: 'पाटनगढ़' },
      { id: 'Puintala', nameEn: 'Puintala', nameOr: 'ପୁଇଁନ୍ତଳା', nameHi: 'पुईंतला' },
      { id: 'Saintala', nameEn: 'Saintala', nameOr: 'ସଇଁନ୍ତଳା', nameHi: 'सैंतला' },
      { id: 'Titilagarh', nameEn: 'Titilagarh', nameOr: 'ତିତଲାଗଡ଼', nameHi: 'टिटिलागढ़' },
      { id: 'Turekela', nameEn: 'Turekela', nameOr: 'ତୁରେକେଲା', nameHi: 'तुरेकेला' },
    ],
  },
  {
    id: 'Balasore',
    nameEn: 'Balasore (Baleswar)',
    nameOr: 'ବାଲେଶ୍ୱର',
    nameHi: 'बालेश्वर',
    blocks: [
      { id: 'Baleswar Sadar', nameEn: 'Baleswar Sadar', nameOr: 'ବାଲେଶ୍ୱର ସଦର', nameHi: 'बालेश्वर सदर' },
      { id: 'Bahanaga', nameEn: 'Bahanaga', nameOr: 'ବାହାନଗା', nameHi: 'बाहानागा' },
      { id: 'Baliapal', nameEn: 'Baliapal', nameOr: 'ବାଲିଆପାଳ', nameHi: 'बालियापाल' },
      { id: 'Basta', nameEn: 'Basta', nameOr: 'ବସ୍ତା', nameHi: 'बस्ता' },
      { id: 'Bhograi', nameEn: 'Bhograi', nameOr: 'ଭୋଗରାଇ', nameHi: 'भोगराई' },
      { id: 'Jaleswar', nameEn: 'Jaleswar', nameOr: 'ଜଳେଶ୍ୱର', nameHi: 'जलेश्वर' },
      { id: 'Khaira', nameEn: 'Khaira', nameOr: 'ଖଇରା', nameHi: 'खैरा' },
      { id: 'Nilgiri', nameEn: 'Nilgiri', nameOr: 'ନୀଳଗିରି', nameHi: 'नीलगिरि' },
      { id: 'Oupada', nameEn: 'Oupada', nameOr: 'ଔପଦା', nameHi: 'औपदा' },
      { id: 'Remuna', nameEn: 'Remuna', nameOr: 'ରେମୁଣା', nameHi: 'रेमुणा' },
      { id: 'Simulia', nameEn: 'Simulia', nameOr: 'ସିମୁଳିଆ', nameHi: 'सिमुलिया' },
      { id: 'Soro', nameEn: 'Soro', nameOr: 'ସୋର', nameHi: 'सोरो' },
    ],
  },
  {
    id: 'Bargarh',
    nameEn: 'Bargarh',
    nameOr: 'ବରଗଡ଼',
    nameHi: 'बरगढ़',
    blocks: [
      { id: 'Bargarh Sadar', nameEn: 'Bargarh Sadar', nameOr: 'ବରଗଡ଼ ସଦର', nameHi: 'बरगढ़ सदर' },
      { id: 'Ambabhona', nameEn: 'Ambabhona', nameOr: 'ଅମ୍ବାଭୋନା', nameHi: 'अम्बाभोना' },
      { id: 'Attabira', nameEn: 'Attabira', nameOr: 'ଅତାବିରା', nameHi: 'अत्ताबीरा' },
      { id: 'Barpali', nameEn: 'Barpali', nameOr: 'ବରପାଲି', nameHi: 'बरपाली' },
      { id: 'Bhatli', nameEn: 'Bhatli', nameOr: 'ଭାଟଲି', nameHi: 'भाटली' },
      { id: 'Bheden', nameEn: 'Bheden', nameOr: 'ଭେଡ଼େନ', nameHi: 'भेडेन' },
      { id: 'Bijepur', nameEn: 'Bijepur', nameOr: 'ବିଜେପୁର', nameHi: 'बिजेपुर' },
      { id: 'Gaisilet', nameEn: 'Gaisilet', nameOr: 'ଗାଇସିଲେଟ', nameHi: 'गईसिलेट' },
      { id: 'Jharbandh', nameEn: 'Jharbandh', nameOr: 'ଝାରବନ୍ଧ', nameHi: 'झारबंध' },
      { id: 'Padmapur', nameEn: 'Padmapur', nameOr: 'ପଦ୍ମପୁର', nameHi: 'पद्मपुर' },
      { id: 'Paikmal', nameEn: 'Paikmal', nameOr: 'ପାଇକମାଳ', nameHi: 'पाइकमल' },
      { id: 'Sohela', nameEn: 'Sohela', nameOr: 'ସୋହେଲା', nameHi: 'सोहेला' },
    ],
  },
  {
    id: 'Bhadrak',
    nameEn: 'Bhadrak',
    nameOr: 'ଭଦ୍ରକ',
    nameHi: 'भद्रक',
    blocks: [
      { id: 'Bhadrak Sadar', nameEn: 'Bhadrak Sadar', nameOr: 'ଭଦ୍ରକ ସଦର', nameHi: 'भद्रक सदर' },
      { id: 'Basudevpur', nameEn: 'Basudevpur', nameOr: 'ବାସୁଦେବପୁର', nameHi: 'वासुदेवपुर' },
      { id: 'Bhandaripokhari', nameEn: 'Bhandaripokhari', nameOr: 'ଭଣ୍ଡାରିପୋଖରୀ', nameHi: 'भंडारीपोखरी' },
      { id: 'Bonth', nameEn: 'Bonth', nameOr: 'ବନ୍ତ', nameHi: 'बंत' },
      { id: 'Chandabali', nameEn: 'Chandabali', nameOr: 'ଚାନ୍ଦବାଲି', nameHi: 'चांदबाली' },
      { id: 'Dhamnagar', nameEn: 'Dhamnagar', nameOr: 'ଧାମନଗର', nameHi: 'धामनगर' },
      { id: 'Tihidi', nameEn: 'Tihidi', nameOr: 'ତିହିଡି', nameHi: 'तिहिड़ी' },
    ],
  },
  {
    id: 'Boudh',
    nameEn: 'Boudh',
    nameOr: 'ବୌଦ୍ଧ',
    nameHi: 'बौद्ध',
    blocks: [
      { id: 'Boudh Sadar', nameEn: 'Boudh Sadar', nameOr: 'ବୌଦ୍ଧ ସଦର', nameHi: 'बौद्ध सदर' },
      { id: 'Harbhanga', nameEn: 'Harbhanga', nameOr: 'ହରଭଙ୍ଗା', nameHi: 'हरभंग' },
      { id: 'Kantamal', nameEn: 'Kantamal', nameOr: 'କଣ୍ଟାମାଳ', nameHi: 'कंटामाल' },
    ],
  },
  {
    id: 'Cuttack',
    nameEn: 'Cuttack',
    nameOr: 'କଟକ',
    nameHi: 'कटक',
    blocks: [
      { id: 'Cuttack Sadar', nameEn: 'Cuttack Sadar', nameOr: 'କଟକ ସଦର', nameHi: 'कटक सदर' },
      { id: 'Athagarh', nameEn: 'Athagarh', nameOr: 'ଆଠଗଡ଼', nameHi: 'आठगढ़' },
      { id: 'Badamba', nameEn: 'Badamba', nameOr: 'ବଡ଼ମ୍ବା', nameHi: 'बड़म्बा' },
      { id: 'Banki', nameEn: 'Banki', nameOr: 'ବାଙ୍କୀ', nameHi: 'बांकी' },
      { id: 'Baranga', nameEn: 'Baranga', nameOr: 'ବାରଙ୍ଗ', nameHi: 'बारंग' },
      { id: 'Dampada', nameEn: 'Dampada', nameOr: 'ଡମପଡ଼ା', nameHi: 'डमपड़ा' },
      { id: 'Kantapada', nameEn: 'Kantapada', nameOr: 'କଣ୍ଟାପଡ଼ା', nameHi: 'कंटापड़ा' },
      { id: 'Mahanga', nameEn: 'Mahanga', nameOr: 'ମାହାଙ୍ଗା', nameHi: 'माहांगा' },
      { id: 'Narasinghpur', nameEn: 'Narasinghpur', nameOr: 'ନରସିଂହପୁର', nameHi: 'नरसिंहपुर' },
      { id: 'Niali', nameEn: 'Niali', nameOr: 'ନିଆଳି', nameHi: 'नियाली' },
      { id: 'Nischintakoili', nameEn: 'Nischintakoili', nameOr: 'ନିଶ୍ଚିନ୍ତକୋଇଲି', nameHi: 'निश्चिंतकोइली' },
      { id: 'Salepur', nameEn: 'Salepur', nameOr: 'ସାଲେପୁର', nameHi: 'सालेपुर' },
      { id: 'Tangi-Choudwar', nameEn: 'Tangi-Choudwar', nameOr: 'ଟାଙ୍ଗୀ-ଚୌଦ୍ୱାର', nameHi: 'टांगी-चौद्वार' },
      { id: 'Tigiria', nameEn: 'Tigiria', nameOr: 'ତିଗିରିଆ', nameHi: 'तिगिरिया' },
    ],
  },
  {
    id: 'Deogarh',
    nameEn: 'Deogarh',
    nameOr: 'ଦେବଗଡ଼',
    nameHi: 'देवगढ़',
    blocks: [
      { id: 'Barkote', nameEn: 'Barkote', nameOr: 'ବାରକୋଟ', nameHi: 'बारकोट' },
      { id: 'Reamal', nameEn: 'Reamal', nameOr: 'ରିଆମାଳ', nameHi: 'रिआमाल' },
      { id: 'Tileibani', nameEn: 'Tileibani', nameOr: 'ତିଳେଇବଣି', nameHi: 'तिलेईबणी' },
    ],
  },
  {
    id: 'Dhenkanal',
    nameEn: 'Dhenkanal',
    nameOr: 'ଢେଙ୍କାନାଳ',
    nameHi: 'ढेंकानाल',
    blocks: [
      { id: 'Dhenkanal Sadar', nameEn: 'Dhenkanal Sadar', nameOr: 'ଢେଙ୍କାନାଳ ସଦର', nameHi: 'ढेंकानाल सदर' },
      { id: 'Bhuban', nameEn: 'Bhuban', nameOr: 'ଭୁବନ', nameHi: 'भुवन' },
      { id: 'Gondia', nameEn: 'Gondia', nameOr: 'ଗଁଦିଆ', nameHi: 'गोंदिया' },
      { id: 'Hindol', nameEn: 'Hindol', nameOr: 'ହିନ୍ଦୋଳ', nameHi: 'हिन्दोल' },
      { id: 'Kamakhyanagar', nameEn: 'Kamakhyanagar', nameOr: 'କାମାକ୍ଷାନଗର', nameHi: 'कामाख्यानगर' },
      { id: 'Kankadahad', nameEn: 'Kankadahad', nameOr: 'କଙ୍କଡ଼ାହାଡ଼', nameHi: 'कंकड़ाहाड़' },
      { id: 'Odapada', nameEn: 'Odapada', nameOr: 'ଓଡ଼ାପଡ଼ା', nameHi: 'ओड़ापड़ा' },
      { id: 'Parjang', nameEn: 'Parjang', nameOr: 'ପର୍ଜଙ୍ଗ', nameHi: 'परजंग' },
    ],
  },
  {
    id: 'Gajapati',
    nameEn: 'Gajapati',
    nameOr: 'ଗଜପତି',
    nameHi: 'गजपति',
    blocks: [
      { id: 'Gosani', nameEn: 'Gosani', nameOr: 'ଗୋସାଣୀ', nameHi: 'गोसानी' },
      { id: 'Gumma', nameEn: 'Gumma', nameOr: 'ଗୁମ୍ମା', nameHi: 'गुम्मा' },
      { id: 'Kashinagar', nameEn: 'Kashinagar', nameOr: 'କାଶୀନଗର', nameHi: 'काशीनगर' },
      { id: 'Mohana', nameEn: 'Mohana', nameOr: 'ମୋହନା', nameHi: 'मोहाना' },
      { id: 'Nuagada', nameEn: 'Nuagada', nameOr: 'ନୂଆଗଡ଼', nameHi: 'नुआगड़ा' },
      { id: 'R.Udayagiri', nameEn: 'R.Udayagiri', nameOr: 'ଆର. ଉଦୟଗିରି', nameHi: 'आर. उदयगिरि' },
      { id: 'Rayagada (Gajapati)', nameEn: 'Rayagada (Gajapati)', nameOr: 'ରାୟଗଡ଼ (ଗଜପତି)', nameHi: 'रायगड़ा (गजपति)' },
    ],
  },
  {
    id: 'Ganjam',
    nameEn: 'Ganjam',
    nameOr: 'ଗଞ୍ଜାମ',
    nameHi: 'गंजाम',
    blocks: [
      { id: 'Aska', nameEn: 'Aska', nameOr: 'ଆସିକା', nameHi: 'आसिका' },
      { id: 'Beguniapada', nameEn: 'Beguniapada', nameOr: 'ବେଗୁନିଆପଡ଼ା', nameHi: 'बेगुनियापड़ा' },
      { id: 'Bellaguntha', nameEn: 'Bellaguntha', nameOr: 'ବେଲଗୁଣ୍ଠା', nameHi: 'बेलगुंठा' },
      { id: 'Bhanjanagar', nameEn: 'Bhanjanagar', nameOr: 'ଭଞ୍ଜନଗର', nameHi: 'भंजनगर' },
      { id: 'Buguda', nameEn: 'Buguda', nameOr: 'ବୁଗୁଡ଼ା', nameHi: 'बुगुड़ा' },
      { id: 'Chhatrapur', nameEn: 'Chhatrapur', nameOr: 'ଛତ୍ରପୁର', nameHi: 'छत्रपुर' },
      { id: 'Chikiti', nameEn: 'Chikiti', nameOr: 'ଚିକିଟି', nameHi: 'चिकिटी' },
      { id: 'Dharakote', nameEn: 'Dharakote', nameOr: 'ଧରାକୋଟ', nameHi: 'धराकोट' },
      { id: 'Digapahandi', nameEn: 'Digapahandi', nameOr: 'ଦିଗପହଣ୍ଡି', nameHi: 'दिगपहंडी' },
      { id: 'Ganjam Sadar', nameEn: 'Ganjam Sadar', nameOr: 'ଗଞ୍ଜାମ ସଦର', nameHi: 'गंजाम सदर' },
      { id: 'Hinjilicut', nameEn: 'Hinjilicut', nameOr: 'ହିଞ୍ଜିଳିକାଟୁ', nameHi: 'हिंजिलीकाटु' },
      { id: 'Jagannathprasad', nameEn: 'Jagannathprasad', nameOr: 'ଜଗନ୍ନାଥପ୍ରସାଦ', nameHi: 'जगन्नाथप्रसाद' },
      { id: 'Kabisuryanagar', nameEn: 'Kabisuryanagar', nameOr: 'କବିସୂର୍ଯ୍ୟନଗର', nameHi: 'कविसूर्यनगर' },
      { id: 'Khallikote', nameEn: 'Khallikote', nameOr: 'ଖଲ୍ଲିକୋଟ', nameHi: 'खल्लीकोट' },
      { id: 'Kukudakhandi', nameEn: 'Kukudakhandi', nameOr: 'କୁକୁଡ଼ାଖଣ୍ଡି', nameHi: 'कुकुड़ाखंडी' },
      { id: 'Patrapur', nameEn: 'Patrapur', nameOr: 'ପାତ୍ରପୁର', nameHi: 'पात्रपुर' },
      { id: 'Polasara', nameEn: 'Polasara', nameOr: 'ପୋଲସରା', nameHi: 'पोलसरा' },
      { id: 'Purusottampur', nameEn: 'Purusottampur', nameOr: 'ପୁରୁଷୋତ୍ତମପୁର', nameHi: 'पुरुषोत्तमपुर' },
      { id: 'Rangeilunda', nameEn: 'Rangeilunda', nameOr: 'ରଙ୍ଗେଇଲୁଣ୍ଡା', nameHi: 'रंगेईलुंडा' },
      { id: 'Sanakhemundi', nameEn: 'Sanakhemundi', nameOr: 'ସାନଖେମୁଣ୍ଡି', nameHi: 'सानखेमुंडी' },
      { id: 'Sheragada', nameEn: 'Sheragada', nameOr: 'ଶେରଗଡ଼', nameHi: 'शेरगढ़' },
      { id: 'Surada', nameEn: 'Surada', nameOr: 'ସୋରଡ଼ା', nameHi: 'सोरड़ा' },
    ],
  },
  {
    id: 'Jagatsinghpur',
    nameEn: 'Jagatsinghpur',
    nameOr: 'ଜଗତସିଂହପୁର',
    nameHi: 'जगतसिंहपुर',
    blocks: [
      { id: 'Jagatsinghpur Sadar', nameEn: 'Jagatsinghpur Sadar', nameOr: 'ଜଗତସିଂହପୁର ସଦର', nameHi: 'जगतसिंहपुर सदर' },
      { id: 'Balikuda', nameEn: 'Balikuda', nameOr: 'ବାଲିକୁଦା', nameHi: 'बालिकुदा' },
      { id: 'Biridi', nameEn: 'Biridi', nameOr: 'ବିରିଡ଼ି', nameHi: 'बिरिड़ी' },
      { id: 'Erasama', nameEn: 'Erasama', nameOr: 'ଏରସମା', nameHi: 'एरसमा' },
      { id: 'Kujang', nameEn: 'Kujang', nameOr: 'କୁଜଙ୍ଗ', nameHi: 'कुजंग' },
      { id: 'Naugaon', nameEn: 'Naugaon', nameOr: 'ନାଉଗାଁ', nameHi: 'नाउगांव' },
      { id: 'Raghunathpur', nameEn: 'Raghunathpur', nameOr: 'ରଘୁନାଥପୁର', nameHi: 'रघुनाथपुर' },
      { id: 'Tirtol', nameEn: 'Tirtol', nameOr: 'ତିର୍ତ୍ତୋଲ', nameHi: 'तिर्त्तोल' },
    ],
  },
  {
    id: 'Jajpur',
    nameEn: 'Jajpur',
    nameOr: 'ଯାଜପୁର',
    nameHi: 'जाजपुर',
    blocks: [
      { id: 'Jajpur Sadar', nameEn: 'Jajpur Sadar', nameOr: 'ଯାଜପୁର ସଦର', nameHi: 'जाजपुर सदर' },
      { id: 'Barchana', nameEn: 'Barchana', nameOr: 'ବଡ଼ଚଣା', nameHi: 'बड़चणा' },
      { id: 'Bari', nameEn: 'Bari', nameOr: 'ବରୀ', nameHi: 'बरी' },
      { id: 'Binjharpur', nameEn: 'Binjharpur', nameOr: 'ବିଞ୍ଝାରପୁର', nameHi: 'बिंझारपुर' },
      { id: 'Danagadi', nameEn: 'Danagadi', nameOr: 'ଦାନଗଦୀ', nameHi: 'दानगदी' },
      { id: 'Dasarathpur', nameEn: 'Dasarathpur', nameOr: 'ଦଶରଥପୁର', nameHi: 'दशरथपुर' },
      { id: 'Dharmasala', nameEn: 'Dharmasala', nameOr: 'ଧର୍ମଶାଳା', nameHi: 'धर्मशाला' },
      { id: 'Korei', nameEn: 'Korei', nameOr: 'କୋରାଇ', nameHi: 'कोराई' },
      { id: 'Rasulpur', nameEn: 'Rasulpur', nameOr: 'ରସୁଲପୁର', nameHi: 'रसूलपुर' },
      { id: 'Sukinda', nameEn: 'Sukinda', nameOr: 'ସୁକିନ୍ଦା', nameHi: 'सुकिंदा' },
    ],
  },
  {
    id: 'Jharsuguda',
    nameEn: 'Jharsuguda',
    nameOr: 'ଝାରସୁଗୁଡ଼ା',
    nameHi: 'झारसुगुड़ा',
    blocks: [
      { id: 'Jharsuguda Sadar', nameEn: 'Jharsuguda Sadar', nameOr: 'ଝାରସୁଗୁଡ଼ା ସଦର', nameHi: 'झारसुगुड़ा सदर' },
      { id: 'Kirmira', nameEn: 'Kirmira', nameOr: 'କିରମିରା', nameHi: 'किरमिरा' },
      { id: 'Kolabira', nameEn: 'Kolabira', nameOr: 'କୋଲାବିରା', nameHi: 'कोलाबीरा' },
      { id: 'Laikera', nameEn: 'Laikera', nameOr: 'ଲାଇକେରା', nameHi: 'लाईकेरा' },
      { id: 'Lakhanpur', nameEn: 'Lakhanpur', nameOr: 'ଲଖନପୁର', nameHi: 'लखनपुर' },
    ],
  },
  {
    id: 'Kalahandi',
    nameEn: 'Kalahandi',
    nameOr: 'କଳାହାଣ୍ଡି',
    nameHi: 'कालाहांडी',
    blocks: [
      { id: 'Bhawanipatna', nameEn: 'Bhawanipatna', nameOr: 'ଭବାନୀପାଟଣା', nameHi: 'भवानीपटना' },
      { id: 'Dharamgarh', nameEn: 'Dharamgarh', nameOr: 'ଧର୍ମଗଡ଼', nameHi: 'धर्मगढ़' },
      { id: 'Golamunda', nameEn: 'Golamunda', nameOr: 'ଗୋଲାମୁଣ୍ଡା', nameHi: 'गोलामुंडा' },
      { id: 'Jaipatna', nameEn: 'Jaipatna', nameOr: 'ଜୟପାଟଣା', nameHi: 'जयपटना' },
      { id: 'Junagarh', nameEn: 'Junagarh', nameOr: 'ଜୁନାଗଡ଼', nameHi: 'जूनागढ़' },
      { id: 'Kalampur', nameEn: 'Kalampur', nameOr: 'କଲମପୁର', nameHi: 'कलमपुर' },
      { id: 'Karlamunda', nameEn: 'Karlamunda', nameOr: 'କର୍ଲାମୁଣ୍ଡା', nameHi: 'कर्लामुंडा' },
      { id: 'Kesinga', nameEn: 'Kesinga', nameOr: 'କେସିଙ୍ଗା', nameHi: 'केसिंगा' },
      { id: 'Koksara', nameEn: 'Koksara', nameOr: 'କୋକସରା', nameHi: 'कोकसरा' },
      { id: 'Lanjigarh', nameEn: 'Lanjigarh', nameOr: 'ଲାଞ୍ଜିଗଡ଼', nameHi: 'लांजीगढ़' },
      { id: 'M.Rampur', nameEn: 'M.Rampur', nameOr: 'ମ. ରାମପୁର', nameHi: 'एम. रामपुर' },
      { id: 'Narla', nameEn: 'Narla', nameOr: 'ନର୍ଲା', nameHi: 'नर्ला' },
      { id: 'Thuamul Rampur', nameEn: 'Thuamul Rampur', nameOr: 'ଥୁଆମୂଳ ରାମପୁର', nameHi: 'थुआमुल रामपुर' },
    ],
  },
  {
    id: 'Kandhamal',
    nameEn: 'Kandhamal',
    nameOr: 'କନ୍ଧମାଳ',
    nameHi: 'कंधमाल',
    blocks: [
      { id: 'Phulbani', nameEn: 'Phulbani', nameOr: 'ଫୁଲବାଣୀ', nameHi: 'फुलबनी' },
      { id: 'Baliguda', nameEn: 'Baliguda', nameOr: 'ବାଲିଗୁଡ଼ା', nameHi: 'बालीगुड़ा' },
      { id: 'Chakapad', nameEn: 'Chakapad', nameOr: 'ଚକାପାଦ', nameHi: 'चकापाद' },
      { id: 'Daringbadi', nameEn: 'Daringbadi', nameOr: 'ଦାରିଙ୍ଗବାଡ଼ି', nameHi: 'दारिंगबाड़ी' },
      { id: 'G.Udayagiri', nameEn: 'G.Udayagiri', nameOr: 'ଜି. ଉଦୟଗିରି', nameHi: 'जी. उदयगिरि' },
      { id: 'K.Nuagaon', nameEn: 'K.Nuagaon', nameOr: 'କେ. ନୂଆଗାଁ', nameHi: 'के. नुआगांव' },
      { id: 'Khajuripada', nameEn: 'Khajuripada', nameOr: 'ଖଜୁରୀପଡ଼ା', nameHi: 'खजूरिपड़ा' },
      { id: 'Kotagarh', nameEn: 'Kotagarh', nameOr: 'କୋଟଗଡ଼', nameHi: 'कोटगढ़' },
      { id: 'Phiringia', nameEn: 'Phiringia', nameOr: 'ଫିରିଙ୍ଗିଆ', nameHi: 'फिरिंगिया' },
      { id: 'Raikia', nameEn: 'Raikia', nameOr: 'ରାଇକିଆ', nameHi: 'राइकिआ' },
      { id: 'Tikabali', nameEn: 'Tikabali', nameOr: 'ଟିକାବାଲି', nameHi: 'टिकाबाली' },
      { id: 'Tumudibandha', nameEn: 'Tumudibandha', nameOr: 'ତୁମୁଡ଼ିବନ୍ଧ', nameHi: 'तुमुड़ीबंध' },
    ],
  },
  {
    id: 'Kendrapara',
    nameEn: 'Kendrapara',
    nameOr: 'କେନ୍ଦ୍ରାପଡ଼ା',
    nameHi: 'केंद्रपाड़ा',
    blocks: [
      { id: 'Kendrapara Sadar', nameEn: 'Kendrapara Sadar', nameOr: 'କେନ୍ଦ୍ରାପଡ଼ା ସଦର', nameHi: 'केंद्रपाड़ा सदर' },
      { id: 'Pattamundai', nameEn: 'Pattamundai', nameOr: 'ପଟ୍ଟାମୁଣ୍ଡାଇ', nameHi: 'पट्टामुंडाई' },
      { id: 'Rajkanika', nameEn: 'Rajkanika', nameOr: 'ରାଜକନିକା', nameHi: 'राजकनिका' },
      { id: 'Aul', nameEn: 'Aul', nameOr: 'ଆଳି', nameHi: 'आल' },
      { id: 'Marshaghai', nameEn: 'Marshaghai', nameOr: 'ମାର୍ଶାଘାଇ', nameHi: 'मारशाघाई' },
      { id: 'Derabish', nameEn: 'Derabish', nameOr: 'ଡେରାବିଶ', nameHi: 'डेराबीश' },
      { id: 'Garadpur', nameEn: 'Garadpur', nameOr: 'ଗରଦପୁର', nameHi: 'गरदपुर' },
      { id: 'Mahakalapada', nameEn: 'Mahakalapada', nameOr: 'ମହାକାଳପଡ଼ା', nameHi: 'महाकालपड़ा' },
      { id: 'Rajnagar', nameEn: 'Rajnagar', nameOr: 'ରାଜନଗର', nameHi: 'राजनगर' },
    ],
  },
  {
    id: 'Keonjhar',
    nameEn: 'Keonjhar',
    nameOr: 'କେନ୍ଦୁଝର',
    nameHi: 'केंदुझर',
    blocks: [
      { id: 'Keonjhar Sadar', nameEn: 'Keonjhar Sadar', nameOr: 'କେନ୍ଦୁଝର ସଦର', nameHi: 'केंदुझर सदर' },
      { id: 'Anandapur', nameEn: 'Anandapur', nameOr: 'ଆନନ୍ଦପୁର', nameHi: 'आनंदपुर' },
      { id: 'Bansapal', nameEn: 'Bansapal', nameOr: 'ବାଂଶପାଳ', nameHi: 'बांसपाल' },
      { id: 'Champua', nameEn: 'Champua', nameOr: 'ଚମ୍ପୁଆ', nameHi: 'चंपुआ' },
      { id: 'Ghasipura', nameEn: 'Ghasipura', nameOr: 'ଘସିପୁରା', nameHi: 'घसीपुरा' },
      { id: 'Ghatgaon', nameEn: 'Ghatgaon', nameOr: 'ଘଟଗାଁ', nameHi: 'घटगांव' },
      { id: 'Harichandanpur', nameEn: 'Harichandanpur', nameOr: 'ହରିଚନ୍ଦନପୁର', nameHi: 'हरिचंदनपुर' },
      { id: 'Hatadihi', nameEn: 'Hatadihi', nameOr: 'ହାଟଡିହି', nameHi: 'हाटडीही' },
      { id: 'Jhumpura', nameEn: 'Jhumpura', nameOr: 'ଝୁମ୍ପୁରା', nameHi: 'झुमपुरा' },
      { id: 'Joda', nameEn: 'Joda', nameOr: 'ଯୋଡ଼ା', nameHi: 'जोड़ा' },
      { id: 'Patna', nameEn: 'Patna', nameOr: 'ପାଟଣା', nameHi: 'पटना' },
      { id: 'Saharapada', nameEn: 'Saharapada', nameOr: 'ସହରପଡ଼ା', nameHi: 'सहरपड़ा' },
      { id: 'Telkoi', nameEn: 'Telkoi', nameOr: 'ତେଲକୋଇ', nameHi: 'तेलकोई' },
    ],
  },
  {
    id: 'Khordha',
    nameEn: 'Khordha',
    nameOr: 'ଖୋର୍ଦ୍ଧା',
    nameHi: 'खोर्धा',
    blocks: [
      { id: 'Khordha Sadar', nameEn: 'Khordha Sadar', nameOr: 'ଖୋର୍ଦ୍ଧା ସଦର', nameHi: 'खोर्धा सदर' },
      { id: 'Balianta', nameEn: 'Balianta', nameOr: 'ବାଲିଅନ୍ତା', nameHi: 'बालियंता' },
      { id: 'Balipatna', nameEn: 'Balipatna', nameOr: 'ବାଳିପାଟଣା', nameHi: 'बालीपटना' },
      { id: 'Banapur', nameEn: 'Banapur', nameOr: 'ବାଣପୁର', nameHi: 'बाणपुर' },
      { id: 'Begunia', nameEn: 'Begunia', nameOr: 'ବେଗୁନିଆ', nameHi: 'बेगुनिया' },
      { id: 'Bhubaneswar', nameEn: 'Bhubaneswar', nameOr: 'ଭୁବନେଶ୍ୱର', nameHi: 'भुवनेश्वर' },
      { id: 'Bolagarh', nameEn: 'Bolagarh', nameOr: 'ବୋଲଗଡ଼', nameHi: 'बोलगढ़' },
      { id: 'Chilika', nameEn: 'Chilika', nameOr: 'ଚିଲିକା', nameHi: 'चिलिका' },
      { id: 'Jatni', nameEn: 'Jatni', nameOr: 'ଜଟଣୀ', nameHi: 'जटनी' },
      { id: 'Tangi', nameEn: 'Tangi', nameOr: 'ଟାଙ୍ଗୀ', nameHi: 'टांगी' },
    ],
  },
  {
    id: 'Koraput',
    nameEn: 'Koraput',
    nameOr: 'କୋରାପୁଟ',
    nameHi: 'कोरापुट',
    blocks: [
      { id: 'Koraput Sadar', nameEn: 'Koraput Sadar', nameOr: 'କୋରାପୁଟ ସଦର', nameHi: 'कोरापुट सदर' },
      { id: 'Baipariguda', nameEn: 'Baipariguda', nameOr: 'ବୈପାରୀଗୁଡ଼ା', nameHi: 'बैपारीगुड़ा' },
      { id: 'Bandhugaon', nameEn: 'Bandhugaon', nameOr: 'ବନ୍ଧୁଗାଁ', nameHi: 'बंधुगांव' },
      { id: 'Borigumma', nameEn: 'Borigumma', nameOr: 'ବୋରିଗୁମ୍ମା', nameHi: 'बोरिगुम्मा' },
      { id: 'Dasamantapur', nameEn: 'Dasamantapur', nameOr: 'ଦଶମନ୍ତପୁର', nameHi: 'दशमंतपुर' },
      { id: 'Jeypore', nameEn: 'Jeypore', nameOr: 'ଜୟପୁର', nameHi: 'जयपुर' },
      { id: 'Kotpad', nameEn: 'Kotpad', nameOr: 'କୋଟପାଡ଼', nameHi: 'कोटपाड़' },
      { id: 'Kundura', nameEn: 'Kundura', nameOr: 'କୁନ୍ଦୁରା', nameHi: 'कुंदुरा' },
      { id: 'Lamtaput', nameEn: 'Lamtaput', nameOr: 'ଲାମତାପୁଟ', nameHi: 'लामतापुट' },
      { id: 'Laxmipur', nameEn: 'Laxmipur', nameOr: 'ଲକ୍ଷ୍ମୀପୁର', nameHi: 'लक्ष्मीपुर' },
      { id: 'Nandapur', nameEn: 'Nandapur', nameOr: 'ନନ୍ଦପୁର', nameHi: 'नंदपुर' },
      { id: 'Narayanpatna', nameEn: 'Narayanpatna', nameOr: 'ନାରାୟଣପାଟଣା', nameHi: 'नारायणपटना' },
      { id: 'Pottangi', nameEn: 'Pottangi', nameOr: 'ପଟ୍ଟାଙ୍ଗୀ', nameHi: 'पोटांगी' },
      { id: 'Semiliguda', nameEn: 'Semiliguda', nameOr: 'ସେମିଳିଗୁଡ଼ା', nameHi: 'सेमिलिगुड़ा' },
    ],
  },
  {
    id: 'Malkangiri',
    nameEn: 'Malkangiri',
    nameOr: 'ମାଲକାନଗିରି',
    nameHi: 'मालकानगिरि',
    blocks: [
      { id: 'Malkangiri Sadar', nameEn: 'Malkangiri Sadar', nameOr: 'ମାଲକାନଗିରି ସଦର', nameHi: 'मालकानगिरि सदर' },
      { id: 'Chitrakonda', nameEn: 'Chitrakonda', nameOr: 'ଚିତ୍ରକୋଣ୍ଡା', nameHi: 'चित्रकोंडा' },
      { id: 'Kalimela', nameEn: 'Kalimela', nameOr: 'କାଲିମେଳା', nameHi: 'कालीमेला' },
      { id: 'Khairput', nameEn: 'Khairput', nameOr: 'ଖଇରପୁଟ', nameHi: 'खैरपुट' },
      { id: 'Korkunda', nameEn: 'Korkunda', nameOr: 'କୋରକୁଣ୍ଡା', nameHi: 'कोरकुंडा' },
      { id: 'Mathili', nameEn: 'Mathili', nameOr: 'ମାଥିଲି', nameHi: 'माथिली' },
      { id: 'Podia', nameEn: 'Podia', nameOr: 'ପୋଡ଼ିଆ', nameHi: 'पोडिया' },
    ],
  },
  {
    id: 'Mayurbhanj',
    nameEn: 'Mayurbhanj',
    nameOr: 'ମୟୂରଭଞ୍ଜ',
    nameHi: 'मयूरभंज',
    blocks: [
      { id: 'Baripada', nameEn: 'Baripada', nameOr: 'ବାରିପଦା', nameHi: 'बारीपदा' },
      { id: 'Badasahi', nameEn: 'Badasahi', nameOr: 'ବଡ଼ସାହି', nameHi: 'बड़साही' },
      { id: 'Bahalda', nameEn: 'Bahalda', nameOr: 'ବହଳଦା', nameHi: 'बहलदा' },
      { id: 'Bangriposi', nameEn: 'Bangriposi', nameOr: 'ବାଙ୍ଗିରିପୋଷି', nameHi: 'बांगिरिपोषी' },
      { id: 'Betnoti', nameEn: 'Betnoti', nameOr: 'ବେତନଟୀ', nameHi: 'बेतनटी' },
      { id: 'Bijatala', nameEn: 'Bijatala', nameOr: 'ବିଜାତଳା', nameHi: 'बिजातला' },
      { id: 'Bisoi', nameEn: 'Bisoi', nameOr: 'ବିଶୋଇ', nameHi: 'बिसोई' },
      { id: 'Gopabandhunagar', nameEn: 'Gopabandhunagar', nameOr: 'ଗୋପବନ୍ଧୁନଗର', nameHi: 'गोपबंधुनगर' },
      { id: 'Jamda', nameEn: 'Jamda', nameOr: 'ଜାମଦା', nameHi: 'जामदा' },
      { id: 'Jashipur', nameEn: 'Jashipur', nameOr: 'ଯଶୀପୁର', nameHi: 'जशीपुर' },
      { id: 'Kaptipada', nameEn: 'Kaptipada', nameOr: 'କପ୍ତିପଦା', nameHi: 'कप्तिपदा' },
      { id: 'Karanjia', nameEn: 'Karanjia', nameOr: 'କରଞ୍ଜିଆ', nameHi: 'करंजिया' },
      { id: 'Khunta', nameEn: 'Khunta', nameOr: 'ଖୁଣ୍ଟା', nameHi: 'खुंटा' },
      { id: 'Kuliana', nameEn: 'Kuliana', nameOr: 'କୁଳିଅଣା', nameHi: 'कुलिअणा' },
      { id: 'Kusumi', nameEn: 'Kusumi', nameOr: 'କୁସୁମି', nameHi: 'कुसुमी' },
      { id: 'Morada', nameEn: 'Morada', nameOr: 'ମୋରଡ଼ା', nameHi: 'मोरड़ा' },
      { id: 'Rairangpur', nameEn: 'Rairangpur', nameOr: 'ରାଇରଙ୍ଗପୁର', nameHi: 'रायरंगपुर' },
      { id: 'Raruan', nameEn: 'Raruan', nameOr: 'ରାରୁଆଁ', nameHi: 'रारुआं' },
      { id: 'Rasgovindpur', nameEn: 'Rasgovindpur', nameOr: 'ରାସଗୋବିନ୍ଦପୁର', nameHi: 'रासगोविंदपुर' },
      { id: 'Samakhunta', nameEn: 'Samakhunta', nameOr: 'ସାମାଖୁଣ୍ଟା', nameHi: 'सामाखुंटा' },
      { id: 'Saraskana', nameEn: 'Saraskana', nameOr: 'ସାରସକଣା', nameHi: 'सारसकणा' },
      { id: 'Sukruli', nameEn: 'Sukruli', nameOr: 'ଶୁକୃଳି', nameHi: 'शुकृली' },
      { id: 'Suliapada', nameEn: 'Suliapada', nameOr: 'ସୁଳିଆପଦା', nameHi: 'सुलियापड़ा' },
      { id: 'Thakurmunda', nameEn: 'Thakurmunda', nameOr: 'ଠାକୁରମୁଣ୍ଡା', nameHi: 'ठाकुरमुंडा' },
      { id: 'Tiring', nameEn: 'Tiring', nameOr: 'ତିରିଂ', nameHi: 'तिरिंग' },
    ],
  },
  {
    id: 'Nabarangpur',
    nameEn: 'Nabarangpur',
    nameOr: 'ନବରଙ୍ଗପୁର',
    nameHi: 'नबरंगपुर',
    blocks: [
      { id: 'Nabarangpur Sadar', nameEn: 'Nabarangpur Sadar', nameOr: 'ନବରଙ୍ଗପୁର ସଦର', nameHi: 'नबरंगपुर सदर' },
      { id: 'Chandahandi', nameEn: 'Chandahandi', nameOr: 'ଚନ୍ଦାହାଣ୍ଡି', nameHi: 'चंदाहांडी' },
      { id: 'Dabugam', nameEn: 'Dabugam', nameOr: 'ଡାବୁଗାଁ', nameHi: 'डाबुगांव' },
      { id: 'Jharigam', nameEn: 'Jharigam', nameOr: 'ଝରିଗାଁ', nameHi: 'झरिगांव' },
      { id: 'Kosagumuda', nameEn: 'Kosagumuda', nameOr: 'କୋଷାଗୁମୁଡ଼ା', nameHi: 'कोषागुमुड़ा' },
      { id: 'Nandahandi', nameEn: 'Nandahandi', nameOr: 'ନନ୍ଦାହାଣ୍ଡି', nameHi: 'नंदाहांडी' },
      { id: 'Papadahandi', nameEn: 'Papadahandi', nameOr: 'ପାପଡ଼ାହାଣ୍ଡି', nameHi: 'पापड़ाहांडी' },
      { id: 'Raighar', nameEn: 'Raighar', nameOr: 'ରାଇଘର', nameHi: 'रायघर' },
      { id: 'Tentulikhunti', nameEn: 'Tentulikhunti', nameOr: 'ତେନ୍ତୁଳିଖୁଣ୍ଟି', nameHi: 'तेंदुलीखुंटी' },
      { id: 'Umerkote', nameEn: 'Umerkote', nameOr: 'ଉମରକୋଟ', nameHi: 'उमरकोट' },
    ],
  },
  {
    id: 'Nayagarh',
    nameEn: 'Nayagarh',
    nameOr: 'ନୟାଗଡ଼',
    nameHi: 'नयागढ़',
    blocks: [
      { id: 'Nayagarh Sadar', nameEn: 'Nayagarh Sadar', nameOr: 'ନୟାଗଡ଼ ସଦର', nameHi: 'नयागढ़ सदर' },
      { id: 'Bhapur', nameEn: 'Bhapur', nameOr: 'ଭାପୁର', nameHi: 'भापुर' },
      { id: 'Daspalla', nameEn: 'Daspalla', nameOr: 'ଦଶପଲ୍ଲା', nameHi: 'दशपल्ला' },
      { id: 'Gania', nameEn: 'Gania', nameOr: 'ଗଣିଆଁ', nameHi: 'गणिआं' },
      { id: 'Khandapada', nameEn: 'Khandapada', nameOr: 'ଖଣ୍ଡପଡ଼ା', nameHi: 'खंडपड़ा' },
      { id: 'Nuagaon', nameEn: 'Nuagaon', nameOr: 'ନୂଆଗାଁ', nameHi: 'नुआगांव' },
      { id: 'Odagaon', nameEn: 'Odagaon', nameOr: 'ଓଡ଼ଗାଁ', nameHi: 'ओड़गांव' },
      { id: 'Ranpur', nameEn: 'Ranpur', nameOr: 'ରଣପୁର', nameHi: 'रणपुर' },
    ],
  },
  {
    id: 'Nuapada',
    nameEn: 'Nuapada',
    nameOr: 'ନୂଆପଡ଼ା',
    nameHi: 'नुआपड़ा',
    blocks: [
      { id: 'Nuapada Sadar', nameEn: 'Nuapada Sadar', nameOr: 'ନୂଆପଡ଼ା ସଦର', nameHi: 'नुआपड़ा सदर' },
      { id: 'Boden', nameEn: 'Boden', nameOr: 'ବୋଡ଼େନ', nameHi: 'बोडेन' },
      { id: 'Khariar', nameEn: 'Khariar', nameOr: 'ଖଡ଼ିଆଳ', nameHi: 'खरियार' },
      { id: 'Komna', nameEn: 'Komna', nameOr: 'କୋମନା', nameHi: 'कोमना' },
      { id: 'Sinapali', nameEn: 'Sinapali', nameOr: 'ସିନାପାଲି', nameHi: 'सिनापाली' },
    ],
  },
  {
    id: 'Puri',
    nameEn: 'Puri',
    nameOr: 'ପୁରୀ',
    nameHi: 'पुरी',
    blocks: [
      { id: 'Puri Sadar', nameEn: 'Puri Sadar', nameOr: 'ପୁରୀ ସଦର', nameHi: 'पुरी सदर' },
      { id: 'Astaranga', nameEn: 'Astaranga', nameOr: 'ଅସ୍ତରଙ୍ଗ', nameHi: 'अस्तरंग' },
      { id: 'Brahmagiri', nameEn: 'Brahmagiri', nameOr: 'ବ୍ରହ୍ମଗିରି', nameHi: 'ब्रह्मगिरि' },
      { id: 'Delanga', nameEn: 'Delanga', nameOr: 'ଦେଳାଙ୍ଗ', nameHi: 'देलंग' },
      { id: 'Gop', nameEn: 'Gop', nameOr: 'ଗୋପ', nameHi: 'गोप' },
      { id: 'Kakatpur', nameEn: 'Kakatpur', nameOr: 'କାକଟପୁର', nameHi: 'काकटपुर' },
      { id: 'Kanas', nameEn: 'Kanas', nameOr: 'କଣାସ', nameHi: 'कणास' },
      { id: 'Krushnaprasad', nameEn: 'Krushnaprasad', nameOr: 'କୃଷ୍ଣପ୍ରସାଦ', nameHi: 'कृष्णप्रसाद' },
      { id: 'Nimapada', nameEn: 'Nimapada', nameOr: 'ନିମାପଡ଼ା', nameHi: 'निमापड़ा' },
      { id: 'Pipili', nameEn: 'Pipili', nameOr: 'ପିପିଲି', nameHi: 'पिपिली' },
      { id: 'Satyabadi', nameEn: 'Satyabadi', nameOr: 'ସତ୍ୟବାଦୀ', nameHi: 'सत्यवादी' },
    ],
  },
  {
    id: 'Rayagada',
    nameEn: 'Rayagada',
    nameOr: 'ରାୟଗଡ଼ା',
    nameHi: 'रायगड़ा',
    blocks: [
      { id: 'Rayagada Sadar', nameEn: 'Rayagada Sadar', nameOr: 'ରାୟଗଡ଼ା ସଦର', nameHi: 'रायगड़ा सदर' },
      { id: 'Bissam Cuttack', nameEn: 'Bissam Cuttack', nameOr: 'ବିଷମ କଟକ', nameHi: 'विषम कटक' },
      { id: 'Chandrapur', nameEn: 'Chandrapur', nameOr: 'ଚନ୍ଦ୍ରପୁର', nameHi: 'चंद्रपुर' },
      { id: 'Gudari', nameEn: 'Gudari', nameOr: 'ଗୁଡ଼ାରି', nameHi: 'गुड़ारी' },
      { id: 'Gunupur', nameEn: 'Gunupur', nameOr: 'ଗୁଣୁପୁର', nameHi: 'गुणुपूर' },
      { id: 'Kalyan Singhpur', nameEn: 'Kalyan Singhpur', nameOr: 'କଲ୍ୟାଣସିଂହପୁର', nameHi: 'कल्याण सिंहपुर' },
      { id: 'Kashipur', nameEn: 'Kashipur', nameOr: 'କାଶୀପୁର', nameHi: 'काशीपुर' },
      { id: 'Kolnara', nameEn: 'Kolnara', nameOr: 'କୋଲନରା', nameHi: 'कोलनरा' },
      { id: 'Muniguda', nameEn: 'Muniguda', nameOr: 'ମୁନିଗୁଡ଼ା', nameHi: 'मुनिगुड़ा' },
      { id: 'Padmapur (Rayagada)', nameEn: 'Padmapur (Rayagada)', nameOr: 'ପଦ୍ମପୁର (ରାୟଗଡ଼ା)', nameHi: 'पद्मपुर (रायगड़ा)' },
      { id: 'Ramanaguda', nameEn: 'Ramanaguda', nameOr: 'ରାମନାଗୁଡ଼ା', nameHi: 'रामनागुड़ा' },
    ],
  },
  {
    id: 'Sambalpur',
    nameEn: 'Sambalpur',
    nameOr: 'ସମ୍ବଲପୁର',
    nameHi: 'संबलपुर',
    blocks: [
      { id: 'Dhankauda', nameEn: 'Dhankauda', nameOr: 'ଧନକଉଡ଼ା', nameHi: 'धनकौड़ा' },
      { id: 'Bamra', nameEn: 'Bamra', nameOr: 'ବାମରା', nameHi: 'बामरा' },
      { id: 'Jamankira', nameEn: 'Jamankira', nameOr: 'ଜମନକିରା', nameHi: 'जमनकिरा' },
      { id: 'Jujomura', nameEn: 'Jujomura', nameOr: 'ଯୁଯୋମୁରା', nameHi: 'जुजोमुरा' },
      { id: 'Kuchinda', nameEn: 'Kuchinda', nameOr: 'କୁଚିଣ୍ଡା', nameHi: 'कुचिंडा' },
      { id: 'Maneswar', nameEn: 'Maneswar', nameOr: 'ମାନେଶ୍ୱର', nameHi: 'मानेश्वर' },
      { id: 'Naktideul', nameEn: 'Naktideul', nameOr: 'ନାକଟିଦେଉଳ', nameHi: 'नाकटीदेउल' },
      { id: 'Rairakhol', nameEn: 'Rairakhol', nameOr: 'ରେଢ଼ାଖୋଲ', nameHi: 'रेढ़ाखोल' },
      { id: 'Rengali', nameEn: 'Rengali', nameOr: 'ରେଙ୍ଗାଲି', nameHi: 'रेंगाली' },
    ],
  },
  {
    id: 'Subarnapur',
    nameEn: 'Subarnapur (Sonepur)',
    nameOr: 'ସୁବର୍ଣ୍ଣପୁର',
    nameHi: 'सुवर्णपुर',
    blocks: [
      { id: 'Sonepur', nameEn: 'Sonepur', nameOr: 'ସୋନପୁର', nameHi: 'सोनपुर' },
      { id: 'Binika', nameEn: 'Binika', nameOr: 'ବିନିକା', nameHi: 'बिनिका' },
      { id: 'Birmaharajpur', nameEn: 'Birmaharajpur', nameOr: 'ବୀରମହାରାଜପୁର', nameHi: 'बीरमहाराजपुर' },
      { id: 'Dunguripali', nameEn: 'Dunguripali', nameOr: 'ଡୁଙ୍ଗୁରିପାଲି', nameHi: 'डुंगुरिपाली' },
      { id: 'Tarbha', nameEn: 'Tarbha', nameOr: 'ତରଭା', nameHi: 'तरभा' },
      { id: 'Ullunda', nameEn: 'Ullunda', nameOr: 'ଉଲୁଣ୍ଡା', nameHi: 'उलुंडा' },
    ],
  },
  {
    id: 'Sundargarh',
    nameEn: 'Sundargarh',
    nameOr: 'ସୁନ୍ଦରଗଡ଼',
    nameHi: 'सुंदरगढ़',
    blocks: [
      { id: 'Sundargarh Sadar', nameEn: 'Sundargarh Sadar', nameOr: 'ସୁନ୍ଦରଗଡ଼ ସଦର', nameHi: 'सुंदरगढ़ सदर' },
      { id: 'Balisankara', nameEn: 'Balisankara', nameOr: 'ବାଲିଶଙ୍କରା', nameHi: 'बालिशंकरा' },
      { id: 'Bargaon', nameEn: 'Bargaon', nameOr: 'ବଡ଼ଗାଁ', nameHi: 'बड़गांव' },
      { id: 'Bisra', nameEn: 'Bisra', nameOr: 'ବିଶ୍ରା', nameHi: 'बिसरा' },
      { id: 'Boneigarh', nameEn: 'Boneigarh', nameOr: 'ବଣାଇଗଡ଼', nameHi: 'बनाईगढ़' },
      { id: 'Gurundia', nameEn: 'Gurundia', nameOr: 'ଗୁରୁଣ୍ଡିଆ', nameHi: 'गुरुंडिया' },
      { id: 'Hemgir', nameEn: 'Hemgir', nameOr: 'ହେମଗିର', nameHi: 'हेमगिर' },
      { id: 'Koida', nameEn: 'Koida', nameOr: 'କୋଇଡ଼ା', nameHi: 'कोइड़ा' },
      { id: 'Kuarmunda', nameEn: 'Kuarmunda', nameOr: 'କୁଆଁରମୁଣ୍ଡା', nameHi: 'कुआरमुंडा' },
      { id: 'Kutra', nameEn: 'Kutra', nameOr: 'କୁତ୍ରା', nameHi: 'कुत्रा' },
      { id: 'Lahunipara', nameEn: 'Lahunipara', nameOr: 'ଲହୁଣୀପଡ଼ା', nameHi: 'लहुणीपड़ा' },
      { id: 'Lathikata', nameEn: 'Lathikata', nameOr: 'ଲାଠିକଟା', nameHi: 'लाठिकाटा' },
      { id: 'Lephripara', nameEn: 'Lephripara', nameOr: 'ଲେଫ୍ରିପଡ଼ା', nameHi: 'लेफ्रीपड़ा' },
      { id: 'Nuagaon (Sundargarh)', nameEn: 'Nuagaon (Sundargarh)', nameOr: 'ନୂଆଗାଁ (ସୁନ୍ଦରଗଡ଼)', nameHi: 'नुआगांव (सुंदरगढ़)' },
      { id: 'Rajgangpur', nameEn: 'Rajgangpur', nameOr: 'ରାଜଗାଙ୍ଗପୁର', nameHi: 'राजगांगपुर' },
      { id: 'Subdega', nameEn: 'Subdega', nameOr: 'ସବଡେଗା', nameHi: 'सबडेगा' },
      { id: 'Tangarpali', nameEn: 'Tangarpali', nameOr: 'ଟାଙ୍ଗରପାଲି', nameHi: 'टांगरपाली' },
    ],
  },
];

/**
 * Returns district options formatted for dropdown selection in the active language.
 */
export function getDistrictOptions(language: string = 'en'): DistrictOption[] {
  return ODISHA_DISTRICTS.map((d) => {
    let name = d.nameEn;
    let label = `${d.nameEn} (${d.nameOr})`;
    if (language === 'or') {
      name = d.nameOr;
      label = `${d.nameOr} (${d.nameEn})`;
    } else if (language === 'hi') {
      name = d.nameHi || d.nameEn;
      label = `${d.nameHi || d.nameEn} (${d.nameEn})`;
    }
    return {
      id: d.id,
      name,
      label,
      nameEn: d.nameEn,
      nameOr: d.nameOr,
      nameHi: d.nameHi,
    };
  });
}

/**
 * Common alternate romanizations and spellings for Odisha districts
 */
const DISTRICT_ALIASES: Record<string, string> = {
  kendujhar: 'Keonjhar',
  keonjhar: 'Keonjhar',
  sonepur: 'Subarnapur',
  subarnapur: 'Subarnapur',
  baleswar: 'Balasore',
  balasore: 'Balasore',
  khurda: 'Khordha',
  khordha: 'Khordha',
  anugul: 'Angul',
  angul: 'Angul',
  bolangir: 'Balangir',
  balangir: 'Balangir',
  jagatsinghapur: 'Jagatsinghpur',
  nawarangpur: 'Nabarangpur',
  nabarangpur: 'Nabarangpur',
};

/**
 * Returns the list of administrative blocks for a given district.
 * Handles district ID, nameEn, alternate romanization aliases, or Odia script matching safely.
 */
export function getBlocksForDistrict(districtId: string, language: string = 'en'): BlockOption[] {
  if (!districtId) return [];
  const rawNormalized = districtId.trim().toLowerCase();
  const normalized = DISTRICT_ALIASES[rawNormalized] ? DISTRICT_ALIASES[rawNormalized].toLowerCase() : rawNormalized;

  const district = ODISHA_DISTRICTS.find((d) => {
    return (
      d.id.toLowerCase() === normalized ||
      d.nameEn.toLowerCase() === normalized ||
      d.nameEn.toLowerCase().startsWith(normalized) ||
      d.nameOr === districtId.trim()
    );
  });

  if (!district) {
    return [];
  }

  return district.blocks.map((b) => {
    let name = b.nameEn;
    let label = `${b.nameEn} (${b.nameOr})`;
    if (language === 'or') {
      name = b.nameOr;
      label = `${b.nameOr} (${b.nameEn})`;
    } else if (language === 'hi') {
      name = b.nameHi || b.nameEn;
      label = `${b.nameHi || b.nameEn} (${b.nameEn})`;
    }
    return {
      id: b.id,
      name,
      label,
      nameEn: b.nameEn,
      nameOr: b.nameOr,
      nameHi: b.nameHi,
    };
  });
}

/**
 * Lookup helper to retrieve full District details by ID or Name.
 */
export function getDistrictById(districtId: string): DistrictInfo | undefined {
  if (!districtId) return undefined;
  const rawNormalized = districtId.trim().toLowerCase();
  const normalized = DISTRICT_ALIASES[rawNormalized] ? DISTRICT_ALIASES[rawNormalized].toLowerCase() : rawNormalized;

  return ODISHA_DISTRICTS.find(
    (d) =>
      d.id.toLowerCase() === normalized ||
      d.nameEn.toLowerCase() === normalized ||
      d.nameEn.toLowerCase().startsWith(normalized) ||
      d.nameOr === districtId.trim()
  );
}
