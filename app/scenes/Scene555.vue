<script setup lang="ts">
/**
 * The 555 timer. Astable: C charges through R1 + R2 and discharges through R2,
 * bouncing between ⅓ and ⅔ of Vcc while pin 3 makes a square wave that blinks an LED.
 * Monostable: a trigger press starts one output pulse lasting 1.1·R·C.
 * Fast settings run in labelled slow motion so the graphs and LED stay readable.
 */
import gsap from 'gsap'

type Mode = 'astable' | 'mono'
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()
const { tr } = useLocale()

const s = useStepState(
  props,
  {
    mode: 'astable' as Mode,
    R1: 10000,
    R2: 47000,
    C: 0.00001,
    graph: false,
    thresholds: false,
    output: false,
    pinout: false,
    extras: false,
    controls: false,
    picker: false,
  },
  ['R1', 'R2', 'C'],
)

const VCC = 9
const HI = (2 / 3) * VCC
const LO = (1 / 3) * VCC
const LN2 = Math.LN2
const LN3 = Math.log(3)

// ── timing maths ──
const tHigh = computed(() => LN2 * (s.R1 + s.R2) * s.C)
const tLow = computed(() => LN2 * s.R2 * s.C)
const period = computed(() => tHigh.value + tLow.value)
const freq = computed(() => 1.44 / ((s.R1 + 2 * s.R2) * s.C))
const duty = computed(() => (s.R1 + s.R2) / (s.R1 + 2 * s.R2))
const pulse = computed(() => 1.1 * s.R1 * s.C)

// slow motion: keep the on-screen period ≥ 0.6 s (astable) or the pulse ≥ 0.8 s (mono)
const slow = computed(() => {
  if (s.mode === 'astable') return period.value < 0.6 ? 0.6 / period.value : 1
  return pulse.value < 0.8 ? 0.8 / pulse.value : 1
})
const windowS = computed(() =>
  s.mode === 'astable' ? Math.max(4, 2.5 * period.value * slow.value) : Math.max(4, 1.6 * pulse.value * slow.value + 1),
)

// ── simulation ──
const vc = ref(0)
const out = ref(1)
const timing = ref(false) // monostable: pulse in progress
let td = 0 // display-time clock (s)
let lastKeep = 0
type Sample = { t: number; v: number; o: number }
const samples: Sample[] = []
const triggers: number[] = []
const vPath = ref('')
const oPath = ref('')
const trigX = ref<number[]>([])

function reset() {
  vc.value = 0
  out.value = s.mode === 'astable' ? 1 : 0
  timing.value = false
  samples.length = 0
  triggers.length = 0
  lastKeep = -Infinity
  samples.push({ t: td, v: vc.value, o: out.value })
}
watch(() => s.mode, reset)
onMounted(reset)

function trigger() {
  if (s.mode !== 'mono') return
  triggers.push(td)
  if (timing.value) return // the 555 ignores new triggers mid-pulse
  samples.push({ t: td, v: vc.value, o: out.value })
  timing.value = true
  out.value = 1
  samples.push({ t: td, v: vc.value, o: 1 })
  lastKeep = -Infinity
}

function simStep(dt: number, tAt: number) {
  if (s.mode === 'astable') {
    if (out.value) {
      vc.value += (VCC - vc.value) * (1 - Math.exp(-dt / ((s.R1 + s.R2) * s.C)))
      if (vc.value >= HI) {
        samples.push({ t: tAt, v: vc.value, o: 1 })
        out.value = 0
        samples.push({ t: tAt, v: vc.value, o: 0 })
      }
    } else {
      vc.value *= Math.exp(-dt / (s.R2 * s.C))
      if (vc.value <= LO) {
        samples.push({ t: tAt, v: vc.value, o: 0 })
        out.value = 1
        samples.push({ t: tAt, v: vc.value, o: 1 })
      }
    }
  } else if (timing.value) {
    vc.value += (VCC - vc.value) * (1 - Math.exp(-dt / (s.R1 * s.C)))
    if (vc.value >= HI) {
      samples.push({ t: tAt, v: vc.value, o: 1 })
      timing.value = false
      out.value = 0
      samples.push({ t: tAt, v: vc.value, o: 0 })
    }
  } else {
    // discharge transistor (pin 7) dumps the capacitor almost instantly
    vc.value *= Math.exp(-dt / ((s.R1 * s.C) / 150))
  }
}

