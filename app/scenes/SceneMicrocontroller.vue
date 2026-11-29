<script setup lang="ts">
/**
 * Your first microcontroller: a generic dev board wired to an LED + resistor (pin 9),
 * a push button (pin 2 → GND) and a potentiometer (A0). A tiny "interpreter" steps through
 * the sketch line by line (slowed down), highlighting the running line and driving the pins.
 */
import gsap from 'gsap'

type Prog = 'blink' | 'button' | 'read' | 'dimmer'
type Speed = 'slow' | 'fast'
type Mode = 'floating' | 'pullup'
type Logic = '5V' | '3V3'
interface Ev {
  line: number
  wait?: number
  quick?: boolean
  fx?: () => void
}

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { tr } = useLocale()
const { paused } = useSim()

const s = useStepState(
  props,
  {
    program: 'blink' as Prog,
    running: true,
    speed: 'slow' as Speed,
    inputMode: 'pullup' as Mode,
    pressed: false,
    pot: 0.5,
    logic: '5V' as Logic,
    parts: false,
    limits: false,
    controls: [] as string[],
  },
  ['pot'],
)

const has = (c: string) => s.controls.includes(c)
const V = computed(() => (s.logic === '5V' ? 5 : 3.3))
const vTxt = computed(() => (s.logic === '5V' ? '5 V' : '3.3 V'))
const VF = 2 // red LED forward voltage
const R = 220

// ── the sketches ──
const SOURCES: Record<Prog, (pull: boolean) => string[]> = {
  blink: () => [
    'void setup() {',
    '  pinMode(9, OUTPUT);',
    '}',
    'void loop() {',
    '  digitalWrite(9, HIGH);',
    '  delay(1000);',
    '  digitalWrite(9, LOW);',
    '  delay(1000);',
    '}',
  ],
  button: (pull) => [
    'void setup() {',
    '  pinMode(9, OUTPUT);',
    pull ? '  pinMode(2, INPUT_PULLUP);' : '  pinMode(2, INPUT);',
    '}',
    'void loop() {',
    '  int b = digitalRead(2);',
    '  if (b == LOW) {',
    '    digitalWrite(9, HIGH);',
    '  } else {',
    '    digitalWrite(9, LOW);',
    '  }',
    '}',
  ],
  read: () => [
    'void setup() {',
    '  Serial.begin(9600);',
    '}',
    'void loop() {',
    '  int val = analogRead(A0);',
    '  Serial.println(val);',
    '  delay(200);',
    '}',
  ],
  dimmer: () => [
    'void setup() {',
    '  pinMode(9, OUTPUT);',
    '  Serial.begin(9600);',
    '}',
    'void loop() {',
    '  int val = analogRead(A0);',
    '  Serial.println(val);',
    '  analogWrite(9, val / 4);',
    '  delay(100);',
    '}',
  ],
}
const lines = computed(() => SOURCES[s.program](s.inputMode === 'pullup'))
const loopStart = computed(() => lines.value.findIndex((l) => l.startsWith('void loop')))
const loopEnd = computed(() => lines.value.length - 1)

// ── pin state ──
const d9 = reactive({ mode: 'input' as 'input' | 'digital' | 'pwm', v: 0 })
const pullOn = ref(false)
const floatVal = ref(1)
const serialOn = ref(false)
const serial = ref<string[]>([])
const cur = ref(-1)

const adc = computed(() => Math.round(Math.min(1, Math.max(0, s.pot)) * 1023))
const d2Floating = computed(() => !s.pressed && !pullOn.value)
const d2Level = computed(() => (s.pressed ? 0 : pullOn.value ? 1 : floatVal.value))
const d9Level = computed(() => (d9.mode === 'input' ? 0 : d9.v))

function println(v: number) {
  if (!serialOn.value) return
  serial.value = [...serial.value.slice(-4), String(v)]
}

