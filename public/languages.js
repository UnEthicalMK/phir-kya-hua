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

/**
 * He understands these 12 as well, but has no voice for them. He says his line
 * in Hindi, and the reader sees it in their own language and letters.
 */
export const WRITTEN_ONLY = {
  'as-IN': { name: 'Assamese', letters: 'Bengali' },
  'brx-IN': { name: 'Bodo', letters: 'Devanagari' },
  'doi-IN': { name: 'Dogri', letters: 'Devanagari' },
  'kok-IN': { name: 'Konkani', letters: 'Devanagari' },
  'ks-IN': { name: 'Kashmiri', letters: 'Arabic' },
  'mai-IN': { name: 'Maithili', letters: 'Devanagari' },
  'mni-IN': { name: 'Manipuri', letters: 'Meetei Mayek' },
  'ne-IN': { name: 'Nepali', letters: 'Devanagari' },
  'sa-IN': { name: 'Sanskrit', letters: 'Devanagari' },
  'sat-IN': { name: 'Santali', letters: 'Ol Chiki' },
  'sd-IN': { name: 'Sindhi', letters: 'Devanagari' },
  'ur-IN': { name: 'Urdu', letters: 'Arabic' },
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
  'as-IN': 'অসমীয়া',
  'brx-IN': 'बड़ो',
  'doi-IN': 'डोगरी',
  'kok-IN': 'कोंकणी',
  'ks-IN': 'کٲشُر',
  'mai-IN': 'मैथिली',
  'mni-IN': 'ꯃꯤꯇꯩꯂꯣꯟ',
  'ne-IN': 'नेपाली',
  'sa-IN': 'संस्कृतम्',
  'sat-IN': 'ᱥᱟᱱᱛᱟᱲᱤ',
  'sd-IN': 'सिन्धी',
  'ur-IN': 'اردو',
};

/** Every language he understands. */
export const UNDERSTOOD = [...Object.keys(LANGUAGES), ...Object.keys(WRITTEN_ONLY)];

/** The language of his words, for a reader who speaks `lang`. */
export const answerIn = (lang) => (UNDERSTOOD.includes(lang) ? lang : 'hi-IN');

export const nameOf = (lang) => LANGUAGES[lang] ?? WRITTEN_ONLY[lang].name;
