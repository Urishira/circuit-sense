<script setup lang="ts">
const drawer = useState('drawer-open', () => false)
const search = useState('search-open', () => false)
const { dark, toggle } = useTheme()
const { locale, setLocale, t } = useLocale()

const scrolled = ref(false)
const onScroll = () => (scrolled.value = window.scrollY > 8)
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header class="header" :class="{ scrolled }">
    <div class="bar">
      <NuxtLink to="/" class="brand" :aria-label="t('header.home')">
        <AppLogo />
        <span class="word">Circuit<b>Sense</b></span>
      </NuxtLink>

      <nav class="nav" :aria-label="t('header.menu')">
        <button class="link" @click="drawer = true">
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          <span class="link-t">{{ t('header.course') }}</span>
        </button>
        <button class="search" @click="search = true">
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2" /><path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          <span class="ph">{{ t('header.search') }}</span>
          <span class="kbd">Ctrl K</span>
        </button>
      </nav>

      <div class="right">
        <div class="lang" role="group" :aria-label="t('header.lang')">
          <span class="thumb" :class="locale" aria-hidden="true" />
          <button :class="{ on: locale === 'en' }" :aria-pressed="locale === 'en'" lang="en" @click="setLocale('en')">EN</button>
          <button :class="{ on: locale === 'es' }" :aria-pressed="locale === 'es'" lang="es" @click="setLocale('es')">ES</button>
        </div>
        <button class="icon-btn" :aria-label="dark ? t('header.light') : t('header.dark')" @click="toggle">
          <Transition name="swap" mode="out-in">
            <svg v-if="!dark" key="moon" viewBox="0 0 24 24" width="17" height="17"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /></svg>
            <svg v-else key="sun" viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          </Transition>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 30;
  padding: 12px 20px 0;
}
.bar {
  max-width: 1440px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  padding: 8px 8px 8px 16px;
  border: 1px solid transparent;
  border-radius: 999px;
  transition: background 0.35s var(--ease-out), border-color 0.35s, box-shadow 0.35s, backdrop-filter 0.35s;
}
/* Liquid-glass bar once the page moves under it */
.scrolled .bar {
  background: var(--glass);
  border-color: var(--glass-border);
  backdrop-filter: blur(20px) saturate(1.6);
  -webkit-backdrop-filter: blur(20px) saturate(1.6);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.1) inset, var(--shadow-hard);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  justify-self: start;
}
.word {
  font-family: var(--display);
  font-weight: 400;
  font-size: 14px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.word b {
  font-weight: 800;
  color: var(--accent);
  margin-left: 0.35em;
}
.nav {
  display: flex;
  align-items: center;
  gap: 6px;
}
.link,
.search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.25s, border-color 0.25s, transform 0.35s var(--ease-spring);
}
.link:hover {
  background: var(--paper-3);
}
.link:active,
.search:active {
  transform: scale(0.96);
}
.search {
  min-width: 260px;
  color: var(--muted);
  border-color: var(--line);
  background: color-mix(in oklab, var(--paper-3) 70%, transparent);
  text-transform: none;
  letter-spacing: 0;
  font-weight: 500;
  font-size: 13px;
}
.search:hover {
  border-color: var(--ink);
  color: var(--ink);
}
.ph {
  flex: 1;
  text-align: left;
}
.right {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-self: end;
}
.lang {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 3px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  backdrop-filter: blur(14px) saturate(1.4);
  -webkit-backdrop-filter: blur(14px) saturate(1.4);
  box-shadow: var(--shadow-btn);
}
.thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc(50% - 3px);
  border-radius: 999px;
  background: var(--ink);
  transition: transform 0.45s var(--ease-spring);
}
.thumb.es {
  transform: translateX(100%);
}
.lang button {
  position: relative;
  z-index: 1;
  width: 38px;
  height: 30px;
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
  border: 0;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.3s;
}
.lang button.on {
  color: var(--paper);
}
.swap-enter-active,
.swap-leave-active {
  transition: transform 0.3s var(--ease-out), opacity 0.2s;
}
.swap-enter-from {
  transform: rotate(-90deg) scale(0.6);
  opacity: 0;
}
.swap-leave-to {
  transform: rotate(90deg) scale(0.6);
  opacity: 0;
}
@media (max-width: 820px) {
  .bar {
    grid-template-columns: auto 1fr auto;
  }
  .search {
    min-width: 0;
  }
  .ph,
  .search .kbd,
  .word {
    display: none;
  }
}
@media (max-width: 480px) {
  .header {
    padding: 8px 10px 0;
  }
  .bar {
    gap: 6px;
    padding: 6px;
  }
  .link {
    padding: 0 10px;
  }
  .link-t {
    display: none;
  }
  .lang button {
    width: 32px;
  }
}
</style>
