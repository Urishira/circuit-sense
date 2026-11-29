<script setup lang="ts">
/** Lesson 5 — voltage divider with voltage-coloured wires, a potentiometer mode and a load. */
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()

const s = useStepState(
  props,
  {
    R1: 1000,
    R2: 1000,
    tap: false,
    pot: false,
    potPos: 0.5,
    load: false,
    RL: 10000,
    controls: [] as string[],
  },
  ['R1', 'R2', 'potPos', 'RL'],
)

const VIN = 9
const POT = 10000
const r1 = computed(() => (s.pot ? Math.max(1, (1 - s.potPos) * POT) : s.R1))
const r2 = computed(() => (s.pot ? Math.max(1, s.potPos * POT) : s.R2))
const r2eff = computed(() => (s.load ? (r2.value * s.RL) / (r2.value + s.RL) : r2.value))
const vout = computed(() => (VIN * r2eff.value) / (r1.value + r2eff.value))
const iTotal = computed(() => VIN / (r1.value + r2eff.value))
const iR2 = computed(() => vout.value / r2.value)
const iL = computed(() => (s.load ? vout.value / s.RL : 0))
const unloaded = computed(() => (VIN * r2.value) / (r1.value + r2.value))

const sp = (a: number) => flowSpeed(a, 0.006)
const col = (v: number) => voltColor(v, VIN)

// wiper position for the pot (y from 100 at top to 380 at bottom)
const wiperY = computed(() => 380 - s.potPos * 280)
const tapY = computed(() => (s.pot ? wiperY.value : 240))

// voltage ruler on the right
const rulerY = (v: number) => 410 - (v / VIN) * 340

const twoSig = (v: number) => {
  const p = 10 ** (Math.floor(Math.log10(v)) - 1)
  return Math.round(v / p) * p
}

const { tr } = useLocale()

