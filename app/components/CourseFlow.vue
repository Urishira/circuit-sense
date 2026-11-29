<script setup lang="ts">
/**
 * The course drawn as an energy-flow panel: one source (the whole course) fans out into a
 * ribbon per chapter. Ribbon thickness = that chapter's steps; a ribbon turns orange once you
 * have started the chapter, and its port shows how much of it you've done.
 */
import gsap from 'gsap'
import { isLesson } from '~/data/lessons'

const { t } = useLocale()
const { chapters, allLessons } = useCourse()
const { progress } = useProgress()

const H = 440
const W = 360
const totalSteps = computed(() => allLessons.value.reduce((n, l) => n + l.steps.length, 0))
const totalMinutes = computed(() => allLessons.value.reduce((n, l) => n + l.minutes, 0))
const doneSteps = computed(() =>
  allLessons.value.reduce((n, l) => n + Math.min(l.steps.length, (progress.value[l.slug] ?? -1) + 1), 0),
)
const coursePct = computed(() => Math.round((doneSteps.value / Math.max(1, totalSteps.value)) * 100))

const ports = computed(() => {
  const list = chapters.value
  const rowH = H / list.length
  let srcY = H / 2 - 70 // ribbons leave the source stacked in a 140px band
  return list.map((c, i) => {
    const lessons = c.lessons.filter(isLesson)
    const steps = lessons.reduce((n, l) => n + l.steps.length, 0)
    const done = lessons.reduce((n, l) => n + Math.min(l.steps.length, (progress.value[l.slug] ?? -1) + 1), 0)
    const width = Math.max(6, (steps / totalSteps.value) * 140)
    const y0 = srcY + width / 2
    srcY += width
    const y1 = rowH * i + rowH / 2
    const d = `M0 ${y0} C ${W * 0.5} ${y0}, ${W * 0.5} ${y1}, ${W} ${y1}`
    return { c, lessons: lessons.length, steps, done, pct: Math.round((done / steps) * 100), width, d, live: done > 0 }
  })
})

