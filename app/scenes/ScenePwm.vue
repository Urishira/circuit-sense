<script setup lang="ts">
/**
 * PWM & dimming: a scope-style square wave with a draggable duty cycle and average line,
 * driving an LED (blinks / flickers / looks steady), a motor through a MOSFET, or a hobby servo.
 * A slow-motion toggle stretches one cycle to ~1.7 s so you can watch each pulse.
 */
import gsap from 'gsap'

type View = 'led' | 'motor' | 'servo'
type Strip = 'none' | 'freq' | 'gamma'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { tr } = useLocale()
const { paused } = useSim()
const uid = useId()

const s = useStepState(
  props,
  {
    duty: 0.5,
    freq: 490,
    pulse: 1.5,
    slow: false,
    view: 'led' as View,
    avg: false,
    strip: 'none' as Strip,
    code: false,
    controls: [] as string[],
  },
  ['duty', 'freq', 'pulse'],
)

const VH = 5 // pin high voltage
const FLICKER = 80 // Hz: below roughly this, most people notice flicker
const RENDERABLE = 12 // Hz: a 60 fps screen can show individual pulses below this
const SLOW_F = 0.6 // slow motion: one cycle takes ~1.7 s
const GAMMA = 2.8
const I_LED = (5 - 2) / 220
const I_MOTOR = 0.3

const has = (c: string) => s.controls.includes(c)
const servo = computed(() => s.view === 'servo')
const freqReal = computed(() => (servo.value ? 50 : Math.max(0.1, s.freq)))
const duty = computed(() => Math.min(1, Math.max(0, servo.value ? s.pulse / 20 : s.duty)))
const effF = computed(() => (s.slow ? Math.min(freqReal.value, SLOW_F) : freqReal.value))
const visible = computed(() => effF.value <= RENDERABLE)
const flickers = computed(() => !visible.value && freqReal.value < FLICKER)
const slowFactor = computed(() => Math.round(freqReal.value / effF.value))

const fmtHz = (v: number) => fmt(v, 'Hz', v < 10 ? 2 : 3)
const twoSig = (v: number) => {
  const p = 10 ** (Math.floor(Math.log10(v)) - 1)
  return Math.round(v / p) * p
}

// ── simulation clock ──
let cyc = 0
let t = 0
let angle = 0
const phase = ref(0) // 0..3 along the 3-cycle scope window
const isOn = ref(true)
const flick = ref(1)
const motorSpd = ref(0)
const rotor = ref<SVGGElement | null>(null)

function tick(_t: number, dtMs: number) {
  if (paused.value) return
  const dt = Math.min(0.05, dtMs / 1000)
  t += dt
  cyc = (cyc + effF.value * dt) % 3
  phase.value = cyc
  isOn.value = cyc % 1 < duty.value
  flick.value = 0.5 + 0.5 * Math.sin(2 * Math.PI * 7 * t)
  const drive = visible.value ? (isOn.value ? 1 : 0) : duty.value
  motorSpd.value += (drive - motorSpd.value) * Math.min(1, dt / 0.4)
  angle += motorSpd.value * dt * 720
  if (rotor.value) gsap.set(rotor.value, { rotation: angle, svgOrigin: '700 140' })
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))

// what the pin is doing "right now" as far as the viewer can tell
const level = computed(() => (visible.value ? (isOn.value ? 1 : 0) : duty.value))
const pinCol = computed(() => voltColor(level.value * VH, VH))
const ledCol = computed(() => voltColor(level.value * 2, VH))

// perceived LED brightness (the eye is non-linear: 50% power looks ~78% bright)
const perceived = (d: number) => Math.max(0, d) ** (1 / GAMMA)
const ledB = computed(() => {
  if (visible.value) return isOn.value && duty.value > 0 ? 1 : 0
  if (flickers.value) return perceived(duty.value) * (0.25 + 0.75 * flick.value)
  return perceived(duty.value)
})
const domeFill = computed(() => `color-mix(in oklab, #ec4a36 ${Math.round(30 + ledB.value * 70)}%, var(--paper-3))`)
const ledFlow = computed(() => flowSpeed(level.value * I_LED, 0.03))
const motorFlow = computed(() => flowSpeed(level.value * I_MOTOR, 0.3))
const drainCol = computed(() => voltColor((1 - level.value) * 9, 9))

