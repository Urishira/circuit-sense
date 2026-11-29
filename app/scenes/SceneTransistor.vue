<script setup lang="ts">
/** Lesson 9 — NPN transistor as a switch: a thin base current controls a thick collector current. */
import gsap from 'gsap'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()

const s = useStepState(
  props,
  { pressed: false, baseLevel: 1, gain: false, labels: false, mcu: false, controls: false },
  ['baseLevel'],
)

const BETA = 100
const IB_MAX = (5 - 0.7) / 1000 // 4.3 mA through 1 kΩ
const IC_MAX = 9 / 30 // motor ≈ 30 Ω → 300 mA
const ib = computed(() => (s.pressed ? IB_MAX * s.baseLevel : 0))
const ic = computed(() => Math.min(BETA * ib.value, IC_MAX))
const saturated = computed(() => BETA * ib.value >= IC_MAX - 1e-9 && ib.value > 0)
const vce = computed(() => (ib.value === 0 ? 9 : Math.max(0.2, 9 - ic.value * 30)))
const status = computed(() => (ib.value === 0 ? 'off' : saturated.value ? 'saturated' : 'active'))

const baseSpeed = computed(() => flowSpeed(ib.value * 25, 0.12, 120))
const loadSpeed = computed(() => flowSpeed(ic.value, 0.3, 200))

// spinning motor
const rotor = ref<SVGGElement | null>(null)
let angle = 0
function spin(_t: number, dt: number) {
  if (paused.value || !rotor.value) return
  angle += (ic.value / IC_MAX) * dt * 0.9
  gsap.set(rotor.value, { rotation: angle, svgOrigin: '440 120' })
}
onMounted(() => gsap.ticker.add(spin))
onBeforeUnmount(() => gsap.ticker.remove(spin))

// gain graph: Ib 0–5 mA, Ic 0–400 mA
const G = { x: 510, y: 165, w: 150, h: 140 }
const gx = (i: number) => G.x + (i / 0.005) * G.w
const gy = (i: number) => G.y + G.h - (i / 0.4) * G.h
const satIb = IC_MAX / BETA

