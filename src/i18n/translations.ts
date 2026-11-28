export type LanguageCode = 'en' | 'hi' | 'bn' | 'ne';

export interface TranslationBundle {
  nav: {
    newChat: string;
    imageStudio: string;
    videoStudio: string;
    slides: string;
    websites: string;
    experts: string;
    projects: string;
    library: string;
    compare: string;
  };
  sidebar: {
    upgradeNow: string;
    messagesUsed: string;
    settings: string;
    aiPreferences: string;
    referEarn: string;
    adminConsole: string;
    howToUse: string;
    history: string;
    logout: string;
  };
  chat: {
    greeting: string;
    placeholder: string;
    auto: string;
    websites: string;
    videos: string;
    slides: string;
    images: string;
    compare: string;
  };
  settings: {
    title: string;
    general: string;
    generalSubtitle: string;
    languagePrefs: string;
    appearance: string;
    system: string;
    light: string;
    dark: string;
    accentColor: string;
    font: string;
    readAloudVoice: string;
    aiPreferences: string;
    memory: string;
    subscription: string;
    tokensUsage: string;
    referEarn: string;
    profile: string;
    privacySecurity: string;
    notifications: string;
    connectedAccounts: string;
    updatedToast: string;
  };
  studios: {
    imageTitle: string;
    imageSubtitle: string;
    videoTitle: string;
    videoSubtitle: string;
    videoPaidNotice: string;
    slidesTitle: string;
    slidesSubtitle: string;
    websitesTitle: string;
    websitesSubtitle: string;
    projectsTitle: string;
    libraryTitle: string;
    expertsTitle: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    nav: {
      newChat: 'New Chat',
      imageStudio: 'Image Studio',
      videoStudio: 'Video Studio',
      slides: 'Slides',
      websites: 'Websites',
      experts: 'Experts',
      projects: 'Projects',
      library: 'Library',
      compare: 'Compare',
    },
    sidebar: {
      upgradeNow: 'Upgrade Now',
      messagesUsed: 'messages used',
      settings: 'Settings',
      aiPreferences: 'AI Preferences',
      referEarn: 'Refer & Earn',
      adminConsole: 'Admin Console',
      howToUse: 'How to use AURA AI',
      history: 'History',
      logout: 'Logout',
    },
    chat: {
      greeting: 'how can I help you today?',
      placeholder: 'Ask anything...',
      auto: 'Auto',
      websites: 'Websites',
      videos: 'Videos',
      slides: 'Slides',
      images: 'Images',
      compare: 'Compare',
    },
    settings: {
      title: 'Settings',
      general: 'General',
      generalSubtitle: 'Make AURA AI look the way you like.',
      languagePrefs: 'Language Preferences',
      appearance: 'Appearance',
      system: 'System',
      light: 'Light',
      dark: 'Dark',
      accentColor: 'Accent Color',
      font: 'Font',
      readAloudVoice: 'Read-aloud voice',
      aiPreferences: 'AI Preferences',
      memory: 'Memory',
      subscription: 'Subscription',
      tokensUsage: 'Tokens Usage',
      referEarn: 'Refer & Earn',
      profile: 'Profile',
      privacySecurity: 'Privacy & Security',
      notifications: 'Notifications',
      connectedAccounts: 'Connected Accounts',
      updatedToast: 'Profile updated',
    },
    studios: {
      imageTitle: 'Image Studio',
      imageSubtitle: 'Create images that stop the scroll.',
      videoTitle: 'Video Studio',
      videoSubtitle: 'Just type what you imagine, and the video makes itself.',
      videoPaidNotice: 'Video generation is a paid feature — upgrade to start creating videos.',
      slidesTitle: 'What presentation do you need?',
      slidesSubtitle: 'Describe it in a sentence. We draft the outline first, then build the slides.',
      websitesTitle: 'Turn an idea into a live website',
      websitesSubtitle: "Just describe it. We'll design, build, and publish it to a shareable link.",
      projectsTitle: 'Projects',
      libraryTitle: 'Library',
      expertsTitle: 'Experts',
    },
  },
  hi: {
    nav: {
      newChat: 'नई चैट',
      imageStudio: 'इमेज स्टूडियो',
      videoStudio: 'वीडियो स्टूडियो',
      slides: 'स्लाइड्स',
      websites: 'वेबसाइट्स',
      experts: 'विशेषज्ञ',
      projects: 'प्रोजेक्ट्स',
      library: 'लाइब्रेरी',
      compare: 'तुलना करें',
    },
    sidebar: {
      upgradeNow: 'अपग्रेड करें',
      messagesUsed: 'संदेश उपयोग किए गए',
      settings: 'सेटिंग्स',
      aiPreferences: 'AI प्राथमिकताएं',
      referEarn: 'रेफर और कमाएं',
      adminConsole: 'एडमिन कंसोल',
      howToUse: 'AURA AI का उपयोग कैसे करें',
      history: 'इतिहास',
      logout: 'लॉग आउट',
    },
    chat: {
      greeting: 'आज मैं आपकी क्या मदद कर सकता हूँ?',
      placeholder: 'कुछ भी पूछें...',
      auto: 'ऑटो',
      websites: 'वेबसाइट्स',
      videos: 'वीडियो',
      slides: 'स्लाइड्स',
      images: 'इमेज',
      compare: 'तुलना',
    },
    settings: {
      title: 'सेटिंग्स',
      general: 'सामान्य',
      generalSubtitle: 'AURA AI को अपनी पसंद के अनुसार सजाएं।',
      languagePrefs: 'भाषा प्राथमिकताएं',
      appearance: 'दिखावट',
      system: 'सिस्टम',
      light: 'लाइट',
      dark: 'डार्क',
      accentColor: 'एक्सेंट रंग',
      font: 'फ़ॉन्ट',
      readAloudVoice: 'आवाज़ चुनें',
      aiPreferences: 'AI प्राथमिकताएं',
      memory: 'मेमोरी',
      subscription: 'सब्सक्रिप्शन',
      tokensUsage: 'टोकन उपयोग',
      referEarn: 'रेफर और कमाएं',
      profile: 'प्रोफ़ाइल',
      privacySecurity: 'गोपनीयता और सुरक्षा',
      notifications: 'सूचनाएं',
      connectedAccounts: 'कनेक्टेड खाते',
      updatedToast: 'प्रोफ़ाइल अपडेट किया गया',
    },
    studios: {
      imageTitle: 'इमेज स्टूडियो',
      imageSubtitle: 'आकर्षक छवियां बनाएं।',
      videoTitle: 'वीडियो स्टूडियो',
      videoSubtitle: 'जो कल्पना करें वह लिखें, और वीडियो तैयार हो जाएगा।',
      videoPaidNotice: 'वीडियो जनरेशन एक सशुल्क सुविधा है — वीडियो बनाने के लिए अपग्रेड करें।',
      slidesTitle: 'आपको कौन-सी प्रेजेंटेशन चाहिए?',
      slidesSubtitle: 'एक वाक्य में बताएं। हम पहले रूपरेखा बनाएंगे, फिर स्लाइड्स तैयार करेंगे।',
      websitesTitle: 'एक विचार को लाइव वेबसाइट में बदलें',
      websitesSubtitle: 'बस वर्णन करें। हम इसे डिज़ाइन करेंगे, बनाएंगे और शेयर करने योग्य लिंक देंगे।',
      projectsTitle: 'प्रोजेक्ट्स',
      libraryTitle: 'लाइब्रेरी',
      expertsTitle: 'विशेषज्ञ',
    },
  },
  bn: {
    nav: {
      newChat: 'নতুন চ্যাট',
      imageStudio: 'ইমেজ স্টুডিও',
      videoStudio: 'ভিডিও স্টুডিও',
      slides: 'স্লাইড',
      websites: 'ওয়েবসাইট',
      experts: 'বিশেষজ্ঞ',
      projects: 'প্রজেক্টস',
      library: 'লাইব্রেরি',
      compare: 'তুলনা করুন',
    },
    sidebar: {
      upgradeNow: 'আপগ্রেড করুন',
      messagesUsed: 'মেসেজ ব্যবহার হয়েছে',
      settings: 'সেটিংস',
      aiPreferences: 'AI পছন্দসমূহ',
      referEarn: 'রেফার ও আয়',
      adminConsole: 'অ্যাডমিন কনসোল',
      howToUse: 'AURA AI কীভাবে ব্যবহার করবেন',
      history: 'ইতিহাস',
      logout: 'লগ আউট',
    },
    chat: {
      greeting: 'আজ আপনাকে কীভাবে সাহায্য করতে পারি?',
      placeholder: 'যেকোনো কিছু জিজ্ঞাসা করুন...',
      auto: 'অটো',
      websites: 'ওয়েবসাইট',
      videos: 'ভিডিও',
      slides: 'স্লাইড',
      images: 'ছবি',
      compare: 'তুলনা',
    },
    settings: {
      title: 'সেটিংস',
      general: 'সাধারণ',
      generalSubtitle: 'AURA AI আপনার পছন্দমতো সাজান।',
      languagePrefs: 'ভাষা পছন্দ',
      appearance: 'অ্যাপিয়ারেন্স',
      system: 'সিস্টেম',
      light: 'লাইট',
      dark: 'ডার্ক',
      accentColor: 'অ্যাকসেন্ট রঙ',
      font: 'ফন্ট',
      readAloudVoice: 'ভয়েস নির্বাচন',
      aiPreferences: 'AI পছন্দসমূহ',
      memory: 'মেমোরি',
      subscription: 'সাবস্ক্রিপশন',
      tokensUsage: 'টোকেন ব্যবহার',
      referEarn: 'রেফার ও আয়',
      profile: 'প্রোফাইল',
      privacySecurity: 'গোপনীয়তা ও নিরাপত্তা',
      notifications: 'বিজ্ঞপ্তি',
      connectedAccounts: 'সংযুক্ত অ্যাকাউন্ট',
      updatedToast: 'প্রোফাইল আপডেট হয়েছে',
    },
    studios: {
      imageTitle: 'ইমেজ স্টুডিও',
      imageSubtitle: 'চোখ জুড়ানো ছবি তৈরি করুন।',
      videoTitle: 'ভিডিও স্টুডিও',
      videoSubtitle: 'যা কল্পনা করেন তা লিখুন, আর ভিডিও তৈরি হয়ে যাবে।',
      videoPaidNotice: 'ভিডিও তৈরি একটি পেইড ফিচার — ভিডিও তৈরি করতে আপগ্রেড করুন।',
      slidesTitle: 'আপনার কী ধরনের প্রেজেন্টেশন প্রয়োজন?',
      slidesSubtitle: 'একটি বাক্যে লিখুন। আমরা প্রথমে আউটলাইন এবং তারপর স্লাইড তৈরি করব।',
      websitesTitle: 'একটি ধারণাকে লাইভ ওয়েবসাইটে রূপ দিন',
      websitesSubtitle: 'শুধু বর্ণনা করুন। আমরা ডিজাইন, তৈরি এবং শেয়ারযোগ্য লিংক দেব।',
      projectsTitle: 'প্রজেক্টস',
      libraryTitle: 'লাইব্রেরি',
      expertsTitle: 'বিশেষজ্ঞ',
    },
  },
  ne: {
    nav: {
      newChat: 'नयाँ च्याट',
      imageStudio: 'इमेज स्टुडियो',
      videoStudio: 'भिडियो स्टुडियो',
      slides: 'स्लाइडहरू',
      websites: 'वेबसाइटहरू',
      experts: 'विशेषज्ञहरू',
      projects: 'परियोजनाहरू',
      library: 'लाइब्रेरी',
      compare: 'तुलना गर्नुहोस्',
    },
    sidebar: {
      upgradeNow: 'अपग्रेड गर्नुहोस्',
      messagesUsed: 'सन्देश प्रयोग भयो',
      settings: 'सेटिङहरू',
      aiPreferences: 'AI प्राथमिकताहरू',
      referEarn: 'रेफर र कमाउनुहोस्',
      adminConsole: 'एडमिन कन्सोल',
      howToUse: 'AURA AI कसरी प्रयोग गर्ने',
      history: 'इतिहास',
      logout: 'लग आउट',
    },
    chat: {
      greeting: 'आज म तपाईंलाई कसरी मद्दत गर्न सक्छु?',
      placeholder: 'केही पनि सोध्नुहोस्...',
      auto: 'अटो',
      websites: 'वेबसाइटहरू',
      videos: 'भिडियोहरू',
      slides: 'स्लाइडहरू',
      images: 'तस्बिरहरू',
      compare: 'तुलना',
    },
    settings: {
      title: 'सेटिङहरू',
      general: 'सामान्य',
      generalSubtitle: 'AURA AI लाई तपाईंको मनपर्ने रूप दिनुहोस्।',
      languagePrefs: 'भाषा प्राथमिकताहरू',
      appearance: 'देखिने रूप',
      system: 'सिस्टम',
      light: 'लाइट',
      dark: 'डार्क',
      accentColor: 'एक्सेन्ट रङ',
      font: 'फन्ट',
      readAloudVoice: 'आवाज छान्नुहोस्',
      aiPreferences: 'AI प्राथमिकताहरू',
      memory: 'मेमोरी',
      subscription: 'सदस्यता',
      tokensUsage: 'टोकन प्रयोग',
      referEarn: 'रेफर र कमाउनुहोस्',
      profile: 'प्रोफाइल',
      privacySecurity: 'गोपनीयता र सुरक्षा',
      notifications: 'सूचनाहरू',
      connectedAccounts: 'जडान गरिएका खाताहरू',
      updatedToast: 'प्रोफाइल अपडेट भयो',
    },
    studios: {
      imageTitle: 'इमेज स्टुडियो',
      imageSubtitle: 'आकर्षक तस्बिरहरू सिर्जना गर्नुहोस्।',
      videoTitle: 'भिडियो स्टुडियो',
      videoSubtitle: 'तपाईंले कल्पना गरेको कुरा टाइप गर्नुहोस्, र भिडियो आफैं बन्नेछ।',
      videoPaidNotice: 'भिडियो सिर्जना सशुल्क सुविधा हो — भिडियो बनाउन अपग्रेड गर्नुहोस्।',
      slidesTitle: 'तपाईंलाई कस्तो प्रस्तुति चाहिन्छ?',
      slidesSubtitle: 'एक वाक्यमा वर्णन गर्नुहोस्। हामी पहिले रूपरेखा र त्यसपछि स्लाइडहरू बनाउँछौं।',
      websitesTitle: 'विचारलाई लाइभ वेबसाइटमा बदल्नुहोस्',
      websitesSubtitle: 'बस वर्णन गर्नुहोस्। हामी डिजाइन, निर्माण र सेयर गर्न मिल्ने लिंक तयार गर्छौं।',
      projectsTitle: 'परियोजनाहरू',
      libraryTitle: 'लाइब्रेरी',
      expertsTitle: 'विशेषज्ञहरू',
    },
  },
};
