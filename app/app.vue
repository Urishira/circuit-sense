<script setup lang="ts">
const drawer = useState('drawer-open', () => false)
const search = useState('search-open', () => false)
const { sync } = useTheme()
const { load } = useProgress()
const { locale, t } = useLocale()

useHead(() => ({
  htmlAttrs: { lang: locale.value },
  meta: [{ name: 'description', content: t('meta.description') }],
}))

function onKey(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    search.value = !search.value
  }
  if (e.key === 'Escape') {
    search.value = false
    drawer.value = false
  }
}

onMounted(() => {
  sync()
  load()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="app">
    <CircuitDefs />
    <AppHeader />
    <LessonDrawer />
    <SearchPalette />
    <NuxtPage />
  </div>
</template>

<style>
.app {
  min-height: 100vh;
}
</style>
