// The language menu in the footer, as on every OMO site: a globe and the current language; it opens upward into a
// list of links to the same page in each language. Following a link also remembers the choice (the omo_lang cookie).

import { useEffect, useRef } from 'react'
import { LOCALES, locale, localeHome, localeInfo, rememberLocale } from '../i18n'

export function LanguageMenu() {
  const ref = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const close = (ev: Event) => { const d = ref.current; if (d?.open && !d.contains(ev.target as Node)) d.open = false }
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape' && ref.current) ref.current.open = false }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [])
  return (
    <details className="lang" ref={ref}>
      <summary>
        <svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" />
        </svg>
        <span>{localeInfo().name}</span>
      </summary>
      <div className="lang-menu">
        {LOCALES.map(l => (
          <a key={l.code} href={localeHome(l.code)} hrefLang={l.lang} lang={l.lang}
            aria-current={l.code === locale ? 'true' : undefined} onClick={() => rememberLocale(l.code)}>{l.name}</a>
        ))}
      </div>
    </details>
  )
}