// graph geometry
const P1 = { x: 495, y: 56, w: 270, h: 160 }
const P2 = { x: 495, y: 300, w: 270, h: 100 }
const vy = (v: number) => P1.y + P1.h - (v / VCC) * P1.h
const oy = (o: number) => (o ? P2.y + 10 : P2.y + P2.h - 10)
const tx = (t: number, x0: number, w: number) => x0 + w - ((td - t) / windowS.value) * w

function redraw() {
  const cut = td - windowS.value - 0.5
  while (samples.length > 2 && samples[1]!.t < cut) samples.shift()
  let v = ''
  let o = ''
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i]!
    const x1 = Math.max(P1.x, tx(p.t, P1.x, P1.w)).toFixed(1)
    const x2 = Math.max(P2.x, tx(p.t, P2.x, P2.w)).toFixed(1)
    v += `${i ? 'L' : 'M'}${x1} ${vy(p.v).toFixed(1)}`
    o += `${i ? 'L' : 'M'}${x2} ${oy(p.o)}`
  }
  vPath.value = v
  oPath.value = o
  while (triggers.length && triggers[0]! < td - windowS.value) triggers.shift()
  trigX.value = triggers.map((t) => tx(t, P2.x, P2.w))
}

function tick(_t: number, dtMs: number) {
  if (paused.value) return
  const dtD = Math.min(0.05, dtMs / 1000) // display seconds
  const dtS = dtD / slow.value // simulated seconds
  const shortest = s.mode === 'astable' ? Math.min(tHigh.value, tLow.value) : pulse.value
  const n = Math.min(2000, Math.max(1, Math.ceil(dtS / (shortest / 40))))
  const before = samples.length
  for (let k = 1; k <= n; k++) simStep(dtS / n, td + (dtD * k) / n)
  td += dtD
  // thin out the plain samples on long windows (transitions are always kept)
  const head = { t: td, v: vc.value, o: out.value }
  if (samples.length > before || samples.length < 2 || td - lastKeep >= windowS.value / 400) {
    samples.push(head)
    lastKeep = td
  } else samples[samples.length - 1] = head
  redraw()
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))

// ── flows ──
const fs = computed(() => VCC / s.R1)
const chargeI = computed(() => (s.mode === 'astable' ? (VCC - vc.value) / (s.R1 + s.R2) : (VCC - vc.value) / s.R1))
const charging = computed(() => (s.mode === 'astable' ? out.value === 1 : timing.value))
const chargeSpeed = computed(() => (charging.value ? flowSpeed(chargeI.value, fs.value, 120) : 0))
const r1Speed = computed(() => (s.mode === 'astable' && !out.value ? flowSpeed(VCC / s.R1, fs.value, 120) : 0))
const dischargeSpeed = computed(() => (s.mode === 'astable' && !out.value ? flowSpeed(vc.value / s.R2, fs.value, 120) : 0))
const ledSpeed = computed(() => (out.value ? 110 : 0))

