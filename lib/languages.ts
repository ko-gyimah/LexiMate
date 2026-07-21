// Curated list of common immigrant/refugee languages, per the proposal's own
// mitigation of prioritizing full support for the most common languages
// first rather than trying to perfect all 60+ at once.
export const SUPPORTED_LANGUAGES = [
  'Spanish',
  'Mandarin Chinese',
  'Arabic',
  'Vietnamese',
  'Tagalog',
  'French',
  'Haitian Creole',
  'Portuguese',
  'Korean',
  'Russian',
  'Somali',
  'Hindi',
  'Urdu',
  'Farsi (Persian)',
  'Ukrainian',
  'Burmese',
  'Swahili',
  'Amharic',
  'Pashto',
  'Nepali',
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
