export type LanguageCode = 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'te';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు' }
];

const en = {
  'brand.tagline': 'Reconnecting Loved Ones • From Missing to Found.',
  'nav.aboutTrust': 'About & Trust',
  'nav.contact': 'Contact',
  'nav.publicPortal': 'Public Report Portal',
  'nav.login': 'Investigator Login',
  'nav.signIn': 'Sign In',
  'nav.launchDashboard': 'Launch Dashboard',
  'nav.privacy': 'Privacy Policy',
  'nav.terms': 'Terms of Service',
  'nav.contactSupport': 'Contact Support',

  'sidebar.dashboard': 'Dashboard',
  'sidebar.cases': 'Missing Persons',
  'sidebar.registerPerson': 'Register Person',
  'sidebar.videoAnalysis': 'CCTV / Video Analysis',
  'sidebar.matches': 'Potential Matches',
  'sidebar.timeline': 'Investigation Timeline',
  'sidebar.map': 'Location Map',
  'sidebar.alerts': 'Alert System',
  'sidebar.reports': 'Case Reports',
  'sidebar.users': 'User Management',
  'sidebar.auditLogs': 'Audit Logs',
  'sidebar.publicPortal': 'Public Portal',
  'sidebar.settings': 'System Settings',

  'hero.badge': 'AI-Assisted Missing Person Investigation Platform',
  'hero.subtitle':
    'An AI-assisted platform designed to help case coordinators organize missing-person cases, analyze visual evidence, and review candidate leads efficiently — keeping a human investigator in complete control of every decision.',
  'hero.getStarted': 'Get Started',
  'hero.exploreDemo': 'Explore Live Demo Data',
  'hero.howItWorks': 'How ReturnHome Works',

  'disclaimer.compactTitle': 'Human Review Required:',
  'disclaimer.compactBody':
    'ReturnHome AI matches are probabilistic leads only (never identifications) and must be verified by human personnel.',
  'disclaimer.fullTitle': 'ReturnHome Ethical Review & Human Safeguard',
  'disclaimer.fullBody':
    'AI-generated matches are candidate investigation leads only — never positive identifications — and require independent human verification before any action.',

  'affiliation.title': 'Independent Platform — Not Affiliated with Police or Government:',
  'affiliation.compactBody':
    'ReturnHome is an independent software platform and is not operated by, endorsed by, or officially affiliated with any police department or government agency. In an emergency, contact local police directly (dial 112).',
  'affiliation.fullBody':
    'ReturnHome is an independent investigation-support software platform developed by the ReturnHome Engineering Team. It is not affiliated with, endorsed by, or operated by any police department, central/state government, or law enforcement agency. Filing information here does not submit an official police FIR — always contact your local police directly in emergencies.',

  'consent.title': 'Photo Upload & Facial-Feature Processing Consent Required',
  'consent.body':
    'Photographs uploaded here are converted into facial-feature vectors strictly for missing-person search leads. Automated similarity scores are never positive identifications and are always reviewed by humans.',
  'consent.roleLabel': 'Authority / Relationship Providing Consent *',
  'consent.checkbox':
    'I confirm I have lawful authority/consent to upload these photographs for missing-person search leads. *',

  'public.title': 'ReturnHome Public Missing Person Report Portal',
  'public.subtitle':
    'Submit missing-person details for investigation workspace review, or check status using your tracking code.',
  'public.tabSubmit': 'Submit New Missing Report',
  'public.tabTrack': 'Track Case Status via Reference Code',
  'public.submitBtn': 'Submit Missing Report & Consent-Verified Photo Reference',

  'dashboard.title': 'ReturnHome Investigation Command Dashboard',
  'dashboard.registerNew': '+ Register New Case',
  'dashboard.processVideo': 'Process CCTV Stream',

  'matches.title': 'ReturnHome Candidate Lead Review Dashboard',
  'matches.badge': 'Leads Only • Human Sign-off Required',
  'matches.acceptBtn': 'Accept as Investigative Lead (Needs Corroboration)',
  'matches.rejectBtn': 'Reject False Lead',

  'common.backHome': 'Back to Home',
  'common.shareCase': 'Share Case Preview',
  'common.linkCopied': 'Share Link Copied!',
  'common.lowDataActive': 'Low-Data Image Optimization Active',

  'urgent.title': 'URGENT: Report to the police immediately.',
  'urgent.call112': 'Call 112 (Emergency)',
  'urgent.call1098': 'Call 1098 (Childline)',
  'urgent.body':
    'If someone is missing, call 112 (or 1098 for a child) and visit your nearest police station right away. ReturnHome is NOT a substitute for filing an official police report.'
} as const;