// ── scope geometry ──
const S = { x: 72, y: 56, w: 390, h: 214 }
const P = S.w / 3
const vy = (v: number) => S.y + 180 - v * 28
const yH = vy(VH)
const yL = vy(0)
const trace = computed(() => {
  const d = duty.value
  if (d <= 0.001) return `M${S.x} ${yL} H${S.x + S.w}`
  if (d >= 0.999) return `M${S.x} ${yH} H${S.x + S.w}`
  let p = `M${S.x} ${yL}`
  for (let k = 0; k < 3; k++) {
    const x0 = S.x + k * P
    p += ` V${yH} H${(x0 + d * P).toFixed(1)} V${yL} H${(x0 + P).toFixed(1)}`
  }
  return p
})
const avgY = computed(() => vy(duty.value * VH))
const avgText = computed(() => `${tr('average', 'promedio')} ${fmt(duty.value * VH, 'V', 2)}`)
const onText = computed(() => (servo.value ? `${tr('pulse', 'pulso')} ${s.pulse.toFixed(2)} ms` : tr(`on ${Math.round(duty.value * 100)}% of the time`, `encendido ${Math.round(duty.value * 100)}% del tiempo`)))
const cycleText = computed(() => `${tr('1 cycle', '1 ciclo')} = ${fmt(1 / freqReal.value, 's', 3)}`)
const dotX = computed(() => S.x + phase.value * P)
const dotY = computed(() => (isOn.value ? yH : yL))

// ── draggable falling edge ──
const canDrag = computed(() => (servo.value ? has('pulse') : has('duty')))
const handleX = computed(() => S.x + duty.value * P)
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
function setFromX(x: number) {
  const f = Math.min(1, Math.max(0, (x - S.x) / P))
  gsap.killTweensOf(s)
  if (servo.value) s.pulse = Math.round(Math.min(2, Math.max(1, f * 20)) * 20) / 20
  else s.duty = Math.round(f * 255) / 255
}
function onDown(e: PointerEvent) {
  dragging = true
  ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
  const x = svgX(e)
  if (x !== null) setFromX(x)
}
function onMove(e: PointerEvent) {
  if (!dragging) return
  const x = svgX(e)
  if (x !== null) setFromX(x)
}
function onUp() {
  dragging = false
}
function nudge(dir: number) {
  gsap.killTweensOf(s)
  if (servo.value) s.pulse = Math.min(2, Math.max(1, Math.round((s.pulse + dir * 0.05) * 20) / 20))
  else s.duty = Math.min(1, Math.max(0, Math.round(s.duty * 255 + dir * 5) / 255))
}

// ── frequency strip (log 1 Hz – 1 kHz) ──
const fxs = (f: number) => 90 + (Math.log10(Math.min(1000, Math.max(1, f))) / 3) * 360
const showFreqStrip = computed(() => s.strip === 'freq' && s.view === 'led')
const showGamma = computed(() => s.strip === 'gamma' && s.view === 'led')
const needleX = computed(() => fxs(freqReal.value))
const halfLooks = 0.5 ** GAMMA

// ── servo horn: 1 ms → −45°, 1.5 ms → centre, 2 ms → +45° ──
const hornDeg = computed(() => (Math.min(2, Math.max(1, s.pulse)) - 1.5) * 90)
const hornLabel = computed(() => {
  const a = Math.round(hornDeg.value)
  return a === 0 ? tr('0° (centre)', '0° (centro)') : `${a > 0 ? '+' : ''}${a}°`
})

