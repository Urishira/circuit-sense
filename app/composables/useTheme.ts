/** Light "paper space" or dark "night lab". The choice is saved in localStorage (see nuxt.config head script). */
export function useTheme() {
  const dark = useState('cs-dark', () => false)

  function sync() {
    if (import.meta.client) dark.value = document.documentElement.classList.contains('dark')
  }

  function toggle() {
    dark.value = !dark.value
    document.documentElement.classList.toggle('dark', dark.value)
    localStorage.setItem('cs-theme', dark.value ? 'dark' : 'light')
  }

  return { dark, sync, toggle }
}
