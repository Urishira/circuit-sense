<script setup lang="ts">
import gsap from 'gsap'

const { t } = useLocale()
useHead(() => ({ title: t('meta.homeTitle') }))

/** The headline is set as two lines, split on "|". */
const lines = computed(() => t('home.headline').split('|'))

const features = ['live', 'steps', 'bilingual'] as const
const chapters = ['01', '02', '03', '04', '05'] as const

const root = ref<HTMLElement | null>(null)
const powered = ref(false)

let ctx: gsap.Context | undefined
onMounted(() => {
  // the bulb lights itself once, so the drawing shows what the switch does
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  setTimeout(() => (powered.value = true), reduce ? 0 : 1600)
  if (reduce) return
  ctx = gsap.context(() => {
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero .badge', { y: 16, opacity: 0, duration: 0.8 })
      .from('.hero h1 .line', { yPercent: 70, opacity: 0, rotateX: -40, stagger: 0.12, duration: 1.2 }, '-=0.6')
      .from('.hero .lede, .hero .waitlist, .hero .power', { y: 24, opacity: 0, stagger: 0.08, duration: 0.9 }, '-=0.8')

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          io.unobserve(e.target)
          gsap.from(e.target.querySelectorAll('.reveal'), { y: 28, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out' })
        }),
      { threshold: 0.15 },
    )
    root.value!.querySelectorAll('.section, .foot').forEach((el) => io.observe(el))
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <main ref="root" class="home">
    <section class="hero">
      <ClientOnly><HeroArt :powered="powered" /></ClientOnly>
      <div class="copy">
        <p class="badge"><span class="pulse" aria-hidden="true" />{{ t('home.badge') }}</p>
        <h1 :aria-label="lines.join(' ')">
          <span v-for="(l, i) in lines" :key="i" class="line" aria-hidden="true">{{ l }}</span>
        </h1>
        <p class="lede">{{ t('home.lede') }}</p>
        <WaitlistForm source="hero" />
        <div class="power">
          <span class="p-label">{{ t('home.power') }}</span>
          <button class="knob" :class="{ on: powered }" :aria-pressed="powered" :aria-label="t('home.power')" @click="powered = !powered">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3v8M6.3 6.8a8 8 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
          </button>
          <span class="p-state"><b :class="{ lit: powered }">{{ t('home.on') }}</b> <b :class="{ lit: !powered }">{{ t('home.off') }}</b></span>
        </div>
      </div>
    </section>

    <section class="section features" :aria-label="t('home.featuresLabel')">
      <article v-for="(f, i) in features" :key="f" class="feature panel reveal">
        <span class="f-icon" aria-hidden="true">
          <svg v-if="i === 0" viewBox="0 0 32 32"><circle cx="9" cy="16" r="4" /><path d="M13 16h6M23 10v12M27 13v6" /><path d="M5 26h22" class="hot" /></svg>
          <svg v-else-if="i === 1" viewBox="0 0 32 32"><path d="M5 25h6v-6h6v-6h6V7h4" /><circle cx="27" cy="7" r="2.5" class="hot-fill" /></svg>
          <svg v-else viewBox="0 0 32 32"><rect x="4" y="7" width="14" height="11" rx="3" /><rect x="14" y="14" width="14" height="11" rx="3" class="hot" /><path d="M8 12.5h6M18 19.5h6" /></svg>
        </span>
        <h2 class="instrument">{{ t(`feature.${f}.title`) }}</h2>
        <p>{{ t(`feature.${f}.body`) }}</p>
      </article>
    </section>

    <section class="section outline panel">
      <header class="reveal">
        <p class="eyebrow">{{ t('outline.eyebrow') }}</p>
        <h2 class="instrument">{{ t('outline.title') }}</h2>
      </header>
      <ol>
        <li v-for="c in chapters" :key="c" class="reveal">
          <span class="num">{{ c }}</span>
          <span class="c-t">{{ t(`chapter.${c}.title`) }}</span>
          <span class="c-d">{{ t(`chapter.${c}.blurb`) }}</span>
        </li>
      </ol>
    </section>

    <section id="join" class="section join panel">
      <h2 class="instrument reveal">{{ t('join.title') }}</h2>
      <p class="reveal">{{ t('join.body') }}</p>
      <div class="reveal"><WaitlistForm source="footer" /></div>
    </section>

    <footer class="foot">
      <p class="wordmark reveal" aria-hidden="true">Circuit Sense</p>
      <p class="reveal">{{ t('home.footer') }}</p>
    </footer>
  </main>
</template>

<style scoped>
.home {
  overflow-x: clip;
}

/* ── hero: the poster ── */
.hero {
  position: relative;
  display: grid;
  place-items: center;
  min-height: min(880px, calc(100svh - 70px));
  margin-top: -62px; /* run under the transparent header */
  padding: 110px 20px 70px;
  isolation: isolate;
}
.copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 1100px;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 22px;
  padding: 7px 14px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  backdrop-filter: blur(14px) saturate(1.4);
  -webkit-backdrop-filter: blur(14px) saturate(1.4);
  box-shadow: var(--shadow-btn);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 0 var(--accent-glow);
  animation: pulse 2s infinite;
}
@keyframes pulse {
  70% {
    box-shadow: 0 0 0 9px transparent;
  }
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
}
h1 {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: var(--display);
  font-weight: 900;
  font-size: clamp(34px, 8.4vw, 128px);
  line-height: 0.98;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  perspective: 600px;
}
/* extruded letters: paper face, ink outline, a stacked block underneath */
.line {
  display: block;
  color: var(--paper-3);
  -webkit-text-stroke: max(1.5px, 0.022em) var(--ink);
  paint-order: stroke fill;
  --x: var(--ink);
  text-shadow:
    0 1px 0 var(--x), 0 2px 0 var(--x), 0 3px 0 var(--x), 0 4px 0 var(--x), 0 5px 0 var(--x), 0 6px 0 var(--x),
    0 7px 0 var(--x), 0 8px 0 var(--x), 0 9px 0 var(--x), 0 10px 0 var(--x), 0 11px 0 var(--x), 0 12px 0 var(--x);
}
:global(html.dark .home .line) {
  color: var(--ink);
  -webkit-text-stroke-color: #050506;
  --x: var(--accent);
  text-shadow:
    0 1px 0 #050506, 0 2px 0 var(--x), 0 3px 0 var(--x), 0 4px 0 var(--x), 0 5px 0 var(--x), 0 6px 0 var(--x),
    0 7px 0 #c9440f, 0 8px 0 #c9440f, 0 9px 0 #a6370b, 0 10px 0 #a6370b, 0 11px 0 #7d2a08, 0 12px 0 #7d2a08,
    0 24px 50px rgba(255, 91, 31, 0.35);
}
.lede {
  max-width: 54ch;
  margin: 34px 0 26px;
  font-size: 17px;
  line-height: 1.6;
  color: var(--ink-2);
  padding: 6px 14px;
  border-radius: 14px;
  background: color-mix(in oklab, var(--paper) 72%, transparent);
  backdrop-filter: blur(6px);
}
.power {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 22px;
  padding: 8px 18px 8px 20px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background: var(--glass);
  backdrop-filter: blur(16px) saturate(1.5);
  -webkit-backdrop-filter: blur(16px) saturate(1.5);
  box-shadow: var(--shadow-btn);
}
.p-label,
.p-state {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.p-state b {
  font-weight: 700;
  color: var(--faint);
  transition: color 0.3s;
}
.p-state b.lit {
  color: var(--ink);
}
.knob {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: radial-gradient(circle at 50% 35%, var(--paper-3), var(--paper-2));
  color: var(--muted);
  cursor: pointer;
  box-shadow: 0 0 0 5px color-mix(in oklab, var(--line) 45%, transparent), var(--shadow-btn);
  transition: color 0.3s, box-shadow 0.4s, transform 0.35s var(--ease-spring);
}
.knob:hover {
  transform: scale(1.05);
}
.knob:active {
  transform: scale(0.92);
}
.knob.on {
  color: var(--accent);
  box-shadow: 0 0 0 5px color-mix(in oklab, var(--accent) 30%, transparent), 0 0 34px -4px var(--accent-glow);
}

/* ── sections ── */
.section {
  max-width: 1320px;
  margin: 18px auto 0;
  padding-left: 20px;
  padding-right: 20px;
}
.section.panel {
  width: calc(100% - 40px);
  padding: 34px;
}
.features {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-top: 40px;
}
.feature {
  padding: 26px;
}
.f-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 18px;
  border-radius: 14px;
  background: var(--ink);
  color: var(--paper);
}
.f-icon svg {
  width: 30px;
  height: 30px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.f-icon .hot {
  stroke: var(--accent);
}
.f-icon .hot-fill {
  fill: var(--accent);
  stroke: none;
}
.feature h2 {
  font-size: 22px;
}
.feature p {
  margin: 10px 0 0;
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--ink-2);
}

.outline header {
  margin-bottom: 22px;
}
.outline h2,
.join h2 {
  font-size: clamp(24px, 3.4vw, 36px);
}
.outline ol {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}
.outline li {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  border: 1px solid var(--line-soft);
  border-radius: 16px;
  background: var(--paper-3);
}
:global(html.dark .home .outline li) {
  background: #1b1d21;
}
.num {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-bottom: 6px;
  font-family: var(--display);
  font-weight: 800;
  font-size: 14px;
  border-radius: 12px;
  background: var(--ink);
  color: var(--paper);
}
.c-t {
  font-weight: 650;
  font-size: 15px;
}
.c-d {
  font-size: 13px;
  line-height: 1.5;
  color: var(--muted);
}

.join {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-top: 48px !important;
  padding-bottom: 40px !important;
  scroll-margin-top: 90px;
}
.join > p {
  max-width: 48ch;
  margin: 12px 0 24px;
  color: var(--ink-2);
  line-height: 1.6;
}
.join > div {
  display: flex;
  justify-content: center;
  width: 100%;
}

/* ── footer: the name returns at full width ── */
.foot {
  max-width: 1320px;
  margin: 90px auto 0;
  padding: 0 20px 40px;
  text-align: center;
}
.wordmark {
  margin: 0;
  font-family: var(--display);
  font-weight: 900;
  font-size: clamp(36px, 9.6vw, 150px);
  line-height: 1;
  letter-spacing: -0.03em;
  text-transform: uppercase;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 1.5px var(--line);
}
.foot p:last-child {
  margin: 18px 0 0;
  font-size: 13px;
  color: var(--muted);
}

@media (max-width: 1000px) {
  .outline ol {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .features {
    grid-template-columns: 1fr;
  }
  .hero {
    min-height: auto;
    padding-top: 120px;
  }
}
@media (max-width: 520px) {
  .lede {
    font-size: 15px;
  }
  .power {
    gap: 10px;
    padding: 6px 14px;
  }
  .section.panel {
    padding: 24px;
  }
  .outline ol {
    grid-template-columns: 1fr;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pulse {
    animation: none;
  }
}
</style>