function* run(p: Prog): Generator<Ev, void, unknown> {
  if (p === 'blink') {
    yield { line: 1, fx: () => Object.assign(d9, { mode: 'digital', v: 0 }) }
    for (;;) {
      yield { line: 4, fx: () => (d9.v = 1) }
      yield { line: 5, wait: 1 }
      yield { line: 6, fx: () => (d9.v = 0) }
      yield { line: 7, wait: 1 }
      yield { line: 8, quick: true }
    }
  } else if (p === 'button') {
    yield { line: 1, fx: () => Object.assign(d9, { mode: 'digital', v: 0 }) }
    yield { line: 2, fx: () => (pullOn.value = s.inputMode === 'pullup') }
    for (;;) {
      let b = 1
      yield { line: 5, fx: () => (b = d2Level.value) }
      yield { line: 6 }
      if (b === 0) {
        yield { line: 7, fx: () => (d9.v = 1) }
      } else {
        yield { line: 8, quick: true }
        yield { line: 9, fx: () => (d9.v = 0) }
      }
      yield { line: 11, quick: true }
    }
  } else if (p === 'read') {
    yield { line: 1, fx: () => (serialOn.value = true) }
    for (;;) {
      let val = 0
      yield { line: 4, fx: () => (val = adc.value) }
      yield { line: 5, fx: () => println(val) }
      yield { line: 6, wait: 0.2 }
      yield { line: 7, quick: true }
    }
  } else {
    yield { line: 1, fx: () => Object.assign(d9, { mode: 'digital', v: 0 }) }
    yield { line: 2, fx: () => (serialOn.value = true) }
    for (;;) {
      let val = 0
      yield { line: 5, fx: () => (val = adc.value) }
      yield { line: 6, fx: () => println(val) }
      yield { line: 7, fx: () => Object.assign(d9, { mode: 'pwm', v: Math.floor(val / 4) / 255 }) }
      yield { line: 8, wait: 0.1 }
      yield { line: 9, quick: true }
    }
  }
}

let it: Generator<Ev, void, unknown> | null = null
let timer = 0
let noise = 0

function reset() {
  Object.assign(d9, { mode: 'input', v: 0 })
  pullOn.value = false
  serialOn.value = false
  serial.value = []
  cur.value = -1
  timer = 0.4
  it = s.running ? run(s.program) : null
}
watch(() => [s.program, s.inputMode, s.running, props.state], reset)
reset()

function tick(_t: number, dtMs: number) {
  if (paused.value) return
  const dt = Math.min(0.1, dtMs / 1000)
  // an unconnected input picks up random noise
  noise -= dt
  if (noise <= 0) {
    floatVal.value = Math.random() < 0.5 ? 0 : 1
    noise = 0.12 + Math.random() * 0.3
  }
  if (!it) return
  timer -= dt
  if (timer > 0) return
  const r = it.next()
  if (r.done) {
    it = null
    return
  }
  const ev = r.value
  cur.value = ev.line
  ev.fx?.()
  const lineT = s.speed === 'slow' ? 0.45 : 0.04
  timer = ev.wait ?? (ev.quick ? lineT * 0.5 : lineT)
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))

// ── code panel ──
const C = { x: 540, y: 24, w: 240, lh: 18 }
const rowTop = (i: number) => C.y + 30 + i * C.lh
const panelH = computed(() => 30 + lines.value.length * C.lh + 8)
const hl = ref<SVGRectElement | null>(null)
watch(cur, (i) => {
  if (!hl.value || i < 0) return
  gsap.to(hl.value, { attr: { y: rowTop(i) }, duration: s.speed === 'slow' ? 0.22 : 0.03, ease: 'power2.out' })
})
const TOK = /(\b(?:void|int|if|else)\b)|(\b(?:pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|setup|loop)\b|Serial\.\w+)|(\b(?:HIGH|LOW|OUTPUT|INPUT_PULLUP|INPUT|A0)\b)|(\b\d+\b)/g
function tokens(line: string) {
  const out: { t: string; c: string }[] = []
  let last = 0
  for (const m of line.matchAll(TOK)) {
    const i = m.index ?? 0
    if (i > last) out.push({ t: line.slice(last, i), c: '' })
    out.push({ t: m[0], c: m[1] ? 'k-kw' : m[2] ? 'k-fn' : m[3] ? 'k-const' : 'k-num' })
    last = i + m[0].length
  }
  if (last < line.length) out.push({ t: line.slice(last), c: '' })
  return out
}
const indent = (line: string) => line.length - line.trimStart().length
const prints = computed(() => s.program === 'read' || s.program === 'dimmer')
const S = { x: 540, y: 296, w: 240 }

