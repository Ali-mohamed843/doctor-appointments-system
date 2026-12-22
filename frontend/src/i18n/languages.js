export const LANGUAGES = {
  en: { label: 'English', short: 'EN', dir: 'ltr', locale: 'en-GB' },
  ar: { label: 'العربية', short: 'ع', dir: 'rtl', locale: 'ar-EG-u-nu-latn' },
}

export const DEFAULT_LANGUAGE = 'en'

const STORAGE_KEY = 'careslot.language'

export function preferredLanguage() {
  const saved = readSaved()
  if (saved in LANGUAGES) return saved
  return navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : DEFAULT_LANGUAGE
}

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    return
  }
}
