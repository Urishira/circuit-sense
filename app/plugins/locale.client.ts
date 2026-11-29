import type { Locale } from '~/composables/useLocale'

/**
 * Static builds are prerendered in English. Once the app is mounted, switch to the saved
 * language, or to Spanish on a first visit from a Spanish-language browser.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    const { locale, setLocale } = useLocale()
    const saved = useCookie<Locale | null>('cs-lang').value
    const want: Locale = saved === 'es' || saved === 'en' ? saved : navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en'
    if (want !== locale.value || !saved) setLocale(want)
  })
})