export type TranslationKey = keyof typeof en;

const hi: Record<TranslationKey, string> = {
  'brand.tagline': 'अपनों को मिलाना • लापता से सुरक्षित वापसी तक।',
  'nav.aboutTrust': 'हमारे बारे में और भरोसा',
  'nav.contact': 'संपर्क करें',
  'nav.publicPortal': 'सार्वजनिक रिपोर्ट पोर्टल',
  'nav.login': 'जांचकर्ता लॉगिन',
  'nav.signIn': 'साइन इन',
  'nav.launchDashboard': 'डैशबोर्ड खोलें',
  'nav.privacy': 'गोपनीयता नीति',
  'nav.terms': 'सेवा की शर्तें',
  'nav.contactSupport': 'सहायता संपर्क',

  'sidebar.dashboard': 'डैशबोर्ड',
  'sidebar.cases': 'लापता व्यक्ति',
  'sidebar.registerPerson': 'मामला दर्ज करें',
  'sidebar.videoAnalysis': 'CCTV / वीडियो विश्लेषण',
  'sidebar.matches': 'संभावित सुराग (लीड्स)',
  'sidebar.timeline': 'जांच समयरेखा',
  'sidebar.map': 'स्थान मानचित्र',
  'sidebar.alerts': 'अलर्ट सिस्टम',
  'sidebar.reports': 'केस रिपोर्ट',
  'sidebar.users': 'उपयोगकर्ता प्रबंधन',
  'sidebar.auditLogs': 'ऑडिट लॉग',
  'sidebar.publicPortal': 'सार्वजनिक पोर्टल',
  'sidebar.settings': 'सिस्टम सेटिंग्स',

  'hero.badge': 'AI-सहायता प्राप्त लापता व्यक्ति जांच मंच',
  'hero.subtitle':
    'लापता व्यक्तियों के मामलों को व्यवस्थित करने, दृश्य साक्ष्यों का विश्लेषण करने और संभावित सुरागों की समीक्षा करने के लिए एक सहायक मंच — जहाँ हर अंतिम निर्णय मानव जांचकर्ता के हाथ में रहता है।',
  'hero.getStarted': 'शुरू करें',
  'hero.exploreDemo': 'लाइव डेमो देखें',
  'hero.howItWorks': 'ReturnHome कैसे काम करता है',

  'disclaimer.compactTitle': 'मानव समीक्षा आवश्यक:',
  'disclaimer.compactBody':
    'ReturnHome AI मिलान केवल संभावित सुराग (लीड) हैं, पहचान की पुष्टि नहीं। मानव सत्यापन अनिवार्य है।',
  'disclaimer.fullTitle': 'ReturnHome नैतिक समीक्षा और मानव सुरक्षा',
  'disclaimer.fullBody':
    'AI द्वारा दिखाए गए मिलान केवल संभावित जांच सुराग हैं — पक्की पहचान नहीं — और किसी भी कार्रवाई से पहले मानव सत्यापन आवश्यक है।',

  'affiliation.title': 'स्वतंत्र मंच — पुलिस या सरकार से संबद्ध नहीं:',
  'affiliation.compactBody':
    'ReturnHome एक स्वतंत्र सॉफ्टवेयर मंच है और किसी पुलिस विभाग या सरकारी एजेंसी से जुड़ा नहीं है। आपातकाल में तुरंत स्थानीय पुलिस (112) से संपर्क करें।',
  'affiliation.fullBody':
    'ReturnHome एक स्वतंत्र जांच-सहायता सॉफ्टवेयर मंच है। यह किसी पुलिस विभाग, केंद्र या राज्य सरकार या कानून प्रवर्तन एजेंसी से संबद्ध या संचालित नहीं है। यहाँ जानकारी दर्ज करने से आधिकारिक पुलिस FIR दर्ज नहीं होती — आपात स्थिति में हमेशा स्थानीय पुलिस से संपर्क करें।',

  'consent.title': 'फोटो अपलोड और चेहरे के विश्लेषण के लिए सहमति आवश्यक',
  'consent.body':
    'अपलोड की गई तस्वीरों का उपयोग केवल लापता व्यक्ति की खोज के संभावित सुराग निकालने के लिए किया जाता है। AI स्कोर पक्की पहचान नहीं है और हमेशा मानव द्वारा जांचे जाते हैं।',
  'consent.roleLabel': 'सहमति देने वाले का अधिकार / संबंध *',
  'consent.checkbox':
    'मैं पुष्टि करता/करती हूँ कि लापता व्यक्ति की खोज के लिए ये तस्वीरें अपलोड करने की मेरे पास कानूनी सहमति/अधिकार है। *',

  'public.title': 'ReturnHome सार्वजनिक लापता व्यक्ति रिपोर्ट पोर्टल',
  'public.subtitle':
    'जांच समीक्षा के लिए लापता व्यक्ति का विवरण दर्ज करें, या अपने ट्रैकिंग कोड से स्थिति जांचें।',
  'public.tabSubmit': 'नई लापता रिपोर्ट दर्ज करें',
  'public.tabTrack': 'रेफरेंस कोड से स्थिति देखें',
  'public.submitBtn': 'सहमति-सत्यापित फोटो और रिपोर्ट सबमिट करें',

  'dashboard.title': 'ReturnHome जांच कमांड डैशबोर्ड',
  'dashboard.registerNew': '+ नया मामला दर्ज करें',
  'dashboard.processVideo': 'CCTV स्ट्रीम जांचें',

  'matches.title': 'ReturnHome संभावित सुराग समीक्षा डैशबोर्ड',
  'matches.badge': 'केवल सुराग • मानव सत्यापन अनिवार्य',
  'matches.acceptBtn': 'जांच सुराग के रूप में स्वीकार करें (पुष्टि शेष)',
  'matches.rejectBtn': 'गलत सुराग अस्वीकार करें',

  'common.backHome': 'होम पर वापस जाएं',
  'common.shareCase': 'केस साझा करें',
  'common.linkCopied': 'लिंक कॉपी हो गया!',
  'common.lowDataActive': 'कम-डेटा फोटो अनुकूलन सक्रिय',

  'urgent.title': 'आपातकाल: तुरंत पुलिस को सूचित करें।',
  'urgent.call112': '112 पर कॉल करें (आपातकाल)',
  'urgent.call1098': '1098 पर कॉल करें (चाइल्डलाइन)',
  'urgent.body':
    'यदि कोई लापता है, तो तुरंत 112 (या बच्चे के लिए 1098) पर कॉल करें और नजदीकी पुलिस थाने में रिपोर्ट दर्ज कराएं। ReturnHome आधिकारिक पुलिस रिपोर्ट का विकल्प नहीं है।'
};

