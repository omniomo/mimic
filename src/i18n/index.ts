// Editor UI text is written in English; other languages are translations keyed by the English text.
// Placeholders are {0}, {1}… (Text drawn inside the phone follows the project's own language, not this.)
//
// Languages and how they're chosen follow every OMO site (ooooomo.com/studio/kit/locales.json):
// - English lives at /, the others at /zh/, /zh-hant/, /ja/, /ko/, /es/, /fr/, /de/, /pt/.
// - The path decides. At / the omo_lang cookie (shared by all ooooomo.com sites) decides, then the browser's
//   languages; a visitor who isn't on English is then moved to their language's address.
// - The language menu is a list of links to those addresses; picking one also sets the cookie.
// A key missing from a table shows in English. tools/pages.mjs writes the per-language pages (and their head) around the app.

import zh from './zh.json'
import zhHant from './zh-hant.json'
import ja from './ja.json'
import ko from './ko.json'
import es from './es.json'
import fr from './fr.json'
import de from './de.json'
import pt from './pt.json'

export const LOCALES = [
  { code: 'en', lang: 'en', name: 'English' },
  { code: 'zh', lang: 'zh-Hans', name: '简体中文' },
  { code: 'zh-hant', lang: 'zh-Hant', name: '繁體中文' },
  { code: 'ja', lang: 'ja', name: '日本語' },
  { code: 'ko', lang: 'ko', name: '한국어' },
  { code: 'es', lang: 'es', name: 'Español' },
  { code: 'fr', lang: 'fr', name: 'Français' },
  { code: 'de', lang: 'de', name: 'Deutsch' },
  { code: 'pt', lang: 'pt-BR', name: 'Português' },
] as const

export type Locale = (typeof LOCALES)[number]['code']

const TABLES: Partial<Record<Locale, Record<string, string>>> = { zh, 'zh-hant': zhHant, ja, ko, es, fr, de, pt }
const COOKIE = 'omo_lang'

const isLocale = (s: string | null | undefined): s is Locale => !!s && LOCALES.some(l => l.code === s)

/** The locale in an address like /ja/ or /zh-hant/generators/ (English has no prefix). */
export function localeInPath(pathname = location.pathname): Locale | undefined {
  const first = pathname.split('/')[1]?.toLowerCase()
  return isLocale(first) && first !== 'en' ? first : undefined
}

function fromCookie(): Locale | undefined {
  try {
    const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`).exec(document.cookie)
    const v = m ? decodeURIComponent(m[1]) : undefined
    return isLocale(v) ? v : undefined
  } catch { return undefined }
}

function fromSaved(): Locale | undefined {
  try {
    const v = localStorage.getItem('mimic.locale')
    return isLocale(v) ? v : undefined
  } catch { return undefined }
}

function fromBrowser(): Locale {
  const list = navigator.languages?.length ? navigator.languages : [navigator.language ?? 'en']
  for (const raw of list) {
    const l = raw.toLowerCase()
    if (l.startsWith('zh')) return /hant|-tw|-hk|-mo/.test(l) ? 'zh-hant' : 'zh'
    const base = l.split('-')[0]
    if (isLocale(base)) return base
  }
  return 'en'
}

function pick(): Locale {
  const inPath = localeInPath()
  if (inPath) return inPath
  // At / (English's address) an earlier choice or the browser can still ask for another language.
  return fromCookie() ?? fromSaved() ?? fromBrowser()
}

export const locale: Locale = pick()

export const localeInfo = (code: Locale = locale) => LOCALES.find(l => l.code === code)!

/** The app's address in a language: / for English, /ja/ and so on for the others. */
export const localeHome = (code: Locale = locale) => (code === 'en' ? '/' : `/${code}/`)

/** Remember a choice the way every OMO site does (and for this site alone, when it isn't on ooooomo.com). */
export function rememberLocale(code: Locale) {
  try { localStorage.setItem('mimic.locale', code) } catch { /* ignore */ }
  try {
    const shared = location.hostname.endsWith('ooooomo.com') ? ';domain=ooooomo.com' : ''
    document.cookie = `${COOKIE}=${code}${shared};path=/;max-age=31536000;samesite=lax`
  } catch { /* ignore */ }
}

/** Once, at startup: the page's lang, and the address that matches the language in use. */
export function settleLocale() {
  document.documentElement.lang = localeInfo().lang
  const inPath = localeInPath()
  if (!inPath && locale !== 'en' && (location.pathname === '/' || location.pathname === '/index.html')) {
    history.replaceState(history.state, '', localeHome() + location.search + location.hash)
  }
}

export function t(text: string, ...args: (string | number)[]): string {
  const table = TABLES[locale]
  const template = (table && table[text]) || text
  return args.length ? template.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? '')) : template
}
