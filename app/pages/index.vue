<script setup lang="ts">
import gsap from 'gsap'
import { isLesson } from '~/data/lessons'

const { t } = useLocale()
const { chapters, allLessons } = useCourse()
useHead(() => ({ title: t('meta.homeTitle') }))

/** Headline words; the one wrapped in *stars* gets the highlighter. */
const headline = computed(() =>
  t('home.headline')
    .split(' ')
    .map((w) => {
      const m = w.match(/^\*(.+)\*(.*)$/)
      return m ? { mark: m[1]!, rest: m[2]! } : { text: w }
    }),
)

const { progress } = useProgress()
const root = ref<HTMLElement | null>(null)
const lit = ref(0)
const speed = ref(0)

const totalSteps = computed(() => allLessons.value.reduce((n, l) => n + l.steps.length, 0))
const resume = computed(() => {
  const started = allLessons.value.filter((l) => progress.value[l.slug] !== undefined)
  const unfinished = started.find((l) => (progress.value[l.slug] ?? 0) < l.steps.length - 1)
  if (unfinished) return { lesson: unfinished, step: (progress.value[unfinished.slug] ?? 0) + 1 }
  return null
})

const LOOP = 'M120 70 H480 V250 H120 Z'

let ctx: gsap.Context | undefined
onMounted(() => {
  ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.from('.hero h1 .w', { y: 40, opacity: 0, rotate: 4, stagger: 0.07, duration: 0.8 })
      .from('.hero .lede, .hero .cta', { y: 16, opacity: 0, stagger: 0.1, duration: 0.6 }, '-=0.4')
      .fromTo('.hero-art .wire path', { strokeDasharray: 1400, strokeDashoffset: 1400 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.2)
      .from('.hero-art .part', { scale: 0, transformOrigin: 'center', stagger: 0.12, duration: 0.6, ease: 'back.out(2.2)' }, 0.7)
      .to(speed, { value: 120, duration: 1.2 }, 1.4)
      .to(lit, { value: 1, duration: 0.8 }, 1.6)
    gsap.from('.chapter', {
      y: 30,
      opacity: 0,
      stagger: 0.12,
      duration: 0.7,
      delay: 0.5,
      ease: 'power3.out',
    })
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())

const done = (slug: string, steps: number) => (progress.value[slug] ?? -1) >= steps - 1
</script>

<template>
  <main ref="root" class="home">
    <section class="hero">
      <div class="copy">
        <span class="eyebrow">{{ t('home.eyebrow') }}</span>
        <!-- words are spaced with margin: Vue drops whitespace-only text between elements -->
        <h1>
          <span v-for="(w, i) in headline" :key="i" class="w"><template v-if="w.mark"><mark>{{ w.mark }}</mark>{{ w.rest }}</template><template v-else>{{ w.text }}</template></span>
        </h1>
        <p class="lede">{{ t('home.lede') }}</p>
        <div class="cta">
          <NuxtLink v-if="resume" class="btn primary" :to="`/learn/${resume.lesson.slug}/${resume.step}`">
            {{ t('home.continue', { title: resume.lesson.title }) }}
          </NuxtLink>
          <NuxtLink v-else class="btn primary" to="/learn/atoms/1">{{ t('home.start') }}</NuxtLink>
          <span class="stats">{{ t('home.stats', { lessons: allLessons.length, steps: totalSteps }) }}</span>
        </div>
      </div>

      <div class="hero-art panel" aria-hidden="true">
        <svg viewBox="40 0 520 320" class="scene-svg">
          <CircuitWire :d="LOOP" />
          <CircuitFlow :d="LOOP" :speed="speed" :spacing="28" :visible="speed > 1" />
          <g class="part"><CircuitBattery :x="120" :y="160" :volts="5" /></g>
          <g class="part"><CircuitResistor :x="300" :y="70" :ohms="220" /></g>
          <g class="part"><CircuitLed :x="480" :y="160" :rotate="90" color="#3e9a4a" :brightness="lit" /></g>
          <g class="part"><CircuitPill :x="300" :y="290" text="5 V · 220 Ω · 14 mA" tone="amber" :size="12" /></g>
        </svg>
      </div>
    </section>

    <section class="chapters">
      <article v-for="c in chapters" :key="c.id" class="chapter">
        <header>
          <span class="num">{{ c.id }}</span>
          <div>
            <h2>{{ c.title }}</h2>
            <p>{{ c.blurb }}</p>
          </div>
        </header>
        <ol>
          <li v-for="l in c.lessons" :key="l.slug">
            <NuxtLink v-if="isLesson(l)" :to="`/learn/${l.slug}/1`" class="lesson-card">
              <span class="state" :class="{ done: done(l.slug, l.steps.length), started: progress[l.slug] !== undefined }" />
              <span class="t">{{ l.title }}</span>
              <span class="d">{{ l.summary }}</span>
              <span class="meta">{{ t('home.meta', { minutes: l.minutes, steps: l.steps.length, level: t(`level.${l.level}`) }) }}</span>
            </NuxtLink>
            <div v-else class="lesson-card soon">
              <span class="state" />
              <span class="t">{{ l.title }}</span>
              <span class="meta">{{ t('home.soon') }}</span>
            </div>
          </li>
        </ol>
      </article>
    </section>

    <footer class="foot">{{ t('home.footer') }}</footer>
  </main>
</template>

<style scoped>
.home {
  max-width: 1240px;
  margin: 0 auto;
  padding: 28px 20px 60px;
}
.hero {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 32px;
  align-items: center;
  min-height: 62vh;
}
h1 {
  font-size: clamp(34px, 5.2vw, 64px);
  line-height: 1.02;
  letter-spacing: -0.045em;
  margin: 14px 0 18px;
}
.w {
  display: inline-block;
  margin-right: 0.24em;
}
mark {
  background: linear-gradient(transparent 58%, var(--amber) 58%);
  color: inherit;
}
.lede {
  font-size: 15.5px;
  color: var(--muted);
  max-width: 52ch;
  line-height: 1.7;
}
.cta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 22px;
}
.cta .btn {
  font-size: 15px;
  padding: 0.75em 1.2em;
}
.stats {
  font-size: 12px;
  color: var(--muted);
}
.hero-art {
  padding: 18px;
  background-color: var(--scene-bg);
  background-image: radial-gradient(var(--scene-dot) 1.6px, transparent 1.8px);
  background-size: 20px 20px;
  border-color: var(--ink);
  box-shadow: var(--shadow-hard);
}
.chapters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-top: 40px;
}
.chapter {
  padding: 18px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-lg);
  background: var(--card);
  box-shadow: var(--shadow-soft);
}
.chapter header {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  margin-bottom: 12px;
}
.num {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  font-weight: 800;
  border: 1.5px solid var(--ink);
  border-radius: 10px;
  background: var(--copper-soft);
  box-shadow: var(--shadow-btn);
}
h2 {
  font-size: 19px;
}
.chapter header p {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--muted);
}
ol {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.lesson-card {
  display: grid;
  grid-template-columns: 16px 1fr;
  column-gap: 12px;
  row-gap: 2px;
  padding: 10px 12px;
  border: 1.5px solid var(--line-soft);
  border-radius: var(--r);
  background: var(--paper-3);
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
}
a.lesson-card:hover {
  border-color: var(--ink);
  transform: translate(-1px, -2px);
  box-shadow: var(--shadow-btn);
}
.lesson-card > :not(.state) {
  grid-column: 2;
}
.state {
  grid-row: 1 / span 3;
  margin-top: 4px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1.5px solid var(--line);
}
.state.started {
  border-color: var(--ink);
  background: linear-gradient(90deg, var(--amber) 50%, var(--paper-3) 50%);
}
.state.done {
  border-color: var(--ink);
  background: var(--v-high);
}
.t {
  font-weight: 800;
}
.d {
  font-size: 12.5px;
  color: var(--muted);
}
.meta {
  font-size: 11px;
  color: var(--faint);
}
.soon {
  opacity: 0.6;
  border-style: dashed;
}
.foot {
  margin-top: 40px;
  font-size: 12px;
  color: var(--faint);
  text-align: center;
}
@media (max-width: 900px) {
  .hero,
  .chapters {
    grid-template-columns: 1fr;
  }
  .hero {
    min-height: auto;
  }
}
</style>
