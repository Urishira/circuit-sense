<script setup lang="ts">
/** Lesson 7 — LED + series resistor: forward voltage, I–V knee, burnout and resistor maths. */
import { nextE12 } from '~/utils/resistor'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()

type LedColor = 'red' | 'yellow' | 'green' | 'blue' | 'white'
const LEDS: Record<LedColor, { hex: string; vf: number }> = {
  red: { hex: '#ec4a36', vf: 2.0 },
  yellow: { hex: '#f4c430', vf: 2.1 },
  green: { hex: '#3cc152', vf: 2.2 },
  blue: { hex: '#3a7cf0', vf: 3.2 },
  white: { hex: '#e9ecff', vf: 3.2 },
}

const s = useStepState(
  props,
  { Vs: 5, R: 220, color: 'red' as LedColor, flipped: false, curve: false, calc: false, controls: false },
  ['Vs'],
)

const R_DYN = 10 // the LED's own small dynamic resistance
const MAX_I = 0.03
const led = computed(() => LEDS[s.color])
const burnt = ref(false)

const rawI = computed(() => {
  if (s.flipped || s.Vs <= led.value.vf) return 0
  return (s.Vs - led.value.vf) / (s.R + R_DYN)
})
const current = computed(() => (burnt.value ? 0 : rawI.value))
watch(
  rawI,
  (i) => {
    if (i > MAX_I) burnt.value = true
  },
  { immediate: true },
)
// a new step brings a fresh LED
watch(
  () => props.state,
  () => {
    burnt.value = false
    if (rawI.value > MAX_I) setTimeout(() => (burnt.value = true), 700)
  },
)

const brightness = computed(() => Math.min(1, current.value / 0.02))
const vLed = computed(() => (current.value > 0 ? led.value.vf + current.value * R_DYN : s.flipped ? 0 : Math.min(s.Vs, led.value.vf)))
const vRes = computed(() => current.value * s.R)
const speed = computed(() => flowSpeed(current.value, 0.03))

const LOOP = 'M110 292 V90 H600 V370 H110 Z'

// ── I–V curve inside the loop: V 0–4 V, I 0–30 mA ──
const C = { x: 190, y: 150, w: 330, h: 170 }
const cx = (v: number) => C.x + (v / 4) * C.w
const cy = (i: number) => C.y + C.h - (Math.min(i, MAX_I) / MAX_I) * C.h
const ivPath = computed(() => {
  const vf = led.value.vf
  let d = ''
  for (let v = 0; v <= 4.0001; v += 0.04) {
    const soft = 0.05 * Math.log(1 + Math.exp((v - vf) / 0.05))
    const i = soft / R_DYN
    d += `${d ? 'L' : 'M'}${cx(v).toFixed(1)} ${cy(i).toFixed(1)}`
  }
  return d
})

const { tr } = useLocale()
const ideal = computed(() => (s.Vs - led.value.vf) / 0.015)
const metrics = computed(() => [
  { label: tr('Supply', 'Fuente'), icon: '⚡', value: fmt(s.Vs, 'V', 2) },
  { label: 'LED Vf', icon: '▶|', value: `${led.value.vf.toFixed(1)} V` },
  { label: tr('Resistor', 'Resistor'), icon: 'Ω', value: s.R === 0 ? tr('none', 'ninguno') : fmt(s.R, 'Ω', 2) },
  { label: tr('Current', 'Corriente'), icon: '↻', value: burnt.value ? tr('LED dead', 'LED muerto') : fmt(current.value, 'A', 2), warn: burnt.value },
])
const colorOptions = computed(() => {
  const names: Record<LedColor, string> = {
    red: tr('red', 'rojo'),
    yellow: tr('yellow', 'amarillo'),
    green: tr('green', 'verde'),
    blue: tr('blue', 'azul'),
    white: tr('white', 'blanco'),
  }
  return (Object.keys(LEDS) as LedColor[]).map((c) => ({ value: c, label: names[c], color: LEDS[c].hex }))
})

