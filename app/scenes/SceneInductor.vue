<script setup lang="ts">
/**
 * Inductors & relays.
 *  - coil view: battery → switch → coil, with field lines that grow with current, a rolling
 *    current / back-EMF chart, the switch-off kick (spark) and an optional flyback diode.
 *  - relay view: a coil pulls an armature (GSAP snap) that moves COM between NC and NO,
 *    switching a separate, isolated lamp circuit. Driven by a switch or an NPN transistor.
 * Time runs in slow motion: the real coil's τ = L/R is 10 ms.
 */
import gsap from 'gsap'

type View = 'coil' | 'relay'
type Wiring = 'NO' | 'NC'
type Driver = 'switch' | 'npn'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()

const s = useStepState(props, {
  view: 'coil' as View,
  on: false,
  diode: false,
  graph: false,
  restart: false,
  primed: false,
  wiring: 'NO' as Wiring,
  driver: 'switch' as Driver,
  controls: [] as string[],
})

// ── constants ──
const COIL = { v: 9, r: 90, l: 0.9, tau: 1.0 } // 100 mA, real τ = 10 ms, shown ×100 slower
const RELAY = { v: 5, r: 70, tau: 0.35 } // ≈ 71 mA coil
const VD = 0.7 // diode drop
const KICK = 150 // spike size (V) when the current is cut abruptly at full current
const FAST = 0.035 // how fast the current collapses with no diode (s, slow-mo)
const PULL_IN = 0.6
const DROP_OUT = 0.3
const W = 6 // chart window (s)
const LOAD_I = 0.5 // 12 V lamp

const supply = computed(() => (s.view === 'coil' ? COIL.v : RELAY.v))
const tau = computed(() => (s.view === 'coil' ? COIL.tau : RELAY.tau))
const iMax = computed(() => (s.view === 'coil' ? COIL.v / COIL.r : RELAY.v / RELAY.r))

// ── simulation state ──
const cur = ref(0) // coil current, 0..1 of iMax
const emf = ref(0) // back-EMF (V): + opposes a rise, − tries to keep current going
const now = ref(0)
const kickAt = ref(-99)
const kickPeak = ref(0)
const kickSize = ref(0)
const pulled = ref(false)
const arm = reactive({ p: 0 })
const fieldPhase = ref(0)
const samples: { t: number; i: number; e: number }[] = [{ t: -W, i: 0, e: 0 }]
const pathI = ref('')
const pathE = ref('')

const sparkCoil = ref<SVGGElement | null>(null)
const sparkSwitch = ref<SVGGElement | null>(null)
const sparkNpn = ref<SVGGElement | null>(null)
const clickEl = ref<SVGGElement | null>(null)

function spark(el: SVGGElement | null) {
  if (!el) return
  gsap.killTweensOf(el)
  gsap
    .timeline()
    .set(el, { opacity: 1, scale: 0.5, transformOrigin: '50% 50%' })
    .to(el, { scale: 1.15, duration: 0.07, ease: 'power2.out' })
    .to(el, { opacity: 0.25, duration: 0.05, repeat: 5, yoyo: true })
    .to(el, { opacity: 0, scale: 0.85, duration: 0.3 })
}

function onSwitchOff() {
  kickPeak.value = 0
  if (s.diode || cur.value < 0.05) return
  kickAt.value = now.value
  kickSize.value = -KICK * cur.value
  nextTick(() => {
    if (s.view === 'coil') spark(sparkCoil.value)
    else spark(s.driver === 'npn' ? sparkNpn.value : sparkSwitch.value)
  })
}

let lastOn = s.on
function setOn(v: boolean) {
  if (s.on === v) return
  s.on = v
  if (!v) onSwitchOff()
  lastOn = v
}

function setPulled(v: boolean, instant = false) {
  pulled.value = v
  gsap.killTweensOf(arm)
  if (instant) {
    arm.p = v ? 1 : 0
    return
  }
  gsap.to(arm, { p: v ? 1 : 0, duration: v ? 0.3 : 0.22, ease: v ? 'bounce.out' : 'power3.out' })
  if (v && clickEl.value) {
    gsap.killTweensOf(clickEl.value)
    gsap
      .timeline()
      .fromTo(clickEl.value, { opacity: 1, scale: 0.6, y: 0, transformOrigin: '50% 50%' }, { scale: 1.1, y: -8, duration: 0.25, ease: 'back.out(3)' })
      .to(clickEl.value, { opacity: 0, duration: 0.4, delay: 0.35 })
  }
}

