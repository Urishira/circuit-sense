<script setup lang="ts">
/** Lesson 2 — Ohm's law: battery + resistor + inline ammeter, a live V–I graph and Ohm's triangle. */
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()

const s = useStepState(
  props,
  { V: 5, R: 100, graph: false, triangle: false, heat: false, controls: [] as string[] },
  ['V', 'R'],
)

const I = computed(() => s.V / s.R)
const P = computed(() => s.V * I.value)
const overheating = computed(() => s.heat && P.value > 0.25)
const heat = computed(() => (s.heat ? Math.min(1, P.value / 1.2) : 0))
const speed = computed(() => flowSpeed(I.value, 0.15))

const LOOP = 'M110 178 V90 H400 V390 H110 Z'

// ── graph: V on x (0–12 V), I on y (0–150 mA) ──
const G = { x: 510, y: 70, w: 250, h: 200, vMax: 12, iMax: 0.15 }
const gx = (v: number) => G.x + (v / G.vMax) * G.w
const gy = (i: number) => G.y + G.h - (Math.min(i, G.iMax) / G.iMax) * G.h
const lineEnd = computed(() => {
  const iAt12 = G.vMax / s.R
  if (iAt12 <= G.iMax) return { x: gx(G.vMax), y: gy(iAt12) }
  const v = G.iMax * s.R
  return { x: gx(v), y: gy(G.iMax) }
})
const offChart = computed(() => I.value > G.iMax)

// ── Ohm's triangle ──
const cover = ref<'V' | 'I' | 'R'>('I')
const formula = computed(() => {
  if (cover.value === 'V') return ['V = I × R', `= ${fmt(I.value, 'A')} × ${fmt(s.R, 'Ω')} = ${fmt(s.V, 'V')}`]
  if (cover.value === 'I') return ['I = V ÷ R', `= ${fmt(s.V, 'V')} ÷ ${fmt(s.R, 'Ω')} = ${fmt(I.value, 'A')}`]
  return ['R = V ÷ I', `= ${fmt(s.V, 'V')} ÷ ${fmt(I.value, 'A')} = ${fmt(s.R, 'Ω')}`]
})

const twoSig = (v: number) => {
  const p = 10 ** (Math.floor(Math.log10(v)) - 1)
  return Math.round(v / p) * p
}

const { tr } = useLocale()