const resistorOn = computed({
  get: () => s.R > 0,
  set: (on: boolean) => (s.R = on ? 220 : 0),
})
const twoSig = (v: number) => {
  const p = 10 ** (Math.floor(Math.log10(v)) - 1)
  return Math.round(v / p) * p
}
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('LED with current limiting resistor', 'LED con resistencia limitadora')">
    <!-- I–V curve -->
    <Transition v-bind="fx">
      <g v-if="s.curve" class="iv">
        <rect :x="C.x - 34" :y="C.y - 26" :width="C.w + 60" :height="C.h + 56" rx="12" class="card" />
        <line v-for="v in [1, 2, 3, 4]" :key="v" :x1="cx(v)" :x2="cx(v)" :y1="C.y" :y2="C.y + C.h" class="grid" />
        <line :x1="C.x" :x2="C.x + C.w" :y1="cy(0.02)" :y2="cy(0.02)" class="limit" />
        <text :x="C.x + C.w" :y="cy(0.02) - 5" text-anchor="end" class="lim-t">{{ tr('20 mA max', '20 mA máx') }}</text>
        <path :d="`M${C.x} ${C.y} V${C.y + C.h} H${C.x + C.w}`" class="axis" />
        <path :d="ivPath" class="curve" :style="{ stroke: led.hex === '#e9ecff' ? '#9aa3d8' : led.hex }" />
        <line :x1="cx(led.vf)" :x2="cx(led.vf)" :y1="C.y + C.h" :y2="C.y + C.h + 6" class="axis" />
        <text :x="cx(led.vf)" :y="C.y + C.h + 18" text-anchor="middle" class="tick">Vf {{ led.vf }}</text>
        <text :x="C.x + C.w" :y="C.y + C.h + 18" text-anchor="end" class="tick">V →</text>
        <text :x="C.x - 6" :y="C.y - 8" class="tick">I</text>
        <circle :cx="cx(Math.min(4, vLed))" :cy="cy(current)" r="7" class="op" :class="{ dead: burnt }" />
      </g>
    </Transition>

    <CircuitWire :d="LOOP" />
    <CircuitFlow :d="LOOP" :speed="speed" />
    <CircuitBattery :x="110" :y="230" :volts="s.Vs" />

    <Transition v-bind="fx">
      <g v-if="s.R > 0"><CircuitResistor :x="330" :y="90" :ohms="s.R" /></g>
    </Transition>
    <CircuitPill
      :x="330"
      :y="44"
      :text="s.R > 0 ? `${fmt(s.R, 'Ω', 2)} · ${tr('drops', 'caen')} ${fmt(vRes, 'V', 2)}` : tr('no resistor!', '¡sin resistor!')"
      :tone="s.R > 0 ? 'paper' : 'rose'"
      :size="11"
    />

    <CircuitLed :x="600" :y="230" :rotate="90" :color="led.hex" :brightness="brightness" :flipped="s.flipped" :burnt="burnt" />
    <CircuitPill :x="690" :y="196" :text="s.flipped ? tr('cathode (−)', 'cátodo (−)') : tr('anode (+)', 'ánodo (+)')" :size="10" />
    <CircuitPill :x="690" :y="264" :text="s.flipped ? tr('anode (+)', 'ánodo (+)') : tr('cathode (−)', 'cátodo (−)')" :size="10" />
    <Transition v-bind="fx">
      <g v-if="burnt"><CircuitPill :x="600" :y="318" :text="tr('💥 burnt out', '💥 quemado')" tone="rose" :size="11" /></g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="s.flipped && !burnt"><CircuitPill :x="600" :y="318" :text="tr('reverse: blocked', 'inverso: bloqueado')" tone="sky" :size="11" /></g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.calc">
        <CircuitPill
          :x="355"
          :y="420"
          :text="`R = (${s.Vs} − ${led.vf}) ÷ 15 mA = ${Math.max(0, ideal).toFixed(0)} Ω → ${tr('use', 'usa')} ${fmt(nextE12(Math.max(1, ideal)), 'Ω', 2)}`"
          tone="amber"
          :size="12"
        />
      </g>
    </Transition>

    <template v-if="s.controls" #controls>
      <UiSlider v-model="s.Vs" :label="tr('Supply', 'Fuente')" :min="0" :max="12" :step="0.5" :format="(v) => fmt(v, 'V', 2)" />
      <UiSlider v-if="s.R > 0" v-model="s.R" :label="tr('Resistor', 'Resistor')" :min="10" :max="10000" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
      <UiSegment v-model="s.color" :label="tr('LED colour', 'Color del LED')" :options="colorOptions" />
      <button class="btn" @click="s.flipped = !s.flipped">{{ tr('⇅ Flip LED', '⇅ Invertir LED') }}</button>
      <button class="btn" @click="resistorOn = !resistorOn">
        {{ s.R > 0 ? tr('Remove resistor', 'Quitar resistor') : tr('Add resistor', 'Agregar resistor') }}
      </button>
      <button v-if="burnt" class="btn primary" @click="burnt = false">{{ tr('New LED', 'LED nuevo') }}</button>
    </template>
  </SceneFrame>
</template>

<style scoped>
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1;
  opacity: 0.92;
}
.grid {
  stroke: var(--line-soft);
}
.axis {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.curve {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
  transition: stroke 0.3s;
}
.limit {
  stroke: var(--rose-ink);
  stroke-dasharray: 5 5;
}
.lim-t {
  font-size: 10.5px;
  fill: var(--rose-ink);
  font-weight: 700;
}
.tick {
  font-size: 11px;
  fill: var(--muted);
}
.op {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
  transition: cx 0.4s, cy 0.4s;
}
.op.dead {
  fill: var(--faint);
}
</style>