// step changes
watch(
  () => props.state,
  () => {
    if (s.restart) {
      cur.value = 0
      emf.value = 0
    }
    if (s.primed) cur.value = 1
    if (s.view === 'relay') setPulled(cur.value > PULL_IN, true)
    if ((lastOn && !s.on) || (s.primed && !s.on)) onSwitchOff()
    lastOn = s.on
  },
)

onMounted(() => {
  if (s.primed) cur.value = 1
  if (s.view === 'relay') setPulled(cur.value > PULL_IN, true)
  if (s.primed && !s.on) onSwitchOff()
  gsap.ticker.add(tick)
})
onBeforeUnmount(() => {
  gsap.ticker.remove(tick)
  gsap.killTweensOf(arm)
})

// ── chart geometry ──
const G1 = { x: 50, y: 340, w: 320, h: 84 }
const G2 = { x: 435, y: 340, w: 320, h: 84 }
const y1 = (i: number) => G1.y + G1.h - i * G1.h
const y2 = (e: number) => Math.max(G2.y - 4, Math.min(G2.y + G2.h + 4, G2.y + G2.h / 2 - (e / 12) * (G2.h / 2)))

function build() {
  const t0 = now.value - W
  let a = ''
  let b = ''
  for (const p of samples) {
    const f = (p.t - t0) / W
    if (f < 0) continue
    a += `${a ? 'L' : 'M'}${(G1.x + f * G1.w).toFixed(1)} ${y1(p.i).toFixed(1)}`
    b += `${b ? 'L' : 'M'}${(G2.x + f * G2.w).toFixed(1)} ${y2(p.e).toFixed(1)}`
  }
  pathI.value = a
  pathE.value = b
}

function tick(_t: number, dtMs: number) {
  if (paused.value) return
  const dt = Math.min(0.05, dtMs / 1000)
  now.value += dt
  const T = tau.value
  const vs = supply.value
  let i = cur.value
  let e: number
  if (s.on) {
    i += (1 - i) * (1 - Math.exp(-dt / T))
    e = vs * (1 - i)
  } else if (s.diode) {
    // the coil's current circulates through the diode: L di/dt = −(iR + Vd)
    const d = VD / vs
    i = i > 0 ? Math.max(0, (i + d) * Math.exp(-dt / T) - d) : 0
    e = i > 0 ? -(i * vs + VD) : 0
  } else {
    // nowhere to go: the voltage shoots up (arc) and the current collapses fast
    e = i > 0.002 ? -KICK * i : 0
    i *= Math.exp(-dt / FAST)
    if (i < 0.002) i = 0
  }
  cur.value = i
  emf.value = e
  if (e < kickPeak.value) kickPeak.value = e

  if (s.view === 'relay') {
    if (!pulled.value && i > PULL_IN) setPulled(true)
    else if (pulled.value && i < DROP_OUT) setPulled(false)
  }

  fieldPhase.value += i * dt * 40
  samples.push({ t: now.value, i, e })
  while (samples.length > 2 && samples[1]!.t < now.value - W) samples.shift()
  if (s.graph && s.view === 'coil') build()
}

// ── derived ──
const ampsNow = computed(() => cur.value * iMax.value)
const coilSpeed = computed(() => flowSpeed(ampsNow.value, iMax.value))
const mainOn = computed(() => s.on && cur.value > 0.001)
const loopOn = computed(() => !s.on && s.diode && cur.value > 0.001)
const kickRecent = computed(() => now.value - kickAt.value < 2.5)
const kickInChart = computed(() => now.value - kickAt.value < W)
const signedV = (v: number) => (Math.abs(v) < 0.005 ? '0 V' : `${v < 0 ? '−' : '+'}${fmt(Math.abs(v), 'V', 2)}`)

const FIELD = [
  { rx: 95, ry: 30 },
  { rx: 115, ry: 52 },
  { rx: 135, ry: 74 },
]
const grow = computed(() => 0.55 + 0.45 * cur.value)