const metrics = computed(() => [
  { label: tr('V in', 'V entrada'), icon: '⚡', value: `${VIN} V` },
  { label: 'R₁', icon: 'Ω', value: fmt(r1.value, 'Ω', 2) },
  { label: 'R₂', icon: 'Ω', value: fmt(r2.value, 'Ω', 2) },
  { label: tr('V out', 'V salida'), icon: '⊸', value: fmt(vout.value, 'V') },
  { label: tr('Current', 'Corriente'), icon: '↻', value: fmt(iTotal.value, 'A') },
])
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('Voltage divider', 'Divisor de voltaje')" :legend="[{ label: '9 V', color: 'var(--v-high)' }, { label: '0 V', color: 'var(--v-zero)' }]">
    <!-- main loop wires -->
    <CircuitWire d="M130 178 V70 H400 V150" :color="col(VIN)" />
    <CircuitWire d="M400 330 V410 H130 V302" :color="col(0)" />
    <CircuitWire d="M400 150 V330" :color="col(vout)" />
    <CircuitFlow d="M130 302 V70 H400 V240" :speed="sp(iTotal)" />
    <CircuitFlow d="M400 240 V410 H130 V302" :speed="sp(s.load ? iR2 : iTotal)" />

    <!-- R1 / R2 or the pot -->
    <template v-if="!s.pot">
      <CircuitResistor :x="400" :y="150" :rotate="90" :ohms="s.R1" />
      <CircuitResistor :x="400" :y="330" :rotate="90" :ohms="s.R2" />
      <CircuitPill :x="318" :y="150" :text="`R₁ ${fmt(s.R1, 'Ω', 2)}`" :size="11" />
      <CircuitPill :x="318" :y="330" :text="`R₂ ${fmt(s.R2, 'Ω', 2)}`" :size="11" />
    </template>
    <g v-else class="pot">
      <rect x="383" y="96" width="34" height="288" rx="10" class="pot-shadow" />
      <rect x="381" y="94" width="34" height="288" rx="10" class="pot-body" />
      <rect x="389" y="108" width="18" height="260" rx="6" class="pot-track" />
      <path :d="`M432 ${wiperY} L416 ${wiperY - 9} L416 ${wiperY + 9} Z`" class="wiper" />
      <CircuitPill :x="318" :y="240" :text="tr('10 kΩ pot', 'pot. de 10 kΩ')" :size="11" />
    </g>

    <CircuitBattery :x="130" :y="240" :volts="VIN" />

    <!-- tap + voltmeter -->
    <Transition v-bind="fx">
      <g v-if="s.tap">
        <CircuitWire :d="`M${s.pot ? 432 : 400} ${tapY} H520 V240 H557`" :color="col(vout)" />
        <circle :cx="s.pot ? 432 : 400" :cy="tapY" r="6" class="node" />
        <CircuitWire d="M615 266 V410 H400" :color="col(0)" dashed />
        <CircuitMeter :x="615" :y="240" kind="V" :value="fmt(vout, 'V')" :caption="tr('V out', 'V salida')" />
      </g>
    </Transition>

    <!-- load -->
    <Transition v-bind="fx">
      <g v-if="s.load">
        <CircuitWire d="M520 240 V330" :color="col(vout)" />
        <CircuitWire d="M520 330 V410" :color="col(0)" />
        <CircuitFlow d="M520 240 V410 H400" :speed="sp(iL)" />
        <CircuitResistor :x="520" :y="330" :rotate="90" :ohms="s.RL" />
        <CircuitPill :x="520" :y="434" :text="`${tr('load', 'carga')} R_L ${fmt(s.RL, 'Ω', 2)}`" tone="rose" :size="11" />
      </g>
    </Transition>

    <!-- voltage ruler -->
    <g class="ruler">
      <rect x="738" y="70" width="18" height="340" rx="9" class="ruler-bar" />
      <text x="747" y="58" text-anchor="middle" class="r-t">9 V</text>
      <text x="747" y="430" text-anchor="middle" class="r-t">0 V</text>
      <g v-if="s.tap" :transform="`translate(0 ${rulerY(vout)})`">
        <path d="M728 0 L716 -7 L716 7 Z" class="r-mark" />
        <text x="710" y="4" text-anchor="end" class="r-v">{{ fmt(vout, 'V') }}</text>
      </g>
      <g v-if="s.load" :transform="`translate(0 ${rulerY(unloaded)})`" opacity="0.45">
        <path d="M728 0 L716 -7 L716 7 Z" class="r-mark" />
      </g>
    </g>

    <template v-if="s.controls.length" #controls>
      <UiSlider v-if="s.controls.includes('pot')" v-model="s.potPos" :label="tr('Wiper', 'Cursor')" :min="0" :max="1" :step="0.01" :format="(v) => `${Math.round(v * 100)}%`" />
      <UiSlider v-if="s.controls.includes('R1')" v-model="s.R1" label="R₁" :min="100" :max="100000" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
      <UiSlider v-if="s.controls.includes('R2')" v-model="s.R2" label="R₂" :min="100" :max="100000" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
      <template v-if="s.controls.includes('load')">
        <button class="btn" :class="{ primary: s.load }" @click="s.load = !s.load">{{ s.load ? tr('Remove load', 'Quitar carga') : tr('Add load', 'Agregar carga') }}</button>
        <UiSlider v-if="s.load" v-model="s.RL" :label="tr('Load', 'Carga')" :min="100" :max="100000" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
      </template>
    </template>
  </SceneFrame>
</template>

<style scoped>
.node {
  fill: var(--ink);
}
.pot-shadow {
  fill: var(--ink);
}
.pot-body {
  fill: #e9cfa3;
  stroke: var(--ink);
  stroke-width: 2;
}
.pot-track {
  fill: #6b4a2a;
  opacity: 0.55;
}
.wiper {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linejoin: round;
}
.ruler-bar {
  stroke: var(--ink);
  stroke-width: 1.5;
  fill: color-mix(in oklab, var(--v-high) 40%, var(--paper-3));
}
.r-t {
  font-size: 11px;
  font-weight: 700;
  fill: var(--muted);
}
.r-mark {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.5;
}
.r-v {
  font-size: 12px;
  font-weight: 800;
  fill: var(--ink);
}
</style>
