// The languages of this app. The page and the server both use this file.

/** Aryan can speak these 11. */
export const LANGUAGES = {
  'hi-IN': 'Hindi',
  'bn-IN': 'Bengali',
  'mr-IN': 'Marathi',
  'te-IN': 'Telugu',
  'ta-IN': 'Tamil',
  'gu-IN': 'Gujarati',
  'kn-IN': 'Kannada',
  'od-IN': 'Odia',
  'ml-IN': 'Malayalam',
  'pa-IN': 'Punjabi',
  'en-IN': 'English',
};

/** What people call their own language. */
export const OWN_NAMES = {
  'hi-IN': 'हिन्दी',
  'bn-IN': 'বাংলা',
  'mr-IN': 'मराठी',
  'te-IN': 'తెలుగు',
  'ta-IN': 'தமிழ்',
  'gu-IN': 'ગુજરાતી',
  'kn-IN': 'ಕನ್ನಡ',
  'od-IN': 'ଓଡ଼ିଆ',
  'ml-IN': 'മലയാളം',
  'pa-IN': 'ਪੰਜਾਬੀ',
  'en-IN': 'English',
};

/** The language he answers in, for a reader who speaks `lang`. He understands 12 more, and answers those in Hindi. */
export const answerIn = (lang) => (lang in LANGUAGES ? lang : 'hi-IN');
