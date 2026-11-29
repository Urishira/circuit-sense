<script setup lang="ts">
import { scenes } from '~/scenes'

// Keep the page (and its scene) mounted while moving between steps of one lesson,
// so GSAP can animate from the previous step's state to the next one.
definePageMeta({ key: (route) => String(route.params.lesson) })

const route = useRoute()
const { resetKey } = useSim()
const { mark } = useProgress()
const { t } = useLocale()
const { findLesson, nextLesson } = useCourse()

const found = computed(() => findLesson(String(route.params.lesson)))
if (!found.value) throw createError({ statusCode: 404, statusMessage: t('lesson.notFound'), fatal: true })

const lesson = computed(() => found.value!.lesson)
const index = computed(() => {
  const n = Number(route.params.step) - 1
  return Number.isFinite(n) ? Math.min(Math.max(0, n), lesson.value.steps.length - 1) : 0
})
const step = computed(() => lesson.value.steps[index.value]!)
const total = computed(() => lesson.value.steps.length)
const isLast = computed(() => index.value === total.value - 1)
const upNext = computed(() => nextLesson(lesson.value.slug))

const sceneComp = computed(() => {
  const loader = scenes[lesson.value.scene]
  return loader ? defineAsyncComponent(loader) : null
})

useHead(() => ({ title: `${step.value.title} · ${lesson.value.title} · Circuit Sense` }))

const go = (i: number) => navigateTo(`/learn/${lesson.value.slug}/${i + 1}`)

function next() {
  if (!isLast.value) return go(index.value + 1)
  return navigateTo(upNext.value ? `/learn/${upNext.value.slug}/1` : '/')
}
function back() {
  if (index.value > 0) go(index.value - 1)
}

function onKey(e: KeyboardEvent) {
  const t = e.target as HTMLElement
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
  if (e.key === 'ArrowRight') next()
  if (e.key === 'ArrowLeft') back()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  mark(lesson.value.slug, index.value)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch(index, (i) => mark(lesson.value.slug, i))
</script>

<template>
  <main class="lesson-page">
    <header class="lesson-head">
      <div>
        <p class="crumbs">
          <NuxtLink to="/">{{ found!.chapter.id }}. {{ found!.chapter.title }}</NuxtLink>
          <span>/</span> {{ t('lesson.crumb', { n: found!.index + 1, count: found!.count }) }}
        </p>
        <h1 class="instrument">{{ lesson.title }}</h1>
        <p class="summary">{{ lesson.summary }}</p>
      </div>
      <div class="chips">
        <span class="chip amber">⏱ {{ t('lesson.minutes', { n: lesson.minutes }) }}</span>
        <span class="chip green">▮▮▯ {{ t(`level.${lesson.level}`) }}</span>
        <span class="chip lilac">☰ {{ t('lesson.steps', { n: total }) }}</span>
      </div>
    </header>

    <div class="grid">
      <div class="scene-col">
        <ClientOnly>
          <component :is="sceneComp" v-if="sceneComp" :key="lesson.slug + resetKey" :state="step.state" :step="index" />
          <template #fallback>
            <div class="scene-skeleton panel">{{ t('lesson.loading') }}</div>
          </template>
        </ClientOnly>
      </div>

      <div class="text-col">
        <LessonStepper :labels="lesson.steps.map((s) => s.short)" :current="index" :slug="lesson.slug" />
        <StepCard :step="step" :index="index" :total="total" />
        <LearnList :items="lesson.learn" :current="index" />
      </div>
    </div>

    <nav class="pager" :aria-label="t('lesson.nav')">
      <button class="btn" :disabled="index === 0" @click="back">{{ t('lesson.back') }}</button>
      <button class="btn primary next" @click="next">
        <span v-if="!isLast">{{ t('lesson.next', { short: lesson.steps[index + 1]!.short }) }}</span>
        <span v-else-if="upNext">{{ t('lesson.nextLesson', { title: upNext.title }) }}</span>
        <span v-else>{{ t('lesson.finish') }}</span>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  </main>
</template>

<style scoped>
.lesson-page {
  max-width: 1480px;
  margin: 0 auto;
  padding: 26px 20px 130px;
}
.lesson-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}
.crumbs {
  margin: 0;
  display: flex;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}
.crumbs a {
  text-decoration: none;
  transition: color 0.2s;
}
.crumbs a:hover {
  color: var(--accent);
}
h1 {
  margin: 10px 0 8px;
  font-size: clamp(28px, 3.6vw, 52px);
}
.summary {
  margin: 0;
  max-width: 70ch;
  color: var(--ink-2);
  font-size: 15px;
}
.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(370px, 1fr);
  gap: 18px;
  align-items: start;
}
.scene-col {
  position: sticky;
  top: 84px;
}
.text-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.scene-skeleton {
  aspect-ratio: 800 / 520;
  display: grid;
  place-items: center;
  color: var(--muted);
}
@media (max-width: 1100px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .scene-col {
    position: static;
  }
}
/* floating liquid-glass pager */
.pager {
  position: fixed;
  left: 50%;
  bottom: 18px;
  z-index: 20;
  display: flex;
  gap: 8px;
  width: min(640px, calc(100% - 24px));
  padding: 8px;
  transform: translateX(-50%);
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  backdrop-filter: blur(22px) saturate(1.6);
  -webkit-backdrop-filter: blur(22px) saturate(1.6);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.12) inset, var(--shadow-hard);
}
.next {
  flex: 1;
  justify-content: space-between;
  min-width: 0;
}
.next span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
}
/* side by side: float the pager over the text column, never over the scene controls */
@media (min-width: 1101px) {
  .pager {
    left: auto;
    right: max(20px, calc((100vw - 1480px) / 2 + 20px));
    transform: none;
    width: max(370px, calc((min(100vw, 1480px) - 58px) / 2.5));
  }
}
</style>
