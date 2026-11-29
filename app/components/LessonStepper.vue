<script setup lang="ts">
import gsap from 'gsap'

const props = defineProps<{ labels: string[]; current: number; slug: string }>()
const bar = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const dots = ref<HTMLElement[]>([])
const { t, locale } = useLocale()

function moveBar(animate = true) {
  if (!bar.value || !track.value) return
  const first = dots.value[0]
  const cur = dots.value[props.current]
  if (!first || !cur) return
  const a = first.offsetLeft + first.offsetWidth / 2
  const b = cur.offsetLeft + cur.offsetWidth / 2
  gsap.to(bar.value, { left: a, width: b - a, duration: animate ? 0.6 : 0, ease: 'power3.inOut' })
  // keep the active step visible on small screens
  if (animate) track.value.scrollTo({ left: cur.offsetLeft - track.value.clientWidth / 2, behavior: 'smooth' })
}

onMounted(() => {
  moveBar(false)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
const onResize = () => moveBar(false)

watch(
  () => props.current,
  () => {
    moveBar()
    const el = dots.value[props.current]?.querySelector('.n')
    if (el) gsap.fromTo(el, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)' })
  },
)
// step labels change width with the language, so re-measure the progress bar
watch(locale, () => nextTick(() => moveBar(false)))
</script>

<template>
  <nav class="stepper panel" :aria-label="t('stepper.aria')">
    <div class="head">
      <span class="eyebrow">{{ t('stepper.title') }}</span>
      <span class="count">{{ t('stepper.count', { n: current + 1, total: labels.length }) }}</span>
    </div>
    <div ref="track" class="track">
      <div class="rail" />
      <div ref="bar" class="bar" />
      <NuxtLink
        v-for="(l, i) in labels"
        :key="i"
        :ref="(el) => (dots[i] = (el as any)?.$el ?? el)"
        :to="`/learn/${slug}/${i + 1}`"
        class="step"
        :class="{ done: i < current, active: i === current }"
        :aria-current="i === current ? 'step' : undefined"
      >
        <span class="n">{{ i + 1 }}</span>
        <span class="l">{{ l }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.stepper {
  padding: 12px 16px 10px;
}
.head {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--muted);
}
.track {
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 4px;
  padding: 10px 2px 4px;
  overflow-x: auto;
  scrollbar-width: none;
}
.rail {
  position: absolute;
  left: 20px;
  right: 20px;
  top: 25px;
  height: 2px;
  background: var(--line);
}
.bar {
  position: absolute;
  top: 24px;
  height: 4px;
  border-radius: 2px;
  background: var(--ink);
  left: 0;
  width: 0;
}
.step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 58px;
  text-decoration: none;
  color: var(--muted);
  font-size: 11px;
  text-align: center;
  line-height: 1.25;
}
.n {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: var(--paper-3);
  font-weight: 700;
  font-size: 12px;
  transition: background 0.3s, border-color 0.3s;
}
.step:hover .n {
  border-color: var(--ink);
}
.step.done .n {
  background: var(--pcb-soft);
  border-color: var(--ink);
  color: var(--ink);
}
.step.active {
  color: var(--ink);
  font-weight: 700;
}
.step.active .n {
  background: var(--pcb);
  border-color: var(--ink);
  box-shadow: 1.5px 2px 0 var(--ink);
  color: var(--ink);
}
html.dark .step.active .n,
html.dark .step.done .n {
  color: var(--pcb-ink);
}
</style>