const mr: Record<TranslationKey, string> = {
  ...en,
  'brand.tagline': 'आपल्यांना पुन्हा भेटवणे • बेपत्ता ते सुरक्षित परतीपर्यंत.',
  'nav.aboutTrust': 'माहिती आणि विश्वास',
  'nav.contact': 'संपर्क',
  'nav.publicPortal': 'सार्वजनिक तक्रार पोर्टल',
  'nav.login': 'तपास अधिकारी लॉगिन',
  'nav.signIn': 'साइन इन',
  'nav.launchDashboard': 'डॅशबोर्ड उघडा',
  'nav.privacy': 'गोपनीयता धोरण',
  'nav.terms': 'सेवा अटी',
  'nav.contactSupport': 'संपर्क मदत',
  'sidebar.dashboard': 'डॅशबोर्ड',
  'sidebar.cases': 'बेपत्ता व्यक्ती',
  'sidebar.registerPerson': 'प्रकरण नोंदवा',
  'sidebar.videoAnalysis': 'CCTV / व्हिडिओ विश्लेषण',
  'sidebar.matches': 'संभाव्य दुवे (लीड्स)',
  'sidebar.settings': 'सिस्टम सेटिंग्ज',
  'hero.getStarted': 'सुरू करा',
  'hero.exploreDemo': 'लाइव्ह डेमो पहा',
  'disclaimer.compactTitle': 'मानवी पडताळणी आवश्यक:',
  'disclaimer.compactBody': 'AI जुळणी केवळ संभाव्य दुवा आहे, अंतिम ओळख नाही. मानवी तपासणी अनिवार्य आहे.',
  'affiliation.title': 'स्वतंत्र मंच — पोलीस किंवा शासनाशी संलग्न नाही:',
  'affiliation.compactBody': 'ReturnHome हे एक स्वतंत्र सॉफ्टवेअर आहे आणि कोणत्याही पोलीस विभागाशी किंवा सरकारशी संबंधित नाही. आपत्कालीन परिस्थितीत 112 वर संपर्क साधा.',
  'consent.title': 'फोटो अपलोड आणि चेहरा विश्लेषणासाठी संमती आवश्यक',
  'consent.checkbox': 'बेपत्ता व्यक्तीच्या शोधासाठी हे फोटो अपलोड करण्याची कायदेशीर संमती/अधिकार माझ्याकडे आहेत याची मी पुष्टी करतो. *',
  'public.title': 'ReturnHome सार्वजनिक बेपत्ता व्यक्ती अहवाल पोर्टल',
  'public.tabSubmit': 'नवीन अहवाल नोंदवा',
  'public.tabTrack': 'स्थिती तपासा',
  'common.backHome': 'मुख्यपृष्ठावर जा',
  'common.shareCase': 'प्रकरण शेअर करा',
  'common.linkCopied': 'लिंक कॉपी झाली!',
  'urgent.title': 'तातडीचे: पोलिसांना लगेच कळवा.',
  'urgent.call112': '112 वर कॉल करा (आणीबाणी)',
  'urgent.call1098': '1098 वर कॉल करा (चाइल्डलाइन)',
  'urgent.body':
    'जर कोणी बेपत्ता असेल तर ताबडतोब 112 (किंवा मुलासाठी 1098) वर कॉल करा आणि जवळच्या पोलीस ठाण्यात जा. ReturnHome हा अधिकृत पोलीस तक्रारीचा पर्याय नाही.'
};

