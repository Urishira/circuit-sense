import { ui, type UiKey } from '~/data/ui'

export type Locale = 'en' | 'es'
export const locales: Locale[] = ['en', 'es']

/**
 * Current course language. Stored in a cookie so a server render (nuxt dev / SSR) already
 * matches; static builds render English and switch right after mount (see plugins/locale.client.ts).
 */
export function useLocale() {
  const cookie = useCookie<Locale | null>('cs-lang', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', default: () => null })
  const locale = useState<Locale>('cs-locale', () => (cookie.value === 'es' ? 'es' : 'en'))

  function setLocale(l: Locale) {
    locale.value = l
    cookie.value = l
  }

  /** Inline translation for one-off strings, mostly in scenes: tr('Battery', 'Batería'). */
  const tr = (en: string, es: string) => (locale.value === 'es' ? es : en)

  /** Shared UI strings. `{name}` placeholders are filled from `params`. */
  function t(key: UiKey, params?: Record<string, string | number>) {
    let s: string = ui[locale.value][key] ?? ui.en[key]
    if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v))
    return s
  }

  return { locale, setLocale, tr, t }
}
