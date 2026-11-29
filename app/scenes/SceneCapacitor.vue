<script setup lang="ts">
/**
 * Lesson 8 — RC charging/discharging in real time (τ = R·C seconds).
 * A three-way switch picks charge (battery) or discharge (through an LED).
 */
import gsap from 'gsap'

type Mode = 'idle' | 'charge' | 'discharge'
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()

const s = useStepState(props, {
  mode: 'idle' as Mode,
  R: 10000,
  C: 0.0001,
  curve: false,
  tau: false,
  restart: false,
  controls: false,
})

const VS = 9
const vc = ref(0)
const tau = computed(() => s.R * s.C)
let t = 0
const samples: { t: number; v: number }[] = []
const curvePath = ref('')

function resetCurve() {
  t = 0
  samples.length = 0
  samples.push({ t: 0, v: vc.value })
}

// step changes: optionally start empty, and make sure discharge has something to give
watch(
  () => props.state,
  () => {
    if (s.restart || s.mode === 'idle') vc.value = 0
    if (s.mode === 'discharge' && vc.value < 0.5) vc.value = VS
    resetCurve()
  },
  { immediate: true },
)
watch(
  () => s.mode,
  () => resetCurve(),
)

const current = computed(() => {
  if (s.mode === 'charge') return (VS - vc.value) / s.R
  if (s.mode === 'discharge') return vc.value / s.R
  return 0
})

// graph geometry: time axis spans 6τ
const G = { x: 530, y: 80, w: 240, h: 220 }
const gx = (time: number) => G.x + Math.min(1, time / (6 * tau.value)) * G.w
const gy = (v: number) => G.y + G.h - (v / VS) * G.h

function tick(_t: number, dtMs: number) {
  if (paused.value || s.mode === 'idle') return
  const dt = Math.min(0.05, dtMs / 1000)
  const k = dt / tau.value
  vc.value = s.mode === 'charge' ? vc.value + (VS - vc.value) * (1 - Math.exp(-k)) : vc.value * Math.exp(-k)
  t += dt
  if (t <= 6 * tau.value) {
    samples.push({ t, v: vc.value })
    curvePath.value = samples.map((p, i) => `${i ? 'L' : 'M'}${gx(p.t).toFixed(1)} ${gy(p.v).toFixed(1)}`).join('')
  }
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))

// the lever: 180° → charge contact A, 143° → discharge contact B, 162° → idle
const lever = ref<SVGGElement | null>(null)
const angleFor = (m: Mode) => (m === 'charge' ? 0 : m === 'discharge' ? -36.87 : -18)
function swing(instant = false) {
  if (lever.value)
    gsap.to(lever.value, { rotation: angleFor(s.mode), svgOrigin: '280 90', duration: instant ? 0 : 0.5, ease: 'back.out(2)' })
}
onMounted(() => swing(true))
watch(() => s.mode, () => swing())

function emptyIt() {
  s.mode = 'idle'
  vc.value = 0
  resetCurve()
}

function cycleSwitch() {
  s.mode = s.mode === 'charge' ? 'discharge' : 'charge'
}

const ref09 = computed(() => VS / s.R)
const chargeSpeed = computed(() => (s.mode === 'charge' ? flowSpeed(current.value, ref09.value * 1.2) : 0))
const dischargeSpeed = computed(() => (s.mode === 'discharge' ? flowSpeed(current.value, ref09.value * 1.2) : 0))
const ledGlow = computed(() => (s.mode === 'discharge' ? Math.min(1, (current.value / ref09.value) * 1.4) : 0))

const markers = [
  { n: 1, pct: 63 },
  { n: 2, pct: 86 },
  { n: 3, pct: 95 },
]

const { tr } = useLocale()
const metrics = computed(() => [
  { label: tr('Capacitor V', 'V capacitor'), icon: '⊣⊢', value: fmt(vc.value, 'V', 2) },
  { label: tr('Current', 'Corriente'), icon: '↻', value: fmt(current.value, 'A', 2) },
  { label: 'τ = RC', icon: '⏱', value: fmt(tau.value, 's', 2) },
  { label: tr('Charge', 'Carga'), icon: '%', value: `${Math.round((vc.value / VS) * 100)}%` },
])