// ── pot drag ──
const POT = { x0: 380, x1: 460 }
const wx = computed(() => POT.x0 + Math.min(1, Math.max(0, s.pot)) * (POT.x1 - POT.x0))
let dragging = false
function svgX(e: PointerEvent) {
  const el = e.currentTarget as SVGGraphicsElement
  const svg = el.ownerSVGElement
  const m = svg?.getScreenCTM()
  if (!svg || !m) return null
  const pt = svg.createSVGPoint()
  pt.x = e.clientX
  pt.y = e.clientY
  return pt.matrixTransform(m.inverse()).x
}
function potFrom(e: PointerEvent) {
  const x = svgX(e)
  if (x === null) return
  gsap.killTweensOf(s)
  s.pot = Math.min(1, Math.max(0, (x - POT.x0) / (POT.x1 - POT.x0)))
}
function onDown(e: PointerEvent) {
  dragging = true
  ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
  potFrom(e)
}
function onMove(e: PointerEvent) {
  if (dragging) potFrom(e)
}
function onUp() {
  dragging = false
}
function nudgePot(dir: number) {
  gsap.killTweensOf(s)
  s.pot = Math.min(1, Math.max(0, s.pot + dir * 0.05))
}

// ── readouts ──
const iLed = computed(() => (d9Level.value > 0 ? (d9Level.value * (V.value - VF)) / R : 0))
const d9Text = computed(() => {
  if (d9.mode === 'input') return tr('not set up', 'sin definir')
  if (d9.mode === 'pwm') return `PWM ${Math.round(d9.v * 100)}%`
  return d9.v ? `HIGH · ${vTxt.value}` : 'LOW · 0 V'
})
const d2Text = computed(() =>
  d2Floating.value ? `${tr('floats', 'flota')}: ${floatVal.value ? 'HIGH' : 'LOW'}?` : `${tr('reads', 'lee')} ${d2Level.value ? 'HIGH' : 'LOW'}`,
)
const a0Text = computed(() =>
  prints.value ? `A0 = ${adc.value} · ${(s.pot * V.value).toFixed(2)} V` : `${tr('wiper', 'cursor')} ${(s.pot * V.value).toFixed(2)} V`,
)
const ledAnode = computed(() => voltColor(d9Level.value > 0 ? VF : 0, 5))

const NAMES = computed<Record<Prog, string>>(() => ({
  blink: 'Blink',
  button: tr('Button', 'Pulsador'),
  read: tr('Read pot', 'Leer pot.'),
  dimmer: tr('Dimmer', 'Atenuador'),
}))
const programOptions = computed(() => (Object.keys(NAMES.value) as Prog[]).map((p) => ({ value: p, label: NAMES.value[p] })))
const speedOptions = computed<{ value: Speed; label: string }[]>(() => [
  { value: 'slow', label: tr('Slow-mo', 'Lento') },
  { value: 'fast', label: tr('Fast', 'Rápido') },
])
const modeOptions: { value: Mode; label: string }[] = [
  { value: 'floating', label: 'INPUT' },
  { value: 'pullup', label: 'INPUT_PULLUP' },
]
const logicOptions = computed<{ value: Logic; label: string }[]>(() => [
  { value: '5V', label: tr('5 V board', 'Placa 5 V') },
  { value: '3V3', label: tr('3.3 V board', 'Placa 3.3 V') },
])