// ── readouts ──
const fmtT = (t: number) => fmt(t, 's', 2)
const outText = computed(() => (out.value ? tr('HIGH', 'ALTO') : tr('LOW', 'BAJO')))
const metrics = computed(() =>
  s.mode === 'astable'
    ? [
        { label: tr('Frequency', 'Frecuencia'), icon: '∿', value: fmt(freq.value, 'Hz', 3) },
        { label: tr('Period', 'Periodo'), icon: '⏱', value: fmtT(period.value) },
        { label: tr('Duty cycle', 'Ciclo de trabajo'), icon: '%', value: `${Math.round(duty.value * 100)}%` },
        { label: tr('Capacitor V', 'V capacitor'), icon: '⊣⊢', value: fmt(vc.value, 'V', 2) },
        { label: tr('Output', 'Salida'), icon: 'Q', value: outText.value },
      ]
    : [
        { label: tr('Pulse 1.1·R·C', 'Pulso 1.1·R·C'), icon: '⏱', value: fmtT(pulse.value) },
        { label: tr('Capacitor V', 'V capacitor'), icon: '⊣⊢', value: fmt(vc.value, 'V', 2) },
        { label: tr('Output', 'Salida'), icon: 'Q', value: outText.value },
        { label: tr('State', 'Estado'), icon: '◉', value: timing.value ? tr('timing…', 'temporizando…') : tr('waiting', 'esperando') },
      ],
)
const slowText = computed(() =>
  slow.value > 1.05 ? `${tr('slow-mo', 'lento')} ×${Number(slow.value.toPrecision(2))}` : tr('real time', 'tiempo real'),
)
const fastBlink = computed(() => s.mode === 'astable' && freq.value > 25)
const snap = (v: number) => Number(v.toPrecision(2))
const legend = computed(() => [
  ...(s.graph ? [{ label: tr('capacitor voltage', 'voltaje del capacitor'), color: 'var(--copper)' }] : []),
  ...(s.output ? [{ label: tr('output (pin 3)', 'salida (pin 3)'), color: 'var(--v-high)' }] : []),
])

const leftPins = [
  { n: 7, name: 'DIS', y: 165 },
  { n: 6, name: 'THR', y: 240 },
  { n: 2, name: 'TRIG', y: 290 },
]
const rightPins = [
  { n: 3, name: 'OUT', y: 190 },
  { n: 5, name: 'CTRL', y: 290 },
]
const dipLeft = computed(() => ['GND', tr('TRIGGER', 'DISPARO'), tr('OUTPUT', 'SALIDA'), 'RESET'])
const dipRight = computed(() => ['VCC', tr('DISCHARGE', 'DESCARGA'), tr('THRESHOLD', 'UMBRAL'), 'CONTROL'])
</script>

