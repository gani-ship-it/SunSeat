import type { BusSide } from '../types/journey';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'ta' | 'te';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  shortCode: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', shortCode: 'EN' },
  { code: 'hi', nativeLabel: 'हिन्दी', shortCode: 'हि' },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', shortCode: 'ಕ' },
  { code: 'ta', nativeLabel: 'தமிழ்', shortCode: 'த' },
  { code: 'te', nativeLabel: 'తెలుగు', shortCode: 'తె' },
];

export interface TranslationDict {
  // Navbar & Footer
  planTrip: string;
  saved: string;
  recentRoutes: string;
  noRecentRoutes: string;
  home: string;
  howItWorks: string;
  footerEstimateNote: string;

  // Welcome Page
  heroTitleStart: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  startJourney: string;
  pillRoadCurves: string;
  pillSunAngle: string;
  pill3dSeats: string;
  interactivePreview: string;
  leftShaded: string;
  rightShaded: string;
  sunOnLeft: string;
  sunOnRight: string;
  checkRoute: string;
  howSunSeatWorks: string;
  howSunSeatSub: string;
  step1Title: string;
  step1Cap: string;
  step2Title: string;
  step2Cap: string;
  step3Title: string;
  step3Cap: string;
  step4Title: string;
  step4Cap: string;

  // Journey Input Page
  journeySetup: string;
  journeyHeading: string;
  journeySub: string;
  quickFill: string;
  fromLabel: string;
  fromPlaceholder: string;
  toLabel: string;
  toPlaceholder: string;
  useGps: string;
  mapPin: string;
  swapFromTo: string;
  addViaStop: string;
  viaStopLabel: string;
  remove: string;
  departureDate: string;
  departureTime: string;
  arrivalAutoLabel: string;
  autoEstimate: string;
  setArrival: string;
  expectedArrivalHeading: string;
  arrivalDate: string;
  arrivalTime: string;
  busType: string;
  normalBusName: string;
  normalBusSub: string;
  sleeperBusName: string;
  sleeperBusSub: string;
  comfortGoal: string;
  mostShade: string;
  wantWarmth: string;
  includeWeather: string;
  heavyCurtains: string;
  analyzeBtnDesktop: string;
  analyzeBtnMobile: string;

  // Processing Page
  analyzingTitle: string;
  analyzingSub: string;
  stageRoute: string;
  stageRouteSub: string;
  stageSun: string;
  stageSunSub: string;
  stageExposure: string;
  stageExposureSub: string;
  stageSeats: string;
  stageSeatsSub: string;

  // Results Page
  edit: string;
  shareSeatPick: string;
  shadeRecBadge: string;
  warmthModeBadge: string;
  nightTitle: string;
  balancedTitle: string;
  chooseLeftTitle: string;
  chooseRightTitle: string;
  leftSideExposure: string;
  rightSideExposure: string;
  clearSkyLabel: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
  optimizerTitle: string;
  optimizerSub: string;
  seatInspector: string;
  comfortLabel: string;
  avgSun: string;
  peakGlare: string;
  directSun: string;
  clearSky: string;
  topRecSeats: string;
  timelineTitle: string;
  timelineSub: string;
  accuracyNoteTitle: string;
  accuracyNoteBody: string;
  shareModalTitle: string;
  shareWhatsappPng: string;
  savePngCard: string;
  copyLink: string;
  copyText: string;

  // Dynamic Builders
  sideName: (side: BusSide) => string;
  recommendationSummary: (params: {
    isNight: boolean;
    recommendedSide: BusSide | 'neutral';
    isWarmth: boolean;
    leftExp: number;
    rightExp: number;
  }) => string;
  cheatSheetSummary: (params: {
    isNight: boolean;
    recommendedSide: BusSide | 'neutral';
    isWarmth: boolean;
    maxRow: number;
    topSeats: string[];
  }) => string;
}