const PINS = computed(() => [
  { y: 150, label: 'D9 ~' },
  { y: 240, label: 'D2' },
  { y: 310, label: 'A0' },
  { y: 350, label: s.logic === '5V' ? '5V' : '3V3' },
  { y: 395, label: 'GND' },
])

const metrics = computed(() => {
  const m: { label: string; icon: string; value: string; warn?: boolean }[] = [
    { label: tr('Program', 'Programa'), icon: '▶', value: s.running ? NAMES.value[s.program] : tr('stopped', 'detenido') },
    { label: 'Pin 9 (LED)', icon: '9', value: d9.mode === 'input' ? tr('off', 'apagado') : d9.mode === 'pwm' ? `PWM ${Math.round(d9.v * 100)}%` : d9.v ? 'HIGH' : 'LOW' },
  ]
  if (s.program === 'button') m.push({ label: tr('Pin 2 (button)', 'Pin 2 (pulsador)'), icon: '2', value: d2Floating.value ? tr('floating!', '¡flotando!') : d2Level.value ? 'HIGH' : 'LOW', warn: d2Floating.value })
  if (prints.value) m.push({ label: 'analogRead(A0)', icon: '∿', value: String(adc.value) })
  if (s.limits) m.push({ label: tr('LED current', 'Corriente del LED'), icon: '↻', value: fmt(iLed.value, 'A', 2) })
  m.push({ label: tr('Logic level', 'Nivel lógico'), icon: '⚡', value: vTxt.value })
  return m
})
</script>