// relay geometry: armature pivots at (290, 176), rests at −7°, pulled to +4°
const theta = computed(() => -7 + 11 * arm.p)
const armY = (dx: number) => 176 + dx * Math.sin((theta.value * Math.PI) / 180)
const springPath = computed(() => {
  const y0 = 98
  const yEnd = armY(110) - 5
  const top = y0 + 6
  const bot = yEnd - 6
  const n = 9
  let d = `M400 ${y0} V${top}`
  for (let k = 1; k <= n; k++) d += ` L${k % 2 ? 392 : 408} ${(top + ((bot - top) * k) / (n + 1)).toFixed(1)}`
  return `${d} L400 ${bot.toFixed(1)} V${yEnd.toFixed(1)}`
})
const loadOn = computed(() => (s.wiring === 'NO' ? pulled.value : !pulled.value))
const termY = computed(() => (s.wiring === 'NO' ? 240 : 120))
const loadSpeed = computed(() => (loadOn.value ? flowSpeed(LOAD_I, 0.6) : 0))

/** zig-zag spark that jumps from a switch's right contact (cx, cy) up to the open lever tip */
const sparkPath = (cx: number, cy: number) =>
  [
    [0, -4],
    [-8, -14],
    [2, -20],
    [-9, -32],
    [-2, -38],
    [-9, -44],
  ]
    .map(([dx, dy], k) => `${k ? 'L' : 'M'}${cx + dx!} ${cy + dy!}`)
    .join(' ')

const { tr } = useLocale()
/** NO (normally open) is NA (normalmente abierto) in Spanish; NC stays NC */
const contactName = (w: Wiring) => (w === 'NO' ? tr('NO', 'NA') : 'NC')

const metrics = computed(() => {
  if (s.view === 'coil')
    return [
      { label: tr('Switch', 'Interruptor'), icon: '⏻', value: s.on ? tr('on', 'encendido') : tr('off', 'apagado') },
      { label: tr('Coil current', 'Corriente bobina'), icon: '↻', value: fmt(ampsNow.value, 'A', 2) },
      { label: tr('Back-EMF', 'Contra-FEM'), icon: '⚡', value: signedV(emf.value), warn: emf.value < -20 },
      { label: tr('Last kick', 'Último pico'), icon: '↯', value: kickPeak.value < -0.01 ? signedV(kickPeak.value) : '—', warn: kickPeak.value < -20 },
      { label: 'τ = L/R', icon: '⏱', value: '10 ms' },
    ]
  return [
    { label: tr('Coil', 'Bobina'), icon: '↻', value: fmt(ampsNow.value, 'A', 2) },
    { label: tr('Armature', 'Armadura'), icon: '⤓', value: pulled.value ? tr('pulled in', 'atraída') : tr('released', 'suelta') },
    { label: 'COM →', icon: '⇄', value: contactName(pulled.value ? 'NO' : 'NC') },
    { label: tr('Lamp', 'Lámpara'), icon: '☀', value: loadOn.value ? `${tr('on', 'encendida')} · ${fmt(LOAD_I, 'A')}` : tr('off', 'apagada') },
    { label: tr('Flyback diode', 'Diodo flyback'), icon: '▷|', value: s.diode ? tr('fitted', 'puesto') : tr('none', 'no hay'), warn: !s.diode },
  ]
})
</script>

