<script setup lang="ts">
/**
 * Using a multimeter: a 9 V battery, power switch, 470 Ω resistor and red LED, next to a
 * digital multimeter whose red and black leads move (GSAP) to the right points for each job:
 * volts across a part, amps in series (loop broken, red lead in the A jack), ohms with the power
 * off, the continuity beep, and the classic pitfall of amps-mode across the battery (fuse pops).
 */
import gsap from 'gsap'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()

type Mode = 'off' | 'V' | 'A' | 'ohm' | 'beep'
type Place = 'rest' | 'acrossR' | 'acrossLed' | 'acrossBatt' | 'series' | 'wire'
type Range = 'auto' | '2' | '20' | '200'

const s = useStepState(props, {
  mode: 'off' as Mode,
  probes: 'rest' as Place,
  powered: true,
  range: 'auto' as Range,
  controls: false,
})

// ── circuit constants ──
const VB = 9 // battery
const R = 470 // resistor
const VF = 2 // red LED forward voltage
const VF_TRICKLE = 1.6 // LED voltage at a few µA (voltmeter in series)
const SHUNT = 1 // meter resistance on the mA/A range
const RINT = 1.5 // battery internal resistance
const R_WIRE = 0.01
const LEAD_R = 0.2 // what the meter reads across a wire (mostly its own leads)
const FUSE_MAX = 0.4
const BEEP_MAX = 30

// ── geometry ──
const LOOP = 'M140 143 V80 H500 V330 H140 Z'
const GAP_A = 'M140 143 V80 H500 V330 H360'
const GAP_B = 'M300 330 H140 V267'
const METER = { x: 660, y: 230 }
const JACK: Record<'A' | 'COM' | 'VΩ', { x: number; y: number }> = {
  A: { x: METER.x - 55, y: METER.y + 108 },
  COM: { x: METER.x, y: METER.y + 108 },
  'VΩ': { x: METER.x + 55, y: METER.y + 108 },
}
/** probe tip [x, y, direction of the probe body in degrees] for each placement */
const PTS: Record<Place, { red: [number, number, number]; black: [number, number, number] }> = {
  rest: { red: [520, 432, 0], black: [520, 404, 0] },
  acrossR: { red: [312, 80, 112], black: [428, 80, 68] },
  acrossLed: { red: [500, 135, 165], black: [500, 275, 195] },
  acrossBatt: { red: [140, 112, 180], black: [140, 300, 180] },
  series: { red: [356, 330, 80], black: [304, 330, 100] },
  wire: { red: [210, 330, 100], black: [430, 330, 80] },
}

// ── probe + lead animation ──
type Tip = { x: number; y: number; d: number }
const tipOf = (a: [number, number, number]): Tip => ({ x: a[0], y: a[1], d: a[2] })
const red = reactive(tipOf(PTS[s.probes].red))
const black = reactive(tipOf(PTS[s.probes].black))
const contact = ref(true)

watch(
  () => s.probes,
  (p) => {
    contact.value = false
    gsap.to(red, { ...tipOf(PTS[p].red), duration: 0.9, ease: 'power2.inOut', overwrite: true })
    gsap.to(black, {
      ...tipOf(PTS[p].black),
      duration: 0.9,
      ease: 'power2.inOut',
      overwrite: true,
      onComplete: () => {
        contact.value = true
      },
    })
  },
)

const redJackName = computed<'A' | 'VΩ'>(() => (s.mode === 'A' ? 'A' : 'VΩ'))
const redJack = reactive({ ...JACK[redJackName.value] })
let jackTl: gsap.core.Timeline | null = null
watch(redJackName, (j) => {
  jackTl?.kill()
  jackTl = gsap
    .timeline()
    .to(redJack, { y: JACK[j].y - 26, duration: 0.2, ease: 'power1.out' })
    .to(redJack, { x: JACK[j].x, duration: 0.35, ease: 'power1.inOut' })
    .to(redJack, { y: JACK[j].y, duration: 0.2, ease: 'power1.in' })
})