const EN: TranslationDict = {
  planTrip: 'Plan Trip',
  saved: 'Saved',
  recentRoutes: 'Recent Routes',
  noRecentRoutes: 'Your analyzed journeys will appear here for quick reuse.',
  home: 'Home',
  howItWorks: 'How It Works',
  footerEstimateNote: 'Solar estimates vary by curtains, tint & weather.',

  heroTitleStart: 'Enjoy the journey.',
  heroTitleHighlight: 'Not the sunlight.',
  heroSubtitle: 'See which side of your bus—and which exact seats—stay shaded before you book.',
  startJourney: 'Start Your Journey',
  pillRoadCurves: 'Road Curves',
  pillSunAngle: 'Sun Angle',
  pill3dSeats: '3D Seats',
  interactivePreview: 'Interactive Preview',
  leftShaded: 'Left Shaded',
  rightShaded: 'Right Shaded',
  sunOnLeft: 'Sun on Left',
  sunOnRight: 'Sun on Right',
  checkRoute: 'Check Route →',
  howSunSeatWorks: 'How SunSeat works',
  howSunSeatSub: 'Four visual steps from highway curve to shaded seat.',
  step1Title: 'Real Road Geometry',
  step1Cap: 'Splits your highway route into true directional segments.',
  step2Title: 'Moving Solar Clock',
  step2Cap: 'Tracks sun azimuth every few minutes in local IST time.',
  step3Title: 'Window & Roof Physics',
  step3Cap: 'Models low-angle aisle penetration vs. midday roof shade.',
  step4Title: 'Seat Pick & Share',
  step4Cap: 'Explore the 3D coach and share your pick in one tap.',

  journeySetup: 'Journey Setup',
  journeyHeading: 'Where and when is your bus travelling?',
  journeySub: 'Select origin & destination using GPS, map pin, or English search.',
  quickFill: 'Quick fill:',
  fromLabel: 'Starting Location (From)',
  fromPlaceholder: 'City, bus stand, or landmark...',
  toLabel: 'Destination Location (To)',
  toPlaceholder: 'Destination city or bus terminal...',
  useGps: 'Use GPS',
  mapPin: 'Map Pin',
  swapFromTo: 'Swap From / To',
  addViaStop: 'Add Via Stop',
  viaStopLabel: 'Via Stop',
  remove: 'Remove',
  departureDate: 'Departure Date',
  departureTime: 'Departure Time',
  arrivalAutoLabel: 'Arrival Date & Time:',
  autoEstimate: 'Auto-estimate from route',
  setArrival: 'Set Arrival',
  expectedArrivalHeading: 'Expected Arrival (Multi-Day Supported)',
  arrivalDate: 'Arrival Date',
  arrivalTime: 'Arrival Time',
  busType: 'Bus Type',
  normalBusName: 'Normal Bus',
  normalBusSub: '40 seats · Daily & regular seater coach (2+2)',
  sleeperBusName: 'Sleeper Bus',
  sleeperBusSub: '30 berths · Long-distance 2+1 (Lower & Upper deck)',
  comfortGoal: 'Comfort Goal',
  mostShade: 'Most Shade',
  wantWarmth: 'Want Warmth',
  includeWeather: 'Include live cloud cover forecast',
  heavyCurtains: 'Bus has heavy curtains / dark tint',
  analyzeBtnDesktop: 'Analyze Sunlight & Recommend Seats',
  analyzeBtnMobile: 'Analyze Sunlight & Seats',

  analyzingTitle: 'Analyzing Your Journey',
  analyzingSub: 'Running real route & astronomical calculations...',
  stageRoute: 'Finding your route',
  stageRouteSub: 'Retrieving highway geometry and road distance',
  stageSun: "Analyzing the sun's position",
  stageSunSub: 'Computing solar azimuth, elevation, and local timezone',
  stageExposure: 'Calculating left and right sunlight exposure',
  stageExposureSub: 'Evaluating each segment bearing against window incidence',
  stageSeats: 'Generating seat recommendations & 3D cabin',
  stageSeatsSub: 'Scoring window, aisle, and front-row comfort',

  edit: 'Edit',
  shareSeatPick: 'Share Seat Pick',
  shadeRecBadge: 'Shade Recommendation',
  warmthModeBadge: 'Warmth Mode',
  nightTitle: 'Night Journey — Zero Direct Sun',
  balancedTitle: 'Balanced Exposure — Prefer Aisle',
  chooseLeftTitle: 'Choose the Left Side',
  chooseRightTitle: 'Choose the Right Side',
  leftSideExposure: 'Left Side Exposure',
  rightSideExposure: 'Right Side Exposure',
  clearSkyLabel: 'Clear-sky solar geometry:',
  confidenceHigh: 'High Confidence',
  confidenceMedium: 'Medium Confidence',
  confidenceLow: 'Low Confidence',
  optimizerTitle: 'Departure Time Optimizer',
  optimizerSub: 'Compare ±2 hour departure times—tap any slot to switch instantly.',
  seatInspector: 'Seat Inspector',
  comfortLabel: 'Comfort',
  avgSun: 'Avg Sun',
  peakGlare: 'Peak Glare',
  directSun: 'Direct Sun',
  clearSky: 'Clear-Sky',
  topRecSeats: 'Top Recommended Seats',
  timelineTitle: 'Sunlight Timeline & Sun-Path Scrubber',
  timelineSub: 'Slide to inspect sun angle at any point on your route.',
  accuracyNoteTitle: 'Accuracy Note:',
  accuracyNoteBody:
    'SunSeat predictions are astronomical and route-based estimates. Actual cabin sunlight depends on real-time bus speed, intermediate highway stops, operator seating variations, window tint/curtains, roadside shade, and local cloud cover.',
  shareModalTitle: 'Share Seat Recommendation',
  shareWhatsappPng: 'Share WhatsApp PNG',
  savePngCard: 'Save PNG Card',
  copyLink: 'Copy Link',
  copyText: 'Copy Text',

  sideName: (s) => (s === 'left' ? 'Left' : 'Right'),
  recommendationSummary: ({ isNight, recommendedSide, isWarmth, leftExp, rightExp }) => {
    if (isNight) return 'Your journey occurs at night, so there is zero direct sunlight on either side.';
    if (recommendedSide === 'neutral') {
      return `Route turns keep Left (${leftExp}%) and Right (${rightExp}%) sunlight nearly balanced. Prefer aisle seats for extra shade.`;
    }
    const winSide = recommendedSide === 'left' ? 'Left' : 'Right';
    const loseSide = recommendedSide === 'left' ? 'Right' : 'Left';
    const winPct = recommendedSide === 'left' ? leftExp : rightExp;
    const losePct = recommendedSide === 'left' ? rightExp : leftExp;
    return isWarmth
      ? `The ${winSide} side catches more sunlight (${winPct}% vs ${losePct}% on the ${loseSide}), matching your warmth preference.`
      : `The sun hits the ${loseSide} side more directly (${losePct}% vs ${winPct}% on the ${winSide}). Sitting on the ${winSide} side keeps you shaded and cooler.`;
  },
  cheatSheetSummary: ({ isNight, recommendedSide, isWarmth, maxRow, topSeats }) => {
    if (isNight) return 'Night trip: Any window or aisle seat is comfortable with zero direct sun.';
    if (recommendedSide === 'neutral') return `Choose aisle seats (rows 3–${maxRow}) for balanced shade.`;
    const side = recommendedSide === 'left' ? 'Left' : 'Right';
    return isWarmth
      ? `Choose ${side} side window seats (rows 2–${maxRow}) for maximum sunlight.`
      : `Choose ${side} side, rows 2–${maxRow} — e.g. ${topSeats.slice(0, 4).join(', ')}.`;
  },
};