const metrics = computed(() => [
  { label: tr('Voltage', 'Voltaje'), icon: '⚡', value: fmt(s.V, 'V', 2) },
  { label: tr('Resistance', 'Resistencia'), icon: 'Ω', value: fmt(s.R, 'Ω', 2) },
  { label: tr('Current', 'Corriente'), icon: '↻', value: fmt(I.value, 'A') },
  { label: tr('Power', 'Potencia'), icon: '♨', value: fmt(P.value, 'W', 2), warn: overheating.value },
])
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('Ohm\'s law circuit with graph', 'Circuito de la ley de Ohm con gráfica')">
    <CircuitWire :d="LOOP" />
    <CircuitFlow :d="LOOP" :speed="speed" />
    <CircuitBattery :x="110" :y="240" :volts="s.V" />
    <CircuitResistor :x="255" :y="90" :ohms="s.R" :heat="heat" :scale="1.15" />
    <CircuitMeter :x="400" :y="240" :value="fmt(I, 'A')" :caption="tr('ammeter', 'amperímetro')" />
    <CircuitPill :x="255" :y="138" :text="fmt(s.R, 'Ω', 2)" :size="12" />

    <Transition v-bind="fx">
      <g v-if="overheating">
        <CircuitPill :x="255" :y="40" :text="`⚠ ${fmt(P, 'W', 2)} > ¼ W ${tr('rating', 'nominal')}`" tone="rose" :size="12" />
      </g>
    </Transition>

    <!-- V–I graph -->
    <Transition v-bind="fx">
      <g v-if="s.graph" class="graph">
        <rect :x="G.x - 40" :y="G.y - 24" :width="G.w + 60" :height="G.h + 62" rx="12" class="card" />
        <g class="grid">
          <line v-for="v in [3, 6, 9, 12]" :key="'v' + v" :x1="gx(v)" :x2="gx(v)" :y1="G.y" :y2="G.y + G.h" />
          <line v-for="i in [0.05, 0.1, 0.15]" :key="'i' + i" :x1="G.x" :x2="G.x + G.w" :y1="gy(i)" :y2="gy(i)" />
        </g>
        <path :d="`M${G.x} ${G.y} V${G.y + G.h} H${G.x + G.w}`" class="axis" />
        <text :x="G.x + G.w - 16" :y="G.y + G.h + 18" text-anchor="end" class="ax-t">{{ tr('V (volts) →', 'V (voltios) →') }}</text>
        <text :x="G.x - 8" :y="G.y - 8" class="ax-t">I</text>
        <text v-for="v in [0, 6, 12]" :key="'vl' + v" :x="gx(v)" :y="G.y + G.h + 18" text-anchor="middle" class="tick">{{ v }}</text>
        <text v-for="i in [50, 100, 150]" :key="'il' + i" :x="G.x - 6" :y="gy(i / 1000) + 4" text-anchor="end" class="tick">{{ i }}m</text>
        <line :x1="G.x" :y1="G.y + G.h" :x2="lineEnd.x" :y2="lineEnd.y" class="ohm-line" />
        <line :x1="gx(Math.min(s.V, 12))" :x2="gx(Math.min(s.V, 12))" :y1="G.y + G.h" :y2="gy(I)" class="guide" />
        <line :x1="G.x" :x2="gx(Math.min(s.V, 12))" :y1="gy(I)" :y2="gy(I)" class="guide" />
        <circle :cx="gx(Math.min(s.V, 12))" :cy="gy(I)" r="7" class="point" :class="{ off: offChart }" />
        <text :x="lineEnd.x - 4" :y="lineEnd.y - 10" text-anchor="end" class="slope">{{ tr('slope', 'pendiente') }} = 1/{{ fmt(s.R, 'Ω', 2) }}</text>
      </g>
    </Transition>

    <!-- Ohm's triangle -->
    <Transition v-bind="fx">
      <g v-if="s.triangle" class="tri">
       <g transform="translate(-265 -40)">
        <path d="M520 312 L590 420 L450 420 Z" class="tri-shape" />
        <line x1="472" y1="384" x2="568" y2="384" class="tri-line" />
        <line x1="520" y1="384" x2="520" y2="420" class="tri-line" />
        <g v-for="k in (['V', 'I', 'R'] as const)" :key="k" class="tri-key clickable" @click="cover = k">
          <circle
            :cx="k === 'V' ? 520 : k === 'I' ? 492 : 548"
            :cy="k === 'V' ? 358 : 404"
            r="15"
            class="tri-btn"
            :class="{ covered: cover === k }"
          />
          <text :x="k === 'V' ? 520 : k === 'I' ? 492 : 548" :y="k === 'V' ? 364 : 410" text-anchor="middle" class="tri-t">
            {{ k }}
          </text>
        </g>
       </g>
        <text x="255" y="256" text-anchor="middle" class="tri-hint">{{ tr('click a letter ↓', 'clic en una letra ↓') }}</text>
        <text x="460" y="372" class="tri-formula">{{ formula[0] }}</text>
        <text x="460" y="398" class="tri-formula big">{{ formula[1] }}</text>
      </g>
    </Transition>

    <template v-if="s.controls.length" #controls>
      <UiSlider v-if="s.controls.includes('V')" v-model="s.V" :label="tr('Voltage', 'Voltaje')" :min="0" :max="12" :step="0.5" :format="(v) => fmt(v, 'V', 2)" />
      <UiSlider
        v-if="s.controls.includes('R')"
        v-model="s.R"
        :label="tr('Resistance', 'Resistencia')"
        :min="10"
        :max="10000"
        log
        :snap="twoSig"
        :format="(v) => fmt(v, 'Ω', 2)"
      />
    </template>
  </SceneFrame>
</template>

<style scoped>
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1.5;
}
.grid line {
  stroke: var(--line-soft);
  stroke-width: 1;
}
.axis {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.ax-t,
.tick {
  font-size: 11px;
  fill: var(--muted);
}
.ohm-line {
  stroke: var(--copper);
  stroke-width: 3;
  stroke-linecap: round;
}
.guide {
  stroke: var(--ink);
  stroke-dasharray: 3 4;
  opacity: 0.5;
}
.point {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.point.off {
  fill: var(--rose);
}
.slope {
  font-size: 11px;
  font-weight: 700;
  fill: var(--copper);
}
.tri-shape {
  fill: var(--amber-soft);
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linejoin: round;
}
.tri-line {
  stroke: var(--ink);
  stroke-width: 2;
}
.tri-btn {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.8;
  transition: fill 0.2s;
}
.tri-btn.covered {
  fill: var(--ink);
}
.tri-t {
  font-weight: 800;
  font-size: 16px;
  fill: var(--ink);
  pointer-events: none;
}
.tri-btn.covered + .tri-t {
  fill: var(--paper);
}
.tri-key:hover .tri-btn:not(.covered) {
  fill: var(--pcb);
}
.tri-hint {
  font-size: 11px;
  fill: var(--muted);
}
.tri-formula {
  font-size: 15px;
  font-weight: 800;
  fill: var(--copper);
}
.tri-formula.big {
  font-size: 14px;
  fill: var(--ink);
}
</style>