function leadPath(j: { x: number; y: number }, t: Tip) {
  const r = (t.d * Math.PI) / 180
  const ex = t.x + Math.cos(r) * 52
  const ey = t.y + Math.sin(r) * 52
  const cx = t.x + Math.cos(r) * 112
  const cy = t.y + Math.sin(r) * 112
  return `M${j.x.toFixed(1)} ${j.y.toFixed(1)} C${j.x.toFixed(1)} ${(j.y + 90).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
}
const redLead = computed(() => leadPath(redJack, red))
const blackLead = computed(() => leadPath(JACK.COM, black))

// ── the circuit + meter model ──
const fuseOK = ref(true)

const sim = computed(() => {
  const on = s.powered
  const p = s.probes
  const m = s.mode
  const touching = contact.value && p !== 'rest'
  const I0 = on ? (VB - VF) / R : 0
  let loopI = p === 'series' ? 0 : I0 // a voltmeter (or nothing) across the gap carries ~no current
  let ledOn = true
  let reading: number | 'OL' | 'LIVE' | null = null
  let shortI = 0

  if (m === 'V') {
    const v: Record<Place, number> = {
      rest: 0,
      acrossR: on ? VB - VF : 0,
      acrossLed: on ? VF : 0,
      acrossBatt: VB,
      series: on ? VB - VF_TRICKLE : 0,
      wire: 0,
    }
    reading = touching ? v[p] : 0
  } else if (m === 'A') {
    reading = 0
    if (touching && fuseOK.value) {
      if (p === 'series') {
        loopI = on ? (VB - VF) / (R + SHUNT) : 0
        reading = loopI
      } else if (p === 'acrossLed') {
        // the meter is a near-short: it bypasses the LED
        loopI = on ? VB / (R + SHUNT) : 0
        ledOn = false
        reading = loopI
      } else if (p === 'acrossR') {
        shortI = on ? (VB - VF) / (SHUNT + 0.5) : 0
        loopI = shortI
        reading = shortI
      } else if (p === 'acrossBatt') {
        shortI = VB / (RINT + SHUNT)
        reading = shortI
      } else if (p === 'wire') {
        reading = (I0 * R_WIRE) / (SHUNT + R_WIRE)
      }
    }
  } else if (m === 'ohm' || m === 'beep') {
    if (!touching) reading = 'OL'
    else if (p === 'acrossBatt' || (on && p !== 'wire')) reading = 'LIVE'
    else reading = p === 'acrossR' ? R : p === 'wire' ? LEAD_R : 'OL'
  }
  return { reading, loopI, ledI: ledOn ? loopI : 0, shortI }
})

const liveWarn = computed(
  () => (s.mode === 'ohm' || s.mode === 'beep') && contact.value && s.probes !== 'rest' && (s.powered || s.probes === 'acrossBatt'),
)
const { tr } = useLocale()
const liveText = computed(() =>
  s.probes === 'acrossBatt' ? tr('⚠ a battery is a live source', '⚠ la batería es una fuente activa') : tr('⚠ switch the power off first', '⚠ primero apaga el circuito'),
)
const beeping = computed(() => s.mode === 'beep' && typeof sim.value.reading === 'number' && sim.value.reading < BEEP_MAX)

// ── display formatting ──
function voltText(v: number) {
  const ranges = [2, 20, 200]
  const r = s.range === 'auto' ? (ranges.find((x) => Math.abs(v) < x) ?? 200) : Number(s.range)
  if (Math.abs(v) >= r) return { value: 'OL', unit: 'V' }
  return { value: v.toFixed(r === 2 ? 3 : r === 20 ? 2 : 1), unit: 'V' }
}
function ampText(v: number) {
  const a = Math.abs(v)
  if (a < 1) {
    const n = v * 1000
    return { value: n.toFixed(Math.abs(n) < 10 ? 2 : 1), unit: 'mA' }
  }
  return { value: v.toFixed(2), unit: 'A' }
}
function ohmText(v: number) {
  if (v < 1000) return { value: v.toFixed(v < 10 ? 2 : 1), unit: 'Ω' }
  return { value: (v / 1000).toFixed(2), unit: 'kΩ' }
}

const display = computed(() => {
  const m = s.mode
  const r = sim.value.reading
  const flags: { text: string; warn?: boolean }[] = []
  if (m === 'off' || r === null) return { value: '', unit: '', flags }
  if (m === 'V' || m === 'A') flags.push({ text: 'DC' })
  flags.push({ text: m === 'V' && s.range !== 'auto' ? `${tr('RANGE', 'RANGO')} ${s.range}V` : 'AUTO' })
  if (m === 'A' && !fuseOK.value) flags.push({ text: tr('FUSE', 'FUSIBLE'), warn: true })
  if (r === 'LIVE') return { value: '----', unit: 'Ω', flags: [...flags, { text: tr('LIVE', 'TENSIÓN'), warn: true }] }
  if (r === 'OL') return { value: 'OL', unit: m === 'V' ? 'V' : 'Ω', flags }
  if (m === 'V') return { ...voltText(r), flags }
  if (m === 'A') return { ...ampText(r), flags }
  return { ...ohmText(r), flags }
})

// ── blowing the fuse ──
const flashJack = ref<SVGCircleElement | null>(null)
const flashRed = ref<SVGCircleElement | null>(null)
const flashBlack = ref<SVGCircleElement | null>(null)
const meterWrap = ref<SVGGElement | null>(null)
const wantsBlow = computed(() => s.mode === 'A' && fuseOK.value && Math.abs(sim.value.shortI) > FUSE_MAX)
let blowTimer: ReturnType<typeof setTimeout> | undefined

function blow() {
  fuseOK.value = false
  for (const el of [flashJack.value, flashRed.value, flashBlack.value]) {
    if (el) gsap.fromTo(el, { attr: { r: 6 }, opacity: 1 }, { attr: { r: 64 }, opacity: 0, duration: 0.7, ease: 'power3.out' })
  }
  if (meterWrap.value) gsap.fromTo(meterWrap.value, { x: -6 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' })
}
watch(
  wantsBlow,
  (w) => {
    clearTimeout(blowTimer)
    if (w)
      blowTimer = setTimeout(() => {
        if (wantsBlow.value) blow()
      }, 450)
  },
  { immediate: true },
)
// every step starts with a fresh fuse
watch(
  () => props.state,
  () => {
    fuseOK.value = true
  },
)
onBeforeUnmount(() => {
  clearTimeout(blowTimer)
  jackTl?.kill()
  gsap.killTweensOf([red, black, redJack])
})

// ── visuals ──
const speed = computed(() => flowSpeed(sim.value.loopI, 0.02))
const ledGlow = computed(() => Math.min(1, sim.value.ledI / 0.016))
function arc(r: number) {
  const c = { x: METER.x + 84, y: METER.y - 142 }
  const a0 = (-75 * Math.PI) / 180
  const a1 = (-15 * Math.PI) / 180
  return `M${(c.x + r * Math.cos(a0)).toFixed(1)} ${(c.y + r * Math.sin(a0)).toFixed(1)} A${r} ${r} 0 0 1 ${(c.x + r * Math.cos(a1)).toFixed(1)} ${(c.y + r * Math.sin(a1)).toFixed(1)}`
}

const MODE_NAME = computed<Record<Mode, string>>(() => ({
  off: tr('off', 'apagado'),
  V: tr('DC volts', 'voltios DC'),
  A: tr('DC amps', 'amperios DC'),
  ohm: tr('resistance', 'resistencia'),
  beep: tr('continuity', 'continuidad'),
}))
const metrics = computed(() => [
  { label: tr('Dial', 'Selector'), icon: '◔', value: MODE_NAME.value[s.mode] },
  { label: tr('Red lead', 'Cable rojo'), icon: '●', value: tr(`${redJackName.value} jack`, `borne ${redJackName.value}`) },
  {
    label: tr('Display', 'Pantalla'),
    icon: '▦',
    value: s.mode === 'off' ? tr('blank', 'en blanco') : `${display.value.value} ${display.value.unit}`.trim(),
    warn: !fuseOK.value || liveWarn.value,
  },
  { label: tr('LED current', 'Corriente LED'), icon: '↻', value: fmt(sim.value.ledI, 'A', 3) },
])

const MODE_OPTS: { value: Mode; label: string }[] = [
  { value: 'off', label: 'OFF' },
  { value: 'V', label: 'V⎓' },
  { value: 'A', label: 'A⎓' },
  { value: 'ohm', label: 'Ω' },
  { value: 'beep', label: '•)))' },
]
const PLACE_OPTS = computed<{ value: Place; label: string }[]>(() => [
  { value: 'acrossR', label: tr('across R', 'sobre R') },
  { value: 'acrossLed', label: tr('across LED', 'sobre el LED') },
  { value: 'acrossBatt', label: tr('across battery', 'sobre la batería') },
  { value: 'series', label: tr('in series', 'en serie') },
  { value: 'wire', label: tr('on a wire', 'en un cable') },
])
const RANGE_OPTS: { value: Range; label: string }[] = [
  { value: 'auto', label: 'auto' },
  { value: '2', label: '2 V' },
  { value: '20', label: '20 V' },
  { value: '200', label: '200 V' },
]
function pickMode(m: string) {
  if (s.controls) s.mode = m as Mode
}
</script>

<template>
  <SceneFrame
    :metrics="metrics"
    :legend="[
      { label: tr('red lead', 'cable rojo'), color: '#d64535' },
      { label: tr('black lead (COM)', 'cable negro (COM)'), color: '#1a1a1c' },
    ]"
    :aria-label="tr('Digital multimeter measuring a battery, resistor and LED circuit', 'Multímetro digital midiendo un circuito con batería, resistor y LED')"
  >
    <!-- circuit -->
    <g v-if="s.probes === 'series'">
      <CircuitWire :d="GAP_A" />
      <CircuitWire :d="GAP_B" />
      <CircuitFlow :d="GAP_A" :speed="speed" />
      <CircuitFlow :d="GAP_B" :speed="speed" />
      <circle cx="300" cy="330" r="5" class="wire-end" />
      <circle cx="360" cy="330" r="5" class="wire-end" />
    </g>
    <g v-else>
      <CircuitWire :d="LOOP" />
      <CircuitFlow :d="LOOP" :speed="speed" />
    </g>
    <CircuitBattery :x="140" :y="205" :volts="VB" />
    <CircuitSwitch :x="230" :y="80" :closed="s.powered" :clickable="s.controls" @toggle="s.powered = !s.powered" />
    <text x="230" y="118" text-anchor="middle" class="note-t">{{ tr('power switch', 'interruptor') }}</text>
    <CircuitResistor :x="370" :y="80" :ohms="R" />
    <CircuitPill :x="370" :y="44" text="470 Ω" :size="11" />
    <CircuitLed :x="500" :y="205" :rotate="90" color="#ec4a36" :brightness="ledGlow" />

    <Transition v-bind="fx">
      <g v-if="s.probes === 'series'"><CircuitPill :x="330" :y="298" :text="tr('loop broken', 'lazo abierto')" tone="amber" :size="10" /></g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="beeping"><CircuitPill :x="320" :y="292" :text="tr('beep!', '¡pip!')" tone="green" :size="12" /></g>
    </Transition>

    <!-- meter -->
    <g ref="meterWrap">
      <CircuitMultimeter
        :x="METER.x"
        :y="METER.y"
        :mode="s.mode"
        :value="display.value"
        :unit="display.unit"
        :flags="display.flags"
        :beep="s.mode === 'beep'"
        :interactive="s.controls"
        @select="pickMode"
      />
    </g>

    <!-- leads (drawn on top) -->
    <path :d="blackLead" class="lead-o" />
    <path :d="blackLead" class="lead-i black" />
    <path :d="redLead" class="lead-o" />
    <path :d="redLead" class="lead-i red" />
    <circle :cx="JACK.COM.x" :cy="JACK.COM.y" r="9" class="plug black" />
    <circle :cx="redJack.x" :cy="redJack.y" r="9" class="plug red" />

    <!-- probes -->
    <g v-for="(t, k) in { black, red }" :key="k" :transform="`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.d.toFixed(1)})`">
      <line x1="0" y1="0" x2="15" y2="0" class="needle" />
      <rect x="14" y="-8" width="5" height="16" rx="2" class="guard" :class="k" />
      <rect x="19" y="-5.5" width="34" height="11" rx="4" class="handle" :class="k" />
    </g>

    <!-- fuse flashes -->
    <circle ref="flashJack" :cx="JACK.A.x" :cy="JACK.A.y" r="6" class="flash" opacity="0" />
    <circle ref="flashRed" :cx="red.x" :cy="red.y" r="6" class="flash" opacity="0" />
    <circle ref="flashBlack" :cx="black.x" :cy="black.y" r="6" class="flash" opacity="0" />

    <!-- beep waves -->
    <g v-if="beeping" class="waves">
      <path :d="arc(10)" />
      <path :d="arc(18)" />
      <path :d="arc(26)" />
    </g>

    <Transition v-bind="fx">
      <g v-if="!fuseOK"><CircuitPill :x="METER.x" :y="52" :text="tr('✕ FUSE BLOWN', '✕ FUSIBLE QUEMADO')" tone="rose" :size="12" /></g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="liveWarn"><CircuitPill :x="METER.x - 4" :y="52" :text="liveText" tone="rose" :size="11" /></g>
    </Transition>

    <template v-if="s.controls" #controls>
      <UiSegment v-model="s.mode" :label="tr('Dial', 'Selector')" :options="MODE_OPTS" />
      <UiSegment v-model="s.probes" :label="tr('Probes', 'Puntas')" :options="PLACE_OPTS" />
      <UiSegment v-if="s.mode === 'V'" v-model="s.range" :label="tr('Range', 'Rango')" :options="RANGE_OPTS" />
      <button class="btn" @click="s.powered = !s.powered">{{ s.powered ? tr('Power off', 'Apagar') : tr('Power on', 'Encender') }}</button>
      <button v-if="!fuseOK" class="btn primary" @click="fuseOK = true">{{ tr('Replace fuse', 'Cambiar fusible') }}</button>
    </template>
  </SceneFrame>
</template>

<style scoped>
.note-t {
  font-size: 10px;
  fill: var(--muted);
}
.wire-end {
  fill: var(--copper);
  stroke: var(--ink);
  stroke-width: 2;
}
.lead-o {
  fill: none;
  stroke: var(--ink);
  stroke-width: 7;
  stroke-linecap: round;
}
.lead-i {
  fill: none;
  stroke-width: 4;
  stroke-linecap: round;
}
.lead-i.red {
  stroke: #d64535;
}
.lead-i.black {
  stroke: #1a1a1c;
}
.plug {
  stroke: var(--ink);
  stroke-width: 2;
}
.plug.red,
.guard.red,
.handle.red {
  fill: #d64535;
}
.plug.black,
.guard.black,
.handle.black {
  fill: #1a1a1c;
}
.guard,
.handle {
  stroke: var(--ink);
  stroke-width: 1.5;
}
.needle {
  stroke: var(--faint);
  stroke-width: 3;
  stroke-linecap: round;
}
.flash {
  fill: #fff4ea;
  filter: url(#cs-glow);
  stroke: var(--accent);
  stroke-width: 3;
  pointer-events: none;
}
.waves path {
  fill: none;
  stroke: var(--pcb-ink);
  stroke-width: 3;
  stroke-linecap: round;
  animation: wave 0.9s ease-out infinite;
}
.waves path:nth-child(2) {
  animation-delay: 0.15s;
}
.waves path:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes wave {
  0% {
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>
