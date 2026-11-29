<script setup lang="ts">
/** Lesson 6 — DC battery vs AC generator, with electrons that oscillate and a live scope trace. */
import gsap from 'gsap'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()

const s = useStepState(props, {
  source: 'dc' as 'dc' | 'ac',
  freq: 0.5,
  scope: false,
  rms: false,
  grid: false,
  controls: [] as string[],
})

const VDC = 6
const VPEAK = 6 * Math.SQRT2 // same heating as the 6 V battery → RMS = 6 V
const R = 20

// ── simulation clock ──
let phase = 0
let clock = 0
const vNow = ref(VDC)
const samples: { t: number; v: number }[] = []
const trace = ref('')

const S = { x: 470, y: 70, w: 300, h: 250, window: 4 }
const midY = S.y + S.h / 2
const vy = (v: number) => midY - (v / 10) * (S.h / 2 - 10)

function tick(_t: number, dtMs: number) {
  if (paused.value) return
  const dt = Math.min(0.05, dtMs / 1000)
  clock += dt
  phase += 2 * Math.PI * s.freq * dt
  vNow.value = s.source === 'dc' ? VDC : VPEAK * Math.sin(phase)
  samples.push({ t: clock, v: vNow.value })
  while (samples.length && clock - samples[0]!.t > S.window + 0.1) samples.shift()
  let d = ''
  for (const p of samples) {
    const x = S.x + S.w - ((clock - p.t) / S.window) * S.w
    d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${vy(p.v).toFixed(1)}`
  }
  trace.value = d
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))

const current = computed(() => vNow.value / R)
const brightness = computed(() => Math.min(1, 0.85 * (vNow.value / VDC) ** 2))
const speed = computed(() => flowSpeed(current.value, 0.45))

const LOOP = 'M130 292 V90 H400 V370 H130 Z'

// generator rotor spins with the phase
const rotor = ref<SVGGElement | null>(null)
watch(vNow, () => {
  if (rotor.value && s.source === 'ac') gsap.set(rotor.value, { rotation: (phase * 180) / Math.PI, svgOrigin: '130 230' })
})

const { tr } = useLocale()

const metrics = computed(() => [
  { label: tr('Source', 'Fuente'), icon: '⚡', value: s.source === 'dc' ? tr('DC battery', 'batería CD') : tr('AC generator', 'generador CA') },
  { label: tr('Voltage now', 'Voltaje ahora'), icon: '∿', value: fmt(vNow.value, 'V', 2) },
  { label: tr('Current now', 'Corriente ahora'), icon: '↻', value: fmt(current.value, 'A', 2) },
  { label: tr('Frequency', 'Frecuencia'), icon: '⟳', value: s.source === 'dc' ? '0 Hz' : `${s.freq} Hz` },
])

const sourceOptions = computed(() => [
  { value: 'dc' as const, label: tr('DC battery', 'batería CD') },
  { value: 'ac' as const, label: tr('AC generator', 'generador CA') },
])
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('AC versus DC circuit with oscilloscope', 'Circuito de CA frente a CD con osciloscopio')">
    <CircuitWire :d="LOOP" />
    <CircuitFlow :d="LOOP" :speed="speed" />

    <CircuitBattery v-if="s.source === 'dc'" :x="130" :y="230" :volts="VDC" />
    <g v-else class="gen">
      <rect x="92" y="190" width="80" height="80" rx="14" class="gen-shadow" />
      <rect x="88" y="186" width="84" height="88" rx="14" class="gen-body" />
      <circle cx="130" cy="230" r="28" class="gen-face" />
      <g ref="rotor">
        <path d="M130 206 V254" class="rotor" />
        <circle cx="130" cy="206" r="5" class="rotor-n" />
      </g>
      <text x="130" y="296" text-anchor="middle" class="gen-t">{{ tr('AC ~', 'CA ~') }}</text>
      <text x="186" y="212" class="sign">{{ vNow >= 0 ? '+' : '−' }}</text>
      <text x="186" y="266" class="sign">{{ vNow >= 0 ? '−' : '+' }}</text>
    </g>

    <CircuitBulb :x="400" :y="230" :rotate="90" :brightness="brightness" />

    <!-- oscilloscope -->
    <Transition v-bind="fx">
      <g v-if="s.scope" class="scope">
        <rect :x="S.x - 12" :y="S.y - 12" :width="S.w + 24" :height="S.h + 24" rx="14" class="bezel" />
        <rect :x="S.x" :y="S.y" :width="S.w" :height="S.h" rx="6" class="screen" />
        <g class="grat">
          <line v-for="i in 9" :key="'v' + i" :x1="S.x + (i * S.w) / 10" :x2="S.x + (i * S.w) / 10" :y1="S.y" :y2="S.y + S.h" />
          <line v-for="i in 7" :key="'h' + i" :x1="S.x" :x2="S.x + S.w" :y1="S.y + (i * S.h) / 8" :y2="S.y + (i * S.h) / 8" />
        </g>
        <line :x1="S.x" :x2="S.x + S.w" :y1="midY" :y2="midY" class="zero" />
        <g v-if="s.rms && s.source === 'ac'">
          <rect :x="S.x" :y="vy(VDC)" :width="S.w" :height="vy(-VDC) - vy(VDC)" class="rms-band" />
          <line :x1="S.x" :x2="S.x + S.w" :y1="vy(VPEAK)" :y2="vy(VPEAK)" class="peak" />
          <text :x="S.x + 6" :y="vy(VPEAK) - 5" class="scope-t">{{ tr('peak', 'pico') }} {{ VPEAK.toFixed(1) }} V</text>
          <text :x="S.x + 6" :y="vy(VDC) + 14" class="scope-t">RMS {{ VDC }} V</text>
        </g>
        <path :d="trace" class="trace" />
        <text :x="S.x + S.w - 6" :y="midY - 6" text-anchor="end" class="scope-t">0 V</text>
        <text :x="S.x" :y="S.y + S.h + 30" class="scope-label">{{ tr('voltage ↕ · time →', 'voltaje ↕ · tiempo →') }}</text>
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.grid">
        <CircuitPill :x="125" :y="432" :text="tr('power station', 'central eléctrica')" :size="10" />
        <CircuitPill :x="272" :y="432" :text="tr('↑ 400 kV lines', '↑ líneas 400 kV')" tone="amber" :size="10" />
        <CircuitPill :x="420" :y="432" :text="tr('↓ 230 V home', '↓ 230 V hogar')" tone="sky" :size="10" />
        <CircuitPill :x="555" :y="432" :text="tr('charger', 'cargador')" :size="10" />
        <CircuitPill :x="680" :y="432" :text="tr('5 V DC phone', 'celular 5 V CD')" tone="green" :size="10" />
      </g>
    </Transition>

    <template v-if="s.controls.length" #controls>
      <UiSegment
        v-if="s.controls.includes('source')"
        v-model="s.source"
        :label="tr('Source', 'Fuente')"
        :options="sourceOptions"
      />
      <UiSlider v-if="s.controls.includes('freq')" v-model="s.freq" :label="tr('Frequency (slow motion)', 'Frecuencia (cámara lenta)')" :min="0.25" :max="2" :step="0.25" :format="(v) => `${v} Hz`" />
    </template>
  </SceneFrame>
</template>

<style scoped>
.gen-shadow {
  fill: var(--ink);
  transform: translate(3px, 4px);
}
.gen-body {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2;
}
.gen-face {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
}
.rotor {
  stroke: var(--ink);
  stroke-width: 5;
  stroke-linecap: round;
}
.rotor-n {
  fill: var(--rose-ink);
}
.gen-t {
  font-size: 13px;
  font-weight: 800;
  fill: var(--ink);
}
.sign {
  font-size: 18px;
  font-weight: 800;
  fill: var(--ink);
}
.bezel {
  fill: #2b2722;
  stroke: var(--ink);
  stroke-width: 2;
}
.screen {
  fill: #0f1d14;
}
.grat line {
  stroke: #2f5a3b;
  stroke-width: 1;
}
.zero {
  stroke: #4f8a5e;
  stroke-width: 1.5;
}
.trace {
  fill: none;
  stroke: #7dff9a;
  stroke-width: 2.6;
  stroke-linejoin: round;
  filter: drop-shadow(0 0 4px #4dff7a);
}
.rms-band {
  fill: #7dff9a;
  opacity: 0.12;
}
.peak {
  stroke: #f2c14e;
  stroke-dasharray: 4 4;
}
.scope-t {
  font-size: 10.5px;
  fill: #b7f5c4;
}
.scope-label {
  font-size: 11px;
  fill: var(--muted);
}
</style>
