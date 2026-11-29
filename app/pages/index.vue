<script setup lang="ts">
import gsap from 'gsap'
import { isLesson } from '~/data/lessons'

const { t } = useLocale()
const { chapters, allLessons } = useCourse()
useHead(() => ({ title: t('meta.homeTitle') }))

/** The headline is set as two lines, split on "|". */
const lines = computed(() => t('home.headline').split('|'))

const { progress } = useProgress()
const root = ref<HTMLElement | null>(null)
const powered = ref(false)

const resume = computed(() => {
  const started = allLessons.value.filter((l) => progress.value[l.slug] !== undefined)
  const unfinished = started.find((l) => (progress.value[l.slug] ?? 0) < l.steps.length - 1)
  if (unfinished) return { lesson: unfinished, step: (progress.value[unfinished.slug] ?? 0) + 1 }
  return null
})

const done = (slug: string, steps: number) => (progress.value[slug] ?? -1) >= steps - 1
const chapterPct = (c: (typeof chapters.value)[number]) => {
  const ls = c.lessons.filter(isLesson)
  const total = ls.reduce((n, l) => n + l.steps.length, 0)
  const got = ls.reduce((n, l) => n + Math.min(l.steps.length, (progress.value[l.slug] ?? -1) + 1), 0)
  return Math.round((got / Math.max(1, total)) * 100)
}

const scrollToFlow = () => document.getElementById('course')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

