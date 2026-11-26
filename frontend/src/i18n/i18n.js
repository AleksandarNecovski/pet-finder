import { en } from './en'
import { mk } from './mk'

const DICTIONARIES = { mk, en }
export const LANGUAGES = ['mk', 'en']
const STORAGE_KEY = 'language'

function initialLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (LANGUAGES.includes(saved)) return saved
  } catch {
    // storage blocked
  }
  return 'mk' // the app is for Skopje: Macedonian by default
}

// The current language, also readable outside React (dates, helper functions)
let current = initialLanguage()

export const getLanguage = () => current

export function setLanguage(lang) {
  current = lang
  document.documentElement.lang = lang
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // not saved, still switches for this visit
  }
}

// Locale for dates and numbers
export const getLocale = (lang = current) => (lang === 'mk' ? 'mk-MK' : 'en-GB')

const lookup = (dict, key) => key.split('.').reduce((node, part) => node?.[part], dict)

// Macedonian: 1, 21, 31… take the singular (but not 11)
function pluralForm(lang, n) {
  if (lang === 'mk') return n % 10 === 1 && n % 100 !== 11 ? 'one' : 'other'
  return n === 1 ? 'one' : 'other'
}

// Lists and other non-text values, e.g. raw('newReport.steps') → ['Слика', 'Опис', …]
export const raw = (key, lang = current) => lookup(DICTIONARIES[lang], key) ?? lookup(DICTIONARIES.en, key)

/**
 * t('nav.explore') → "Истражи"
 * t('explore.count', { count: 3 }) → picks { one, other } by count
 * Params fill {name} placeholders. A missing key falls back to English, then to the key itself.
 */
export function t(key, params = {}, lang = current) {
  let value = lookup(DICTIONARIES[lang], key) ?? lookup(DICTIONARIES.en, key)
  if (value && typeof value === 'object' && 'other' in value) {
    value = value[pluralForm(lang, params.count ?? 0)] ?? value.other
  }
  if (typeof value !== 'string') return key
  return value.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
}