const eyeText = computed(() => {
  if (s.slow) return `${tr('slow motion', 'cámara lenta')} ×${slowFactor.value}`
  if (visible.value) return duty.value > 0 && duty.value < 1 ? tr('blinking', 'enciende y apaga') : tr('no change', 'sin cambio')
  if (flickers.value) return tr('flickering!', '¡parpadeo!')
  return tr('looks steady', 'se ve estable')
})
const eyeTone = computed(() => (s.slow || visible.value ? 'amber' : flickers.value ? 'rose' : 'green'))

const code = computed(() =>
  servo.value ? `myservo.writeMicroseconds(${Math.round(s.pulse * 1000)});` : `analogWrite(9, ${Math.round(duty.value * 255)});`,
)

const viewOptions: { value: View; label: string }[] = [
  { value: 'led', label: 'LED' },
  { value: 'motor', label: 'Motor' },
  { value: 'servo', label: 'Servo' },
]

const metrics = computed(() =>
  servo.value
    ? [
        { label: tr('Pulse width', 'Ancho de pulso'), icon: '⊓', value: `${s.pulse.toFixed(2)} ms` },
        { label: tr('Repeats every', 'Se repite cada'), icon: '⟳', value: '20 ms (50 Hz)' },
        { label: tr('Duty', 'Ciclo de trabajo'), icon: '%', value: `${(duty.value * 100).toFixed(1)}%` },
        { label: tr('Horn', 'Brazo'), icon: '◜', value: hornLabel.value },
      ]
    : [
        { label: tr('Duty cycle', 'Ciclo de trabajo'), icon: '%', value: `${Math.round(duty.value * 100)}%` },
        { label: tr('Average', 'Promedio'), icon: '⌀', value: fmt(duty.value * VH, 'V', 2) },
        { label: tr('Frequency', 'Frecuencia'), icon: '∿', value: fmtHz(freqReal.value) + (s.slow ? tr(' (slow-mo)', ' (cámara lenta)') : '') },
        s.view === 'led'
          ? { label: tr('Your eye sees', 'Tu ojo ve'), icon: '◉', value: eyeText.value, warn: flickers.value && !s.slow }
          : { label: tr('Motor speed', 'Velocidad del motor'), icon: '⟳', value: `≈ ${Math.round(duty.value * 100)}%` },
      ],
)
</script>

