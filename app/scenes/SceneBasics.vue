<script setup lang="ts">
/** Lesson 1 — battery, switch, bulb loop with free electrons and a water analogy. */
import gsap from 'gsap'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const { flow } = useSim()
const fx = useSvgTransition()

const s = useStepState(
  props,
  { closed: false, electrons: false, water: false, polarity: false, meters: false, flowToggle: false, controls: false, volts: 9 },
  ['volts'],
)

const R_BULB = 30
const current = computed(() => (s.closed ? s.volts / R_BULB : 0))
const power = computed(() => current.value * current.value * R_BULB)
const brightness = computed(() => Math.min(1, power.value / 2.7))
const speed = computed(() => flowSpeed(current.value, 0.4))

const LOOP = 'M130 188 V90 H670 V370 H130 Z'
const PIPE = 'M250 175 H550 V305 H250 Z'

// water wheel spin
const wheel = ref<SVGGElement | null>(null)
let angle = 0
const { paused } = useSim()
function spin(_t: number, dt: number) {
  if (paused.value || !wheel.value) return
  angle += (speed.value * dt) / 1000
  gsap.set(wheel.value, { rotation: angle, svgOrigin: '550 240' })
}
onMounted(() => gsap.ticker.add(spin))
onBeforeUnmount(() => gsap.ticker.remove(spin))

const { tr } = useLocale()

const metrics = computed(() => [
  { label: tr('Voltage', 'Voltaje'), icon: '⚡', value: fmt(s.volts, 'V', 2) },
  { label: tr('Current', 'Corriente'), icon: '↻', value: fmt(current.value, 'A') },
  { label: tr('Bulb power', 'Potencia del foco'), icon: '☀', value: fmt(power.value, 'W', 2) },
  { label: tr('Switch', 'Interruptor'), icon: '⏻', value: s.closed ? tr('closed', 'cerrado') : tr('open', 'abierto') },
])

const flowOptions = computed(() => [
  { value: 'electron' as const, label: tr('electrons', 'electrones'), color: 'var(--amber)' },
  { value: 'conventional' as const, label: tr('conventional', 'convencional'), color: 'var(--sky-ink)' },
])

const volts = computed({
  get: () => Math.round(s.volts * 10) / 10,
  set: (v: number) => (s.volts = v),
})
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('Battery, switch and bulb circuit', 'Circuito con batería, interruptor y foco')">
    <template #overlay>
      <UiSegment
        v-if="s.flowToggle"
        v-model="flow"
        :label="tr('Show', 'Ver')"
        :options="flowOptions"
      />
    </template>

    <!-- water analogy, drawn inside the loop -->
    <Transition v-bind="fx">
      <g v-if="s.water" class="water">
        <rect x="190" y="132" width="420" height="212" rx="16" class="water-bg" />
        <path :d="PIPE" class="pipe-outer" />
        <path :d="PIPE" class="pipe-inner" />
        <CircuitFlow :d="PIPE" :speed="speed" kind="water" :spacing="22" :r="4" />
        <!-- pump -->
        <g transform="translate(250 240)">
          <circle r="28" class="pump" />
          <path d="M0 14 V-14 M-9 -5 L0 -14 L9 -5" class="pump-arrow" />
        </g>
        <!-- wheel -->
        <circle cx="550" cy="240" r="30" class="pump" />
        <g ref="wheel">
          <path d="M550 212 V268 M522 240 H578 M530 220 L570 260 M570 220 L530 260" class="spokes" />
        </g>
        <CircuitPill :x="300" :y="146" :text="tr('pump = battery', 'bomba = batería')" tone="sky" :size="11" />
        <CircuitPill :x="500" :y="146" :text="tr('wheel = bulb', 'rueda = foco')" tone="sky" :size="11" />
        <CircuitPill :x="400" :y="214" :text="tr('pressure ≈ voltage', 'presión ≈ voltaje')" :size="11" />
        <CircuitPill :x="400" :y="266" :text="tr('flow rate ≈ current', 'caudal ≈ corriente')" :size="11" />
      </g>
    </Transition>

    <CircuitWire :d="LOOP" />
    <CircuitFlow :d="LOOP" :speed="speed" :visible="s.electrons" />

    <CircuitBattery :x="130" :y="250" :volts="s.volts" :polarity="s.polarity" />
    <CircuitSwitch :x="330" :y="90" :closed="s.closed" clickable @toggle="s.closed = !s.closed" />
    <CircuitBulb :x="670" :y="230" :rotate="90" :brightness="brightness" />

    <Transition v-bind="fx">
      <g v-if="s.polarity"><CircuitPill :x="48" :y="250" :text="`${volts} V`" tone="amber" /></g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.meters">
        <CircuitMeter :x="590" :y="150" :value="fmt(current, 'A')" :caption="tr('into bulb', 'entra al foco')" />
        <CircuitMeter :x="590" :y="312" :value="fmt(current, 'A')" :caption="tr('out of bulb', 'sale del foco')" />
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="!s.closed && step !== 0"><CircuitPill :x="330" :y="40" :text="tr('click to close', 'clic para cerrar')" tone="green" :size="11" /></g>
    </Transition>

    <template v-if="s.controls" #controls>
      <UiSlider v-model="volts" :label="tr('Battery', 'Batería')" :min="1.5" :max="12" :step="1.5" :format="(v) => `${v} V`" />
      <button class="btn" @click="s.closed = !s.closed">{{ s.closed ? tr('Open switch', 'Abrir interruptor') : tr('Close switch', 'Cerrar interruptor') }}</button>
    </template>
  </SceneFrame>
</template>

<style scoped>
.water-bg {
  fill: color-mix(in oklab, var(--sky) 35%, var(--scene-bg));
  stroke: var(--sky-ink);
  stroke-width: 1.5;
  stroke-dasharray: 5 6;
}
.pipe-outer {
  fill: none;
  stroke: var(--ink);
  stroke-width: 16;
  stroke-linejoin: round;
}
.pipe-inner {
  fill: none;
  stroke: color-mix(in oklab, var(--sky) 70%, #fff);
  stroke-width: 11;
  stroke-linejoin: round;
}
.pump {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.2;
}
.pump-arrow,
.spokes {
  fill: none;
  stroke: var(--sky-ink);
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