<template>
  <SceneFrame
    :metrics="metrics"
    :flow-legend="false"
    :aria-label="tr('Microcontroller board running a sketch with an LED, a button and a potentiometer', 'Placa con microcontrolador ejecutando un sketch con un LED, un pulsador y un potenciómetro')"
    :legend="[
      { label: `${tr('high', 'alto')} (${vTxt})`, color: 'var(--v-high)' },
      { label: tr('low (0 V)', 'bajo (0 V)'), color: 'var(--v-zero)' },
    ]"
  >
    <!-- ── breadboard wiring ── -->
    <CircuitWire d="M300 150 H320" :color="voltColor(d9Level * V, V)" />
    <CircuitWire d="M420 150 H426" :color="ledAnode" />
    <CircuitWire d="M494 150 H515 V395 H300" color="var(--v-zero)" />
    <CircuitWire d="M300 240 H380" :color="s.program === 'button' && d2Floating ? 'var(--amber)' : voltColor(d2Level * V, V)" />
    <CircuitWire d="M460 240 H515" color="var(--v-zero)" />
    <CircuitWire d="M300 350 H380" color="var(--v-high)" />
    <CircuitWire d="M460 350 H515" color="var(--v-zero)" />
    <CircuitWire :d="`M300 310 H${wx} V330`" :color="voltColor(s.pot * V, V)" />
    <circle cx="515" cy="240" r="4.5" class="junction" />
    <circle cx="515" cy="350" r="4.5" class="junction" />

    <CircuitResistor :x="370" :y="150" :ohms="220" />
    <CircuitPill :x="370" :y="122" text="220 Ω" :size="10" />
    <CircuitLed :x="460" :y="150" color="#ec4a36" :brightness="d9Level" />

    <!-- push button (pin 2 → GND when pressed) -->
    <g
      class="pushbtn clickable"
      role="switch"
      tabindex="0"
      :aria-checked="s.pressed"
      :aria-label="tr('Push button on pin 2', 'Pulsador en el pin 2')"
      @click="s.pressed = !s.pressed"
      @keydown.enter.space.prevent="s.pressed = !s.pressed"
    >
      <path d="M380 240 H394 M446 240 H460" class="lead" />
      <rect x="397" y="229" width="52" height="28" rx="5" class="pb-shadow" />
      <rect x="394" y="226" width="52" height="28" rx="5" class="pb-body" />
      <circle cx="399" cy="231" r="2" class="pb-dot" />
      <circle cx="441" cy="231" r="2" class="pb-dot" />
      <circle cx="399" cy="249" r="2" class="pb-dot" />
      <circle cx="441" cy="249" r="2" class="pb-dot" />
      <circle cx="420" cy="240" :r="s.pressed ? 10 : 12" class="pb-cap" :class="{ down: s.pressed }" />
    </g>

    <!-- potentiometer -->
    <g
      class="pot"
      :class="{ clickable: has('pot') }"
      role="slider"
      :tabindex="has('pot') ? 0 : -1"
      :aria-label="tr('Potentiometer', 'Potenciómetro')"
      :aria-valuenow="adc"
      @pointerdown="has('pot') && onDown($event)"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @keydown.left.prevent="has('pot') && nudgePot(-1)"
      @keydown.right.prevent="has('pot') && nudgePot(1)"
    >
      <rect x="370" y="300" width="100" height="64" class="hit" />
      <rect x="383" y="344" width="80" height="18" rx="5" class="pb-shadow" />
      <rect x="380" y="341" width="80" height="18" rx="5" class="pot-body" />
      <line x1="386" x2="454" y1="350" y2="350" class="pot-track" />
      <path :d="`M${wx - 6} 330 L${wx + 6} 330 L${wx} 341 Z`" class="pot-arrow" />
      <circle :cx="wx" cy="310" r="8" class="pot-knob" />
    </g>
    <text x="420" y="378" text-anchor="middle" class="small">{{ tr('10 kΩ pot', 'potenciómetro 10 kΩ') }}</text>

    <!-- ── the dev board ── -->
    <g class="board">
      <rect x="44" y="104" width="260" height="320" rx="16" class="b-shadow" />
      <rect x="40" y="100" width="260" height="320" rx="16" class="b-body" />
      <circle cx="60" cy="120" r="6" class="hole" />
      <circle cx="60" cy="400" r="6" class="hole" />
      <circle cx="250" cy="120" r="6" class="hole" />
      <text x="76" y="126" class="b-title">{{ tr('MCU BOARD', 'PLACA MCU') }}</text>
      <text x="76" y="140" class="b-sub">{{ s.logic === '5V' ? tr('5 V logic', 'lógica 5 V') : tr('3.3 V logic', 'lógica 3.3 V') }}</text>
      <rect x="176" y="118" width="10" height="7" rx="2" class="pwr" />
      <text x="190" y="125" class="b-sub">PWR</text>

      <!-- copper traces -->
      <path d="M64 250 H97 M203 214 H222 L250 150 H280 M203 242 H280 M203 284 H222 L248 310 H280 M156 303 V350 H280 M128 303 V395 H280 M114 303 V337 H92" class="trace" />

      <!-- USB connector -->
      <rect x="22" y="228" width="42" height="44" rx="4" class="usb" />
      <rect x="28" y="240" width="16" height="20" rx="2" class="usb-slot" />
      <text x="56" y="292" text-anchor="middle" class="b-sub">USB</text>

      <!-- crystal -->
      <rect x="64" y="330" width="28" height="14" rx="7" class="xtal" />

      <!-- the microcontroller chip -->
      <g class="chip">
        <rect v-for="i in 6" :key="'l' + i" x="97" :y="212 + (i - 1) * 14" width="8" height="4" class="leg" />
        <rect v-for="i in 6" :key="'r' + i" x="195" :y="212 + (i - 1) * 14" width="8" height="4" class="leg" />
        <rect v-for="i in 6" :key="'t' + i" :x="112 + (i - 1) * 14" y="197" width="4" height="8" class="leg" />
        <rect v-for="i in 6" :key="'b' + i" :x="112 + (i - 1) * 14" y="295" width="4" height="8" class="leg" />
        <rect x="105" y="205" width="90" height="90" rx="6" class="chip-body" />
        <circle cx="116" cy="216" r="3" class="chip-dot" />
        <text x="150" y="250" text-anchor="middle" class="chip-t">MCU</text>
        <text x="150" y="266" text-anchor="middle" class="chip-s">CPU+RAM+flash</text>
      </g>

      <!-- internal pull-up on D2 -->
      <Transition v-bind="fx">
        <g v-if="s.program === 'button' && pullOn" class="pullup">
          <path d="M264 242 V232 l6 -3 l-12 -5 l12 -5 l-12 -5 l12 -5 l-6 -3 V192" class="pu-r" />
          <text x="266" y="186" text-anchor="middle" class="pu-t">{{ s.logic === '5V' ? '5V' : '3V3' }}</text>
          <text x="266" y="175" text-anchor="middle" class="pu-t">pull-up</text>
        </g>
      </Transition>

      <!-- header pins -->
      <g v-for="p in PINS" :key="p.y">
        <circle cx="286" :cy="p.y" r="6" class="pad" />
        <circle cx="286" :cy="p.y" r="2" class="pad-hole" />
        <text x="286" :y="p.y - 10" text-anchor="middle" class="pin-t">{{ p.label }}</text>
      </g>
    </g>

    <!-- pin readouts -->
    <CircuitPill :x="345" :y="178" :text="d9Text" :tone="d9Level > 0 ? 'green' : 'paper'" :size="10" />
    <Transition v-bind="fx">
      <g v-if="s.program === 'button'">
        <CircuitPill :x="350" :y="214" :text="d2Text" :tone="d2Floating ? 'rose' : 'paper'" :size="10" />
      </g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="s.program === 'button' && !s.pressed"><CircuitPill :x="472" :y="212" :text="tr('press me', 'presióname')" tone="green" :size="10" /></g>
    </Transition>
    <CircuitPill :x="420" :y="288" :text="a0Text" :size="10" />

    <!-- what's inside -->
    <Transition v-bind="fx">
      <g v-if="s.parts">
        <CircuitPill :x="150" :y="330" :text="tr('CPU + memory', 'CPU + memoria')" tone="amber" :size="10" />
        <CircuitPill :x="120" :y="170" :text="tr('USB: power + upload', 'USB: energía + subida')" tone="sky" :size="10" />
        <CircuitPill :x="240" :y="196" :text="tr('I/O pins →', 'pines E/S →')" tone="green" :size="10" />
      </g>
    </Transition>

    <!-- limits -->
    <Transition v-bind="fx">
      <g v-if="s.limits">
        <CircuitPill :x="420" :y="96" :text="`LED ≈ ${fmt(iLed, 'A', 2)} · ${tr('pin limit', 'límite pin')} 20 mA`" tone="amber" :size="10" />
        <CircuitPill :x="420" :y="62" :text="tr('bigger load? use a MOSFET', '¿carga grande? usa un MOSFET')" tone="rose" :size="10" />
      </g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="s.limits && s.logic === '3V3'">
        <CircuitPill :x="170" :y="380" :text="tr('3.3 V pins: never feed them 5 V', 'pines 3.3 V: nunca les des 5 V')" tone="rose" :size="10" />
      </g>
    </Transition>

    <!-- ── code panel ── -->
    <g class="code">
      <rect :x="C.x + 3" :y="C.y + 3" :width="C.w" :height="panelH" rx="10" class="p-shadow" />
      <rect :x="C.x" :y="C.y" :width="C.w" :height="panelH" rx="10" class="p-body" />
      <path :d="`M${C.x} ${C.y + 24} H${C.x + C.w}`" class="p-sep" />
      <text :x="C.x + 12" :y="C.y + 16" class="p-title">sketch.ino</text>
      <text :x="C.x + C.w - 12" :y="C.y + 16" text-anchor="end" class="p-status" :class="{ on: s.running }">
        {{ s.running ? (s.speed === 'slow' ? tr('● running (slow-mo)', '● ejecutando (lento)') : tr('● running', '● ejecutando')) : tr('○ not running', '○ detenido') }}
      </text>
      <rect ref="hl" :x="C.x + 4" :y="rowTop(0)" :width="C.w - 8" :height="C.lh" rx="4" class="hl" :opacity="cur >= 0 ? 1 : 0" />
      <g v-for="(line, i) in lines" :key="s.program + i">
        <text :x="C.x + 18" :y="rowTop(i) + 13" text-anchor="end" class="ln" :class="{ cur: i === cur }">{{ i + 1 }}</text>
        <text :x="C.x + 26 + indent(line) * 6.6" :y="rowTop(i) + 13" class="src" :class="{ cur: i === cur }">
          <tspan v-for="(tk, j) in tokens(line.trimStart())" :key="j" :class="tk.c">{{ tk.t }}</tspan>
        </text>
      </g>
      <g v-if="loopStart >= 0" class="loop-arrow">
        <path
          :d="`M${C.x + C.w - 18} ${rowTop(loopEnd) + 9} H${C.x + C.w - 10} V${rowTop(loopStart) + 9} H${C.x + C.w - 16}`"
          class="la"
        />
        <path :d="`M${C.x + C.w - 20} ${rowTop(loopStart) + 9} l6 -4 v8 Z`" class="la-head" />
      </g>
    </g>

    <!-- ── serial monitor ── -->
    <Transition v-bind="fx">
      <g v-if="prints" class="serial">
        <rect :x="S.x + 3" :y="S.y + 3" :width="S.w" height="118" rx="10" class="p-shadow" />
        <rect :x="S.x" :y="S.y" :width="S.w" height="118" rx="10" class="s-body" />
        <text :x="S.x + 12" :y="S.y + 16" class="s-title">{{ tr('Serial monitor · 9600 baud', 'Monitor serie · 9600 baudios') }}</text>
        <path :d="`M${S.x} ${S.y + 24} H${S.x + S.w}`" class="s-sep" />
        <text v-for="(l, i) in serial" :key="i" :x="S.x + 12" :y="S.y + 42 + i * 17" class="s-line">{{ l }}</text>
        <text v-if="!serial.length" :x="S.x + 12" :y="S.y + 42" class="s-line dim">{{ tr('(waiting…)', '(esperando…)') }}</text>
      </g>
    </Transition>

    <template v-if="s.controls.length" #controls>
      <UiSegment v-if="has('program')" v-model="s.program" :label="tr('Program', 'Programa')" :options="programOptions" />
      <button v-if="has('button')" class="btn" :class="{ primary: s.pressed }" @click="s.pressed = !s.pressed">
        {{ s.pressed ? tr('Release button', 'Soltar pulsador') : tr('Press button', 'Presionar pulsador') }}
      </button>
      <UiSlider v-if="has('pot')" v-model="s.pot" :label="tr('Potentiometer', 'Potenciómetro')" :min="0" :max="1" :step="0.01" :format="(v) => `${Math.round(v * 1023)} / 1023`" />
      <UiSegment v-if="has('mode')" v-model="s.inputMode" label="pinMode(2, …)" :options="modeOptions" />
      <UiSegment v-if="has('speed')" v-model="s.speed" :label="tr('Run speed', 'Velocidad')" :options="speedOptions" />
      <UiSegment v-if="has('logic')" v-model="s.logic" :label="tr('Board', 'Placa')" :options="logicOptions" />
    </template>
  </SceneFrame>