const bn: Record<TranslationKey, string> = {
  ...en,
  'brand.tagline': 'প্রিয়জনদের ফিরিয়ে আনা • নিখোঁজ থেকে সুরক্ষিত প্রত্যাবর্তন।',
  'nav.aboutTrust': 'সম্পর্কে ও বিশ্বাস',
  'nav.contact': 'যোগাযোগ',
  'nav.publicPortal': 'পাবলিক রিপোর্ট পোর্টাল',
  'nav.login': 'তদন্তকারী লগইন',
  'nav.signIn': 'সাইন ইন',
  'nav.launchDashboard': 'ড্যাশবোর্ড খুলুন',
  'nav.privacy': 'গোপনীয়তা নীতি',
  'nav.terms': 'ব্যবহারের শর্তাবলী',
  'nav.contactSupport': 'সহায়তা যোগাযোগ',
  'sidebar.dashboard': 'ড্যাশবোর্ড',
  'sidebar.cases': 'নিখোঁজ ব্যক্তি',
  'sidebar.registerPerson': 'নতুন মামলা নিবন্ধন',
  'sidebar.videoAnalysis': 'CCTV / ভিডিও বিশ্লেষণ',
  'sidebar.matches': 'সম্ভাব্য সূত্র (লিড)',
  'sidebar.settings': 'সিস্টেম সেটিংস',
  'hero.getStarted': 'শুরু করুন',
  'hero.exploreDemo': 'লাইভ ডেমো দেখুন',
  'disclaimer.compactTitle': 'মানব যাচাইকরণ আবশ্যক:',
  'disclaimer.compactBody': 'AI মিল শুধুমাত্র সম্ভাব্য সূত্র, চূড়ান্ত শনাক্তকরণ নয়। মানব যাচাই বাধ্যতামূলক।',
  'affiliation.title': 'স্বাধীন প্ল্যাটফর্ম — পুলিশ বা সরকারের সাথে যুক্ত নয়:',
  'affiliation.compactBody': 'ReturnHome একটি স্বাধীন সফটওয়্যার প্ল্যাটফর্ম এবং কোনো পুলিশ বা সরকারি সংস্থার সাথে যুক্ত নয়। জরুরি অবস্থায় ১১২ নম্বরে কল করুন।',
  'consent.title': 'ছবি আপলোড এবং মুখ বিশ্লেষণের জন্য সম্মতি প্রয়োজন',
  'consent.checkbox': 'আমি নিশ্চিত করছি যে নিখোঁজ ব্যক্তির অনুসন্ধানের জন্য এই ছবিগুলি আপলোড করার আইনি সম্মতি/অধিকার আমার আছে। *',
  'public.title': 'ReturnHome পাবলিক নিখোঁজ ব্যক্তি রিপোর্ট পোর্টাল',
  'public.tabSubmit': 'নতুন রিপোর্ট জমা দিন',
  'public.tabTrack': 'অবস্থান যাচাই করুন',
  'common.backHome': 'হোমে ফিরে যান',
  'common.shareCase': 'মামলা শেয়ার করুন',
  'common.linkCopied': 'লিংক কপি হয়েছে!',
  'urgent.title': 'জরুরি: অবিলম্বে পুলিশকে জানান।',
  'urgent.call112': '112 নম্বরে কল করুন (জরুরি)',
  'urgent.call1098': '1098 নম্বরে কল করুন (চাইল্ডলাইন)',
  'urgent.body':
    'কেউ নিখোঁজ হলে অবিলম্বে 112 (বা শিশুর জন্য 1098) নম্বরে কল করুন এবং নিকটস্থ থানায় জানান। ReturnHome কোনোভাবেই পুলিশ রিপোর্টের বিকল্প নয়।'
};