const HI: TranslationDict = {
  planTrip: 'यात्रा योजना',
  saved: 'सहेजे गए',
  recentRoutes: 'हाल के रूट',
  noRecentRoutes: 'आपकी जांची गई यात्राएं यहां दिखाई देंगी।',
  home: 'होम',
  howItWorks: 'यह कैसे काम करता है',
  footerEstimateNote: 'अनुमान पर्दे, टिंट और मौसम पर निर्भर करते हैं।',

  heroTitleStart: 'सफ़र का आनंद लें।',
  heroTitleHighlight: 'तेज़ धूप का नहीं।',
  heroSubtitle: 'टिकट बुक करने से पहले देखें कि बस की कौन-सी साइड और कौन-सी सीट छांव में रहेगी।',
  startJourney: 'यात्रा शुरू करें',
  pillRoadCurves: 'सड़क के मोड़',
  pillSunAngle: 'सूर्य की दिशा',
  pill3dSeats: '3D सीट व्यू',
  interactivePreview: 'लाइव प्रीव्यू',
  leftShaded: 'बाईं तरफ छांव',
  rightShaded: 'दाईं तरफ छांव',
  sunOnLeft: 'बाईं तरफ धूप',
  sunOnRight: 'दाईं तरफ धूप',
  checkRoute: 'रूट जांचें →',
  howSunSeatWorks: 'SunSeat कैसे काम करता है',
  howSunSeatSub: 'हाईवे के मोड़ से लेकर सही सीट चुनने तक चार आसान चरण।',
  step1Title: 'असली सड़क मार्ग',
  step1Cap: 'आपके पूरे हाईवे रूट को दिशा के अनुसार हिस्सों में बांटता है।',
  step2Title: 'चलती सूर्य घड़ी',
  step2Cap: 'भारतीय समय (IST) के अनुसार हर कुछ मिनट में सूरज का कोण निकालता है।',
  step3Title: 'खिड़की और छत की भौतिकी',
  step3Cap: 'सुबह की तिरछी धूप बनाम दोपहर की छत की छांव की गणना करता है।',
  step4Title: 'सीट चुनें और शेयर करें',
  step4Cap: '3D बस देखें और अपनी पसंद की सीट एक टैप में शेयर करें।',

  journeySetup: 'यात्रा विवरण',
  journeyHeading: 'आपकी बस कहां और कब जा रही है?',
  journeySub: 'GPS, मैप पिन या सर्च से शुरुआती और अंतिम स्थान चुनें।',
  quickFill: 'त्वरित चुनें:',
  fromLabel: 'शुरुआती स्थान (From)',
  fromPlaceholder: 'शहर, बस स्टैंड या स्थान खोजें...',
  toLabel: 'गंतव्य स्थान (To)',
  toPlaceholder: 'गंतव्य शहर या बस टर्मिनल खोजें...',
  useGps: 'GPS उपयोग करें',
  mapPin: 'मैप पिन',
  swapFromTo: 'बदलें (From / To)',
  addViaStop: 'वाया स्टॉप जोड़ें',
  viaStopLabel: 'वाया स्टॉप',
  remove: 'हटाएं',
  departureDate: 'प्रस्थान तिथि',
  departureTime: 'प्रस्थान समय',
  arrivalAutoLabel: 'पहुंचने की तिथि व समय:',
  autoEstimate: 'रूट से स्वतः अनुमान',
  setArrival: 'समय सेट करें',
  expectedArrivalHeading: 'अनुमानित आगमन (कई दिनों की यात्रा के लिए)',
  arrivalDate: 'आगमन तिथि',
  arrivalTime: 'आगमन समय',
  busType: 'बस का प्रकार',
  normalBusName: 'सामान्य बस (Normal Bus)',
  normalBusSub: '40 सीटें · रोज़मर्रा और साधारण सीटर बस (2+2)',
  sleeperBusName: 'स्लीपर बस (Sleeper Bus)',
  sleeperBusSub: '30 बर्थ · लंबी दूरी 2+1 (लोअर और अपर डेक)',
  comfortGoal: 'आराम प्राथमिकता',
  mostShade: 'अधिक छांव',
  wantWarmth: 'धूप / गर्माहट',
  includeWeather: 'लाइव बादल पूर्वानुमान शामिल करें',
  heavyCurtains: 'बस में भारी पर्दे / गहरा टिंट है',
  analyzeBtnDesktop: 'धूप जांचें और सीट सुझाव पाएं',
  analyzeBtnMobile: 'धूप और सीट जांचें',

  analyzingTitle: 'आपकी यात्रा का विश्लेषण हो रहा है',
  analyzingSub: 'असली रूट और सूर्य की स्थिति की गणना जारी है...',
  stageRoute: 'आपका रूट खोजा जा रहा है',
  stageRouteSub: 'सड़क मार्ग और दूरी प्राप्त की जा रही है',
  stageSun: 'सूर्य की स्थिति का विश्लेषण',
  stageSunSub: 'सूर्य की दिशा, ऊंचाई और IST समय की गणना',
  stageExposure: 'बाएं और दाएं हिस्से की धूप की गणना',
  stageExposureSub: 'हर मोड़ पर खिड़की पर पड़ने वाली धूप की जांच',
  stageSeats: 'सीट सुझाव और 3D बस तैयार की जा रही है',
  stageSeatsSub: 'खिड़की, गलियारे और आगे की सीटों का स्कोर',

  edit: 'बदलें',
  shareSeatPick: 'सीट शेयर करें',
  shadeRecBadge: 'छांव सुझाव',
  warmthModeBadge: 'धूप मोड',
  nightTitle: 'रात्रि यात्रा — सीधी धूप नहीं',
  balancedTitle: 'संतुलित धूप — आइल सीट बेहतर',
  chooseLeftTitle: 'बाईं (Left) तरफ की सीट चुनें',
  chooseRightTitle: 'दाईं (Right) तरफ की सीट चुनें',
  leftSideExposure: 'बाईं तरफ धूप',
  rightSideExposure: 'दाईं तरफ धूप',
  clearSkyLabel: 'साफ आसमान का अनुमान:',
  confidenceHigh: 'उच्च सटीकता',
  confidenceMedium: 'मध्यम सटीकता',
  confidenceLow: 'कम सटीकता',
  optimizerTitle: 'प्रस्थान समय ऑप्टिमाइज़र',
  optimizerSub: '±2 घंटे के समय की तुलना करें — बदलने के लिए टैप करें।',
  seatInspector: 'सीट विवरण',
  comfortLabel: 'आराम',
  avgSun: 'औसत धूप',
  peakGlare: 'अधिकतम चमक',
  directSun: 'सीधी धूप',
  clearSky: 'साफ आसमान',
  topRecSeats: 'सर्वोत्तम अनुशंसित सीटें',
  timelineTitle: 'धूप टाइमलाइन और लाइव स्क्रबर',
  timelineSub: 'रूट के किसी भी समय पर सूरज का कोण देखने के लिए स्लाइड करें।',
  accuracyNoteTitle: 'सटीकता नोट:',
  accuracyNoteBody:
    'SunSeat के परिणाम खगोलीय और सड़क मार्ग के अनुमान हैं। वास्तविक धूप बस की गति, स्टॉप, पर्दे, खिड़की के टिंट, पेड़ों और मौसम पर निर्भर करती है।',
  shareModalTitle: 'सीट सुझाव शेयर करें',
  shareWhatsappPng: 'WhatsApp PNG शेयर करें',
  savePngCard: 'PNG कार्ड सेव करें',
  copyLink: 'लिंक कॉपी करें',
  copyText: 'टेक्स्ट कॉपी करें',

  sideName: (s) => (s === 'left' ? 'बाईं (Left)' : 'दाईं (Right)'),
  recommendationSummary: ({ isNight, recommendedSide, isWarmth, leftExp, rightExp }) => {
    if (isNight) return 'आपकी यात्रा रात में है, इसलिए किसी भी तरफ सीधी धूप नहीं पड़ेगी।';
    if (recommendedSide === 'neutral') {
      return `रास्ते के मोड़ों के कारण बाईं (${leftExp}%) और दाईं (${rightExp}%) तरफ धूप लगभग बराबर है। छांव के लिए आइल सीट चुनें।`;
    }
    const winSide = recommendedSide === 'left' ? 'बाईं (Left)' : 'दाईं (Right)';
    const loseSide = recommendedSide === 'left' ? 'दाईं (Right)' : 'बाईं (Left)';
    const winPct = recommendedSide === 'left' ? leftExp : rightExp;
    const losePct = recommendedSide === 'left' ? rightExp : leftExp;
    return isWarmth
      ? `${winSide} तरफ अधिक धूप (${winPct}% बनाम ${loseSide} पर ${losePct}%) रहेगी, जो आपकी पसंद के अनुकूल है।`
      : `सूरज ${loseSide} तरफ अधिक सीधा चमकता है (${losePct}% बनाम ${winSide} पर ${winPct}%)। ${winSide} तरफ बैठने से कम धूप और बेहतर ठंडक मिलेगी।`;
  },
  cheatSheetSummary: ({ isNight, recommendedSide, isWarmth, maxRow, topSeats }) => {
    if (isNight) return 'रात्रि यात्रा: कोई भी खिड़की या आइल सीट आरामदायक रहेगी।';
    if (recommendedSide === 'neutral') return `संतुलित छांव के लिए पंक्ति 3–${maxRow} की आइल सीट चुनें।`;
    const side = recommendedSide === 'left' ? 'बाईं (Left)' : 'दाईं (Right)';
    return isWarmth
      ? `अधिक धूप के लिए ${side} तरफ पंक्ति 2–${maxRow} की खिड़की सीट चुनें।`
      : `${side} तरफ, पंक्ति 2–${maxRow} चुनें — जैसे ${topSeats.slice(0, 4).join(', ')}।`;
  },
};