<template>
  <SceneFrame
    :metrics="metrics"
    :aria-label="
      s.view === 'coil'
        ? tr('A coil switched on and off, with a current graph', 'Una bobina que se enciende y apaga, con una gráfica de corriente')
        : tr('A relay switching a lamp', 'Un relé que conmuta una lámpara')
    "
  >
    <!-- ═════════════ COIL VIEW ═════════════ -->
    <Transition v-bind="fx">
      <g v-if="s.view === 'coil'">
        <!-- magnetic field (behind everything) -->
        <g class="field" :style="{ opacity: Math.min(1, cur * 1.4) }">
          <ellipse
            v-for="(f, k) in FIELD"
            :key="k"
            cx="400"
            cy="130"
            :rx="f.rx * grow"
            :ry="f.ry * grow"
            class="field-line"
            :stroke-dashoffset="-fieldPhase * (1 + k * 0.25)"
          />
        </g>

        <CircuitWire d="M90 148 V130 H140" />
        <CircuitWire d="M220 130 H310" />
        <CircuitWire d="M490 130 H580 V290 H90 V272" />
        <template v-if="s.diode">
          <CircuitWire d="M245 130 V240 H370" />
          <CircuitWire d="M430 240 H580" />
        </template>

        <CircuitFlow d="M90 290 V130 H580 V290 Z" :speed="mainOn ? coilSpeed : 0" :visible="mainOn" />
        <CircuitFlow v-if="s.diode" d="M245 130 H580 V240 H245 Z" :speed="loopOn ? coilSpeed : 0" :visible="loopOn" />

        <CircuitBattery :x="90" :y="210" :volts="COIL.v" />
        <CircuitSwitch :x="180" :y="130" :closed="s.on" clickable @toggle="setOn(!s.on)" />
        <CircuitInductorCoil :x="400" :y="130" :energy="cur" />
        <template v-if="s.diode">
          <CircuitFlybackDiode :x="400" :y="240" :active="loopOn" />
          <circle cx="245" cy="130" r="6" class="node" />
          <circle cx="580" cy="240" r="6" class="node" />
          <CircuitPill :x="505" :y="214" :text="tr('flyback diode', 'diodo flyback')" tone="sky" :size="10" />
        </template>

        <CircuitPill :x="690" :y="90" :text="tr('slow motion ×100', 'cámara lenta ×100')" :size="10" />
        <CircuitPill :x="690" :y="130" text="L 0.9 H · R 90 Ω" :size="10" />

        <Transition v-bind="fx">
          <g v-if="loopOn"><CircuitPill :x="690" :y="240" :text="tr('current loops via diode', 'recircula por el diodo')" tone="sky" :size="10" /></g>
        </Transition>
        <Transition v-bind="fx">
          <g v-if="kickRecent">
            <CircuitPill :x="180" :y="56" :text="tr(`kick ≈ ${signedV(kickSize)}!`, `¡pico ≈ ${signedV(kickSize)}!`)" tone="rose" :size="11" />
          </g>
        </Transition>
        <Transition v-bind="fx">
          <g v-if="!s.on && cur < 0.01 && !kickRecent">
            <CircuitPill :x="180" :y="196" :text="tr('click the switch', 'haz clic aquí')" tone="green" :size="10" />
          </g>
        </Transition>

        <!-- spark across the open switch -->
        <g ref="sparkCoil" class="spark" opacity="0">
          <circle cx="215" cy="108" r="24" class="spark-glow" />
          <path :d="sparkPath(220, 130)" class="spark-bolt-o" />
          <path :d="sparkPath(220, 130)" class="spark-bolt" />
        </g>

        <!-- charts -->
        <Transition v-bind="fx">
          <g v-if="s.graph">
            <rect x="30" y="312" width="360" height="128" rx="12" class="card" />
            <text x="44" y="330" class="card-t">{{ tr('coil current', 'corriente de la bobina') }}</text>
            <line :x1="G1.x" :x2="G1.x + G1.w" :y1="G1.y" :y2="G1.y" class="ref-line" />
            <text :x="G1.x + G1.w" :y="G1.y - 4" text-anchor="end" class="tick">100 mA</text>
            <path :d="`M${G1.x} ${G1.y - 4} V${G1.y + G1.h} H${G1.x + G1.w}`" class="axis" />
            <text :x="G1.x - 5" :y="G1.y + G1.h + 4" text-anchor="end" class="tick">0</text>
            <path :d="pathI" class="trace" />
            <circle :cx="G1.x + G1.w" :cy="y1(cur)" r="5" class="dot" />
            <text :x="G1.x + G1.w" :y="436" text-anchor="end" class="tick">{{ tr('last 6 s →', 'últimos 6 s →') }}</text>

            <rect x="415" y="312" width="360" height="128" rx="12" class="card" />
            <text x="429" y="330" class="card-t">{{ tr('back-EMF', 'fuerza contraelectromotriz') }}</text>
            <line :x1="G2.x" :x2="G2.x + G2.w" :y1="y2(9)" :y2="y2(9)" class="ref-line" />
            <line :x1="G2.x" :x2="G2.x + G2.w" :y1="y2(-9)" :y2="y2(-9)" class="ref-line" />
            <line :x1="G2.x" :x2="G2.x + G2.w" :y1="y2(0)" :y2="y2(0)" class="axis thin" />
            <path :d="`M${G2.x} ${G2.y - 4} V${G2.y + G2.h + 4}`" class="axis" />
            <text :x="G2.x - 5" :y="y2(9) + 4" text-anchor="end" class="tick">+9</text>
            <text :x="G2.x - 5" :y="y2(0) + 4" text-anchor="end" class="tick">0</text>
            <text :x="G2.x - 5" :y="y2(-9) + 4" text-anchor="end" class="tick">−9</text>
            <path :d="pathE" class="trace emf" />
            <circle :cx="G2.x + G2.w" :cy="y2(emf)" r="5" class="dot" />
            <text :x="G2.x + G2.w" :y="436" text-anchor="end" class="tick">{{ tr('volts · last 6 s →', 'voltios · últimos 6 s →') }}</text>
            <g v-if="kickInChart">
              <CircuitPill
                :x="690"
                :y="326"
                :text="tr(`off the chart: ${signedV(kickSize)}`, `fuera de escala: ${signedV(kickSize)}`)"
                tone="rose"
                :size="9"
              />
            </g>
          </g>
        </Transition>
      </g>
    </Transition>

    <!-- ═════════════ RELAY VIEW ═════════════ -->
    <Transition v-bind="fx">
      <g v-if="s.view === 'relay'">
        <rect x="272" y="84" width="306" height="300" rx="16" class="case" />
        <text x="425" y="374" text-anchor="middle" class="case-t">{{ tr('relay', 'relé') }}</text>

        <!-- control circuit wires -->
        <template v-if="s.driver === 'switch'">
          <CircuitWire d="M90 213 V180 H135" />
          <CircuitWire d="M215 180 H260 V230 H318" />
          <CircuitWire d="M318 320 H260 V372 H90 V337" />
        </template>
        <template v-else>
          <CircuitWire d="M90 213 V180 H260 V230 H318" />
          <CircuitWire d="M318 320 H260 V372 H195" />
          <CircuitWire d="M155 372 H90 V337" />
          <CircuitWire d="M175 402 V418 H232" />
        </template>
        <template v-if="s.diode">
          <CircuitWire d="M260 230 V245" />
          <CircuitWire d="M260 305 V320" />
        </template>
        <CircuitFlow d="M90 337 V180 H260 V230 H330 V320 H260 V372 H90 Z" :speed="mainOn ? coilSpeed : 0" :visible="mainOn" :spacing="34" />
        <CircuitFlow v-if="s.diode" d="M330 230 V320 H260 V230 Z" :speed="loopOn ? coilSpeed : 0" :visible="loopOn" :spacing="26" />

        <!-- load circuit wires -->
        <CircuitWire d="M290 176 V70 H730 V128" />
        <CircuitWire d="M730 192 V228" />
        <CircuitWire :d="`M560 ${termY} H600 V410 H730 V352`" />
        <CircuitWire d="M446 140 V120 H560" />
        <CircuitWire d="M446 204 V240 H560" />
        <CircuitFlow d="M730 228 V70 H290 V176" :speed="loadSpeed" :visible="loadOn" />
        <CircuitFlow :d="`M560 ${termY} H600 V410 H730 V352`" :speed="loadSpeed" :visible="loadOn" />

        <!-- parts -->
        <CircuitBattery :x="90" :y="275" :volts="RELAY.v" />
        <CircuitSwitch v-if="s.driver === 'switch'" :x="175" :y="180" :closed="s.on" clickable :label="tr('coil switch', 'interruptor')" @toggle="setOn(!s.on)" />
        <g v-else class="npn">
          <circle cx="175" cy="380" r="22" class="t-body" :class="{ on: s.on }" />
          <line x1="163" y1="388" x2="187" y2="388" class="t-bar" />
          <path d="M181 388 L195 372" class="t-lead" />
          <path d="M169 388 L155 372" class="t-lead" />
          <path d="M157 374 L165.3 377.9 L159.3 383.1 Z" class="t-arrow" />
          <line x1="175" y1="388" x2="175" y2="402" class="t-lead" />
          <g class="clickable" role="button" tabindex="0" :aria-label="tr('Toggle the logic pin', 'Alternar el pin lógico')" @click="setOn(!s.on)" @keydown.enter.space.prevent="setOn(!s.on)">
            <CircuitPill :x="262" :y="418" :text="`pin ${s.on ? tr('HIGH', 'ALTO') : tr('LOW', 'BAJO')}`" :tone="s.on ? 'green' : 'paper'" :size="10" />
          </g>
        </g>
        <CircuitPill :x="130" :y="120" text="control · 5 V" tone="sky" :size="10" />

        <!-- iron yoke, coil, armature -->
        <path d="M284 176 V372 H344 V362 H296 V176 Z" class="yoke" />
        <CircuitInductorCoil :x="330" :y="274" :rotate="90" :core="88" :leads="false" :energy="cur" />
        <text x="362" y="300" class="lbl">{{ tr('coil', 'bobina') }}</text>
        <template v-if="s.diode">
          <CircuitFlybackDiode :x="260" :y="275" :rotate="90" :active="loopOn" />
          <circle cx="260" cy="230" r="5" class="node" />
          <circle cx="260" cy="320" r="5" class="node" />
        </template>

        <rect x="388" y="92" width="24" height="7" rx="2" class="anchor" />
        <path :d="springPath" class="spring" />
        <text x="386" y="124" text-anchor="end" class="lbl">{{ tr('spring', 'resorte') }}</text>

        <!-- fixed contacts -->
        <rect x="440" y="138" width="12" height="13" rx="2" class="pad" :class="{ live: !pulled }" />
        <rect x="440" y="193" width="12" height="13" rx="2" class="pad" :class="{ live: pulled }" />
        <circle cx="560" cy="120" r="6" class="post" />
        <circle cx="560" cy="240" r="6" class="post" />

        <g :transform="`rotate(${theta} 290 176)`">
          <rect x="290" y="171" width="160" height="10" rx="3" class="armature" />
          <circle cx="446" cy="176" r="6" class="contact" />
        </g>
        <circle cx="290" cy="176" r="6" class="pivot" />
        <text x="362" y="212" class="lbl">{{ tr('armature', 'armadura') }}</text>

        <CircuitPill :x="505" :y="100" text="NC" :tone="s.wiring === 'NC' ? 'green' : 'paper'" :size="11" />
        <CircuitPill :x="505" :y="262" :text="contactName('NO')" :tone="s.wiring === 'NO' ? 'green' : 'paper'" :size="11" />
        <CircuitPill :x="330" :y="52" text="COM" tone="amber" :size="11" />

        <!-- load -->
        <CircuitBulb :x="730" :y="160" :rotate="90" :brightness="loadOn ? 1 : 0" />
        <CircuitBattery :x="730" :y="290" :volts="12" />
        <CircuitPill :x="640" :y="48" :text="tr('load · 12 V', 'carga · 12 V')" tone="amber" :size="10" />
        <CircuitPill :x="425" :y="412" :text="tr('slow motion', 'cámara lenta')" :size="10" />

        <g ref="clickEl" opacity="0"><text x="345" y="148" text-anchor="middle" class="click-t">{{ tr('click!', '¡clic!') }}</text></g>

        <Transition v-bind="fx">
          <g v-if="kickRecent">
            <CircuitPill :x="100" :y="420" :text="tr(`kick ≈ ${signedV(kickSize)}!`, `¡pico ≈ ${signedV(kickSize)}!`)" tone="rose" :size="11" />
          </g>
        </Transition>

        <!-- sparks -->
        <g ref="sparkSwitch" class="spark" opacity="0">
          <circle cx="210" cy="158" r="24" class="spark-glow" />
          <path :d="sparkPath(215, 180)" class="spark-bolt-o" />
          <path :d="sparkPath(215, 180)" class="spark-bolt" />
        </g>
        <g ref="sparkNpn" class="spark" opacity="0">
          <circle cx="175" cy="380" r="34" class="spark-glow" />
          <path d="M150 352 L160 362 L154 366 L166 376" class="spark-bolt-o" />
          <path d="M150 352 L160 362 L154 366 L166 376" class="spark-bolt" />
          <path d="M202 352 L192 362 L198 366 L186 376" class="spark-bolt-o" />
          <path d="M202 352 L192 362 L198 366 L186 376" class="spark-bolt" />
        </g>
      </g>
    </Transition>

    <template v-if="s.controls.length" #controls>
      <button v-if="s.controls.includes('switch')" class="btn" :class="{ primary: s.on }" @click="setOn(!s.on)">
        {{
          s.view === 'relay' && s.driver === 'npn'
            ? s.on
              ? tr('Pin → LOW', 'Pin → BAJO')
              : tr('Pin → HIGH', 'Pin → ALTO')
            : s.on
              ? tr('Switch off', 'Apagar')
              : tr('Switch on', 'Encender')
        }}
      </button>
      <button v-if="s.controls.includes('diode')" class="btn" :class="{ primary: s.diode }" @click="s.diode = !s.diode">
        {{ s.diode ? tr('Remove flyback diode', 'Quitar diodo flyback') : tr('Fit flyback diode', 'Poner diodo flyback') }}
      </button>
      <UiSegment
        v-if="s.controls.includes('wiring')"
        v-model="s.wiring"
        :label="tr('Lamp wired to', 'Lámpara conectada a')"
        :options="[
          { value: 'NO', label: contactName('NO') },
          { value: 'NC', label: 'NC' },
        ]"
      />
      <UiSegment
        v-if="s.controls.includes('driver')"
        v-model="s.driver"
        :label="tr('Coil driven by', 'Bobina controlada por')"
        :options="[
          { value: 'switch', label: tr('switch', 'interruptor') },
          { value: 'npn', label: 'transistor' },
        ]"
      />
    </template>
  </SceneFrame>
