export type Language = 'en' | 'hi' | 'kn' | 'mr' | 'pa';

export const LANGUAGES: { code: Language; nativeName: string; shortLabel: string }[] = [
  { code: 'en', nativeName: 'English', shortLabel: 'EN' },
  { code: 'hi', nativeName: 'हिन्दी', shortLabel: 'हिं' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', shortLabel: 'ಕ' },
  { code: 'mr', nativeName: 'मराठी', shortLabel: 'म' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', shortLabel: 'ਪੰ' },
];

export interface TranslationStrings {
  brand: string;
  languageLabel: string;
  nav: {
    overview: string;
    detect: string;
    doctors: string;
    appointments: string;
    admin: string;
    modelLab: string;
    allBookings: string;
    scanLeaf: string;
    signOut: string;
  };
  auth: {
    subtitle: string;
    farmerLogin: string;
    signUp: string;
    admin: string;
    adminNotice: string;
    fullName: string;
    phone: string;
    email: string;
    password: string;
    confirmPassword: string;
    createAccount: string;
    continueBtn: string;
    pleaseWait: string;
    passwordMismatch: string;
    orContinueWith: string;
    continueWithGoogle: string;
    googleNotConfigured: string;
  };
  overview: {
    headline: string;
    subtitle: string;
    scanToday: string;
    consultAgronomist: string;
    fieldScanHealth: string;
    healthyIndex: string;
    loggedScansPrefix: string;
    loggedScansSuffix: string;
    latestBiomarker: string;
    confidence: string;
    fromRecentScan: string;
    uploadHint: string;
    openDiagnosticStudio: string;
    consultationsRecovery: string;
    bookings: string;
    specialists: string;
    viewSchedule: string;
    defaultCondition: string;
  };
  detect: {
    title: string;
    subtitle: string;
    chooseAnother: string;
    selectImage: string;
    sizeHint: string;
    runningInference: string;
    waitingTitle: string;
    waitingDesc: string;
    primaryClassification: string;
    probabilityBreakdown: string;
    causeAndTreatment: string;
    prevention: string;
    bookConsultation: string;
  };
  doctors: {
    title: string;
    subtitle: string;
    scheduleTitle: string;
    specialist: string;
    detectedCondition: string;
    farmerName: string;
    phone: string;
    location: string;
    date: string;
    timeSlot: string;
    confirmBooking: string;
    confirming: string;
    confirmedPrefix: string;
    emailSentNote: string;
    whatsappFallbackNote: string;
    messageWhatsapp: string;
  };
  appointments: {
    myTitle: string;
    allTitle: string;
    mySubtitle: string;
    allSubtitle: string;
    loading: string;
    emptyTitle: string;
    emptyDesc: string;
    colBookingId: string;
    colFarmer: string;
    colCondition: string;
    colDoctor: string;
    colSchedule: string;
    colStatus: string;
    confirmed: string;
  };
  admin: {
    title: string;
    subtitle: string;
    registeredFarmers: string;
    totalAppointments: string;
    loggedScans: string;
    diseaseDistribution: string;
    colName: string;
    colEmail: string;
    colPhone: string;
    colJoined: string;
  };
  severity: {
    healthy: string;
    moderate: string;
    high: string;
  };
  diseases: Record<string, string>;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    brand: 'KrishiRakshak',
    languageLabel: 'Select language',
    nav: {
      overview: 'Overview',
      detect: 'Detect Disease',
      doctors: 'Consult Doctor',
      appointments: 'My Bookings',
      admin: 'Admin Console',
      modelLab: 'Model Lab',
      allBookings: 'All Bookings',
      scanLeaf: 'Scan Leaf',
      signOut: 'Sign out',
    },
    auth: {
      subtitle: 'Plant disease diagnostics, crop health analytics, and agronomist consultations.',
      farmerLogin: 'Farmer Login',
      signUp: 'Sign Up',
      admin: 'Admin',
      adminNotice: 'Restricted to project administrators.',
      fullName: 'Full name',
      phone: 'Phone number',
      email: 'Email address',
      password: 'Password',
      confirmPassword: 'Confirm password',
      createAccount: 'Create Account',
      continueBtn: 'Continue',
      pleaseWait: 'Please wait…',
      passwordMismatch: 'Passwords do not match.',
      orContinueWith: 'or',
      continueWithGoogle: 'Continue with Google',
      googleNotConfigured: 'Set VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in .env to enable Google Sign-In.',
    },
    overview: {
      headline: 'Smarter Crop Health, Powered by AI',
      subtitle: 'Get instant leaf disease diagnostics, organic & clinical treatment guidance, and direct agronomist consultations.',
      scanToday: 'Scan Leaf Today',
      consultAgronomist: 'Consult an Agronomist',
      fieldScanHealth: 'Field Scan Health',
      healthyIndex: 'healthy index',
      loggedScansPrefix: 'Healthy leaf ratio across',
      loggedScansSuffix: 'logged diagnostic scans.',
      latestBiomarker: 'Latest Leaf Biomarker',
      confidence: 'Confidence',
      fromRecentScan: 'From your most recent leaf scan',
      uploadHint: 'Upload a leaf photo to run live MobileNetV2 inference',
      openDiagnosticStudio: 'Open Diagnostic Studio',
      consultationsRecovery: 'Consultations & Recovery',
      bookings: 'bookings',
      specialists: 'specialists',
      viewSchedule: 'View appointment schedule',
      defaultCondition: 'Tomato Early Blight',
    },
    detect: {
      title: 'Leaf Diagnostic Studio',
      subtitle: 'Upload a clear potato or tomato leaf photograph for instant classification and treatment steps.',
      chooseAnother: 'Choose another leaf image',
      selectImage: 'Select leaf image (JPG or PNG)',
      sizeHint: 'Maximum size 10 MB · Resized to 128×128 RGB',
      runningInference: 'Running MobileNetV2 inference…',
      waitingTitle: 'Waiting for leaf image',
      waitingDesc: 'Confidence breakdown, pathogen cause, and recommended treatment will appear here once you upload a photo.',
      primaryClassification: 'Primary Classification',
      probabilityBreakdown: 'Class probability breakdown',
      causeAndTreatment: 'Cause & Treatment',
      prevention: 'Prevention',
      bookConsultation: 'Book Agronomist Consultation',
    },
    doctors: {
      title: 'Agronomist Consultation',
      subtitle: 'Select a plant pathology specialist and schedule a field or virtual consultation.',
      scheduleTitle: 'Schedule Appointment',
      specialist: 'Specialist',
      detectedCondition: 'Detected crop condition',
      farmerName: 'Farmer name',
      phone: 'Phone number',
      location: 'Village / Location',
      date: 'Date',
      timeSlot: 'Time slot',
      confirmBooking: 'Confirm Booking',
      confirming: 'Confirming…',
      confirmedPrefix: 'Booking confirmed',
      emailSentNote: 'Email notification sent to the specialist.',
      whatsappFallbackNote: 'Booking saved. Use WhatsApp below to notify the specialist directly.',
      messageWhatsapp: 'Message Doctor on WhatsApp',
    },
    appointments: {
      myTitle: 'My Appointments',
      allTitle: 'All Appointments',
      mySubtitle: 'Your scheduled plant pathology consultations.',
      allSubtitle: 'Complete consultation schedule across all registered farmers.',
      loading: 'Loading appointments…',
      emptyTitle: 'No bookings yet',
      emptyDesc: 'Scan a leaf or visit Consult Doctor to schedule your first appointment.',
      colBookingId: 'Booking ID',
      colFarmer: 'Farmer',
      colCondition: 'Condition',
      colDoctor: 'Doctor',
      colSchedule: 'Schedule',
      colStatus: 'Status',
      confirmed: 'Confirmed',
    },
    admin: {
      title: 'Admin Console',
      subtitle: 'Platform metrics, disease distribution, and registered farmer directory.',
      registeredFarmers: 'Registered Farmers',
      totalAppointments: 'Total Appointments',
      loggedScans: 'Logged Scans',
      diseaseDistribution: 'Disease Distribution',
      colName: 'Name',
      colEmail: 'Email',
      colPhone: 'Phone',
      colJoined: 'Joined',
    },
    severity: {
      healthy: 'healthy',
      moderate: 'moderate',
      high: 'high',
    },
    diseases: {
      Potato___Early_blight: 'Potato Early Blight',
      Potato___Late_blight: 'Potato Late Blight',
      Potato___healthy: 'Healthy Potato Leaf',
      Tomato___Bacterial_spot: 'Tomato Bacterial Spot',
      Tomato___Early_blight: 'Tomato Early Blight',
      Tomato___Late_blight: 'Tomato Late Blight',
      Tomato___Leaf_Mold: 'Tomato Leaf Mold',
      Tomato___healthy: 'Healthy Tomato Leaf',
    },
  },

  hi: {
    brand: 'कृषिरक्षक',
    languageLabel: 'भाषा चुनें',
    nav: {
      overview: 'मुख्य पृष्ठ',
      detect: 'रोग पहचान',
      doctors: 'कृषि विशेषज्ञ',
      appointments: 'मेरी बुकिंग',
      admin: 'एडमिन पैनल',
      modelLab: 'मॉडल लैब',
      allBookings: 'सभी बुकिंग',
      scanLeaf: 'पत्ती स्कैन करें',
      signOut: 'लॉग आउट',
    },
    auth: {
      subtitle: 'पौधों के रोग की पहचान, फसल स्वास्थ्य विश्लेषण और कृषि विशेषज्ञ परामर्श।',
      farmerLogin: 'किसान लॉगिन',
      signUp: 'नया खाता',
      admin: 'एडमिन',
      adminNotice: 'केवल प्रोजेक्ट एडमिनिस्ट्रेटर के लिए।',
      fullName: 'पूरा नाम',
      phone: 'फ़ोन नंबर',
      email: 'ईमेल पता',
      password: 'पासवर्ड',
      confirmPassword: 'पासवर्ड की पुष्टि करें',
      createAccount: 'खाता बनाएं',
      continueBtn: 'आगे बढ़ें',
      pleaseWait: 'कृपया प्रतीक्षा करें…',
      passwordMismatch: 'पासवर्ड मेल नहीं खा रहे हैं।',
      orContinueWith: 'या',
      continueWithGoogle: 'Google से जारी रखें',
      googleNotConfigured: 'Google साइन-इन चालू करने के लिए .env में GOOGLE_CLIENT_ID और frontend/.env में VITE_GOOGLE_CLIENT_ID सेट करें।',
    },
    overview: {
      headline: 'एआई द्वारा संचालित स्मार्ट फसल स्वास्थ्य',
      subtitle: 'तुरंत पत्ती रोग की पहचान, जैविक और उपचार सलाह, और सीधे कृषि विशेषज्ञ से परामर्श प्राप्त करें।',
      scanToday: 'आज ही पत्ती स्कैन करें',
      consultAgronomist: 'विशेषज्ञ से सलाह लें',
      fieldScanHealth: 'खेत स्कैन स्वास्थ्य',
      healthyIndex: 'स्वस्थ सूचकांक',
      loggedScansPrefix: 'कुल',
      loggedScansSuffix: 'दर्ज स्कैन में स्वस्थ पत्तियों का अनुपात।',
      latestBiomarker: 'नवीनतम पत्ती विश्लेषण',
      confidence: 'विश्वास स्तर',
      fromRecentScan: 'आपके सबसे हालिया पत्ती स्कैन से',
      uploadHint: 'लाइव जांच के लिए पत्ती की फोटो अपलोड करें',
      openDiagnosticStudio: 'डायग्नोस्टिक स्टूडियो खोलें',
      consultationsRecovery: 'परामर्श और सुधार',
      bookings: 'बुकिंग',
      specialists: 'विशेषज्ञ',
      viewSchedule: 'अपॉइंटमेंट सूची देखें',
      defaultCondition: 'टमाटर अर्ली ब्लाइट',
    },
    detect: {
      title: 'पत्ती रोग पहचान स्टूडियो',
      subtitle: 'तुरंत रोग पहचान और उपचार के लिए आलू या टमाटर की पत्ती की साफ फोटो अपलोड करें।',
      chooseAnother: 'दूसरी पत्ती की फोटो चुनें',
      selectImage: 'पत्ती की फोटो चुनें (JPG या PNG)',
      sizeHint: 'अधिकतम आकार 10 MB · 128×128 RGB में जांचा जाता है',
      runningInference: 'एआई मॉडल से जांच हो रही है…',
      waitingTitle: 'पत्ती की फोटो की प्रतीक्षा है',
      waitingDesc: 'फोटो अपलोड करने के बाद रोग का कारण, सटीकता और उपचार यहां दिखाई देगा।',
      primaryClassification: 'मुख्य पहचान',
      probabilityBreakdown: 'संभावित रोग विवरण',
      causeAndTreatment: 'कारण और उपचार',
      prevention: 'रोकथाम',
      bookConsultation: 'विशेषज्ञ अपॉइंटमेंट बुक करें',
    },
    doctors: {
      title: 'कृषि विशेषज्ञ परामर्श',
      subtitle: 'पौध रोग विशेषज्ञ चुनें और खेत या ऑनलाइन परामर्श का समय तय करें।',
      scheduleTitle: 'अपॉइंटमेंट बुक करें',
      specialist: 'विशेषज्ञ',
      detectedCondition: 'पहचाना गया फसल रोग',
      farmerName: 'किसान का नाम',
      phone: 'फ़ोन नंबर',
      location: 'गाँव / स्थान',
      date: 'तारीख',
      timeSlot: 'समय',
      confirmBooking: 'बुकिंग पक्की करें',
      confirming: 'बुक हो रहा है…',
      confirmedPrefix: 'बुकिंग पक्की हुई',
      emailSentNote: 'विशेषज्ञ को ईमेल सूचना भेज दी गई है।',
      whatsappFallbackNote: 'बुकिंग सहेजी गई। सीधे सूचना देने के लिए नीचे व्हाट्सएप बटन दबाएं।',
      messageWhatsapp: 'डॉक्टर को व्हाट्सएप संदेश भेजें',
    },
    appointments: {
      myTitle: 'मेरी बुकिंग',
      allTitle: 'सभी अपॉइंटमेंट',
      mySubtitle: 'आपके निर्धारित कृषि विशेषज्ञ परामर्श।',
      allSubtitle: 'सभी पंजीकृत किसानों के परामर्श की सूची।',
      loading: 'बुकिंग लोड हो रही हैं…',
      emptyTitle: 'अभी कोई बुकिंग नहीं है',
      emptyDesc: 'पहली अपॉइंटमेंट बुक करने के लिए पत्ती स्कैन करें या कृषि विशेषज्ञ पर जाएं।',
      colBookingId: 'बुकिंग आईडी',
      colFarmer: 'किसान',
      colCondition: 'रोग / स्थिति',
      colDoctor: 'डॉक्टर',
      colSchedule: 'तारीख व समय',
      colStatus: 'स्थिति',
      confirmed: 'पुष्ट',
    },
    admin: {
      title: 'एडमिन कंसोल',
      subtitle: 'प्लेटफ़ॉर्म आंकड़े, रोग वितरण और पंजीकृत किसानों की सूची।',
      registeredFarmers: 'पंजीकृत किसान',
      totalAppointments: 'कुल अपॉइंटमेंट',
      loggedScans: 'दर्ज स्कैन',
      diseaseDistribution: 'रोग वितरण',
      colName: 'नाम',
      colEmail: 'ईमेल',
      colPhone: 'फ़ोन',
      colJoined: 'जुड़ने की तिथि',
    },
    severity: {
      healthy: 'स्वस्थ',
      moderate: 'मध्यम',
      high: 'गंभीर',
    },
    diseases: {
      Potato___Early_blight: 'आलू अर्ली ब्लाइट',
      Potato___Late_blight: 'आलू लेट ब्लाइट',
      Potato___healthy: 'स्वस्थ आलू की पत्ती',
      Tomato___Bacterial_spot: 'टमाटर बैक्टीरियल स्पॉट',
      Tomato___Early_blight: 'टमाटर अर्ली ब्लाइट',
      Tomato___Late_blight: 'टमाटर लेट ब्लाइट',
      Tomato___Leaf_Mold: 'टमाटर लीफ मोल्ड',
      Tomato___healthy: 'स्वस्थ टमाटर की पत्ती',
    },
  },

  kn: {
    brand: 'ಕೃಷಿರಕ್ಷಕ್',
    languageLabel: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ',
    nav: {
      overview: 'ಮುಖಪುಟ',
      detect: 'ರೋಗ ಪತ್ತೆ',
      doctors: 'ತಜ್ಞರ ಸಲಹೆ',
      appointments: 'ನನ್ನ ಬುಕಿಂಗ್',
      admin: 'ಆಡಳಿತ ಫಲಕ',
      modelLab: 'ಮಾಡೆಲ್ ಲ್ಯಾಬ್',
      allBookings: 'ಎಲ್ಲಾ ಬುಕಿಂಗ್',
      scanLeaf: 'ಎಲೆ ಸ್ಕ್ಯಾನ್',
      signOut: 'ಲಾಗ್ ಔಟ್',
    },
    auth: {
      subtitle: 'ಸಸ್ಯ ರೋಗ ಪತ್ತೆ, ಬೆಳೆ ಆರೋಗ್ಯ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಕೃಷಿ ತಜ್ಞರ ಸಮಾಲೋಚನೆ.',
      farmerLogin: 'ರೈತ ಲಾಗಿನ್',
      signUp: 'ನೋಂದಣಿ',
      admin: 'ಆಡಳಿತ',
      adminNotice: 'ಪ್ರಾಜೆಕ್ಟ್ ನಿರ್ವಾಹಕರಿಗೆ ಮಾತ್ರ ಸೀಮಿತ.',
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      phone: 'ಫೋನ್ ಸಂಖ್ಯೆ',
      email: 'ಇಮೇಲ್ ವಿಳಾಸ',
      password: 'ಪಾಸ್‌ವರ್ಡ್',
      confirmPassword: 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
      createAccount: 'ಖಾತೆ ರಚಿಸಿ',
      continueBtn: 'ಮುಂದುವರಿಸಿ',
      pleaseWait: 'ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ…',
      passwordMismatch: 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
      orContinueWith: 'ಅಥವಾ',
      continueWithGoogle: 'Google ಮೂಲಕ ಮುಂದುವರಿಸಿ',
      googleNotConfigured: 'Google ಸೈನ್-ಇನ್ ಸಕ್ರಿಯಗೊಳಿಸಲು .env ನಲ್ಲಿ GOOGLE_CLIENT_ID ಮತ್ತು frontend/.env ನಲ್ಲಿ VITE_GOOGLE_CLIENT_ID ಹೊಂದಿಸಿ.',
    },
    overview: {
      headline: 'ಎಐ ಆಧಾರಿತ ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ಆರೋಗ್ಯ',
      subtitle: 'ತಕ್ಷಣ ಎಲೆ ರೋಗ ಪತ್ತೆ, ಸಾವಯವ ಮತ್ತು ಚಿಕಿತ್ಸಾ ಮಾರ್ಗದರ್ಶನ ಹಾಗೂ ಕೃಷಿ ತಜ್ಞರ ನೇರ ಸಮಾಲೋಚನೆ ಪಡೆಯಿರಿ.',
      scanToday: 'ಇಂದೇ ಎಲೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      consultAgronomist: 'ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ',
      fieldScanHealth: 'ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ಆರೋಗ್ಯ',
      healthyIndex: 'ಆರೋಗ್ಯ ಸೂಚ್ಯಂಕ',
      loggedScansPrefix: 'ದಾಖಲಾದ',
      loggedScansSuffix: 'ಸ್ಕ್ಯಾನ್‌ಗಳಲ್ಲಿ ಆರೋಗ್ಯಕರ ಎಲೆಗಳ ಪ್ರಮಾಣ.',
      latestBiomarker: 'ಇತ್ತೀಚಿನ ಎಲೆ ಫಲಿತಾಂಶ',
      confidence: 'ನಿಖರತೆ',
      fromRecentScan: 'ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಎಲೆ ಸ್ಕ್ಯಾನ್‌ನಿಂದ',
      uploadHint: 'ಲೈವ್ ಪರೀಕ್ಷೆಗಾಗಿ ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      openDiagnosticStudio: 'ರೋಗ ಪತ್ತೆ ಸ್ಟುಡಿಯೋ ತೆರೆಯಿರಿ',
      consultationsRecovery: 'ಸಮಾಲೋಚನೆ ಮತ್ತು ಚೇತರಿಕೆ',
      bookings: 'ಬುಕಿಂಗ್‌ಗಳು',
      specialists: 'ತಜ್ಞರು',
      viewSchedule: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ವೇಳಾಪಟ್ಟಿ ನೋಡಿ',
      defaultCondition: 'ಟೊಮೆಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್',
    },
    detect: {
      title: 'ಎಲೆ ರೋಗ ಪತ್ತೆ ಸ್ಟುಡಿಯೋ',
      subtitle: 'ತಕ್ಷಣದ ವರ್ಗೀಕರಣ ಮತ್ತು ಚಿಕಿತ್ಸೆಗಾಗಿ ಆಲೂಗಡ್ಡೆ ಅಥವಾ ಟೊಮೆಟೊ ಎಲೆಯ ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
      chooseAnother: 'ಬೇರೆ ಎಲೆಯ ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ',
      selectImage: 'ಎಲೆಯ ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ (JPG ಅಥವಾ PNG)',
      sizeHint: 'ಗರಿಷ್ಠ ಗಾತ್ರ 10 MB · 128×128 RGB ಗೆ ಹೊಂದಿಸಲಾಗುತ್ತದೆ',
      runningInference: 'ಎಐ ಮಾದರಿ ಪರಿಶೀಲನೆ ನಡೆಯುತ್ತಿದೆ…',
      waitingTitle: 'ಎಲೆಯ ಚಿತ್ರಕ್ಕಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ',
      waitingDesc: 'ನೀವು ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ನಂತರ ರೋಗದ ಕಾರಣ, ನಿಖರತೆ ಮತ್ತು ಚಿಕಿತ್ಸೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.',
      primaryClassification: 'ಪ್ರಾಥಮಿಕ ಪತ್ತೆ',
      probabilityBreakdown: 'ರೋಗ ಸಂಭಾವ್ಯತೆ ವಿವರ',
      causeAndTreatment: 'ಕಾರಣ ಮತ್ತು ಚಿಕಿತ್ಸೆ',
      prevention: 'ಮುಂಜಾಗ್ರತೆ',
      bookConsultation: 'ತಜ್ಞರ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಿ',
    },
    doctors: {
      title: 'ಕೃಷಿ ತಜ್ಞರ ಸಮಾಲೋಚನೆ',
      subtitle: 'ಸಸ್ಯ ರೋಗ ತಜ್ಞರನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಕ್ಷೇತ್ರ ಅಥವಾ ಆನ್‌ಲೈನ್ ಸಮಾಲೋಚನೆ ನಿಗದಿಪಡಿಸಿ.',
      scheduleTitle: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ನಿಗದಿಪಡಿಸಿ',
      specialist: 'ತಜ್ಞರು',
      detectedCondition: 'ಪತ್ತೆಯಾದ ಬೆಳೆ ಸ್ಥಿತಿ',
      farmerName: 'ರೈತರ ಹೆಸರು',
      phone: 'ಫೋನ್ ಸಂಖ್ಯೆ',
      location: 'ಗ್ರಾಮ / ಸ್ಥಳ',
      date: 'ದಿನಾಂಕ',
      timeSlot: 'ಸಮಯ',
      confirmBooking: 'ಬುಕಿಂಗ್ ದೃಢೀಕರಿಸಿ',
      confirming: 'ದೃಢೀಕರಿಸಲಾಗುತ್ತಿದೆ…',
      confirmedPrefix: 'ಬುಕಿಂಗ್ ದೃಢಪಟ್ಟಿದೆ',
      emailSentNote: 'ತಜ್ಞರಿಗೆ ಇಮೇಲ್ ಸೂಚನೆ ಕಳುಹಿಸಲಾಗಿದೆ.',
      whatsappFallbackNote: 'ಬುಕಿಂಗ್ ಉಳಿಸಲಾಗಿದೆ. ತಜ್ಞರಿಗೆ ತಿಳಿಸಲು ಕೆಳಗಿನ ವಾಟ್ಸಾಪ್ ಬಟನ್ ಬಳಸಿ.',
      messageWhatsapp: 'ವೈದ್ಯರಿಗೆ ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಕಳುಹಿಸಿ',
    },
    appointments: {
      myTitle: 'ನನ್ನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      allTitle: 'ಎಲ್ಲಾ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      mySubtitle: 'ನಿಮ್ಮ ನಿಗದಿತ ಸಸ್ಯ ರೋಗ ಸಮಾಲೋಚನೆಗಳು.',
      allSubtitle: 'ಎಲ್ಲಾ ನೋಂದಾಯಿತ ರೈತರ ಸಮಾಲೋಚನೆ ವೇಳಾಪಟ್ಟಿ.',
      loading: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…',
      emptyTitle: 'ಇನ್ನೂ ಯಾವುದೇ ಬುಕಿಂಗ್ ಇಲ್ಲ',
      emptyDesc: 'ನಿಮ್ಮ ಮೊದಲ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ನಿಗದಿಪಡಿಸಲು ಎಲೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      colBookingId: 'ಬುಕಿಂಗ್ ಐಡಿ',
      colFarmer: 'ರೈತ',
      colCondition: 'ಸ್ಥಿತಿ / ರೋಗ',
      colDoctor: 'ತಜ್ಞರು',
      colSchedule: 'ದಿನಾಂಕ ಮತ್ತು ಸಮಯ',
      colStatus: 'ಸ್ಥಿತಿ',
      confirmed: 'ದೃಢಪಟ್ಟಿದೆ',
    },
    admin: {
      title: 'ಆಡಳಿತ ಫಲಕ',
      subtitle: 'ವೇದಿಕೆ ಅಂಕಿಅಂಶಗಳು, ರೋಗ ಹಂಚಿಕೆ ಮತ್ತು ನೋಂದಾಯಿತ ರೈತರ ಪಟ್ಟಿ.',
      registeredFarmers: 'ನೋಂದಾಯಿತ ರೈತರು',
      totalAppointments: 'ಒಟ್ಟು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು',
      loggedScans: 'ದಾಖಲಾದ ಸ್ಕ್ಯಾನ್‌ಗಳು',
      diseaseDistribution: 'ರೋಗ ಹಂಚಿಕೆ',
      colName: 'ಹೆಸರು',
      colEmail: 'ಇಮೇಲ್',
      colPhone: 'ಫೋನ್',
      colJoined: 'ಸೇರಿದ ದಿನಾಂಕ',
    },
    severity: {
      healthy: 'ಆರೋಗ್ಯಕರ',
      moderate: 'ಮಧ್ಯಮ',
      high: 'ತೀವ್ರ',
    },
    diseases: {
      Potato___Early_blight: 'ಆಲೂಗಡ್ಡೆ ಅರ್ಲಿ ಬ್ಲೈಟ್',
      Potato___Late_blight: 'ಆಲೂಗಡ್ಡೆ ಲೇಟ್ ಬ್ಲೈಟ್',
      Potato___healthy: 'ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆ ಎಲೆ',
      Tomato___Bacterial_spot: 'ಟೊಮೆಟೊ ಬ್ಯಾಕ್ಟೀರಿಯಲ್ ಸ್ಪಾಟ್',
      Tomato___Early_blight: 'ಟೊಮೆಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್',
      Tomato___Late_blight: 'ಟೊಮೆಟೊ ಲೇಟ್ ಬ್ಲೈಟ್',
      Tomato___Leaf_Mold: 'ಟೊಮೆಟೊ ಲೀಫ್ ಮೋಲ್ಡ್',
      Tomato___healthy: 'ಆರೋಗ್ಯಕರ ಟೊಮೆಟೊ ಎಲೆ',
    },
  },

  mr: {
    brand: 'कृषीरक्षक',
    languageLabel: 'भाषा निवडा',
    nav: {
      overview: 'मुख्यपृष्ठ',
      detect: 'रोग तपासणी',
      doctors: 'कृषी तज्ज्ञ',
      appointments: 'माझी बुकिंग',
      admin: 'अ‍ॅडमिन पॅनेल',
      modelLab: 'मॉडेल लॅब',
      allBookings: 'सर्व बुकिंग',
      scanLeaf: 'पान स्कॅन करा',
      signOut: 'बाहेर पडा',
    },
    auth: {
      subtitle: 'वनस्पती रोग निदान, पीक आरोग्य विश्लेषण आणि कृषी तज्ज्ञ सल्ला.',
      farmerLogin: 'शेतकरी लॉगिन',
      signUp: 'नोंदणी',
      admin: 'अ‍ॅडमिन',
      adminNotice: 'फक्त प्रकल्प प्रशासकांसाठी मर्यादित.',
      fullName: 'पूर्ण नाव',
      phone: 'फोन नंबर',
      email: 'ईमेल पत्ता',
      password: 'पासवर्ड',
      confirmPassword: 'पासवर्डची खात्री करा',
      createAccount: 'खाते तयार करा',
      continueBtn: 'पुढे जा',
      pleaseWait: 'कृपया प्रतीक्षा करा…',
      passwordMismatch: 'पासवर्ड जुळत नाहीत.',
      orContinueWith: 'किंवा',
      continueWithGoogle: 'Google सह सुरू ठेवा',
      googleNotConfigured: 'Google साइन-इन सुरू करण्यासाठी .env मध्ये GOOGLE_CLIENT_ID आणि frontend/.env मध्ये VITE_GOOGLE_CLIENT_ID सेट करा.',
    },
    overview: {
      headline: 'एआय आधारित स्मार्ट पीक आरोग्य',
      subtitle: 'त्वरित पान रोग निदान, सेंद्रिय व वैद्यकीय उपचार मार्गदर्शन आणि थेट कृषी तज्ज्ञांशी सल्लामसलत मिळवा.',
      scanToday: 'आजच पान स्कॅन करा',
      consultAgronomist: 'कृषी तज्ज्ञांचा सल्ला घ्या',
      fieldScanHealth: 'शेत स्कॅन आरोग्य',
      healthyIndex: 'निरोगी निर्देशांक',
      loggedScansPrefix: 'नोंदवलेल्या',
      loggedScansSuffix: 'तपासण्यांमधील निरोगी पानांचे प्रमाण.',
      latestBiomarker: 'ताजे पान विश्लेषण',
      confidence: 'अचूकता',
      fromRecentScan: 'तुमच्या सर्वात अलीकडील पान स्कॅनमधून',
      uploadHint: 'थेट तपासणीसाठी पानाचा फोटो अपलोड करा',
      openDiagnosticStudio: 'निदान स्टुडिओ उघडा',
      consultationsRecovery: 'सल्लामसलत व सुधारणा',
      bookings: 'बुकिंग',
      specialists: 'तज्ज्ञ',
      viewSchedule: 'अपॉइंटमेंट वेळापत्रक पहा',
      defaultCondition: 'टोमॅटो अर्ली ब्लाईट',
    },
    detect: {
      title: 'पान रोग निदान स्टुडिओ',
      subtitle: 'त्वरित वर्गीकरण आणि उपचारांसाठी बटाटा किंवा टोमॅटोच्या पानाचा स्पष्ट फोटो अपलोड करा.',
      chooseAnother: 'दुसरा पानाचा फोटो निवडा',
      selectImage: 'पानाचा फोटो निवडा (JPG किंवा PNG)',
      sizeHint: 'कमाल आकार 10 MB · 128×128 RGB मध्ये तपासले जाते',
      runningInference: 'एआय मॉडेलद्वारे तपासणी सुरू आहे…',
      waitingTitle: 'पानाच्या फोटोची प्रतीक्षा आहे',
      waitingDesc: 'फोटो अपलोड केल्यानंतर रोगाचे कारण, अचूकता आणि उपचार येथे दिसतील.',
      primaryClassification: 'मुख्य निदान',
      probabilityBreakdown: 'संभाव्य रोग तपशील',
      causeAndTreatment: 'कारण व उपचार',
      prevention: 'प्रतिबंधात्मक उपाय',
      bookConsultation: 'तज्ज्ञ अपॉइंटमेंट बुक करा',
    },
    doctors: {
      title: 'कृषी तज्ज्ञ सल्लामसलत',
      subtitle: 'वनस्पती रोग तज्ज्ञ निवडा आणि शेत किंवा ऑनलाइन भेटीची वेळ निश्चित करा.',
      scheduleTitle: 'अपॉइंटमेंट निश्चित करा',
      specialist: 'तज्ज्ञ',
      detectedCondition: 'आढळलेला पीक रोग',
      farmerName: 'शेतकऱ्याचे नाव',
      phone: 'फोन नंबर',
      location: 'गाव / ठिकाण',
      date: 'तारीख',
      timeSlot: 'वेळ',
      confirmBooking: 'बुकिंग निश्चित करा',
      confirming: 'निश्चित होत आहे…',
      confirmedPrefix: 'बुकिंग निश्चित झाले',
      emailSentNote: 'तज्ज्ञांना ईमेल सूचना पाठवली आहे.',
      whatsappFallbackNote: 'बुकिंग जतन केले आहे. थेट कळवण्यासाठी खालील व्हॉट्सॲप बटण वापरा.',
      messageWhatsapp: 'डॉक्टरांना व्हॉट्सॲप संदेश पाठवा',
    },
    appointments: {
      myTitle: 'माझ्या अपॉइंटमेंट्स',
      allTitle: 'सर्व अपॉइंटमेंट्स',
      mySubtitle: 'तुमच्या नियोजित वनस्पती रोग सल्लामसलती.',
      allSubtitle: 'सर्व नोंदणीकृत शेतकऱ्यांचे सल्लामसलत वेळापत्रक.',
      loading: 'अपॉइंटमेंट्स लोड होत आहेत…',
      emptyTitle: 'अद्याप कोणतीही बुकिंग नाही',
      emptyDesc: 'तुमची पहिली अपॉइंटमेंट बुक करण्यासाठी पान स्कॅन करा किंवा कृषी तज्ज्ञांना भेटा.',
      colBookingId: 'बुकिंग आयडी',
      colFarmer: 'शेतकरी',
      colCondition: 'रोग / स्थिती',
      colDoctor: 'डॉक्टर',
      colSchedule: 'तारीख व वेळ',
      colStatus: 'स्थिती',
      confirmed: 'निश्चित',
    },
    admin: {
      title: 'अ‍ॅडमिन कंसोल',
      subtitle: 'प्लॅटफॉर्म आकडेवारी, रोग वितरण आणि नोंदणीकृत शेतकरी यादी.',
      registeredFarmers: 'नोंदणीकृत शेतकरी',
      totalAppointments: 'एकूण अपॉइंटमेंट्स',
      loggedScans: 'नोंदवलेले स्कॅन',
      diseaseDistribution: 'रोग वितरण',
      colName: 'नाव',
      colEmail: 'ईमेल',
      colPhone: 'फोन',
      colJoined: 'सामील तारीख',
    },
    severity: {
      healthy: 'निरोगी',
      moderate: 'मध्यम',
      high: 'गंभीर',
    },
    diseases: {
      Potato___Early_blight: 'बटाटा अर्ली ब्लाईट',
      Potato___Late_blight: 'बटाटा लेट ब्लाईट',
      Potato___healthy: 'निरोगी बटाट्याचे पान',
      Tomato___Bacterial_spot: 'टोमॅटो बॅक्टेरियल स्पॉट',
      Tomato___Early_blight: 'टोमॅटो अर्ली ब्लाईट',
      Tomato___Late_blight: 'टोमॅटो लेट ब्लाईट',
      Tomato___Leaf_Mold: 'टोमॅटो लीफ मोल्ड',
      Tomato___healthy: 'निरोगी टोमॅटोचे पान',
    },
  },

  pa: {
    brand: 'ਕ੍ਰਿਸ਼ੀਰਕਸ਼ਕ',
    languageLabel: 'ਭਾਸ਼ਾ ਚੁਣੋ',
    nav: {
      overview: 'ਮੁੱਖ ਪੰਨਾ',
      detect: 'ਰੋਗ ਪਛਾਣ',
      doctors: 'ਖੇਤੀ ਮਾਹਿਰ',
      appointments: 'ਮੇਰੀ ਬੁਕਿੰਗ',
      admin: 'ਐਡਮਿਨ ਪੈਨਲ',
      modelLab: 'ਮਾਡਲ ਲੈਬ',
      allBookings: 'ਸਾਰੀਆਂ ਬੁਕਿੰਗਾਂ',
      scanLeaf: 'ਪੱਤਾ ਸਕੈਨ ਕਰੋ',
      signOut: 'ਲੌਗ ਆਊਟ',
    },
    auth: {
      subtitle: 'ਪੌਦਿਆਂ ਦੇ ਰੋਗਾਂ ਦੀ ਪਛਾਣ, ਫ਼ਸਲ ਸਿਹਤ ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ ਖੇਤੀ ਮਾਹਿਰ ਸਲਾਹ।',
      farmerLogin: 'ਕਿਸਾਨ ਲੌਗਇਨ',
      signUp: 'ਨਵਾਂ ਖਾਤਾ',
      admin: 'ਐਡਮਿਨ',
      adminNotice: 'ਸਿਰਫ਼ ਪ੍ਰੋਜੈਕਟ ਪ੍ਰਬੰਧਕਾਂ ਲਈ ਸੀਮਤ।',
      fullName: 'ਪੂਰਾ ਨਾਮ',
      phone: 'ਫ਼ੋਨ ਨੰਬਰ',
      email: 'ਈਮੇਲ ਪਤਾ',
      password: 'ਪਾਸਵਰਡ',
      confirmPassword: 'ਪਾਸਵਰਡ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ',
      createAccount: 'ਖਾਤਾ ਬਣਾਓ',
      continueBtn: 'ਅੱਗੇ ਵਧੋ',
      pleaseWait: 'ਕਿਰਪਾ ਕਰਕੇ ਉਡੀਕ ਕਰੋ…',
      passwordMismatch: 'ਪਾਸਵਰਡ ਮੇਲ ਨਹੀਂ ਖਾਂਦੇ।',
      orContinueWith: 'ਜਾਂ',
      continueWithGoogle: 'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ',
      googleNotConfigured: 'Google ਸਾਈਨ-ਇਨ ਚਾਲੂ ਕਰਨ ਲਈ .env ਵਿੱਚ GOOGLE_CLIENT_ID ਅਤੇ frontend/.env ਵਿੱਚ VITE_GOOGLE_CLIENT_ID ਸੈੱਟ ਕਰੋ।',
    },
    overview: {
      headline: 'ਏਆਈ ਨਾਲ ਸਮਾਰਟ ਫ਼ਸਲ ਸਿਹਤ',
      subtitle: 'ਤੁਰੰਤ ਪੱਤਿਆਂ ਦੇ ਰੋਗਾਂ ਦੀ ਪਛਾਣ, ਜੈਵਿਕ ਤੇ ਇਲਾਜ ਸਲਾਹ ਅਤੇ ਸਿੱਧੇ ਖੇਤੀ ਮਾਹਿਰਾਂ ਨਾਲ ਸਲਾਹ ਲਓ।',
      scanToday: 'ਅੱਜ ਹੀ ਪੱਤਾ ਸਕੈਨ ਕਰੋ',
      consultAgronomist: 'ਖੇਤੀ ਮਾਹਿਰ ਨਾਲ ਸਲਾਹ ਕਰੋ',
      fieldScanHealth: 'ਖੇਤ ਸਕੈਨ ਸਿਹਤ',
      healthyIndex: 'ਸਿਹਤਮੰਦ ਸੂਚਕ',
      loggedScansPrefix: 'ਦਰਜ',
      loggedScansSuffix: 'ਸਕੈਨਾਂ ਵਿੱਚ ਸਿਹਤਮੰਦ ਪੱਤਿਆਂ ਦੀ ਦਰ।',
      latestBiomarker: 'ਤਾਜ਼ਾ ਪੱਤਾ ਵਿਸ਼ਲੇਸ਼ਣ',
      confidence: 'ਭਰੋਸਾ ਪੱਧਰ',
      fromRecentScan: 'ਤੁਹਾਡੇ ਸਭ ਤੋਂ ਤਾਜ਼ਾ ਪੱਤਾ ਸਕੈਨ ਤੋਂ',
      uploadHint: 'ਲਾਈਵ ਜਾਂਚ ਲਈ ਪੱਤੇ ਦੀ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ',
      openDiagnosticStudio: 'ਡਾਇਗਨੌਸਟਿਕ ਸਟੂਡੀਓ ਖੋਲ੍ਹੋ',
      consultationsRecovery: 'ਸਲਾਹ ਅਤੇ ਸੁਧਾਰ',
      bookings: 'ਬੁਕਿੰਗਾਂ',
      specialists: 'ਮਾਹਿਰ',
      viewSchedule: 'ਅਪਾਇੰਟਮੈਂਟ ਸੂਚੀ ਵੇਖੋ',
      defaultCondition: 'ਟਮਾਟਰ ਅਰਲੀ ਬਲਾਈਟ',
    },
    detect: {
      title: 'ਪੱਤਾ ਰੋਗ ਪਛਾਣ ਸਟੂਡੀਓ',
      subtitle: 'ਤੁਰੰਤ ਪਛਾਣ ਅਤੇ ਇਲਾਜ ਲਈ ਆਲੂ ਜਾਂ ਟਮਾਟਰ ਦੇ ਪੱਤੇ ਦੀ ਸਾਫ਼ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ।',
      chooseAnother: 'ਹੋਰ ਪੱਤੇ ਦੀ ਫੋਟੋ ਚੁਣੋ',
      selectImage: 'ਪੱਤੇ ਦੀ ਫੋਟੋ ਚੁਣੋ (JPG ਜਾਂ PNG)',
      sizeHint: 'ਵੱਧ ਤੋਂ ਵੱਧ ਆਕਾਰ 10 MB · 128×128 RGB ਵਿੱਚ ਜਾਂਚਿਆ ਜਾਂਦਾ ਹੈ',
      runningInference: 'ਏਆਈ ਮਾਡਲ ਨਾਲ ਜਾਂਚ ਹੋ ਰਹੀ ਹੈ…',
      waitingTitle: 'ਪੱਤੇ ਦੀ ਫੋਟੋ ਦੀ ਉਡੀਕ ਹੈ',
      waitingDesc: 'ਫੋਟੋ ਅੱਪਲੋਡ ਕਰਨ ਤੋਂ ਬਾਅਦ ਰੋਗ ਦਾ ਕਾਰਨ, ਭਰੋਸਾ ਅਤੇ ਇਲਾਜ ਇੱਥੇ ਦਿਖਾਈ ਦੇਵੇਗਾ।',
      primaryClassification: 'ਮੁੱਖ ਪਛਾਣ',
      probabilityBreakdown: 'ਰੋਗ ਸੰਭਾਵਨਾ ਵੇਰਵਾ',
      causeAndTreatment: 'ਕਾਰਨ ਅਤੇ ਇਲਾਜ',
      prevention: 'ਰੋਕਥਾਮ',
      bookConsultation: 'ਮਾਹਿਰ ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ',
    },
    doctors: {
      title: 'ਖੇਤੀ ਮਾਹਿਰ ਸਲਾਹ',
      subtitle: 'ਪੌਦ ਰੋਗ ਮਾਹਿਰ ਚੁਣੋ ਅਤੇ ਖੇਤ ਜਾਂ ਆਨਲਾਈਨ ਸਲਾਹ ਦਾ ਸਮਾਂ ਤੈਅ ਕਰੋ।',
      scheduleTitle: 'ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ',
      specialist: 'ਮਾਹਿਰ',
      detectedCondition: 'ਪਛਾਣਿਆ ਗਿਆ ਫ਼ਸਲ ਰੋਗ',
      farmerName: 'ਕਿਸਾਨ ਦਾ ਨਾਮ',
      phone: 'ਫ਼ੋਨ ਨੰਬਰ',
      location: 'ਪਿੰਡ / ਸਥਾਨ',
      date: 'ਤਾਰੀਖ਼',
      timeSlot: 'ਸਮਾਂ',
      confirmBooking: 'ਬੁਕਿੰਗ ਪੱਕੀ ਕਰੋ',
      confirming: 'ਬੁੱਕ ਹੋ ਰਿਹਾ ਹੈ…',
      confirmedPrefix: 'ਬੁਕਿੰਗ ਪੱਕੀ ਹੋਈ',
      emailSentNote: 'ਮਾਹਿਰ ਨੂੰ ਈਮੇਲ ਸੂਚਨਾ ਭੇਜ ਦਿੱਤੀ ਗਈ ਹੈ।',
      whatsappFallbackNote: 'ਬੁਕਿੰਗ ਸੁਰੱਖਿਅਤ ਹੋ ਗਈ। ਸਿੱਧਾ ਦੱਸਣ ਲਈ ਹੇਠਾਂ ਵਟਸਐਪ ਬਟਨ ਵਰਤੋ।',
      messageWhatsapp: 'ਡਾਕਟਰ ਨੂੰ ਵਟਸਐਪ ਸੁਨੇਹਾ ਭੇਜੋ',
    },
    appointments: {
      myTitle: 'ਮੇਰੀਆਂ ਅਪਾਇੰਟਮੈਂਟਾਂ',
      allTitle: 'ਸਾਰੀਆਂ ਅਪਾਇੰਟਮੈਂਟਾਂ',
      mySubtitle: 'ਤੁਹਾਡੀਆਂ ਤੈਅ ਕੀਤੀਆਂ ਪੌਦ ਰੋਗ ਸਲਾਹਾਂ।',
      allSubtitle: 'ਸਾਰੇ ਰਜਿਸਟਰਡ ਕਿਸਾਨਾਂ ਦੀਆਂ ਸਲਾਹਾਂ ਦੀ ਸੂਚੀ।',
      loading: 'ਅਪਾਇੰਟਮੈਂਟਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ…',
      emptyTitle: 'ਅਜੇ ਕੋਈ ਬੁਕਿੰਗ ਨਹੀਂ ਹੈ',
      emptyDesc: 'ਆਪਣੀ ਪਹਿਲੀ ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰਨ ਲਈ ਪੱਤਾ ਸਕੈਨ ਕਰੋ ਜਾਂ ਖੇਤੀ ਮਾਹਿਰ ਤੇ ਜਾਓ।',
      colBookingId: 'ਬੁਕਿੰਗ ਆਈਡੀ',
      colFarmer: 'ਕਿਸਾਨ',
      colCondition: 'ਸਥਿਤੀ / ਰੋਗ',
      colDoctor: 'ਡਾਕਟਰ',
      colSchedule: 'ਤਾਰੀਖ਼ ਅਤੇ ਸਮਾਂ',
      colStatus: 'ਸਥਿਤੀ',
      confirmed: 'ਪੱਕੀ',
    },
    admin: {
      title: 'ਐਡਮਿਨ ਕੰਸੋਲ',
      subtitle: 'ਪਲੇਟਫਾਰਮ ਅੰਕੜੇ, ਰੋਗ ਵੰਡ ਅਤੇ ਰਜਿਸਟਰਡ ਕਿਸਾਨਾਂ ਦੀ ਸੂਚੀ।',
      registeredFarmers: 'ਰਜਿਸਟਰਡ ਕਿਸਾਨ',
      totalAppointments: 'ਕੁੱਲ ਅਪਾਇੰਟਮੈਂਟਾਂ',
      loggedScans: 'ਦਰਜ ਸਕੈਨ',
      diseaseDistribution: 'ਰੋਗ ਵੰਡ',
      colName: 'ਨਾਮ',
      colEmail: 'ਈਮੇਲ',
      colPhone: 'ਫ਼ੋਨ',
      colJoined: 'ਸ਼ਾਮਲ ਹੋਣ ਦੀ ਮਿਤੀ',
    },
    severity: {
      healthy: 'ਸਿਹਤਮੰਦ',
      moderate: 'ਦਰਮਿਆਨਾ',
      high: 'ਗੰਭੀਰ',
    },
    diseases: {
      Potato___Early_blight: 'ਆਲੂ ਅਰਲੀ ਬਲਾਈਟ',
      Potato___Late_blight: 'ਆਲੂ ਲੇਟ ਬਲਾਈਟ',
      Potato___healthy: 'ਸਿਹਤਮੰਦ ਆਲੂ ਦਾ ਪੱਤਾ',
      Tomato___Bacterial_spot: 'ਟਮਾਟਰ ਬੈਕਟੀਰੀਅਲ ਸਪਾਟ',
      Tomato___Early_blight: 'ਟਮਾਟਰ ਅਰਲੀ ਬਲਾਈਟ',
      Tomato___Late_blight: 'ਟਮਾਟਰ ਲੇਟ ਬਲਾਈਟ',
      Tomato___Leaf_Mold: 'ਟਮਾਟਰ ਲੀਫ ਮੋਲਡ',
      Tomato___healthy: 'ਸਿਹਤਮੰਦ ਟਮਾਟਰ ਦਾ ਪੱਤਾ',
    },
  },
};