const capOptions = [0.000047, 0.0001, 0.00022, 0.00047]
const resOptions = [4700, 10000, 22000, 47000]
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('RC charging circuit', 'Circuito de carga RC')">
    <!-- wires -->
    <CircuitWire d="M80 168 V90 H200" />
    <CircuitWire d="M280 90 H440 V180" />
    <CircuitWire d="M440 280 V370 H80 V292" />
    <CircuitWire d="M216 138 V370" />
    <CircuitFlow d="M80 292 V90 H440 V180" :speed="chargeSpeed" :visible="s.mode === 'charge'" />
    <CircuitFlow d="M440 280 V370 H80 V292" :speed="chargeSpeed" :visible="s.mode === 'charge'" />
    <CircuitFlow d="M440 180 V90 H280 L216 138 V370 H440 V280" :speed="dischargeSpeed" :visible="s.mode === 'discharge'" />

    <CircuitBattery :x="80" :y="230" :volts="VS" />
    <CircuitResistor :x="360" :y="90" :ohms="s.R" />
    <CircuitPill :x="360" :y="44" :text="`R ${fmt(s.R, 'Ω', 2)}`" :size="11" />
    <CircuitCapacitor :x="440" :y="230" :charge="vc / VS" />
    <CircuitPill :x="440" :y="412" :text="`C ${fmt(s.C, 'F', 2)}`" :size="11" />
    <CircuitLed :x="216" :y="262" :rotate="90" color="#ec4a36" :brightness="ledGlow" />

    <!-- three-way switch -->
    <g class="sw clickable" role="button" tabindex="0" :aria-label="tr('Toggle charge or discharge', 'Alternar carga o descarga')" @click="cycleSwitch" @keydown.enter.space.prevent="cycleSwitch">
      <rect x="186" y="60" width="112" height="96" rx="12" class="sw-hit" />
      <circle cx="200" cy="90" r="6" class="contact" :class="{ on: s.mode === 'charge' }" />
      <circle cx="216" cy="138" r="6" class="contact" :class="{ on: s.mode === 'discharge' }" />
      <g ref="lever">
        <line x1="280" y1="90" x2="200" y2="90" class="lever" />
      </g>
      <circle cx="280" cy="90" r="7" class="pivot" />
      <text x="168" y="80" text-anchor="end" class="sw-t">{{ tr('charge', 'carga') }}</text>
      <text x="196" y="160" text-anchor="end" class="sw-t">{{ tr('discharge', 'descarga') }}</text>
    </g>

    <!-- live curve -->
    <Transition v-bind="fx">
      <g v-if="s.curve" class="graph">
        <rect :x="G.x - 36" :y="G.y - 26" :width="G.w + 58" :height="G.h + 60" rx="12" class="card" />
        <g v-if="s.tau">
          <template v-for="m in markers" :key="m.n">
            <line :x1="gx(m.n * tau)" :x2="gx(m.n * tau)" :y1="G.y" :y2="G.y + G.h" class="tau-line" />
            <text :x="gx(m.n * tau)" :y="G.y + G.h + 16" text-anchor="middle" class="tick">{{ m.n }}τ</text>
            <text
              :x="gx(m.n * tau) + 3"
              :y="s.mode === 'discharge' ? gy(VS * (1 - m.pct / 100)) + 14 : gy((VS * m.pct) / 100) - 5"
              class="pct"
            >{{ s.mode === 'discharge' ? 100 - m.pct : m.pct }}%</text>
          </template>
        </g>
        <line :x1="G.x" :x2="G.x + G.w" :y1="gy(VS)" :y2="gy(VS)" class="vs-line" />
        <text :x="G.x + G.w" :y="gy(VS) - 5" text-anchor="end" class="tick">9 V</text>
        <path :d="`M${G.x} ${G.y} V${G.y + G.h} H${G.x + G.w}`" class="axis" />
        <path :d="curvePath" class="curve" />
        <circle :cx="gx(Math.min(t, 6 * tau))" :cy="gy(vc)" r="6" class="dot" />
        <text :x="G.x - 8" :y="G.y - 8" class="tick">V꜀</text>
        <text :x="G.x + G.w" :y="G.y + G.h + 30" text-anchor="end" class="tick">{{ tr('time', 'tiempo') }} → (6τ = {{ fmt(6 * tau, 's', 2) }})</text>
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.mode === 'idle' && step > 0"><CircuitPill :x="240" :y="210" :text="tr('click the switch', 'haz clic en el interruptor')" tone="green" :size="11" /></g>
    </Transition>

    <template v-if="s.controls" #controls>
      <UiSegment v-model="s.R" :label="tr('Resistor', 'Resistor')" :options="resOptions.map((r) => ({ value: r, label: fmt(r, 'Ω', 2) }))" />
      <UiSegment v-model="s.C" :label="tr('Capacitor', 'Capacitor')" :options="capOptions.map((c) => ({ value: c, label: fmt(c, 'F', 2) }))" />
      <button class="btn primary" @click="s.mode = 'charge'">{{ tr('Charge', 'Cargar') }}</button>
      <button class="btn" @click="s.mode = 'discharge'">{{ tr('Discharge', 'Descargar') }}</button>
      <button class="btn" @click="emptyIt">{{ tr('Empty it', 'Vaciar') }}</button>
    </template>
  </SceneFrame>
</template>

<style scoped>
.sw-hit {
  fill: transparent;
}
.sw:hover .sw-hit {
  fill: color-mix(in oklab, var(--pcb) 25%, transparent);
}
.contact {
  fill: url(#cs-metal);
  stroke: var(--ink);
  stroke-width: 2;
}
.contact.on {
  fill: var(--amber);
}
.lever {
  stroke: var(--ink);
  stroke-width: 7;
  stroke-linecap: round;
}
.pivot {
  fill: var(--rose-ink);
  stroke: var(--ink);
  stroke-width: 2;
}
.sw-t {
  font-size: 11px;
  font-weight: 700;
  fill: var(--muted);
}
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1;
}
.axis {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.curve {
  fill: none;
  stroke: var(--copper);
  stroke-width: 3;
  stroke-linejoin: round;
}
.dot {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.vs-line {
  stroke: var(--line);
  stroke-dasharray: 4 4;
}
.tau-line {
  stroke: var(--lilac-ink);
  stroke-dasharray: 3 4;
  opacity: 0.7;
}
.pct {
  font-size: 10.5px;
  font-weight: 800;
  fill: var(--lilac-ink);
}
.tick {
  font-size: 11px;
  fill: var(--muted);
}
</style>