<template>
  <SceneFrame :metrics="metrics" :legend="legend" :aria-label="tr('555 timer circuit', 'Circuito con temporizador 555')">
    <!-- rails -->
    <CircuitWire d="M50 173 V50 H295 V107" />
    <CircuitWire d="M250 50 V107" />
    <CircuitWire d="M50 297 V420 H395 V374" />
    <CircuitWire d="M270 348 V420" />
    <CircuitBattery :x="50" :y="235" :volts="VCC" />

    <!-- timing network -->
    <CircuitWire d="M145 150 V165 H207" />
    <CircuitResistor :x="145" :y="100" :ohms="s.R1" :rotate="90" />
    <CircuitPill :x="192" :y="100" :text="`${s.mode === 'astable' ? 'R1' : 'R'} ${fmt(s.R1, 'Ω', 2)}`" :size="9" />

    <Transition v-bind="fx">
      <g v-if="s.mode === 'astable'">
        <CircuitWire d="M145 165 V180" />
        <CircuitWire d="M145 280 V305" />
        <CircuitWire d="M207 240 H185 V300 H145" />
        <CircuitWire d="M185 290 H207" />
        <CircuitWire d="M145 405 V420" />
        <CircuitResistor :x="145" :y="230" :ohms="s.R2" :rotate="90" />
        <CircuitPill :x="192" :y="205" :text="`R2 ${fmt(s.R2, 'Ω', 2)}`" :size="9" />
        <CircuitCapacitor :x="145" :y="355" :charge="vc / VCC" />
        <CircuitPill :x="218" :y="360" :text="`C ${fmt(s.C, 'F', 2)}`" :size="9" />
        <CircuitFlow d="M145 50 V305" :speed="chargeSpeed" :spacing="22" thin :visible="chargeSpeed !== 0" />
        <CircuitFlow d="M145 50 V165 H207" :speed="r1Speed" :spacing="22" thin :visible="r1Speed !== 0" />
        <CircuitFlow d="M145 305 V165 H207" :speed="dischargeSpeed" :spacing="22" thin :visible="dischargeSpeed !== 0" />
        <circle cx="145" cy="300" r="5" class="node" />
        <circle cx="185" cy="290" r="5" class="node" />
        <circle cx="145" cy="420" r="5" class="node" />
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.mode === 'mono'">
        <CircuitWire d="M145 165 V175" />
        <CircuitWire d="M195 165 V240 H207" />
        <CircuitWire d="M145 275 V420" />
        <CircuitWire d="M207 290 V372" />
        <CircuitWire d="M207 412 V420" />
        <CircuitCapacitor :x="145" :y="225" :charge="vc / VCC" />
        <CircuitPill :x="175" :y="302" :text="`C ${fmt(s.C, 'F', 2)}`" :size="8" />
        <CircuitFlow d="M145 50 V175" :speed="chargeSpeed" :spacing="22" thin :visible="chargeSpeed !== 0" />
        <circle cx="195" cy="165" r="5" class="node" />
        <circle cx="145" cy="420" r="5" class="node" />
        <circle cx="207" cy="420" r="5" class="node" />
        <!-- trigger button (with its 10 kΩ pull-up) -->
        <g class="trig clickable" role="button" tabindex="0" :aria-label="tr('Press the trigger button', 'Pulsa el botón de disparo')" @click="trigger" @keydown.enter.space.prevent="trigger">
          <rect x="168" y="375" width="84" height="40" rx="9" class="t-shadow" />
          <rect x="165" y="372" width="84" height="40" rx="9" class="t-body" :class="{ on: timing }" />
          <rect x="161" y="368" width="92" height="48" rx="11" class="hover-ring" />
          <text x="207" y="389" text-anchor="middle" class="t-big">{{ tr('TRIGGER', 'DISPARO') }}</text>
          <text x="207" y="404" text-anchor="middle" class="t-small">{{ tr('push → 0 V', 'pulsa → 0 V') }}</text>
        </g>
      </g>
    </Transition>
    <circle cx="145" cy="165" r="5" class="node" />
    <circle cx="145" cy="50" r="5" class="node" />
    <circle cx="250" cy="50" r="5" class="node" />
    <circle cx="270" cy="420" r="5" class="node" />

    <!-- output: resistor + LED -->
    <CircuitWire d="M333 190 H395" :color="out ? 'var(--v-high)' : 'var(--v-zero)'" />
    <CircuitWire d="M395 290 V306" />
    <CircuitResistor :x="395" :y="240" :ohms="470" :rotate="90" />
    <CircuitLed :x="395" :y="340" :rotate="90" color="#ec4a36" :brightness="out ? 1 : 0" />
    <CircuitFlow d="M333 190 H395 V420" :speed="ledSpeed" :spacing="24" thin :visible="out === 1" />

    <!-- practical extras: pin-5 capacitor + supply decoupling -->
    <Transition v-bind="fx">
      <g v-if="s.extras">
        <CircuitWire d="M333 290 H350 V350" />
        <CircuitWire d="M350 360 V420" />
        <line x1="338" x2="362" y1="350" y2="350" class="mini-plate" />
        <line x1="338" x2="362" y1="360" y2="360" class="mini-plate" />
        <text x="335" y="390" text-anchor="end" class="tiny">10 nF</text>
        <CircuitWire d="M295 50 H432 V228" />
        <CircuitWire d="M395 420 H432 V240" />
        <line x1="420" x2="444" y1="228" y2="228" class="mini-plate" />
        <line x1="420" x2="444" y1="240" y2="240" class="mini-plate" />
        <text x="432" y="268" text-anchor="middle" class="tiny">100 nF</text>
        <circle cx="350" cy="420" r="5" class="node" />
        <circle cx="395" cy="420" r="5" class="node" />
        <circle cx="295" cy="50" r="5" class="node" />
      </g>
    </Transition>

    <!-- the chip -->
    <g class="chip">
      <line v-for="p in leftPins" :key="'l' + p.n" x1="207" :y1="p.y" x2="225" :y2="p.y" class="pin" />
      <line v-for="p in rightPins" :key="'r' + p.n" x1="315" :y1="p.y" x2="333" :y2="p.y" class="pin" />
      <line x1="250" y1="107" x2="250" y2="125" class="pin" />
      <line x1="295" y1="107" x2="295" y2="125" class="pin" />
      <line x1="270" y1="330" x2="270" y2="348" class="pin" />
      <rect x="229" y="129" width="90" height="205" rx="8" class="c-shadow" />
      <rect x="225" y="125" width="90" height="205" rx="8" class="c-body" />
      <text x="270" y="222" text-anchor="middle" class="c-name">NE555</text>
      <text x="270" y="238" text-anchor="middle" class="c-sub">timer</text>
      <g class="pn">
        <template v-for="p in leftPins" :key="'lt' + p.n">
          <text x="231" :y="p.y + 4" class="pl">{{ p.name }}</text>
          <text x="216" :y="p.y - 6" text-anchor="middle" class="num">{{ p.n }}</text>
        </template>
        <template v-for="p in rightPins" :key="'rt' + p.n">
          <text x="309" :y="p.y + 4" text-anchor="end" class="pl">{{ p.name }}</text>
          <text x="324" :y="p.y - 6" text-anchor="middle" class="num">{{ p.n }}</text>
        </template>
        <text x="250" y="141" text-anchor="middle" class="pl">VCC</text>
        <text x="295" y="141" text-anchor="middle" class="pl">RST</text>
        <text x="270" y="322" text-anchor="middle" class="pl">GND</text>
        <text x="258" y="120" class="num">8</text>
        <text x="303" y="120" class="num">4</text>
        <text x="278" y="345" class="num">1</text>
      </g>
    </g>

    <!-- pinout card -->
    <Transition v-bind="fx">
      <g v-if="s.pinout" class="dip">
        <rect x="455" y="22" width="325" height="416" rx="12" class="card" />
        <text x="471" y="48" class="h">{{ tr('PINOUT · top view', 'PINES · vista superior') }}</text>
        <template v-for="(name, i) in dipLeft" :key="name">
          <rect x="548" :y="144 + i * 50" width="24" height="12" rx="2" class="d-pin" />
          <text x="542" :y="154 + i * 50" text-anchor="end" class="d-t">{{ i + 1 }} {{ name }}</text>
        </template>
        <template v-for="(name, i) in dipRight" :key="name">
          <rect x="668" :y="144 + i * 50" width="24" height="12" rx="2" class="d-pin" />
          <text x="698" :y="154 + i * 50" class="d-t">{{ 8 - i }} {{ name }}</text>
        </template>
        <rect x="574" y="124" width="100" height="210" rx="6" class="c-shadow" />
        <rect x="570" y="120" width="100" height="210" rx="6" class="c-body" />
        <path d="M610 120 A10 10 0 0 0 630 120" class="notch" />
        <circle cx="586" cy="140" r="5" class="dot1" />
        <text x="620" y="232" text-anchor="middle" class="c-name">555</text>
        <text x="471" y="376" class="d-note">{{ tr('Notch / dot marks pin 1.', 'La muesca / el punto marca el pin 1.') }}</text>
        <text x="471" y="396" class="d-note">{{ tr('Pins count anticlockwise from it.', 'Se cuentan en sentido antihorario.') }}</text>
        <text x="471" y="416" class="d-note">NE555: 4.5–16 V · TLC555: 2–15 V</text>
      </g>
    </Transition>

    <!-- capacitor voltage graph -->
    <Transition v-bind="fx">
      <g v-if="s.graph && !s.pinout" class="graph">
        <rect x="455" y="22" width="325" height="228" rx="12" class="card" />
        <text x="471" y="42" class="h">{{ tr('CAPACITOR V (pins 2 & 6)', 'V CAPACITOR (pines 2 y 6)') }}</text>
        <CircuitPill :x="728" :y="38" :text="slowText" :tone="slow > 1.05 ? 'amber' : 'paper'" :size="9" :shadow="false" />
        <g v-if="s.thresholds">
          <line :x1="P1.x" :x2="P1.x + P1.w" :y1="vy(HI)" :y2="vy(HI)" class="thr" />
          <line v-if="s.mode === 'astable'" :x1="P1.x" :x2="P1.x + P1.w" :y1="vy(LO)" :y2="vy(LO)" class="thr" />
          <text :x="P1.x + P1.w" :y="vy(HI) - 5" text-anchor="end" class="thr-t">{{ tr('⅔ Vcc → output LOW', '⅔ Vcc → salida BAJA') }}</text>
          <text v-if="s.mode === 'astable'" :x="P1.x + P1.w" :y="vy(LO) + 14" text-anchor="end" class="thr-t">{{ tr('⅓ Vcc → output HIGH', '⅓ Vcc → salida ALTA') }}</text>
          <text :x="P1.x - 6" :y="vy(HI) + 4" text-anchor="end" class="tick">6V</text>
          <text v-if="s.mode === 'astable'" :x="P1.x - 6" :y="vy(LO) + 4" text-anchor="end" class="tick">3V</text>
        </g>
        <text :x="P1.x - 6" :y="vy(VCC) + 4" text-anchor="end" class="tick">9V</text>
        <text :x="P1.x - 6" :y="vy(0) + 4" text-anchor="end" class="tick">0</text>
        <line :x1="P1.x" :x2="P1.x + P1.w" :y1="vy(VCC)" :y2="vy(VCC)" class="vcc" />
        <path :d="`M${P1.x} ${P1.y} V${P1.y + P1.h} H${P1.x + P1.w}`" class="axis" />
        <path :d="vPath" class="curve" />
        <circle :cx="P1.x + P1.w" :cy="vy(vc)" r="5.5" class="dot" />
        <text :x="P1.x + P1.w" :y="P1.y + P1.h + 20" text-anchor="end" class="tick">{{ tr('time → (last', 'tiempo → (últimos') }} {{ fmtT(windowS / slow) }})</text>
      </g>
    </Transition>

    <!-- output graph -->
    <Transition v-bind="fx">
      <g v-if="s.output && !s.pinout" class="graph">
        <rect x="455" y="262" width="325" height="176" rx="12" class="card" />
        <text x="471" y="284" class="h">{{ tr('OUTPUT (pin 3)', 'SALIDA (pin 3)') }}</text>
        <text v-if="fastBlink" x="765" y="284" text-anchor="end" class="warn-t">{{ tr('real LED: too fast to see', 'LED real: parece fijo') }}</text>
        <line v-for="(x, i) in trigX" :key="i" :x1="x" :x2="x" :y1="P2.y" :y2="P2.y + P2.h" class="trig-line" />
        <text :x="P2.x - 6" :y="oy(1) + 4" text-anchor="end" class="tick">{{ tr('high', 'alto') }}</text>
        <text :x="P2.x - 6" :y="oy(0) + 4" text-anchor="end" class="tick">{{ tr('low', 'bajo') }}</text>
        <path :d="`M${P2.x} ${P2.y} V${P2.y + P2.h} H${P2.x + P2.w}`" class="axis" />
        <path :d="oPath" class="square" />
        <text :x="P2.x + P2.w" :y="P2.y + P2.h + 22" text-anchor="end" class="tick">
          {{
            s.mode === 'astable'
              ? `${tr('high', 'alto')} ${fmtT(tHigh)} · ${tr('low', 'bajo')} ${fmtT(tLow)}`
              : `${tr('pulse', 'pulso')} = 1.1·R·C = ${fmtT(pulse)}`
          }}
        </text>
      </g>
    </Transition>

    <template v-if="s.controls || s.picker" #controls>
      <UiSegment
        v-if="s.picker"
        v-model="s.mode"
        :label="tr('Mode', 'Modo')"
        :options="[
          { value: 'astable', label: 'Astable' },
          { value: 'mono', label: tr('Monostable', 'Monoestable') },
        ]"
      />
      <template v-if="s.controls">
        <UiSlider v-model="s.R1" :label="s.mode === 'astable' ? 'R1' : 'R'" :min="1000" :max="100000" log :snap="snap" :format="(v) => fmt(v, 'Ω', 2)" />
        <UiSlider v-if="s.mode === 'astable'" v-model="s.R2" label="R2" :min="1000" :max="100000" log :snap="snap" :format="(v) => fmt(v, 'Ω', 2)" />
        <UiSlider v-model="s.C" label="C" :min="0.0000001" :max="0.0001" log :snap="snap" :format="(v) => fmt(v, 'F', 2)" />
      </template>
      <button v-if="s.mode === 'mono'" class="btn primary" @click="trigger">{{ tr('Trigger', 'Disparar') }}</button>
    </template>
  </SceneFrame>