<template>
  <SceneFrame
    :metrics="metrics"
    :flow-legend="s.view !== 'servo'"
    :aria-label="tr('PWM square wave driving an LED, motor or servo', 'Onda cuadrada PWM que controla un LED, un motor o un servo')"
    :legend="[
      { label: tr('pin high (5 V)', 'pin en alto (5 V)'), color: 'var(--v-high)' },
      { label: tr('pin low (0 V)', 'pin en bajo (0 V)'), color: 'var(--v-zero)' },
    ]"
  >
    <defs>
      <radialGradient :id="`pg${uid}`">
        <stop offset="0" stop-color="#ec4a36" stop-opacity="0.9" />
        <stop offset="0.5" stop-color="#ec4a36" stop-opacity="0.35" />
        <stop offset="1" stop-color="#ec4a36" stop-opacity="0" />
      </radialGradient>
      <linearGradient :id="`fz${uid}`" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" :style="{ stopColor: 'var(--rose)' }" />
        <stop offset="1" :style="{ stopColor: 'var(--pcb)' }" />
      </linearGradient>
    </defs>

    <!-- ── oscilloscope ── -->
    <g class="scope">
      <rect :x="S.x - 12" :y="S.y - 12" :width="S.w + 24" :height="S.h + 24" rx="14" class="bezel" />
      <rect :x="S.x" :y="S.y" :width="S.w" :height="S.h" rx="6" class="screen" />
      <g class="grat">
        <line v-for="i in 5" :key="'v' + i" :x1="S.x + (i * S.w) / 6" :x2="S.x + (i * S.w) / 6" :y1="S.y" :y2="S.y + S.h" />
        <line v-for="i in 5" :key="'h' + i" :x1="S.x" :x2="S.x + S.w" :y1="vy(i)" :y2="vy(i)" />
      </g>
      <line :x1="S.x" :x2="S.x + S.w" :y1="yL" :y2="yL" class="zero" />

      <!-- on-time and period brackets on the first cycle -->
      <path :d="`M${S.x} ${yH - 18} V${yH - 12} H${handleX} V${yH - 18}`" class="bracket" />
      <text :x="S.x + 6" :y="yH - 22" class="scope-t">{{ onText }}</text>
      <path :d="`M${S.x} ${yL + 8} V${yL + 14} H${S.x + P} V${yL + 8}`" class="bracket dim" />
      <text :x="S.x + P / 2" :y="yL + 28" text-anchor="middle" class="scope-t">{{ cycleText }}</text>

      <Transition v-bind="fx">
        <g v-if="s.avg">
          <line :x1="S.x" :x2="S.x + S.w" :y1="avgY" :y2="avgY" class="avg" />
          <rect :x="S.x + S.w - 116" :y="avgY - 19" width="110" height="15" rx="4" class="avg-bg" />
          <text :x="S.x + S.w - 10" :y="avgY - 8" text-anchor="end" class="avg-t">{{ avgText }}</text>
        </g>
      </Transition>

      <path :d="trace" class="trace" />
      <circle v-if="visible" :cx="dotX" :cy="dotY" r="6" class="now" />

      <!-- drag handle on the first falling edge -->
      <g
        v-if="canDrag"
        class="handle clickable"
        role="slider"
        tabindex="0"
        :aria-label="servo ? tr('Pulse width', 'Ancho de pulso') : tr('Duty cycle', 'Ciclo de trabajo')"
        :aria-valuenow="servo ? s.pulse : Math.round(duty * 100)"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onUp"
        @keydown.left.prevent="nudge(-1)"
        @keydown.right.prevent="nudge(1)"
      >
        <rect :x="handleX - 14" :y="S.y" width="28" :height="S.h" class="hit" />
        <circle :cx="handleX" :cy="vy(2.5)" r="11" class="knob" />
        <text :x="handleX" :y="vy(2.5) + 4" text-anchor="middle" class="knob-t">⇔</text>
      </g>
    </g>
    <text :x="S.x - 16" :y="yH + 4" text-anchor="end" class="axis-t">5V</text>
    <text :x="S.x - 16" :y="yL + 4" text-anchor="end" class="axis-t">0V</text>
    <text :x="S.x - 12" y="304" class="caption">{{ tr('voltage ↕ · time →', 'voltaje ↕ · tiempo →') }}</text>
    <text :x="S.x + S.w + 12" y="304" text-anchor="end" class="caption">
      {{ fmtHz(freqReal) }}{{ s.slow ? ` · ${tr('slowed', 'cámara lenta')} ×${slowFactor}` : '' }}
    </text>

    <!-- ── frequency strip: where flicker lives ── -->
    <Transition v-bind="fx">
      <g v-if="showFreqStrip" class="fstrip">
        <rect x="90" y="358" :width="fxs(60) - 90" height="18" class="zone-red" />
        <rect :x="fxs(60)" y="358" :width="fxs(100) - fxs(60)" height="18" :fill="`url(#fz${uid})`" />
        <rect :x="fxs(100)" y="358" :width="450 - fxs(100)" height="18" class="zone-green" />
        <rect x="90" y="358" width="360" height="18" rx="3" class="zone-frame" />
        <text :x="(90 + fxs(60)) / 2" y="371" text-anchor="middle" class="zone-t red">{{ tr("you'd see flicker", 'verías parpadeo') }}</text>
        <text :x="(fxs(100) + 450) / 2" y="371" text-anchor="middle" class="zone-t green">{{ tr('looks steady', 'se ve estable') }}</text>
        <text v-for="(lab, i) in ['1 Hz', '10 Hz', '100 Hz', '1 kHz']" :key="lab" :x="90 + i * 120" y="394" text-anchor="middle" class="tick">{{ lab }}</text>
        <line :x1="needleX" :x2="needleX" y1="352" y2="382" class="needle" />
        <CircuitPill :x="Math.min(430, Math.max(110, needleX))" :y="340" :text="fmtHz(freqReal)" :tone="flickers ? 'rose' : 'paper'" :size="10" />
      </g>
    </Transition>

    <!-- ── gamma strip: power vs perceived brightness ── -->
    <Transition v-bind="fx">
      <g v-if="showGamma" class="gstrip">
        <text x="72" y="346" class="g-label">{{ tr('LED power (duty)', 'potencia LED (ciclo)') }}</text>
        <rect x="230" y="336" width="190" height="12" rx="6" class="g-track" />
        <rect x="230" y="336" :width="190 * duty" height="12" rx="6" class="g-fill" />
        <text x="428" y="346" class="g-val">{{ Math.round(duty * 100) }}%</text>
        <text x="72" y="374" class="g-label">{{ tr('looks this bright', 'brillo percibido') }}</text>
        <rect x="230" y="364" width="190" height="12" rx="6" class="g-track" />
        <rect x="230" y="364" :width="190 * perceived(duty)" height="12" rx="6" class="g-fill eye" />
        <text x="428" y="374" class="g-val">{{ Math.round(perceived(duty) * 100) }}%</text>
        <text x="72" y="404" class="g-note">
          {{ tr('"half as bright" needs only', '"medio brillo" requiere solo') }} ≈ {{ Math.round(halfLooks * 100) }}% → analogWrite {{ Math.round(halfLooks * 255) }}
        </text>
      </g>
    </Transition>

    <!-- ── loads ── -->
    <Transition v-bind="fx" mode="out-in">
      <!-- LED + resistor -->
      <g v-if="s.view === 'led'" key="led">
        <CircuitWire d="M650 52 V90" :color="pinCol" />
        <CircuitWire d="M650 190 V216" :color="ledCol" />
        <CircuitWire d="M650 284 V330" color="var(--v-zero)" />
        <CircuitFlow d="M650 52 V330" :speed="ledFlow" :spacing="26" />
        <path d="M630 330 H670 M638 338 H662 M646 346 H654" class="ground" />
        <CircuitResistor :x="650" :y="140" :rotate="90" :ohms="220" />
        <CircuitPill :x="714" :y="140" text="220 Ω" :size="10" />
        <g transform="translate(650 250)" class="led">
          <circle r="80" :fill="`url(#pg${uid})`" :opacity="ledB" class="halo" />
          <circle r="25" class="led-shadow" />
          <circle r="25" class="dome" :style="{ fill: domeFill }" />
          <path d="M-12 -14 A16 16 0 0 1 2 -19" class="shine" />
          <path d="M-10 -8 L0 9 L10 -8 Z" class="sym" />
          <line x1="-11" x2="11" y1="10" y2="10" class="sym-l" />
        </g>
        <CircuitPill :x="650" :y="40" text="PIN 9 ~" tone="sky" :size="11" />
        <CircuitPill :x="650" :y="368" :text="eyeText" :tone="eyeTone" :size="11" />
        <g v-if="s.code"><CircuitPill :x="650" :y="404" :text="code" tone="amber" :size="11" /></g>
      </g>

      <!-- motor through a MOSFET -->
      <g v-else-if="s.view === 'motor'" key="motor">
        <CircuitWire d="M560 168 V80 H700 V109" color="var(--v-high)" />
        <CircuitWire d="M700 171 V234" :color="drainCol" />
        <CircuitWire d="M700 266 V380 H560 V292" color="var(--v-zero)" />
        <CircuitWire d="M660 250 H680" :color="pinCol" />
        <CircuitFlow d="M560 168 V80 H700 V380 H560 V292" :speed="motorFlow" :spacing="24" />
        <CircuitBattery :x="560" :y="230" :volts="9" />
        <g class="motor">
          <circle cx="703" cy="143" r="31" class="m-shadow" />
          <circle cx="700" cy="140" r="31" class="m-body" />
          <g ref="rotor">
            <path d="M700 116 L706 140 L700 164 L694 140 Z" class="blade" />
            <path d="M676 140 L700 134 L724 140 L700 146 Z" class="blade" />
          </g>
          <circle cx="700" cy="140" r="6" class="hub" />
          <text x="742" y="124" class="m-t">M</text>
        </g>
        <g class="fet">
          <line x1="680" y1="234" x2="680" y2="266" class="fet-g" />
          <line x1="688" y1="228" x2="688" y2="272" class="fet-c" />
          <path d="M688 234 H700 M688 266 H700 M700 250 H694 M700 250 V266" class="fet-l" />
          <path d="M690 250 L698 245.5 L698 254.5 Z" class="fet-a" />
          <text x="712" y="254" class="fet-t">MOSFET</text>
        </g>
        <CircuitPill :x="628" :y="250" text="PIN 9 ~" tone="sky" :size="11" />
        <CircuitPill :x="630" :y="330" :text="`${tr('speed', 'velocidad')} ≈ ${Math.round(motorSpd * 100)}%`" :size="10" />
        <g v-if="s.code"><CircuitPill :x="640" :y="420" :text="code" tone="amber" :size="11" /></g>
      </g>

      <!-- hobby servo -->
      <g v-else key="servo">
        <CircuitWire d="M680 262 V318" :color="pinCol" />
        <path d="M627.7 159.7 A74 74 0 0 1 732.3 159.7" class="dial" />
        <text x="616" y="150" text-anchor="middle" class="tick">1 ms</text>
        <text x="680" y="126" text-anchor="middle" class="tick">1.5 ms</text>
        <text x="744" y="150" text-anchor="middle" class="tick">2 ms</text>
        <rect x="596" y="214" width="168" height="34" rx="6" class="sv-tab" />
        <rect x="613" y="203" width="140" height="62" rx="9" class="sv-shadow" />
        <rect x="610" y="200" width="140" height="62" rx="9" class="sv-body" />
        <text x="722" y="248" text-anchor="middle" class="sv-t">servo</text>
        <g :transform="`rotate(${hornDeg} 680 212)`">
          <path d="M673 212 V160 A7 7 0 0 1 687 160 V212 Z" class="horn" />
          <circle cx="680" cy="166" r="2.6" class="horn-hole" />
          <circle cx="680" cy="180" r="2.6" class="horn-hole" />
        </g>
        <circle cx="680" cy="212" r="12" class="shaft" />
        <circle cx="680" cy="212" r="4" class="hub" />
        <CircuitPill :x="680" :y="330" :text="tr('PIN 9 · signal', 'PIN 9 · señal')" tone="sky" :size="10" />
        <CircuitPill :x="680" :y="366" :text="`${s.pulse.toFixed(2)} ms → ${hornLabel}`" :size="11" />
        <g v-if="s.code"><CircuitPill :x="670" :y="404" :text="code" tone="amber" :size="10" /></g>
      </g>
    </Transition>

    <template v-if="s.controls.length" #controls>
      <UiSegment v-if="has('view')" v-model="s.view" :label="tr('Load', 'Carga')" :options="viewOptions" />
      <UiSlider
        v-if="has('duty') && !servo"
        v-model="s.duty"
        :label="tr('Duty cycle', 'Ciclo de trabajo')"
        :min="0"
        :max="1"
        :step="0.01"
        :format="(v) => `${Math.round(v * 100)}% · ${Math.round(v * 255)}/255`"
      />
      <UiSlider v-if="has('freq') && !servo" v-model="s.freq" :label="tr('Frequency', 'Frecuencia')" :min="1" :max="1000" log :snap="twoSig" :format="fmtHz" />
      <UiSlider
        v-if="has('pulse') && servo"
        v-model="s.pulse"
        :label="tr('Pulse width', 'Ancho de pulso')"
        :min="1"
        :max="2"
        :step="0.05"
        :format="(v) => `${v.toFixed(2)} ms`"
      />
      <button v-if="has('slow')" class="btn" :class="{ primary: s.slow }" @click="s.slow = !s.slow">
        {{ s.slow ? tr('Slow motion: on', 'Cámara lenta: sí') : tr('Slow motion: off', 'Cámara lenta: no') }}
      </button>
      <span v-if="canDrag" class="hint">{{ tr('Or drag the ⇔ handle on the scope.', 'O arrastra el control ⇔ en el osciloscopio.') }}</span>
    </template>
  </SceneFrame>
