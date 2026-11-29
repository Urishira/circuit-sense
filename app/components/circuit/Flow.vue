<script setup lang="ts">
/**
 * Charge carriers moving along an SVG path.
 * `speed` is in px/s and follows the *conventional* current direction along the
 * path (positive = same direction the path is drawn). In "electron" mode the dots
 * run the other way, which is what real electrons do.
 * Speed changes are eased, so the flow speeds up and slows down smoothly.
 */
import gsap from 'gsap'

const props = withDefaults(
  defineProps<{
    d: string
    speed: number
    spacing?: number
    r?: number
    visible?: boolean
    thin?: boolean
    /** 'water' ignores the electron/conventional toggle and draws blue droplets */
    kind?: 'charge' | 'water'
  }>(),
  { spacing: 30, r: 4.6, visible: true, thin: false, kind: 'charge' },
)

const { paused, flow } = useSim()
const pathEl = ref<SVGPathElement | null>(null)
const dots = ref<SVGGElement[]>([])
const len = ref(0)
const count = computed(() => Math.max(1, Math.round(len.value / props.spacing)))

let offset = 0
let current = 0

function measure() {
  if (pathEl.value) len.value = pathEl.value.getTotalLength()
}

function place() {
  const L = len.value
  const p = pathEl.value
  if (!L || !p) return
  const gap = L / count.value
  for (let i = 0; i < dots.value.length; i++) {
    const el = dots.value[i]
    if (!el) continue
    const s = (((offset + i * gap) % L) + L) % L
    const pt = p.getPointAtLength(s)
    el.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`)
  }
}

const dir = () => (props.kind === 'water' || flow.value === 'conventional' ? 1 : -1)

function tick(_time: number, dt: number) {
  const target = props.speed * dir()
  current += (target - current) * Math.min(1, dt / 220)
  if (!paused.value) offset += (current * dt) / 1000
  place()
}

onMounted(() => {
  measure()
  // random phase so parallel paths don't march in lockstep
  offset = Math.random() * props.spacing
  current = props.speed * dir()
  gsap.ticker.add(tick)
})

onBeforeUnmount(() => gsap.ticker.remove(tick))

watch(
  () => props.d,
  () => nextTick(measure),
)
</script>

<template>
  <g class="flow" :class="[kind === 'water' ? 'water' : flow, { thin, hidden: !visible }]" aria-hidden="true">
    <path ref="pathEl" :d="d" fill="none" stroke="none" />
    <g v-for="i in count" :key="i" :ref="(el) => (dots[i - 1] = el as SVGGElement)">
      <circle :r="(thin ? r * 0.72 : r) * 2.2" class="halo" />
      <circle :r="thin ? r * 0.72 : r" class="dot" />
      <path v-if="kind === 'charge' && flow === 'conventional' && !thin" d="M-2.4 0H2.4M0 -2.4V2.4" class="plus" />
    </g>
  </g>
</template>

<style scoped>
.flow {
  transition: opacity 0.4s;
}
.flow.hidden {
  opacity: 0;
}
/* electrons: orange energy; a thin ink rim on paper, a glow in the night lab */
.dot {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.1;
  transition: fill 0.3s;
}
html.dark .dot {
  stroke: none;
}
/* a soft halo circle instead of a blur filter per dot: scenes can have hundreds of electrons */
.halo {
  display: none;
  fill: var(--amber);
  opacity: 0.2;
}
html.dark .halo {
  display: block;
}
html.dark .water .halo,
html.dark .conventional .halo {
  display: none;
}
/* conventional current must never be mistaken for electrons: blue + a plus sign */
.conventional .dot {
  fill: var(--sky-ink);
}
.water .dot {
  fill: #6fb3e8;
  stroke-width: 1;
}
.plus {
  /* light on the dark-blue dot (paper), dark on the light-blue dot (night) */
  stroke: var(--paper);
  stroke-width: 1.3;
  stroke-linecap: round;
}
</style>