const KN: TranslationDict = {
  planTrip: 'ಪ್ರಯಾಣ ಯೋಜಿಸಿ',
  saved: 'ಉಳಿಸಿದವು',
  recentRoutes: 'ಇತ್ತೀಚಿನ ಮಾರ್ಗಗಳು',
  noRecentRoutes: 'ನೀವು ವಿಶ್ಲೇಷಿಸಿದ ಪ್ರಯಾಣಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
  home: 'ಮುಖಪುಟ',
  howItWorks: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
  footerEstimateNote: 'ಅಂದಾಜುಗಳು ಪರದೆಗಳು, ಟಿಂಟ್ ಮತ್ತು ಹವಾಮಾನದ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿವೆ.',

  heroTitleStart: 'ಪ್ರಯಾಣವನ್ನು ಆನಂದಿಸಿ.',
  heroTitleHighlight: 'ಬಿಸಿಲನ್ನಲ್ಲ.',
  heroSubtitle: 'ಟಿಕೆಟ್ ಬುಕ್ ಮಾಡುವ ಮೊದಲೇ ಬಸ್ಸಿನ ಯಾವ ಬದಿ ಮತ್ತು ಯಾವ ಸೀಟು ನೆರಳಿನಲ್ಲಿರುತ್ತದೆ ನೋಡಿ.',
  startJourney: 'ಪ್ರಯಾಣ ಪ್ರಾರಂಭಿಸಿ',
  pillRoadCurves: 'ರಸ್ತೆ ತಿರುವುಗಳು',
  pillSunAngle: 'ಸೂರ್ಯನ ಕೋನ',
  pill3dSeats: '3D ಸೀಟುಗಳು',
  interactivePreview: 'ಲೈವ್ ಮುನ್ನೋಟ',
  leftShaded: 'ಎಡಭಾಗ ನೆರಳು',
  rightShaded: 'ಬಲಭಾಗ ನೆರಳು',
  sunOnLeft: 'ಎಡಭಾಗ ಬಿಸಿಲು',
  sunOnRight: 'ಬಲಭಾಗ ಬಿಸಿಲು',
  checkRoute: 'ಮಾರ್ಗ ನೋಡಿ →',
  howSunSeatWorks: 'SunSeat ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
  howSunSeatSub: 'ಹೆದ್ದಾರಿ ತಿರುವಿನಿಂದ ನೆರಳಿನ ಸೀಟು ಆಯ್ಕೆಯವರೆಗೆ ನಾಲ್ಕು ಹಂತಗಳು.',
  step1Title: 'ನಿಜವಾದ ರಸ್ತೆ ಮಾರ್ಗ',
  step1Cap: 'ಹೆದ್ದಾರಿ ಮಾರ್ಗವನ್ನು ದಿಕ್ಕಿನ ಭಾಗಗಳಾಗಿ ವಿಭಜಿಸುತ್ತದೆ.',
  step2Title: 'ಚಲಿಸುವ ಸೂರ್ಯ ಗಡಿಯಾರ',
  step2Cap: 'IST ಸಮಯದಲ್ಲಿ ಪ್ರತಿ ಕೆಲವು ನಿಮಿಷಕ್ಕೊಮ್ಮೆ ಸೂರ್ಯನ ಸ್ಥಾನವನ್ನು ಲೆಕ್ಕಹಾಕುತ್ತದೆ.',
  step3Title: 'ಕಿಟಕಿ ಮತ್ತು ಮೇಲ್ಛಾವಣಿ ಭೌತಶಾಸ್ತ್ರ',
  step3Cap: 'ಬೆಳಗಿನ ಕಡಿಮೆ ಬಿಸಿಲು ಮತ್ತು ಮಧ್ಯಾಹ್ನದ ಮೇಲ್ಛಾವಣಿ ನೆರಳನ್ನು ಅಳೆಯುತ್ತದೆ.',
  step4Title: 'ಸೀಟು ಆಯ್ಕೆ ಮತ್ತು ಹಂಚಿಕೆ',
  step4Cap: '3D ಬಸ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಒಂದೇ ಟ್ಯಾಪ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ.',

  journeySetup: 'ಪ್ರಯಾಣ ವಿವರ',
  journeyHeading: 'ನಿಮ್ಮ ಬಸ್ ಎಲ್ಲಿಗೆ ಮತ್ತು ಯಾವಾಗ ಹೊರಡುತ್ತದೆ?',
  journeySub: 'GPS, ಮ್ಯಾಪ್ ಪಿನ್ ಅಥವಾ ಹುಡುಕಾಟದ ಮೂಲಕ ಸ್ಥಳಗಳನ್ನು ಆರಿಸಿ.',
  quickFill: 'ತ್ವರಿತ ಆಯ್ಕೆ:',
  fromLabel: 'ಹೊರಡುವ ಸ್ಥಳ (From)',
  fromPlaceholder: 'ನಗರ, ಬಸ್ ನಿಲ್ದಾಣ ಅಥವಾ ಸ್ಥಳ ಹುಡುಕಿ...',
  toLabel: 'ತಲುಪುವ ಸ್ಥಳ (To)',
  toPlaceholder: 'ಗಮ್ಯಸ್ಥಾನ ನಗರ ಅಥವಾ ಬಸ್ ನಿಲ್ದಾಣ...',
  useGps: 'GPS ಬಳಸಿ',
  mapPin: 'ಮ್ಯಾಪ್ ಪಿನ್',
  swapFromTo: 'ಬದಲಾಯಿಸಿ',
  addViaStop: 'ಮಾರ್ಗಮಧ್ಯೆ ನಿಲ್ದಾಣ',
  viaStopLabel: 'ಮಾರ್ಗಮಧ್ಯೆ ನಿಲ್ದಾಣ',
  remove: 'ತೆಗೆದುಹಾಕಿ',
  departureDate: 'ಹೊರಡುವ ದಿನಾಂಕ',
  departureTime: 'ಹೊರಡುವ ಸಮಯ',
  arrivalAutoLabel: 'ತಲುಪುವ ದಿನಾಂಕ ಮತ್ತು ಸಮಯ:',
  autoEstimate: 'ಮಾರ್ಗದಿಂದ ಸ್ವಯಂ ಅಂದಾಜು',
  setArrival: 'ಸಮಯ ಹೊಂದಿಸಿ',
  expectedArrivalHeading: 'ತಲುಪುವ ನಿರೀಕ್ಷಿತ ಸಮಯ (ಬಹು-ದಿನ ಪ್ರಯಾಣ)',
  arrivalDate: 'ತಲುಪುವ ದಿನಾಂಕ',
  arrivalTime: 'ತಲುಪುವ ಸಮಯ',
  busType: 'ಬಸ್ ಪ್ರಕಾರ',
  normalBusName: 'ಸಾಮಾನ್ಯ ಬಸ್ (Normal Bus)',
  normalBusSub: '40 ಸೀಟುಗಳು · ದೈನಂದಿನ ಮತ್ತು ಸಾಮಾನ್ಯ ಸೀಟರ್ ಬಸ್ (2+2)',
  sleeperBusName: 'ಸ್ಲೀಪರ್ ಬಸ್ (Sleeper Bus)',
  sleeperBusSub: '30 ಬರ್ತ್‌ಗಳು · ದೂರದ ಪ್ರಯಾಣ 2+1 (ಲೋಯರ್ ಮತ್ತು ಅಪ್ಪರ್)',
  comfortGoal: 'ಆರಾಮ ಆದ್ಯತೆ',
  mostShade: 'ಹೆಚ್ಚು ನೆರಳು',
  wantWarmth: 'ಬಿಸಿಲು / ಬೆಚ್ಚಗೆ',
  includeWeather: 'ಲೈವ್ ಮೋಡದ ಮುನ್ಸೂಚನೆ ಸೇರಿಸಿ',
  heavyCurtains: 'ಬಸ್‌ನಲ್ಲಿ ದಪ್ಪ ಪರದೆಗಳು / ಡಾರ್ಕ್ ಟಿಂಟ್ ಇದೆ',
  analyzeBtnDesktop: 'ಬಿಸಿಲು ವಿಶ್ಲೇಷಿಸಿ ಮತ್ತು ಸೀಟು ಪಡೆಯಿರಿ',
  analyzeBtnMobile: 'ಬಿಸಿಲು ಮತ್ತು ಸೀಟು ನೋಡಿ',

  analyzingTitle: 'ನಿಮ್ಮ ಪ್ರಯಾಣವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ',
  analyzingSub: 'ರಸ್ತೆ ಮಾರ್ಗ ಮತ್ತು ಸೂರ್ಯನ ಗಣನೆ ನಡೆಯುತ್ತಿದೆ...',
  stageRoute: 'ಮಾರ್ಗವನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ',
  stageRouteSub: 'ಹೆದ್ದಾರಿ ರೇಖೆ ಮತ್ತು ದೂರವನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ',
  stageSun: 'ಸೂರ್ಯನ ಸ್ಥಾನವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ',
  stageSunSub: 'IST ಸಮಯದಲ್ಲಿ ಸೂರ್ಯನ ದಿಕ್ಕು ಮತ್ತು ಎತ್ತರ ಲೆಕ್ಕಾಚಾರ',
  stageExposure: 'ಎಡ ಮತ್ತು ಬಲ ಬಿಸಿಲು ಲೆಕ್ಕಾಚಾರ',
  stageExposureSub: 'ಪ್ರತಿ ತಿರುವಿನಲ್ಲಿ ಕಿಟಕಿ ಮೇಲಿನ ಬಿಸಿಲಿನ ಪರಿಶೀಲನೆ',
  stageSeats: 'ಸೀಟು ಶಿಫಾರಸು ಮತ್ತು 3D ಬಸ್ ಸಿದ್ಧವಾಗುತ್ತಿದೆ',
  stageSeatsSub: 'ಕಿಟಕಿ, ಐಲ್ ಮತ್ತು ಮುಂಭಾಗದ ಸೀಟುಗಳ ಅಂಕಗಳು',

  edit: 'ತಿದ್ದುಪಡಿ',
  shareSeatPick: 'ಸೀಟು ಹಂಚಿಕೊಳ್ಳಿ',
  shadeRecBadge: 'ನೆರಳಿನ ಸಲಹೆ',
  warmthModeBadge: 'ಬಿಸಿಲು ಮೋಡ್',
  nightTitle: 'ರಾತ್ರಿ ಪ್ರಯಾಣ — ನೇರ ಬಿಸಿಲಿಲ್ಲ',
  balancedTitle: 'ಸಮಾನ ಬಿಸಿಲು — ಐಲ್ ಸೀಟು ಉತ್ತಮ',
  chooseLeftTitle: 'ಎಡಭಾಗದ (Left) ಸೀಟು ಆರಿಸಿ',
  chooseRightTitle: 'ಬಲಭಾಗದ (Right) ಸೀಟು ಆರಿಸಿ',
  leftSideExposure: 'ಎಡಭಾಗದ ಬಿಸಿಲು',
  rightSideExposure: 'ಬಲಭಾಗದ ಬಿಸಿಲು',
  clearSkyLabel: 'ಶುದ್ಧ ಆಕಾಶದ ಅಂದಾಜು:',
  confidenceHigh: 'ಹೆಚ್ಚಿನ ನಿಖರತೆ',
  confidenceMedium: 'ಮಧ್ಯಮ ನಿಖರತೆ',
  confidenceLow: 'ಕಡಿಮೆ ನಿಖರತೆ',
  optimizerTitle: 'ಹೊರಡುವ ಸಮಯ ಆಪ್ಟಿಮೈಜರ್',
  optimizerSub: '±2 ಗಂಟೆಗಳ ಸಮಯ ಹೋಲಿಸಿ — ಬದಲಾಯಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ.',
  seatInspector: 'ಸೀಟು ವಿವರ',
  comfortLabel: 'ಆರಾಮ',
  avgSun: 'ಸರಾಸರಿ ಬಿಸಿಲು',
  peakGlare: 'ಗರಿಷ್ಠ ಬಿಸಿಲು',
  directSun: 'ನೇರ ಬಿಸಿಲು',
  clearSky: 'ಶುದ್ಧ ಆಕಾಶ',
  topRecSeats: 'ಅತ್ಯುತ್ತಮ ಸೀಟುಗಳು',
  timelineTitle: 'ಬಿಸಿಲು ಟೈಮ್‌ಲೈನ್',
  timelineSub: 'ಪ್ರಯಾಣದ ಯಾವುದೇ ಹಂತದ ಸೂರ್ಯನ ಕೋನವನ್ನು ನೋಡಲು ಸ್ಲೈಡ್ ಮಾಡಿ.',
  accuracyNoteTitle: 'ನಿಖರತೆ ಸೂಚನೆ:',
  accuracyNoteBody:
    'SunSeat ಫಲಿತಾಂಶಗಳು ಖಗೋಳ ಮತ್ತು ಮಾರ್ಗ ಆಧಾರಿತ ಅಂದಾಜುಗಳಾಗಿವೆ. ನಿಜವಾದ ಬಿಸಿಲು ಬಸ್ ವೇಗ, ನಿಲುಗಡೆ, ಪರದೆ, ಮರಗಳು ಮತ್ತು ಮೋಡಗಳ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ.',
  shareModalTitle: 'ಸೀಟು ಸಲಹೆ ಹಂಚಿಕೊಳ್ಳಿ',
  shareWhatsappPng: 'WhatsApp PNG ಹಂಚಿ',
  savePngCard: 'PNG ಕಾರ್ಡ್ ಉಳಿಸಿ',
  copyLink: 'ಲಿಂಕ್ ನಕಲಿಸಿ',
  copyText: 'ಪಠ್ಯ ನಕಲಿಸಿ',

  sideName: (s) => (s === 'left' ? 'ಎಡ (Left)' : 'ಬಲ (Right)'),
  recommendationSummary: ({ isNight, recommendedSide, isWarmth, leftExp, rightExp }) => {
    if (isNight) return 'ನಿಮ್ಮ ಪ್ರಯಾಣ ರಾತ್ರಿ ವೇಳೆ ಇರುವುದರಿಂದ ಎರಡೂ ಬದಿಯಲ್ಲಿ ನೇರ ಬಿಸಿಲು ಇರುವುದಿಲ್ಲ.';
    if (recommendedSide === 'neutral') {
      return `ರಸ್ತೆ ತಿರುವುಗಳಿಂದ ಎಡ (${leftExp}%) ಮತ್ತು ಬಲ (${rightExp}%) ಬಿಸಿಲು ಸಮಾನವಾಗಿದೆ. ನೆರಳಿಗಾಗಿ ಐಲ್ ಸೀಟು ಆರಿಸಿ.`;
    }
    const winSide = recommendedSide === 'left' ? 'ಎಡ (Left)' : 'ಬಲ (Right)';
    const loseSide = recommendedSide === 'left' ? 'ಬಲ (Right)' : 'ಎಡ (Left)';
    const winPct = recommendedSide === 'left' ? leftExp : rightExp;
    const losePct = recommendedSide === 'left' ? rightExp : leftExp;
    return isWarmth
      ? `${winSide} ಬದಿಯಲ್ಲಿ ಹೆಚ್ಚು ಬಿಸಿಲು (${winPct}% vs ${loseSide} ${losePct}%) ಇರುತ್ತದೆ.`
      : `${loseSide} ಬದಿಯಲ್ಲಿ ನೇರ ಬಿಸಿಲು ಹೆಚ್ಚು (${losePct}% vs ${winSide} ${winPct}%). ${winSide} ಬದಿಯಲ್ಲಿ ಕುಳಿತರೆ ಹೆಚ್ಚು ನೆರಳು ಸಿಗುತ್ತದೆ.`;
  },
  cheatSheetSummary: ({ isNight, recommendedSide, isWarmth, maxRow, topSeats }) => {
    if (isNight) return 'ರಾತ್ರಿ ಪ್ರಯಾಣ: ಯಾವುದೇ ಕಿಟಕಿ ಅಥವಾ ಐಲ್ ಸೀಟು ಆರಾಮದಾಯಕವಾಗಿದೆ.';
    if (recommendedSide === 'neutral') return `ಸಮಾನ ನೆರಳಿಗಾಗಿ ಸಾಲು 3–${maxRow} ರ ಐಲ್ ಸೀಟು ಆರಿಸಿ.`;
    const side = recommendedSide === 'left' ? 'ಎಡ (Left)' : 'ಬಲ (Right)';
    return isWarmth
      ? `ಹೆಚ್ಚು ಬಿಸಿಲಿಗಾಗಿ ${side} ಬದಿ ಸಾಲು 2–${maxRow} ಕಿಟಕಿ ಸೀಟು ಆರಿಸಿ.`
      : `${side} ಬದಿ, ಸಾಲು 2–${maxRow} ಆರಿಸಿ — ಉದಾ: ${topSeats.slice(0, 4).join(', ')}.`;
  },
};