let ctx: gsap.Context | undefined
onMounted(() => {
  // the bulb lights itself once, so the drawing shows what the switch does
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  setTimeout(() => (powered.value = true), reduce ? 0 : 1600)
  if (reduce) return
  ctx = gsap.context(() => {
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero h1 .line', { yPercent: 70, opacity: 0, rotateX: -40, stagger: 0.12, duration: 1.2 })
      .from('.hero .lede, .hero .cta, .hero .power', { y: 24, opacity: 0, stagger: 0.08, duration: 0.9 }, '-=0.8')

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          io.unobserve(e.target)
          gsap.from(e.target.querySelectorAll('.reveal'), { y: 28, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out' })
        }),
      { threshold: 0.15 },
    )
    root.value!.querySelectorAll('.chapter, .foot').forEach((el) => io.observe(el))
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <main ref="root" class="home">
    <section class="hero">
      <ClientOnly><HeroArt :powered="powered" /></ClientOnly>
      <div class="copy">
        <h1 :aria-label="lines.join(' ')">
          <span v-for="(l, i) in lines" :key="i" class="line" aria-hidden="true">{{ l }}</span>
        </h1>
        <p class="lede">{{ t('home.lede') }}</p>
        <div class="cta">
          <NuxtLink v-if="resume" class="btn primary" :to="`/learn/${resume.lesson.slug}/${resume.step}`">
            {{ t('home.continue', { title: resume.lesson.title }) }}
          </NuxtLink>
          <NuxtLink v-else class="btn primary" to="/learn/atoms/1">{{ t('home.start') }}</NuxtLink>
          <button class="btn" @click="scrollToFlow">{{ t('home.browse') }}</button>
        </div>
        <div class="power">
          <span class="p-label">{{ t('home.power') }}</span>
          <button class="knob" :class="{ on: powered }" :aria-pressed="powered" :aria-label="t('home.power')" @click="powered = !powered">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3v8M6.3 6.8a8 8 0 1 0 11.4 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
          </button>
          <span class="p-state"><b :class="{ lit: powered }">{{ t('home.on') }}</b> <b :class="{ lit: !powered }">{{ t('home.off') }}</b></span>
        </div>
        <p class="p-hint">{{ t('home.powerHint') }}</p>
      </div>
    </section>

    <div id="course" class="course">
      <CourseFlow />

      <section class="chapters">
        <article v-for="c in chapters" :id="`ch-${c.id}`" :key="c.id" class="chapter panel">
          <header class="reveal">
            <span class="num">{{ c.id }}</span>
            <div class="head-txt">
              <h2 class="instrument">{{ c.title }}</h2>
              <p>{{ c.blurb }}</p>
            </div>
            <span class="pct" :style="{ '--p': chapterPct(c) }"><span>{{ chapterPct(c) }}%</span></span>
          </header>
          <ol>
            <li v-for="l in c.lessons" :key="l.slug" class="reveal">
              <NuxtLink v-if="isLesson(l)" :to="`/learn/${l.slug}/1`" class="lesson-card">
                <span class="state" :class="{ done: done(l.slug, l.steps.length), started: progress[l.slug] !== undefined }" />
                <span class="t">{{ l.title }}</span>
                <span class="meta">{{ t('home.meta', { minutes: l.minutes, steps: l.steps.length, level: t(`level.${l.level}`) }) }}</span>
                <span class="d">{{ l.summary }}</span>
                <span class="go" aria-hidden="true">→</span>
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
    </div>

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
  margin: 34px 0 0;
  font-size: 17px;
  line-height: 1.6;
  color: var(--ink-2);
  padding: 6px 14px;
  border-radius: 14px;
  background: color-mix(in oklab, var(--paper) 72%, transparent);
  backdrop-filter: blur(6px);
}
.cta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 26px;
}
.cta .btn {
  font-size: 15px;
  padding: 0.85em 1.4em;
}
.power {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 34px;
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
.p-hint {
  margin: 10px 0 0;
  padding: 3px 10px;
  border-radius: 8px;
  font-size: 12.5px;
  color: var(--muted);
  background: color-mix(in oklab, var(--paper) 72%, transparent);
  backdrop-filter: blur(6px);
}

/* ── course: flow panel + chapters ── */
.course {
  max-width: 1320px;
  margin: 0 auto;
  padding: 40px 20px 0;
  scroll-margin-top: 80px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.chapters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.chapter {
  padding: 22px;
  scroll-margin-top: 90px;
}
.chapter:first-child {
  grid-column: 1 / -1;
}
.chapter:first-child ol {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}
.chapter header {
  display: flex;
  gap: 16px;
  align-items: center;
  margin-bottom: 16px;
}
.num {
  display: grid;
  place-items: center;
  flex: none;
  width: 48px;
  height: 48px;
  font-family: var(--display);
  font-weight: 800;
  font-size: 16px;
  border-radius: 14px;
  background: var(--ink);
  color: var(--paper);
}
.head-txt {
  flex: 1;
  min-width: 0;
}
.head-txt h2 {
  font-size: 24px;
}
.head-txt p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--muted);
}
/* chapter progress ring, like the charging gauge */
.pct {
  --p: 0;
  flex: none;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: conic-gradient(var(--accent) calc(var(--p) * 1%), var(--line-soft) 0);
}
.pct span {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--card);
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 700;
}
:global(html.dark .home .pct span) {
  background: #16181b;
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
  position: relative;
  display: grid;
  grid-template-columns: 14px 1fr auto;
  column-gap: 12px;
  row-gap: 3px;
  height: 100%;
  padding: 13px 16px;
  border: 1px solid var(--line-soft);
  border-radius: 16px;
  background: var(--paper-3);
  text-decoration: none;
  transition: border-color 0.25s, transform 0.4s var(--ease-spring), box-shadow 0.3s, background 0.25s;
}
:global(html.dark .home .lesson-card) {
  background: #1b1d21;
}
a.lesson-card:hover {
  border-color: var(--ink);
  transform: translateY(-2px);
  box-shadow: var(--shadow-hard);
}
a.lesson-card:active {
  transform: scale(0.985);
}
.state {
  grid-row: 1 / span 3;
  margin-top: 5px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1.5px solid var(--faint);
}
.state.started {
  border-color: var(--accent);
  background: linear-gradient(90deg, var(--accent) 50%, transparent 50%);
}
.state.done {
  border-color: var(--accent);
  background: var(--accent);
  box-shadow: 0 0 10px var(--accent-glow);
}
.t {
  grid-column: 2;
  font-weight: 650;
  font-size: 15px;
}
.meta {
  grid-column: 2;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
}
.d {
  grid-column: 2;
  font-size: 13px;
  color: var(--ink-2);
  line-height: 1.5;
}
.go {
  grid-column: 3;
  grid-row: 1;
  color: var(--faint);
  transition: transform 0.35s var(--ease-spring), color 0.25s;
}
a.lesson-card:hover .go {
  color: var(--accent);
  transform: translateX(4px);
}
.soon {
  opacity: 0.6;
  border-style: dashed;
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

@media (max-width: 900px) {
  .chapters {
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
}
</style>
