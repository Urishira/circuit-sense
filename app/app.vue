<script setup lang="ts">
const { sync } = useTheme()
const { locale, t } = useLocale()

useHead(() => ({
  htmlAttrs: { lang: locale.value },
  meta: [{ name: 'description', content: t('meta.description') }],
}))

onMounted(sync)
</script>

<template>
  <div class="app">
    <CircuitDefs />
    <AppHeader />
    <NuxtPage />
  </div>
</template>

<style>
.app {
  min-height: 100vh;
}
html {
  scroll-behavior: smooth;
}
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
</style>