const TA: TranslationDict = {
  planTrip: 'பயணத் திட்டம்',
  saved: 'சேமித்தவை',
  recentRoutes: 'சமீபத்திய வழிகள்',
  noRecentRoutes: 'நீங்கள் பார்த்த பயணங்கள் இங்கே தோன்றும்.',
  home: 'முகப்பு',
  howItWorks: 'எப்படி வேலை செய்கிறது',
  footerEstimateNote: 'கணிப்புகள் திரைச்சீலை, டின்ட் & வானிலையைப் பொறுத்தது.',

  heroTitleStart: 'பயணத்தை ரசியுங்கள்.',
  heroTitleHighlight: 'வெயிலை அல்ல.',
  heroSubtitle: 'டிக்கெட் புக் செய்யும் முன் பேருந்தின் எந்தப் பக்கம் நிழலாக இருக்கும் எனப் பாருங்கள்.',
  startJourney: 'பயணத்தைத் தொடங்குங்கள்',
  pillRoadCurves: 'சாலை வளைவுகள்',
  pillSunAngle: 'சூரியக் கோணம்',
  pill3dSeats: '3D இருக்கைகள்',
  interactivePreview: 'நேரடி முன்னோட்டம்',
  leftShaded: 'இடது பக்கம் நிழல்',
  rightShaded: 'வலது பக்கம் நிழல்',
  sunOnLeft: 'இடது பக்கம் வெயில்',
  sunOnRight: 'வலது பக்கம் வெயில்',
  checkRoute: 'வழியைப் பார் →',
  howSunSeatWorks: 'SunSeat எப்படி செயல்படுகிறது',
  howSunSeatSub: 'நெடுஞ்சாலை வளைவு முதல் நிழலான இருக்கை வரை நான்கு படிகள்.',
  step1Title: 'உண்மையான சாலை வழி',
  step1Cap: 'உங்கள் நெடுஞ்சாலைப் பாதையை திசைப் பகுதிகளாகப் பிரிக்கிறது.',
  step2Title: 'சூரிய நேரக் கடிகாரம்',
  step2Cap: 'IST நேரப்படி சில நிமிடங்களுக்கு ஒருமுறை சூரியக் கோணத்தைக் கணக்கிடுகிறது.',
  step3Title: 'ஜன்னல் & கூரை இயற்பியல்',
  step3Cap: 'காலை நேர வெயில் மற்றும் மதிய கூரை நிழலைக் கணக்கிடுகிறது.',
  step4Title: 'இருக்கை தேர்வு & பகிர்வு',
  step4Cap: '3D பேருந்தைப் பார்த்து உங்கள் இருக்கையை ஒரே தட்டில் பகிருங்கள்.',

  journeySetup: 'பயண விவரம்',
  journeyHeading: 'உங்கள் பேருந்து எங்கே, எப்போது செல்கிறது?',
  journeySub: 'GPS, மேப் பின் அல்லது தேடல் மூலம் இடங்களைத் தேர்ந்தெடுக்கவும்.',
  quickFill: 'விரைவு நிரப்பு:',
  fromLabel: 'புறப்படும் இடம் (From)',
  fromPlaceholder: 'நகரம், பேருந்து நிலையம் தேடுக...',
  toLabel: 'சேரும் இடம் (To)',
  toPlaceholder: 'சேரும் நகரம் அல்லது நிலையம்...',
  useGps: 'GPS பயன்படுத்து',
  mapPin: 'மேப் பின்',
  swapFromTo: 'மாற்றுக',
  addViaStop: 'வழித்தட நிறுத்தம்',
  viaStopLabel: 'வழி நிறுத்தம்',
  remove: 'நீக்கு',
  departureDate: 'புறப்படும் தேதி',
  departureTime: 'புறப்படும் நேரம்',
  arrivalAutoLabel: 'சேரும் தேதி & நேரம்:',
  autoEstimate: 'வழியிலிருந்து தானாகக் கணக்கிடு',
  setArrival: 'நேரம் அமை',
  expectedArrivalHeading: 'எதிர்பார்க்கப்படும் வருகை (பல நாள் பயணம்)',
  arrivalDate: 'சேரும் தேதி',
  arrivalTime: 'சேரும் நேரம்',
  busType: 'பேருந்து வகை',
  normalBusName: 'சாதாரண பேருந்து (Normal Bus)',
  normalBusSub: '40 இருக்கைகள் · தினசரி & சாதாரண சீட்டர் (2+2)',
  sleeperBusName: 'ஸ்லீப்பர் பேருந்து (Sleeper Bus)',
  sleeperBusSub: '30 படுக்கைகள் · நீண்ட தூர 2+1 (லோயர் & அப்பர்)',
  comfortGoal: 'வசதி விருப்பம்',
  mostShade: 'அதிக நிழல்',
  wantWarmth: 'வெயில் / கதகதப்பு',
  includeWeather: 'நேரடி மேக மூட்டத்தைச் சேர்க்கவும்',
  heavyCurtains: 'பேருந்தில் தடிமனான திரைச்சீலை / டின்ட் உள்ளது',
  analyzeBtnDesktop: 'வெயிலை ஆராய்ந்து இருக்கை பரிந்துரை பெறுக',
  analyzeBtnMobile: 'வெயில் & இருக்கை பார்',

  analyzingTitle: 'உங்கள் பயணம் ஆராயப்படுகிறது',
  analyzingSub: 'உண்மையான வழி மற்றும் சூரிய கணக்கீடுகள் நடக்கின்றன...',
  stageRoute: 'வழியைத் தேடுகிறது',
  stageRouteSub: 'சாலை வரைபடம் மற்றும் தூரம் பெறப்படுகிறது',
  stageSun: 'சூரிய நிலையை ஆராய்கிறது',
  stageSunSub: 'IST நேரப்படி சூரியத் திசை மற்றும் உயரம் கணக்கீடு',
  stageExposure: 'இடது & வலது வெயில் கணக்கீடு',
  stageExposureSub: 'ஒவ்வொரு வளைவிலும் ஜன்னல் வெயில் மதிப்பீடு',
  stageSeats: 'இருக்கை பரிந்துரை & 3D பேருந்து தயார்',
  stageSeatsSub: 'ஜன்னல், நடைபாதை மற்றும் முன் வரிசை மதிப்பெண்',

  edit: 'மாற்று',
  shareSeatPick: 'இருக்கை பகிர்',
  shadeRecBadge: 'நிழல் பரிந்துரை',
  warmthModeBadge: 'வெயில் முறை',
  nightTitle: 'இரவுப் பயணம் — நேரடி வெயில் இல்லை',
  balancedTitle: 'சமமான வெயில் — நடைபாதை இருக்கை சிறந்தது',
  chooseLeftTitle: 'இடது பக்கம் (Left) தேர்வு செய்க',
  chooseRightTitle: 'வலது பக்கம் (Right) தேர்வு செய்க',
  leftSideExposure: 'இடது பக்க வெயில்',
  rightSideExposure: 'வலது பக்க வெயில்',
  clearSkyLabel: 'தெளிந்த வானம் கணிப்பு:',
  confidenceHigh: 'அதிக நம்பகத்தன்மை',
  confidenceMedium: 'மிதமான நம்பகத்தன்மை',
  confidenceLow: 'குறைந்த நம்பகத்தன்மை',
  optimizerTitle: 'புறப்படும் நேர மேம்படுத்தி',
  optimizerSub: '±2 மணி நேரங்களை ஒப்பிடுங்கள் — மாற்றத் தட்டவும்.',
  seatInspector: 'இருக்கை விவரம்',
  comfortLabel: 'வசதி',
  avgSun: 'சராசரி வெயில்',
  peakGlare: 'அதிகபட்ச வெயில்',
  directSun: 'நேரடி வெயில்',
  clearSky: 'தெளிந்த வானம்',
  topRecSeats: 'சிறந்த இருக்கைகள்',
  timelineTitle: 'வெயில் காலவரிசை',
  timelineSub: 'வழியின் எந்த நேரத்திலும் சூரியக் கோணத்தைப் பார்க்க நகர்த்தவும்.',
  accuracyNoteTitle: 'துல்லியக் குறிப்பு:',
  accuracyNoteBody:
    'SunSeat கணிப்புகள் வானியல் மற்றும் சாலை வழி மதிப்பீடுகள் ஆகும். உண்மையான வெயில் பேருந்து வேகம், நிறுத்தங்கள், திரைச்சீலை, மரங்கள் மற்றும் வானிலையைப் பொறுத்தது.',
  shareModalTitle: 'இருக்கை பரிந்துரையைப் பகிர்',
  shareWhatsappPng: 'WhatsApp PNG பகிர்',
  savePngCard: 'PNG கார்டு சேமி',
  copyLink: 'இணைப்பு நகலெடு',
  copyText: 'உரை நகலெடு',

  sideName: (s) => (s === 'left' ? 'இடது (Left)' : 'வலது (Right)'),
  recommendationSummary: ({ isNight, recommendedSide, isWarmth, leftExp, rightExp }) => {
    if (isNight) return 'உங்கள் பயணம் இரவில் நடப்பதால் இரு பக்கமும் நேரடி வெயில் இருக்காது.';
    if (recommendedSide === 'neutral') {
      return `வழி வளைவுகளால் இடது (${leftExp}%) மற்றும் வலது (${rightExp}%) வெயில் சமமாக உள்ளது. நிழலுக்கு நடைபாதை இருக்கை நல்லது.`;
    }
    const winSide = recommendedSide === 'left' ? 'இடது (Left)' : 'வலது (Right)';
    const loseSide = recommendedSide === 'left' ? 'வலது (Right)' : 'இடது (Left)';
    const winPct = recommendedSide === 'left' ? leftExp : rightExp;
    const losePct = recommendedSide === 'left' ? rightExp : leftExp;
    return isWarmth
      ? `${winSide} பக்கம் அதிக வெயில் (${winPct}% vs ${loseSide} ${losePct}%) கிடைக்கும்.`
      : `சூரியன் ${loseSide} பக்கத்தில் அதிகம் விழுகிறது (${losePct}% vs ${winSide} ${winPct}%). ${winSide} பக்கத்தில் அமர்ந்தால் குளிர்ச்சியாக இருக்கும்.`;
  },
  cheatSheetSummary: ({ isNight, recommendedSide, isWarmth, maxRow, topSeats }) => {
    if (isNight) return 'இரவுப் பயணம்: எந்த ஜன்னல் அல்லது நடைபாதை இருக்கையும் சிறந்தது.';
    if (recommendedSide === 'neutral') return `சமமான நிழலுக்கு வரிசை 3–${maxRow} நடைபாதை இருக்கை தேர்வு செய்க.`;
    const side = recommendedSide === 'left' ? 'இடது (Left)' : 'வலது (Right)';
    return isWarmth
      ? `அதிக வெயிலுக்கு ${side} பக்கம் வரிசை 2–${maxRow} ஜன்னல் இருக்கை தேர்வு செய்க.`
      : `${side} பக்கம், வரிசை 2–${maxRow} தேர்வு செய்க — எ.கா: ${topSeats.slice(0, 4).join(', ')}.`;
  },
};