const ta: Record<TranslationKey, string> = {
  ...en,
  'brand.tagline': 'அன்புக்குரியவர்களை மீண்டும் இணைத்தல் • காணாமல் போனதிலிருந்து மீட்பு வரை.',
  'nav.aboutTrust': 'எங்களைப் பற்றி & நம்பிக்கை',
  'nav.contact': 'தொடர்பு',
  'nav.publicPortal': 'பொது புகார் தளம்',
  'nav.login': 'ஆய்வாளர் உள்நுழைவு',
  'nav.signIn': 'உள்நுழைக',
  'nav.launchDashboard': 'டாஷ்போர்டு',
  'nav.privacy': 'தனியுரிமைக் கொள்கை',
  'nav.terms': 'சேவை விதிமுறைகள்',
  'nav.contactSupport': 'ஆதரவு தொடர்பு',
  'sidebar.dashboard': 'டாஷ்போர்டு',
  'sidebar.cases': 'காணாமல் போனவர்கள்',
  'sidebar.registerPerson': 'வழக்கு பதிவு',
  'sidebar.videoAnalysis': 'CCTV / வீடியோ பகுப்பாய்வு',
  'sidebar.matches': 'சாத்தியமான தடயங்கள்',
  'sidebar.settings': 'அமைப்புகள்',
  'hero.getStarted': 'தொடங்கவும்',
  'hero.exploreDemo': 'டெமோ பார்க்க',
  'disclaimer.compactTitle': 'மனித சரிபார்ப்பு அவசியம்:',
  'disclaimer.compactBody': 'AI பொருத்தங்கள் தடயங்கள் மட்டுமே, உறுதியான அடையாளம் அல்ல. மனித சரிபார்ப்பு கட்டாயம்.',
  'affiliation.title': 'சுயாதீன தளம் — காவல்துறை அல்லது அரசுடன் இணைக்கப்படவில்லை:',
  'affiliation.compactBody': 'ReturnHome ஒரு சுயாதீன மென்பொருள்; எந்த காவல்துறை அல்லது அரசு நிறுவனத்துடனும் தொடர்புடையதல்ல. அவசரத்திற்கு 112-ஐ அழைக்கவும்.',
  'consent.title': 'புகைப்பட பதிவேற்றம் & முக பகுப்பாய்வு ஒப்புதல் அவசியம்',
  'consent.checkbox': 'காணாமல் போனவரைத் தேட இந்தப் புகைப்படங்களை பதிவேற்ற சட்டப்பூர்வ ஒப்புதல்/அதிகாரம் உள்ளது என்பதை உறுதிப்படுத்துகிறேன். *',
  'public.title': 'ReturnHome பொது காணாமல் போனோர் புகார் தளம்',
  'public.tabSubmit': 'புதிய புகார் சமர்ப்பிக்கவும்',
  'public.tabTrack': 'நிலையை கண்காணிக்கவும்',
  'common.backHome': 'முகப்புக்குச் செல்லவும்',
  'common.shareCase': 'வழக்கை பகிரவும்',
  'common.linkCopied': 'இணைப்பு நகலெடுக்கப்பட்டது!',
  'urgent.title': 'அவசரம்: உடனடியாக காவல்துறையில் புகார் அளிக்கவும்.',
  'urgent.call112': '112 அழைக்கவும் (அவசர உதவி)',
  'urgent.call1098': '1098 அழைக்கவும் (குழந்தைகள் உதவி)',
  'urgent.body':
    'யாரேனும் காணாமல் போனால் உடனடியாக 112 (அல்லது குழந்தைக்கு 1098) அழைத்து அருகிலுள்ள காவல் நிலையத்தில் புகார் அளிக்கவும். ReturnHome அதிகாரப்பூர்வ காவல் புகாரின் மாற்றாகாது.'
};

