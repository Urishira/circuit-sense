<script setup lang="ts">
const drawer = useState('drawer-open', () => false)
const search = useState('search-open', () => false)
const { dark, toggle } = useTheme()
const { locale, setLocale, t } = useLocale()
</script>

<template>
  <header class="header">
    <div class="left">
      <button class="icon-btn" :aria-label="t('header.menu')" @click="drawer = true">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
      </button>
      <NuxtLink to="/" class="brand" :aria-label="t('header.home')">
        <AppLogo />
        <span>Circuit <mark>Sense</mark></span>
      </NuxtLink>
    </div>

    <button class="search" @click="search = true">
      <svg viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2" /><path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
      <span class="ph">{{ t('header.search') }}</span>
      <span class="kbd">Ctrl K</span>
    </button>

    <div class="right">
      <div class="lang" role="group" :aria-label="t('header.lang')">
        <button :class="{ on: locale === 'en' }" :aria-pressed="locale === 'en'" lang="en" @click="setLocale('en')">EN</button>
        <button :class="{ on: locale === 'es' }" :aria-pressed="locale === 'es'" lang="es" @click="setLocale('es')">ES</button>
      </div>
      <button class="icon-btn" :aria-label="dark ? t('header.light') : t('header.dark')" @click="toggle">
        <svg v-if="!dark" viewBox="0 0 24 24" width="17" height="17"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /></svg>
        <svg v-else viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 20px;
  background: color-mix(in oklab, var(--paper) 88%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1.5px solid var(--line-soft);
}
.left,
.right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  font-size: 17px;
  text-decoration: none;
  letter-spacing: -0.02em;
}
mark {
  background: linear-gradient(transparent 50%, var(--pcb) 50%);
  color: inherit;
  padding: 0 2px;
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 1 340px;
  padding: 7px 12px;
  border: 1.5px solid var(--line);
  border-radius: var(--r);
  background: var(--paper-3);
  color: var(--muted);
  cursor: pointer;
  transition: border-color 0.2s;
}
.search:hover {
  border-color: var(--ink);
}
.ph {
  flex: 1;
  text-align: left;
  font-size: 13px;
}
.lang {
  display: flex;
  padding: 2px;
  border: 1.5px solid var(--line);
  border-radius: var(--r);
  background: var(--paper-3);
}
.lang button {
  padding: 4px 8px;
  font: inherit;
  font-size: 12px;
  font-weight: 800;
  border: 0;
  border-radius: calc(var(--r) - 3px);
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}
.lang button.on {
  background: var(--ink);
  color: var(--paper);
}
@media (max-width: 640px) {
  .ph,
  .search .kbd,
  .brand span {
    display: none;
  }
  .search {
    flex: 0 0 auto;
  }
}
</style>