</template>

<style scoped>
.node {
  fill: var(--ink);
}
.pin {
  stroke: #b9b1a5;
  stroke-width: 6;
}
.c-shadow,
.t-shadow {
  fill: var(--ink);
}
.c-body {
  fill: #34302b;
  stroke: var(--ink);
  stroke-width: 2;
}
.c-name {
  font-size: 16px;
  font-weight: 800;
  fill: #f4ebe0;
}
.c-sub {
  font-size: 10px;
  fill: #b9b1a5;
}
.pl {
  font-size: 9.5px;
  font-weight: 700;
  fill: #e8dcc8;
}
.num {
  font-size: 9px;
  font-weight: 700;
  fill: var(--muted);
}
.t-body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
  transition: fill 0.2s;
}
.t-body.on {
  fill: var(--pcb);
}
.t-big {
  font-size: 11px;
  font-weight: 800;
  fill: var(--ink);
}
.t-small {
  font-size: 9px;
  fill: var(--muted);
}
.trig:focus-visible {
  outline: none;
}
.trig:focus-visible .t-body {
  stroke: var(--copper);
  stroke-width: 3;
}
.mini-plate {
  stroke: var(--ink);
  stroke-width: 4;
  stroke-linecap: round;
}
.tiny {
  font-size: 10px;
  font-weight: 700;
  fill: var(--muted);
}
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1.5;
}
.h {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.05em;
  fill: var(--muted);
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
.square {
  fill: none;
  stroke: var(--v-high);
  stroke-width: 3;
  stroke-linejoin: round;
}
.dot {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.thr {
  stroke: var(--lilac-ink);
  stroke-dasharray: 5 4;
  stroke-width: 1.5;
}
.thr-t {
  font-size: 10px;
  font-weight: 800;
  fill: var(--lilac-ink);
}
.vcc {
  stroke: var(--line);
  stroke-dasharray: 3 4;
}
.trig-line {
  stroke: var(--rose-ink);
  stroke-dasharray: 3 3;
  stroke-width: 1.5;
}
.warn-t {
  font-size: 10px;
  font-weight: 700;
  fill: var(--rose-ink);
}
.tick {
  font-size: 10.5px;
  fill: var(--muted);
}
.d-pin {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 1.4;
}
.d-t {
  font-size: 11px;
  font-weight: 700;
  fill: var(--ink);
}
.notch {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.5;
}
.dot1 {
  fill: #6f6961;
}
.d-note {
  font-size: 11px;
  fill: var(--muted);
}
</style>