const te: Record<TranslationKey, string> = {
  ...en,
  'brand.tagline': 'ప్రియమైన వారిని కలపడం • తప్పిపోయిన వారిని సురక్షితంగా ఇంటికి చేర్చడం.',
  'nav.aboutTrust': 'గురించి & విశ్వాసం',
  'nav.contact': 'సంప్రదించండి',
  'nav.publicPortal': 'పబ్లిక్ రిపోర్ట్ పోర్టల్',
  'nav.login': 'ఇన్వెస్టిగేటర్ లాగిన్',
  'nav.signIn': 'సైన్ ఇన్',
  'nav.launchDashboard': 'డాష్‌బోర్డ్ తెరవండి',
  'nav.privacy': 'గోప్యతా విధానం',
  'nav.terms': 'సేవా నిబంధనలు',
  'nav.contactSupport': 'సహాయ సంప్రదింపు',
  'sidebar.dashboard': 'డాష్‌బోర్డ్',
  'sidebar.cases': 'తప్పిపోయిన వ్యక్తులు',
  'sidebar.registerPerson': 'కేసు నమోదు',
  'sidebar.videoAnalysis': 'CCTV / వీడియో విశ్లేషణ',
  'sidebar.matches': 'సంభావ్య ఆధారాలు',
  'sidebar.settings': 'సిస్టమ్ సెట్టింగ్స్',
  'hero.getStarted': 'ప్రారంభించండి',
  'hero.exploreDemo': 'లైవ్ డెమో చూడండి',
  'disclaimer.compactTitle': 'మానవ పరిశీలన అవసరం:',
  'disclaimer.compactBody': 'AI ఫలితాలు ప్రాథమిక ఆధారాలు మాత్రమే, ఖచ్చితమైన గుర్తింపు కాదు. మానవ నిర్ధారణ తప్పనిసరి.',
  'affiliation.title': 'స్వతంత్ర వేదిక — పోలీస్ లేదా ప్రభుత్వంతో అనుబంధం లేదు:',
  'affiliation.compactBody': 'ReturnHome ఒక స్వతంత్ర సాఫ్ట్‌వేర్ వేదిక; ఏ పోలీస్ శాఖ లేదా ప్రభుత్వ సంస్థతో సంబంధం లేదు. అత్యవసర పరిస్థితుల్లో 112కు కాల్ చేయండి.',
  'consent.title': 'ఫోటో అప్‌లోడ్ & ఫేషియల్ విశ్లేషణకు సమ్మతి అవసరం',
  'consent.checkbox': 'తప్పిపోయిన వ్యక్తి అన్వేషణ కోసం ఈ ఫోటోలను అప్‌లోడ్ చేయడానికి నాకు చట్టబద్ధమైన అనుమతి/సమ్మతి ఉందని నిర్ధారిస్తున్నాను. *',
  'public.title': 'ReturnHome పబ్లిక్ మిస్సింగ్ రిపోర్ట్ పోర్టల్',
  'public.tabSubmit': 'కొత్త రిపోర్ట్ సమర్పించండి',
  'public.tabTrack': 'స్థితిని ట్రాక్ చేయండి',
  'common.backHome': 'హోమ్‌కు వెళ్ళండి',
  'common.shareCase': 'కేసు షేర్ చేయండి',
  'common.linkCopied': 'లింక్ కాపీ అయింది!',
  'urgent.title': 'అత్యవసరం: వెంటనే పోలీసులకు నివేదించండి.',
  'urgent.call112': '112 కు కాల్ చేయండి (అత్యవసర సహాయం)',
  'urgent.call1098': '1098 కు కాల్ చేయండి (చైల్డ్‌లైన్)',
  'urgent.body':
    'ఎవరైనా తప్పిపోతే వెంటనే 112 (లేదా పిల్లల కోసం 1098) కు కాల్ చేసి సమీప పోలీస్ స్టేషన్‌లో నివేదించండి. ReturnHome అధికారిక పోలీస్ రిపోర్ట్‌కు ప్రత్యామ్నాయం కాదు.'
};

export const TRANSLATIONS: Record<LanguageCode, Record<TranslationKey, string>> = {
  en,
  hi,
  mr,
  bn,
  ta,
  te
};
