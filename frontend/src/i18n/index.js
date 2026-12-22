import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { DEFAULT_LANGUAGE, LANGUAGES, preferredLanguage, saveLanguage } from './languages'

const LOADERS = {
  en: () => import('./locales/en'),
  ar: () => import('./locales/ar'),
}

async function loadLanguage(language) {
  if (i18n.hasResourceBundle(language, 'translation')) return
  const { default: namespaces } = await LOADERS[language]()
  Object.entries(namespaces).forEach(([name, messages]) => i18n.addResourceBundle(language, name, messages))
}

const FOREIGN_LETTERS = { ltr: /[\u0590-\u08ff]/, rtl: /[a-z]/i }

export function isolate(text) {
  const { dir } = LANGUAGES[i18n.language] ?? LANGUAGES[DEFAULT_LANGUAGE]
  return text && FOREIGN_LETTERS[dir].test(text) ? `\u2068${text}\u2069` : text
}

function applyToDocument(language) {
  if (typeof document === 'undefined') return
  const { dir } = LANGUAGES[language]
  document.documentElement.lang = language
  document.documentElement.dir = dir
  document.title = i18n.t('common.meta.title')
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', i18n.t('common.meta.description'))
}

export async function setupLanguage(language = preferredLanguage()) {
  await i18n.use(initReactI18next).init({
    lng: language,
    fallbackLng: false,
    ns: ['translation', 'server'],
    defaultNS: 'translation',
    resources: {},
    interpolation: { escapeValue: true, escape: isolate },
    react: { useSuspense: false },
  })
  await loadLanguage(language)
  applyToDocument(language)
}

export async function changeLanguage(language) {
  await loadLanguage(language)
  await i18n.changeLanguage(language)
  applyToDocument(language)
  saveLanguage(language)
}

export function currentLocale() {
  return (LANGUAGES[i18n.language] ?? LANGUAGES[DEFAULT_LANGUAGE]).locale
}

export function formatNumber(value) {
  return new Intl.NumberFormat(currentLocale()).format(value)
}

export function translateServerMessage(message) {
  if (!message) return message
  const [count] = message.match(/\d+/) ?? []
  return i18n.t(count ? message.replace(count, '#') : message, {
    ns: 'server',
    keySeparator: false,
    nsSeparator: false,
    defaultValue: message,
    ...(count && { count: Number(count) }),
  })
}

export function translateFieldError(error) {
  if (!error) return error
  return error.startsWith('validation.') ? i18n.t(error) : translateServerMessage(error)
}

export function specialtyName(specialty) {
  const name = typeof specialty === 'string' ? specialty : specialty?.name
  if (!name) return ''
  return i18n.t(`specialties.names.${name}`, { defaultValue: name })
}

export function specialtyDescription(specialty) {
  const description = specialty?.description
  if (!description) return ''
  return i18n.t(`specialties.descriptions.${description}`, { defaultValue: description })
}

export function joinPlace(parts) {
  return parts.filter(Boolean).map(isolate).join(i18n.t('common.comma'))
}

export function joinDetails(parts) {
  return parts.filter(Boolean).map(isolate).join(' · ')
}

export default i18n