const { tr } = useLocale()
const statusLabel = computed(() =>
  status.value === 'off' ? tr('off', 'apagado') : status.value === 'saturated' ? tr('saturated', 'saturado') : tr('active', 'activo'),
)
const metrics = computed(() => [
  { label: tr('Base current', 'Corriente de base'), icon: 'B', value: fmt(ib.value, 'A', 2) },
  { label: tr('Collector current', 'Corriente de colector'), icon: 'C', value: fmt(ic.value, 'A', 2) },
  { label: tr('Gain Ic/Ib', 'Ganancia Ic/Ib'), icon: 'β', value: ib.value ? `×${Math.round(ic.value / ib.value)}` : '—' },
  { label: 'V(C–E)', icon: '⚡', value: fmt(vce.value, 'V', 2) },
  { label: tr('State', 'Estado'), icon: '◉', value: statusLabel.value },
])
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('Transistor switching a motor', 'Transistor que controla un motor')">
    <!-- control circuit -->
    <CircuitWire d="M90 198 V140 H350 V260 H400" />
    <CircuitWire d="M440 400 H90 V322" />
    <!-- load circuit -->
    <CircuitWire d="M720 188 V60 H440 V226" />
    <CircuitWire d="M440 294 V400 H720 V312" />

    <CircuitFlow d="M90 322 V140 H350 V260 H400 L440 296 V400 H90 V322" :speed="baseSpeed" :spacing="34" thin />
    <CircuitFlow d="M720 312 V60 H440 V400 H720 V312" :speed="loadSpeed" :spacing="22" />

    <CircuitBattery :x="90" :y="260" :volts="5" />
    <CircuitBattery :x="720" :y="250" :volts="9" />
    <CircuitSwitch :x="180" :y="140" :closed="s.pressed" clickable :label="tr('button', 'botón')" @toggle="s.pressed = !s.pressed" />
    <CircuitResistor :x="290" :y="140" :ohms="1000" />
    <CircuitPill :x="290" :y="100" text="1 kΩ" :size="10" />

    <!-- motor -->
    <g class="motor">
      <circle cx="443" cy="123" r="31" class="m-shadow" />
      <circle cx="440" cy="120" r="31" class="m-body" />
      <g ref="rotor">
        <path d="M440 96 L446 120 L440 144 L434 120 Z" class="blade" />
        <path d="M416 120 L440 114 L464 120 L440 126 Z" class="blade" />
      </g>
      <circle cx="440" cy="120" r="6" class="hub" />
      <text x="482" y="104" class="m-t">M</text>
    </g>

    <!-- NPN transistor -->
    <g class="npn">
      <circle cx="423" cy="263" r="42" class="t-shadow" />
      <circle cx="420" cy="260" r="42" class="t-body" :class="status" />
      <line x1="400" y1="236" x2="400" y2="284" class="t-bar" />
      <line x1="378" y1="260" x2="400" y2="260" class="t-lead" />
      <path d="M400 250 L440 226" class="t-lead" />
      <path d="M400 270 L440 294" class="t-lead" />
      <path d="M440 294 L426 293 L433 282 Z" class="t-arrow" />
    </g>

    <Transition v-bind="fx">
      <g v-if="s.labels">
        <CircuitPill :x="486" :y="214" text="C" tone="amber" :size="12" />
        <CircuitPill :x="374" :y="290" text="B" tone="sky" :size="12" />
        <CircuitPill :x="486" :y="306" text="E" tone="green" :size="12" />
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.mcu">
        <CircuitPill :x="190" :y="60" :text="tr('logic pin: ~20 mA max', 'pin lógico: ~20 mA máx')" tone="sky" :size="11" />
        <CircuitPill :x="580" :y="170" :text="`motor: ${fmt(ic, 'A')}`" tone="amber" :size="11" />
        <CircuitPill :x="580" :y="210" :text="tr('+ flyback diode!', '¡+ diodo flyback!')" tone="rose" :size="11" />
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="!s.pressed"><CircuitPill :x="180" :y="196" :text="tr('click to press', 'clic para presionar')" tone="green" :size="11" /></g>
    </Transition>

    <!-- gain graph -->
    <Transition v-bind="fx">
      <g v-if="s.gain" class="graph">
        <rect :x="G.x - 34" :y="G.y - 24" :width="G.w + 52" :height="G.h + 54" rx="10" class="card" />
        <path :d="`M${G.x} ${G.y} V${G.y + G.h} H${G.x + G.w}`" class="axis" />
        <line :x1="G.x" :y1="gy(0)" :x2="gx(satIb)" :y2="gy(IC_MAX)" class="line" />
        <line :x1="gx(satIb)" :y1="gy(IC_MAX)" :x2="gx(0.005)" :y2="gy(IC_MAX)" class="line sat" />
        <text :x="gx(0.005)" :y="gy(IC_MAX) - 6" text-anchor="end" class="tick">{{ tr('saturated', 'saturado') }}</text>
        <circle :cx="gx(ib)" :cy="gy(ic)" r="6" class="pt" />
        <text :x="G.x - 6" :y="G.y - 8" class="tick">Ic</text>
        <text :x="G.x + G.w" :y="G.y + G.h + 16" text-anchor="end" class="tick">Ib →</text>
      </g>
    </Transition>

    <template v-if="s.controls" #controls>
      <button class="btn" :class="{ primary: s.pressed }" @click="s.pressed = !s.pressed">{{ s.pressed ? tr('Release button', 'Soltar botón') : tr('Press button', 'Presionar botón') }}</button>
      <UiSlider v-model="s.baseLevel" :label="tr('Base current', 'Corriente de base')" :min="0" :max="1" :step="0.01" :format="(v) => fmt(v * IB_MAX, 'A', 2)" />
    </template>
  </SceneFrame>
</template>

<style scoped>
.m-shadow,
.t-shadow {
  fill: var(--ink);
}
.m-body {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2.2;
}
.blade {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.6;
}
.hub {
  fill: var(--ink);
}
.m-t {
  font-weight: 800;
  font-size: 16px;
  fill: var(--ink);
}
.t-body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.2;
  transition: fill 0.3s;
}
.t-body.active {
  fill: var(--amber-soft);
}
.t-body.saturated {
  fill: var(--pcb);
}
.t-bar {
  stroke: var(--ink);
  stroke-width: 6;
  stroke-linecap: round;
}
.t-lead {
  stroke: var(--ink);
  stroke-width: 3.5;
  stroke-linecap: round;
  fill: none;
}
.t-arrow {
  fill: var(--ink);
}
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1.5;
}
.axis {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.line {
  stroke: var(--copper);
  stroke-width: 3;
  stroke-linecap: round;
}
.line.sat {
  stroke: var(--v-high);
}
.pt {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.tick {
  font-size: 10.5px;
  fill: var(--muted);
}
</style>