const go = (id: string) => document.getElementById(`ch-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

const root = ref<HTMLElement | null>(null)
let ctx: gsap.Context | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    const ribbons = gsap.utils.toArray<SVGPathElement>('.ribbon')
    ribbons.forEach((p) => {
      const len = p.getTotalLength()
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
    })
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        io.disconnect()
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.from('.source', { x: -30, opacity: 0, duration: 0.7 })
          .to(ribbons, { strokeDashoffset: 0, duration: 1.2, stagger: 0.08, ease: 'power2.inOut' }, 0.2)
          .from('.port', { x: 24, opacity: 0, duration: 0.6, stagger: 0.07 }, 0.6)
          .add(() => ribbons.forEach((p) => p.style.removeProperty('stroke-dasharray')))
      },
      { threshold: 0.3 },
    )
    io.observe(root.value!)
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section ref="root" class="flow-panel panel" :aria-label="t('home.flowTitle')">
    <div class="left">
      <h2 class="instrument title">{{ t('home.flowTitle') }}</h2>
      <div class="source">
        <div class="out">
          <span class="out-label">{{ t('home.flowSource') }}</span>
          <span class="out-value">{{ t('home.stats', { lessons: allLessons.length, steps: totalSteps }) }}</span>
        </div>
        <span class="bolt" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" /></svg>
        </span>
      </div>
      <div class="gauges">
        <div>
          <span class="big">{{ Math.round(totalMinutes / 6) / 10 }}<small>H</small></span>
          <span class="cap">{{ t('home.flowTime') }}</span>
        </div>
        <div>
          <span class="big">{{ coursePct }}<small>%</small></span>
          <span class="cap">{{ t('home.flowDone') }}</span>
        </div>
      </div>
    </div>

    <svg class="ribbons" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
      <defs>
        <!-- user-space gradient: a perfectly straight ribbon has a zero-height box -->
        <linearGradient id="cf-energy" gradientUnits="userSpaceOnUse" x1="0" y1="0" :x2="W" y2="0">
          <stop offset="0" style="stop-color: var(--accent)" />
          <stop offset="1" style="stop-color: var(--accent)" stop-opacity="0.35" />
        </linearGradient>
      </defs>
      <g v-for="p in ports" :key="p.c.id">
        <path :d="p.d" class="ribbon" :class="{ live: p.live }" :style="{ strokeWidth: p.width }" />
        <CircuitFlow :d="p.d" :speed="p.live ? 70 : 26" :spacing="p.live ? 46 : 80" :r="3.2" />
      </g>
    </svg>

    <ol class="ports">
      <li v-for="p in ports" :key="p.c.id" class="port" :class="{ live: p.live }">
        <button @click="go(p.c.id)">
          <span class="bar" aria-hidden="true" />
          <span class="txt">
            <span class="name">{{ p.c.title }}</span>
            <span class="meta">{{ t('home.portMeta', { lessons: p.lessons, pct: p.pct }) }}</span>
          </span>
          <span class="toggle" aria-hidden="true"><span /></span>
        </button>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.flow-panel {
  display: grid;
  grid-template-columns: minmax(230px, 0.8fr) minmax(0, 1fr) minmax(250px, 0.9fr);
  align-items: stretch;
  padding: 28px;
  overflow: hidden;
}
.left {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
}
.title {
  font-size: clamp(30px, 3.2vw, 48px);
}
.source {
  display: flex;
  align-items: stretch;
  margin-right: -28px;
}
.out {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 12px 16px;
  border-radius: 12px 0 0 12px;
  background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--accent) 38%, transparent));
}
.out-label {
  font-family: var(--display);
  font-size: 18px;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.out-value {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--ink-2);
}
.bolt {
  display: grid;
  place-items: center;
  width: 58px;
  border-radius: 12px;
  background: var(--accent);
  color: var(--accent-ink);
  box-shadow: 0 0 32px -6px var(--accent-glow);
}
.gauges {
  display: flex;
  gap: 28px;
}
.gauges > div {
  display: flex;
  flex-direction: column;
}
.big {
  font-family: var(--display);
  font-weight: 300;
  font-size: 40px;
  line-height: 1;
}
.big small {
  font-size: 12px;
  font-weight: 500;
  margin-left: 4px;
  color: var(--muted);
}
.cap {
  margin-top: 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}
.ribbons {
  width: 100%;
  height: 100%;
  min-height: 360px;
  overflow: visible;
}
.ribbon {
  fill: none;
  stroke: var(--wire);
  stroke-opacity: 0.55;
}
.ribbon.live {
  stroke: url(#cf-energy);
  stroke-opacity: 1;
}
.ports {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-rows: repeat(5, 1fr);
}
.port button {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 3px 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 6px 0 6px 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}
.bar {
  align-self: stretch;
  margin: 8px 0;
  border-radius: 2px;
  background: var(--line);
  transition: background 0.3s;
}
.live .bar {
  background: var(--accent);
  box-shadow: 0 0 12px var(--accent-glow);
}
.name {
  display: block;
  font-weight: 650;
  font-size: 14px;
}
.meta {
  display: block;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
}
.toggle {
  width: 46px;
  height: 26px;
  padding: 3px;
  border-radius: 999px;
  background: var(--paper-3);
  border: 1px solid var(--line);
  transition: background 0.3s;
}
.toggle span {
  display: block;
  width: 26px;
  height: 18px;
  border-radius: 999px;
  background: var(--faint);
  transition: transform 0.45s var(--ease-spring), background 0.3s;
}
.live .toggle span {
  transform: translateX(12px);
  background: var(--accent);
  box-shadow: 0 0 10px var(--accent-glow);
}
.port button:hover .name {
  color: var(--accent);
}
.port button:active .toggle span {
  transform: scale(0.9);
}
@media (max-width: 960px) {
  .flow-panel {
    grid-template-columns: 1fr;
    gap: 22px;
  }
  .source {
    margin-right: 0;
  }
  .ribbons {
    display: none;
  }
  .ports {
    grid-template-rows: none;
    gap: 4px;
  }
}
</style>