const TE: TranslationDict = {
  planTrip: 'ప్రయాణం ప్లాన్',
  saved: 'సేవ్ చేసినవి',
  recentRoutes: 'ఇటీవలి రూట్లు',
  noRecentRoutes: 'మీరు చూసిన ప్రయాణాలు ఇక్కడ కనిపిస్తాయి.',
  home: 'హోమ్',
  howItWorks: 'ఎలా పనిచేస్తుంది',
  footerEstimateNote: 'అంచనాలు కర్టెన్లు, టింట్ & వాతావరణంపై ఆధారపడతాయి.',

  heroTitleStart: 'ప్రయాణాన్ని ఆస్వాదించండి.',
  heroTitleHighlight: 'ఎండను కాదు.',
  heroSubtitle: 'టికెట్ బుక్ చేసే ముందే బస్సులో ఏ వైపు, ఏ సీటు నీడగా ఉంటుందో చూడండి.',
  startJourney: 'ప్రయాణం ప్రారంభించండి',
  pillRoadCurves: 'రోడ్డు మలుపులు',
  pillSunAngle: 'సూర్య కోణం',
  pill3dSeats: '3D సీట్లు',
  interactivePreview: 'లైవ్ ప్రివ్యూ',
  leftShaded: 'ఎడమ వైపు నీడ',
  rightShaded: 'కుడి వైపు నీడ',
  sunOnLeft: 'ఎడమ వైపు ఎండ',
  sunOnRight: 'కుడి వైపు ఎండ',
  checkRoute: 'రూట్ చూడండి →',
  howSunSeatWorks: 'SunSeat ఎలా పనిచేస్తుంది',
  howSunSeatSub: 'హైవే మలుపు నుండి నీడ ఉన్న సీటు ఎంపిక వరకు నాలుగు దశలు.',
  step1Title: 'నిజమైన రోడ్డు మార్గం',
  step1Cap: 'మీ హైవే మార్గాన్ని దిశల వారీగా విభజిస్తుంది.',
  step2Title: 'కదిలే సూర్య గడియారం',
  step2Cap: 'IST సమయంలో ప్రతి కొన్ని నిమిషాలకు సూర్య కోణాన్ని లెక్కిస్తుంది.',
  step3Title: 'కిటికీ & పైకప్పు భౌతికశాస్త్రం',
  step3Cap: 'ఉదయం తక్కువ కోణం ఎండ మరియు మధ్యాహ్నం పైకప్పు నీడను అంచనా వేస్తుంది.',
  step4Title: 'సీటు ఎంపిక & షేర్',
  step4Cap: '3D బస్సును చూసి ఒక్క ట్యాప్‌లో మీ సీటును షేర్ చేయండి.',

  journeySetup: 'ప్రయాణ వివరాలు',
  journeyHeading: 'మీ బస్సు ఎక్కడికి మరియు ఎప్పుడు వెళ్తోంది?',
  journeySub: 'GPS, మ్యాప్ పిన్ లేదా సెర్చ్ ద్వారా స్థలాలను ఎంచుకోండి.',
  quickFill: 'త్వరిత ఎంపిక:',
  fromLabel: 'బయలుదేరే స్థలం (From)',
  fromPlaceholder: 'నగరం, బస్ స్టాండ్ వెతకండి...',
  toLabel: 'గమ్యస్థానం (To)',
  toPlaceholder: 'గమ్యస్థాన నగరం లేదా బస్ టెర్మినల్...',
  useGps: 'GPS వాడండి',
  mapPin: 'మ్యాప్ పిన్',
  swapFromTo: 'మార్చండి',
  addViaStop: 'వయా స్టాప్ జోడించండి',
  viaStopLabel: 'వయా స్టాప్',
  remove: 'తొలగించు',
  departureDate: 'బయలుదేరే తేదీ',
  departureTime: 'బయలుదేరే సమయం',
  arrivalAutoLabel: 'చేరుకునే తేదీ & సమయం:',
  autoEstimate: 'రూట్ నుండి ఆటో అంచనా',
  setArrival: 'సమయం సెట్ చేయండి',
  expectedArrivalHeading: 'అంచనా రాక సమయం (బహుళ-రోజుల ప్రయాణం)',
  arrivalDate: 'చేరుకునే తేదీ',
  arrivalTime: 'చేరుకునే సమయం',
  busType: 'బస్సు రకం',
  normalBusName: 'సాధారణ బస్సు (Normal Bus)',
  normalBusSub: '40 సీట్లు · రోజువారీ & సాధారణ సీటర్ బస్సు (2+2)',
  sleeperBusName: 'స్లీపర్ బస్సు (Sleeper Bus)',
  sleeperBusSub: '30 బెర్తులు · దూర ప్రయాణం 2+1 (లోయర్ & అప్పర్)',
  comfortGoal: 'సౌకర్య లక్ష్యం',
  mostShade: 'ఎక్కువ నీడ',
  wantWarmth: 'ఎండ / వెచ్చదనం',
  includeWeather: 'లైవ్ మేఘాల అంచనాను చేర్చండి',
  heavyCurtains: 'బస్సులో మందపాటి కర్టెన్లు / డార్క్ టింట్ ఉంది',
  analyzeBtnDesktop: 'ఎండను విశ్లేషించి సీటు సూచన పొందండి',
  analyzeBtnMobile: 'ఎండ & సీటు చూడండి',

  analyzingTitle: 'మీ ప్రయాణం విశ్లేషించబడుతోంది',
  analyzingSub: 'నిజమైన రూట్ & ఖగోళ గణనలు జరుగుతున్నాయి...',
  stageRoute: 'మీ రూట్‌ను కనుగొంటోంది',
  stageRouteSub: 'హైవే మార్గం మరియు దూరం పొందబడుతోంది',
  stageSun: 'సూర్యుని స్థానాన్ని విశ్లేషిస్తోంది',
  stageSunSub: 'IST సమయంలో సూర్య దిశ మరియు ఎత్తు గణన',
  stageExposure: 'ఎడమ మరియు కుడి ఎండ గణన',
  stageExposureSub: 'ప్రతి మలుపులో కిటికీపై ఎండ అంచనా',
  stageSeats: 'సీటు సూచనలు & 3D బస్సు సిద్ధమవుతోంది',
  stageSeatsSub: 'కిటికీ, ఐల్ మరియు ముందు వరుస స్కోర్లు',

  edit: 'మార్చు',
  shareSeatPick: 'సీటు షేర్',
  shadeRecBadge: 'నీడ సూచన',
  warmthModeBadge: 'ఎండ మోడ్',
  nightTitle: 'రాత్రి ప్రయాణం — నేరుగా ఎండ లేదు',
  balancedTitle: 'సమాన ఎండ — ఐల్ సీటు మంచిది',
  chooseLeftTitle: 'ఎడమ వైపు (Left) ఎంచుకోండి',
  chooseRightTitle: 'కుడి వైపు (Right) ఎంచుకోండి',
  leftSideExposure: 'ఎడమ వైపు ఎండ',
  rightSideExposure: 'కుడి వైపు ఎండ',
  clearSkyLabel: 'నిర్మల ఆకాశ అంచనా:',
  confidenceHigh: 'అధిక ఖచ్చితత్వం',
  confidenceMedium: 'మధ్యస్థ ఖచ్చితత్వం',
  confidenceLow: 'తక్కువ ఖచ్చితత్వం',
  optimizerTitle: 'బయలుదేరే సమయ ఆప్టిమైజర్',
  optimizerSub: '±2 గంటల సమయాలను పోల్చండి — మారడానికి ట్యాప్ చేయండి.',
  seatInspector: 'సీటు వివరాలు',
  comfortLabel: 'సౌకర్యం',
  avgSun: 'సగటు ఎండ',
  peakGlare: 'గరిష్ట ఎండ',
  directSun: 'నేరుగా ఎండ',
  clearSky: 'నిర్మల ఆకాశం',
  topRecSeats: 'ఉత్తమ సీట్లు',
  timelineTitle: 'ఎండ టైమ్‌లైన్',
  timelineSub: 'మార్గంలో ఏ సమయంలోనైనా సూర్య కోణాన్ని చూడటానికి స్లైడ్ చేయండి.',
  accuracyNoteTitle: 'ఖచ్చితత్వ గమనిక:',
  accuracyNoteBody:
    'SunSeat అంచనాలు ఖగోళ మరియు రోడ్డు మార్గ ఆధారితమైనవి. నిజమైన ఎండ బస్సు వేగం, స్టాప్‌లు, కర్టెన్లు, చెట్లు మరియు వాతావరణంపై ఆధారపడి ఉంటుంది.',
  shareModalTitle: 'సీటు సూచన షేర్ చేయండి',
  shareWhatsappPng: 'WhatsApp PNG షేర్',
  savePngCard: 'PNG కార్డు సేవ్',
  copyLink: 'లింక్ కాపీ',
  copyText: 'టెక్స్ట్ కాపీ',

  sideName: (s) => (s === 'left' ? 'ఎడమ (Left)' : 'కుడి (Right)'),
  recommendationSummary: ({ isNight, recommendedSide, isWarmth, leftExp, rightExp }) => {
    if (isNight) return 'మీ ప్రయాణం రాత్రి వేళ జరుగుతుంది కాబట్టి ఏ వైపూ నేరుగా ఎండ ఉండదు.';
    if (recommendedSide === 'neutral') {
      return `దారి మలుపుల వల్ల ఎడమ (${leftExp}%) మరియు కుడి (${rightExp}%) ఎండ దాదాపు సమానంగా ఉంది. నీడ కోసం ఐల్ సీటు ఎంచుకోండి.`;
    }
    const winSide = recommendedSide === 'left' ? 'ఎడమ (Left)' : 'కుడి (Right)';
    const loseSide = recommendedSide === 'left' ? 'కుడి (Right)' : 'ఎడమ (Left)';
    const winPct = recommendedSide === 'left' ? leftExp : rightExp;
    const losePct = recommendedSide === 'left' ? rightExp : leftExp;
    return isWarmth
      ? `${winSide} వైపు ఎక్కువ ఎండ (${winPct}% vs ${loseSide} ${losePct}%) ఉంటుంది.`
      : `${loseSide} వైపు నేరుగా ఎండ ఎక్కువ (${losePct}% vs ${winSide} ${winPct}%). ${winSide} వైపు కూర్చుంటే చల్లగా ఉంటుంది.`;
  },
  cheatSheetSummary: ({ isNight, recommendedSide, isWarmth, maxRow, topSeats }) => {
    if (isNight) return 'రాత్రి ప్రయాణం: ఏ కిటికీ లేదా ఐల్ సీటు అయినా సౌకర్యవంతంగా ఉంటుంది.';
    if (recommendedSide === 'neutral') return `సమాన నీడ కోసం వరుస 3–${maxRow} ఐల్ సీటు ఎంచుకోండి.`;
    const side = recommendedSide === 'left' ? 'ఎడమ (Left)' : 'కుడి (Right)';
    return isWarmth
      ? `ఎక్కువ ఎండ కోసం ${side} వైపు వరుస 2–${maxRow} కిటికీ సీటు ఎంచుకోండి.`
      : `${side} వైపు, వరుస 2–${maxRow} ఎంచుకోండి — ఉదా: ${topSeats.slice(0, 4).join(', ')}.`;
  },
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: EN,
  hi: HI,
  kn: KN,
  ta: TA,
  te: TE,
};
