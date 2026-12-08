// Interface/response languages supported by SubMIT. Tags match the frontend locale options.
export const LANGUAGES = {
  'en-ZA': 'English (South Africa)', 'af-ZA': 'Afrikaans', 'zu-ZA': 'isiZulu', 'xh-ZA': 'isiXhosa',
  'nso-ZA': 'Sepedi (Northern Sotho)', 'tn-ZA': 'Setswana', 'st-ZA': 'Sesotho', 'ts-ZA': 'Xitsonga',
  'ss-ZA': 'siSwati', 've-ZA': 'Tshivenda', 'nr-ZA': 'isiNdebele (South African)',
  fr: 'French', pt: 'Portuguese', ar: 'Arabic', sw: 'Kiswahili', ha: 'Hausa', am: 'Amharic',
  yo: 'Yoruba', om: 'Afaan Oromoo', so: 'Somali', ln: 'Lingala', wo: 'Wolof', mg: 'Malagasy',
};

export function languageName(locale) {
  const tag = String(locale || 'en-ZA');
  return LANGUAGES[tag] || LANGUAGES[tag.split('-')[0]] || null;
}

export function languageInstruction(locale) {
  const name = languageName(locale);
  if (!name || String(locale).startsWith('en')) return 'LANGUAGE: Reply in English.';
  return `LANGUAGE: Write your entire reply in ${name} (${locale}). Keep official names of laws, forms, authorities and tax codes in their original language, adding a short ${name} explanation where helpful. If you cannot write reliably in ${name}, reply in English and say so in one sentence.`;
}
