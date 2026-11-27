/** Remembers the furthest step reached in each lesson (localStorage, client only). */
export function useProgress() {
  const progress = useState<Record<string, number>>('cs-progress', () => ({}))
  const loaded = useState('cs-progress-loaded', () => false)

  function load() {
    if (loaded.value || !import.meta.client) return
    try {
      progress.value = JSON.parse(localStorage.getItem('cs-progress') || '{}')
    } catch {
      progress.value = {}
    }
    loaded.value = true
  }

  function mark(slug: string, step: number) {
    load()
    if ((progress.value[slug] ?? 0) >= step) return
    progress.value = { ...progress.value, [slug]: step }
    if (import.meta.client) localStorage.setItem('cs-progress', JSON.stringify(progress.value))
  }

  return { progress, load, mark }
}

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