</template>

<style scoped>
.field-line {
  fill: none;
  stroke: var(--lilac-ink);
  stroke-width: 2;
  stroke-dasharray: 10 8;
  opacity: 0.7;
}
.field {
  transition: opacity 0.15s;
}
.node {
  fill: var(--ink);
}
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1;
}
.card-t {
  font-size: 11.5px;
  font-weight: 800;
  fill: var(--ink);
}
.axis {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.axis.thin {
  stroke-width: 1;
  opacity: 0.5;
}
.ref-line {
  stroke: var(--line);
  stroke-dasharray: 4 4;
}
.trace {
  fill: none;
  stroke: var(--copper);
  stroke-width: 3;
  stroke-linejoin: round;
}
.trace.emf {
  stroke: var(--lilac-ink);
}
.dot {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.tick {
  font-size: 10px;
  fill: var(--muted);
}
.spark {
  pointer-events: none;
}
.spark-glow {
  fill: var(--amber);
  opacity: 0.45;
  filter: url(#cs-glow);
}
.spark-bolt-o {
  fill: none;
  stroke: var(--accent);
  filter: url(#cs-glow);
  stroke-width: 6;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.spark-bolt {
  fill: none;
  stroke: #fff4ea;
  stroke-width: 3;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.case {
  fill: color-mix(in oklab, var(--paper-3) 60%, transparent);
  stroke: var(--line);
  stroke-width: 2;
  stroke-dasharray: 7 6;
}
.case-t {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  fill: var(--muted);
}
.yoke {
  fill: url(#cs-metal-h);
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linejoin: round;
}
.armature {
  fill: url(#cs-metal);
  stroke: var(--ink);
  stroke-width: 2;
}
.contact,
.pad {
  fill: url(#cs-metal);
  stroke: var(--ink);
  stroke-width: 1.8;
  transition: fill 0.2s;
}
.pad.live {
  fill: var(--amber);
}
.pivot {
  fill: var(--rose-ink);
  stroke: var(--ink);
  stroke-width: 2;
}
.post {
  fill: url(#cs-metal);
  stroke: var(--ink);
  stroke-width: 2;
}
.anchor {
  fill: var(--ink);
}
.spring {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2.2;
  stroke-linejoin: round;
}
.lbl {
  font-size: 10.5px;
  font-weight: 700;
  fill: var(--muted);
}
.click-t {
  font-size: 14px;
  font-weight: 800;
  fill: var(--copper);
}
.t-body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
  transition: fill 0.3s;
  filter: url(#cs-lift);
}
.t-body.on {
  fill: var(--pcb);
}
.t-bar {
  stroke: var(--ink);
  stroke-width: 5;
  stroke-linecap: round;
}
.t-lead {
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
  fill: none;
}
.t-arrow {
  fill: var(--ink);
}
</style>