</template>

<style scoped>
.junction {
  fill: var(--ink);
}
.lead {
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
}
.pb-shadow,
.p-shadow,
.b-shadow {
  fill: var(--ink);
}
.pb-body {
  fill: #3a3631;
  stroke: var(--ink);
  stroke-width: 2;
}
.pb-dot {
  fill: #8b857d;
}
.pb-cap {
  fill: var(--rose);
  stroke: var(--ink);
  stroke-width: 2;
  transition: r 0.15s;
}
.pb-cap.down {
  fill: var(--rose-ink);
}
.pushbtn:focus-visible,
.pot:focus-visible {
  outline: none;
}
.pushbtn:focus-visible .pb-body,
.pot:focus-visible .pot-knob {
  stroke: var(--copper);
  stroke-width: 3;
}
.hit {
  fill: transparent;
}
.pot {
  touch-action: none;
}
.pot-body {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2;
}
.pot-track {
  stroke: var(--sky-ink);
  stroke-width: 3;
  stroke-linecap: round;
}
.pot-arrow {
  fill: var(--ink);
}
.pot-knob {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.small {
  font-size: 10px;
  fill: var(--muted);
}
.b-body {
  fill: var(--pcb);
  stroke: var(--ink);
  stroke-width: 2.2;
}
.hole {
  fill: var(--scene-bg);
  stroke: var(--pcb-ink);
  stroke-width: 2;
}
.b-title {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  fill: var(--pcb-ink);
}
.b-sub {
  font-size: 9.5px;
  font-weight: 700;
  fill: var(--pcb-ink);
  opacity: 0.8;
}
.pwr {
  fill: #6fe07f;
  stroke: var(--ink);
  stroke-width: 1;
  filter: drop-shadow(0 0 4px #6fe07f);
}
.trace {
  fill: none;
  stroke: var(--pcb-ink);
  stroke-width: 2;
  opacity: 0.35;
  stroke-linejoin: round;
}
.usb {
  fill: #b9b3a9;
  stroke: var(--ink);
  stroke-width: 2;
}
.usb-slot {
  fill: #5d5750;
}
.xtal {
  fill: #cfc9bf;
  stroke: var(--ink);
  stroke-width: 1.5;
}
.leg {
  fill: #b9b3a9;
}
.chip-body {
  fill: #26231f;
  stroke: #000;
  stroke-width: 1.5;
}
.chip-dot {
  fill: #4a453e;
}
.chip-t {
  font-size: 15px;
  font-weight: 800;
  fill: #efe6d8;
}
.chip-s {
  font-size: 8.5px;
  fill: #b8ae9f;
}
.pu-r {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linejoin: round;
}
.pu-t {
  font-size: 9px;
  font-weight: 700;
  fill: var(--pcb-ink);
}
.pad {
  fill: #d9b45a;
  stroke: var(--ink);
  stroke-width: 1.5;
}
.pad-hole {
  fill: var(--ink);
}
.pin-t {
  font-size: 9.5px;
  font-weight: 800;
  fill: var(--pcb-ink);
}
.p-body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
}
.p-sep,
.s-sep {
  stroke: var(--line);
  stroke-width: 1.5;
}
.p-title,
.s-title {
  font-size: 11px;
  font-weight: 800;
  fill: var(--ink);
}
.p-status {
  font-size: 9.5px;
  font-weight: 700;
  fill: var(--muted);
}
.p-status.on {
  fill: var(--v-high);
}
.hl {
  fill: var(--amber-soft);
  stroke: var(--amber);
  stroke-width: 1.5;
  transition: opacity 0.2s;
}
.ln {
  font-size: 9.5px;
  fill: var(--faint);
}
.ln.cur {
  fill: var(--ink);
  font-weight: 800;
}
.src {
  font-size: 11px;
  fill: var(--ink-2);
  white-space: pre;
}
.src.cur {
  font-weight: 800;
  fill: var(--ink);
}
.k-kw {
  fill: var(--lilac-ink);
}
.k-fn {
  fill: var(--copper);
}
.k-const {
  fill: var(--sky-ink);
}
.k-num {
  fill: var(--rose-ink);
}
.la {
  fill: none;
  stroke: var(--muted);
  stroke-width: 1.6;
  stroke-dasharray: 3 3;
}
.la-head {
  fill: var(--muted);
}
.s-body {
  fill: #191713;
  stroke: var(--ink);
  stroke-width: 2;
}
.serial .s-title {
  fill: #e8dfd0;
}
.s-sep {
  stroke: #4a4339;
}
.s-line {
  font-size: 11.5px;
  font-weight: 700;
  fill: #7dff9a;
}
.s-line.dim {
  fill: #8b857d;
  font-weight: 400;
}
</style>