</template>

<style scoped>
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
.now {
  fill: #fff6c8;
  stroke: #7dff9a;
  stroke-width: 2;
  filter: drop-shadow(0 0 6px #fff6c8);
}
.bracket {
  fill: none;
  stroke: #f2c14e;
  stroke-width: 1.5;
}
.bracket.dim {
  stroke: #8fd3a0;
}
.scope-t {
  font-size: 10.5px;
  fill: #b7f5c4;
}
.avg {
  stroke: #f2c14e;
  stroke-width: 2;
  stroke-dasharray: 6 5;
}
.avg-bg {
  fill: #0f1d14;
  opacity: 0.85;
}
.avg-t {
  font-size: 10.5px;
  font-weight: 700;
  fill: #f2c14e;
}
.hit {
  fill: transparent;
}
.handle {
  touch-action: none;
}
.knob {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.handle:focus-visible {
  outline: none;
}
.handle:focus-visible .knob {
  stroke: var(--copper);
  stroke-width: 3;
}
.knob-t {
  font-size: 12px;
  font-weight: 800;
  fill: #1d1b18;
  pointer-events: none;
}
.axis-t {
  font-size: 11px;
  font-weight: 700;
  fill: var(--muted);
}
.caption {
  font-size: 11px;
  fill: var(--muted);
}
.zone-red {
  fill: var(--rose);
}
.zone-green {
  fill: var(--pcb);
}
.zone-frame {
  fill: none;
  stroke: var(--ink);
  stroke-width: 1.6;
}
.zone-t {
  font-size: 10px;
  font-weight: 700;
}
.zone-t.red {
  fill: var(--rose-ink);
}
.zone-t.green {
  fill: var(--pcb-ink);
}
.tick {
  font-size: 10.5px;
  fill: var(--muted);
}
.needle {
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
}
.g-label,
.g-val {
  font-size: 11px;
  font-weight: 700;
  fill: var(--ink);
}
.g-note {
  font-size: 11px;
  fill: var(--muted);
}
.g-track {
  fill: var(--paper-2);
  stroke: var(--ink);
  stroke-width: 1.4;
}
.g-fill {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.4;
}
.g-fill.eye {
  fill: #ec4a36;
}
.ground {
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
}
.halo {
  pointer-events: none;
}
.led-shadow {
  fill: var(--ink);
  transform: translate(2.5px, 3px);
}
.dome {
  stroke: var(--ink);
  stroke-width: 2.2;
}
.shine {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  opacity: 0.6;
}
.sym {
  fill: var(--ink);
  opacity: 0.85;
}
.sym-l {
  stroke: var(--ink);
  stroke-width: 3;
  opacity: 0.85;
}
.m-shadow,
.sv-shadow {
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
.fet-g,
.fet-c {
  stroke: var(--ink);
  stroke-width: 3.5;
  stroke-linecap: round;
}
.fet-l {
  fill: none;
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.fet-a {
  fill: var(--ink);
}
.fet-t {
  font-size: 11px;
  font-weight: 700;
  fill: var(--ink);
}
.dial {
  fill: none;
  stroke: var(--line);
  stroke-width: 2;
  stroke-dasharray: 4 5;
}
.sv-tab {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2;
}
.sv-body {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2.2;
}
.sv-t {
  font-size: 12px;
  font-weight: 800;
  fill: var(--sky-ink);
}
.horn {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
  transition: transform 0.2s;
}
.horn-hole {
  fill: var(--ink);
}
.shaft {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
}
.hint {
  font-size: 12px;
  color: var(--muted);
}
</style>
