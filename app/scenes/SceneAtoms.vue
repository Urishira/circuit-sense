<script setup lang="ts">
/**
 * Lesson "atoms": one atom (protons, neutrons, electrons), forces between charges,
 * the free-electron sea inside copper, static electricity and drift current.
 */
import gsap from 'gsap'

type View = 'atom' | 'forces' | 'metal' | 'static'
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()
const uid = useId()
const { tr } = useLocale()

const s = useStepState(
  props,
  {
    view: 'atom' as View,
    labels: false,
    controls: false,
    a: 1,
    b: -1,
    push: 0,
    counter: false,
    // local, user-editable (reset on every step)
    electrons: 3,
    rubs: 0,
  },
  ['push'],
)

const PROTON = '#e5604f'
const NEUTRON = '#b9b1a5'
const sgn = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

/* ───────────────────────── atom ───────────────────────── */
const PROTONS = 3
const NEUTRONS = 4
const AY = 235
const R_IN = 70
const R_OUT = 135
const NUCLEUS = [
  { x: 0, y: -23, p: false },
  { x: 19.9, y: -11.5, p: false },
  { x: 19.9, y: 11.5, p: true },
  { x: 0, y: 23, p: false },
  { x: -19.9, y: 11.5, p: false },
  { x: -19.9, y: -11.5, p: true },
  { x: 0, y: 0, p: true },
]

const lay = reactive({ cx: s.labels ? 320 : 400 })
watch(
  () => s.labels,
  (l) => gsap.to(lay, { cx: l ? 320 : 400, duration: 0.8, ease: 'power2.inOut', overwrite: true }),
)

const charge = computed(() => PROTONS - s.electrons)
const ionWord = computed(() =>
  charge.value === 0
    ? tr('neutral atom', 'átomo neutro')
    : charge.value > 0
      ? tr(`positive ion (${sgn(charge.value)})`, `ion positivo (${sgn(charge.value)})`)
      : tr(`negative ion (${sgn(charge.value)})`, `ion negativo (${sgn(charge.value)})`),
)

const atomEls: (SVGGElement | null)[] = []
function setAtomEl(i: number, el: unknown) {
  atomEls[i] = (el as SVGGElement | null) ?? null
}
let tA = 0
function placeAtom() {
  const n = s.electrons
  const inner = Math.min(2, n)
  const outer = n - inner
  for (let i = 0; i < n; i++) {
    const el = atomEls[i]
    if (!el) continue
    let a: number
    let r: number
    if (i < inner) {
      a = tA * 1.6 + (i * 2 * Math.PI) / inner
      r = R_IN
    } else {
      const j = i - inner
      a = tA * 0.85 + (j * 2 * Math.PI) / outer + 0.7
      r = R_OUT
    }
    el.setAttribute('transform', `translate(${(lay.cx + r * Math.cos(a)).toFixed(1)} ${(AY + r * Math.sin(a)).toFixed(1)})`)
  }
}

/* ───────────────────────── forces ───────────────────────── */
const PIV_A = 270
const PIV_B = 530
const PIV_Y = 58
const STR = 190
const swing = reactive({ a: 0, b: 0 })
const prod = computed(() => s.a * s.b)
watch(
  () => [s.a, s.b, s.view],
  () => {
    const d = s.view !== 'forces' ? 0 : prod.value < 0 ? 62 : prod.value > 0 ? -62 : 0
    gsap.to(swing, { a: d, b: -d, duration: 1.4, ease: 'elastic.out(1, 0.45)', overwrite: true })
  },
  { immediate: true },
)
const ballA = computed(() => ({ x: PIV_A + swing.a, y: PIV_Y + Math.sqrt(STR * STR - swing.a * swing.a) }))
const ballB = computed(() => ({ x: PIV_B + swing.b, y: PIV_Y + Math.sqrt(STR * STR - swing.b * swing.b) }))
const forceWord = computed(() => (prod.value < 0 ? 'attract' : prod.value > 0 ? 'repel' : 'none'))
const forceText = computed(() =>
  forceWord.value === 'attract' ? tr('attract', 'se atraen') : forceWord.value === 'repel' ? tr('repel', 'se repelen') : tr('none', 'ninguna'),
)
const chargeWord = (q: number) =>
  q > 0 ? tr('positive', 'positiva') : q < 0 ? tr('negative', 'negativa') : tr('neutral', 'neutra')

const SIGNS_CHARGED = [
  { x: 0, y: 0 },
  { x: -17, y: -15 },
  { x: 17, y: -15 },
  { x: -17, y: 15 },
  { x: 17, y: 15 },
]
const SIGNS_NEUTRAL = [
  { x: -17, y: -13, c: 1 },
  { x: 0, y: -13, c: -1 },
  { x: 17, y: -13, c: 1 },
  { x: -17, y: 13, c: -1 },
  { x: 0, y: 13, c: 1 },
  { x: 17, y: 13, c: -1 },
]
function signsFor(q: number) {
  return q === 0 ? SIGNS_NEUTRAL : SIGNS_CHARGED.map((p) => ({ ...p, c: q }))
}
function ballFill(q: number) {
  if (q > 0) return `color-mix(in oklab, ${PROTON} 55%, var(--paper-3))`
  if (q < 0) return 'color-mix(in oklab, var(--amber) 75%, var(--paper-3))'
  return 'var(--paper-3)'
}
function arrow(x: number, y: number, dir: number, len = 44) {
  const x2 = x + dir * len
  return { line: `M${x} ${y} H${x2 - dir * 8}`, head: `M${x2} ${y} l${-dir * 12} -7 v14 Z` }
}
const chargeOpts = [
  { value: 1, label: '+', color: PROTON },
  { value: 0, label: '0' },
  { value: -1, label: '−', color: 'var(--amber)' },
]

/* ───────────────────────── metal ───────────────────────── */
const SL = { x0: 80, x1: 720, y0: 130, y1: 330 }
const EX0 = SL.x0 + 8
const EX1 = SL.x1 - 8
const EY0 = SL.y0 + 8
const EY1 = SL.y1 - 8
const GATE_X = 400
const IONS: { x: number; y: number }[] = []
for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) IONS.push({ x: 112 + c * 64, y: 165 + r * 65 })

interface Free {
  x: number
  y: number
  vx: number
  vy: number
  t: number
}
const V_RANDOM = 85
const DRIFT_MAX = 110
const N_FREE = 56
function kick(e: Free) {
  const a = Math.random() * Math.PI * 2
  e.vx = V_RANDOM * Math.cos(a)
  e.vy = V_RANDOM * Math.sin(a)
  e.t = 0.25 + Math.random() * 0.5
}
const free: Free[] = Array.from({ length: N_FREE }, () => {
  const e = { x: EX0 + Math.random() * (EX1 - EX0), y: EY0 + Math.random() * (EY1 - EY0), vx: 0, vy: 0, t: 0 }
  kick(e)
  return e
})
const metalEls: (SVGGElement | null)[] = []
function setMetalEl(i: number, el: unknown) {
  metalEls[i] = (el as SVGGElement | null) ?? null
}
const gateEl = ref<SVGLineElement | null>(null)

// gate counter
let simT = 0
let countStart = 0
let lastRateAt = 0
let crossLog: { t: number; d: number }[] = []
const total = ref(0)
const rate = ref(0)
function resetCounter() {
  crossLog = []
  total.value = 0
  rate.value = 0
  countStart = simT
  lastRateAt = simT
}
watch(() => props.step, resetCounter)

function stepMetal(dt: number) {
  const drift = s.push * DRIFT_MAX
  const wrap = s.push > 0.01
  const W = EX1 - EX0
  for (let i = 0; i < free.length; i++) {
    const e = free[i]!
    if (dt > 0) {
      e.t -= dt
      if (e.t <= 0) kick(e)
      const px = e.x
      e.x += (e.vx + drift) * dt
      e.y += e.vy * dt
      if (e.y < EY0) {
        e.y = 2 * EY0 - e.y
        e.vy = -e.vy
      } else if (e.y > EY1) {
        e.y = 2 * EY1 - e.y
        e.vy = -e.vy
      }
      if (wrap) {
        if (e.x > EX1) e.x -= W
        else if (e.x < EX0) e.x += W
      } else if (e.x > EX1) {
        e.x = 2 * EX1 - e.x
        e.vx = -e.vx
      } else if (e.x < EX0) {
        e.x = 2 * EX0 - e.x
        e.vx = -e.vx
      }
      if (s.counter && Math.abs(e.x - px) < 100) {
        const d = px < GATE_X && e.x >= GATE_X ? 1 : px >= GATE_X && e.x < GATE_X ? -1 : 0
        if (d) {
          crossLog.push({ t: simT, d })
          total.value += d
          if (gateEl.value) gsap.fromTo(gateEl.value, { opacity: 1 }, { opacity: 0.45, duration: 0.5, overwrite: true })
        }
      }
    }
    metalEls[i]?.setAttribute('transform', `translate(${e.x.toFixed(1)} ${e.y.toFixed(1)})`)
  }
  if (s.counter && simT - lastRateAt >= 1) {
    crossLog = crossLog.filter((c) => c.t > simT - 4)
    const window = Math.max(1, Math.min(4, simT - countStart))
    rate.value = Math.round(crossLog.reduce((sum, c) => sum + c.d, 0) / window)
    lastRateAt = simT
  }
}

/* ───────────────────────── static ───────────────────────── */
const WOOL = [
  { x: 160, y: 215, r: 42 },
  { x: 215, y: 198, r: 44 },
  { x: 272, y: 214, r: 42 },
  { x: 146, y: 262, r: 40 },
  { x: 296, y: 262, r: 40 },
  { x: 178, y: 302, r: 40 },
  { x: 262, y: 302, r: 42 },
  { x: 220, y: 256, r: 58 },
]
const MAX_RUBS = 5
function grid(xs: number[], ys: number[]) {
  const plus: { x: number; y: number }[] = []
  const minus: { x: number; y: number }[] = []
  ys.forEach((y, r) => xs.forEach((x, c) => ((r + c) % 2 === 0 ? plus : minus).push({ x, y })))
  return { plus, minus }
}
const woolGrid = grid([160, 200, 240, 280], [215, 250, 285])
// electrons closest to the balloon leave first
const woolMinus = [...woolGrid.minus].sort((p, q) => q.x - p.x || p.y - q.y)
const balloonGrid = grid([545, 580, 615], [150, 185, 220, 255])
const EXTRA = [
  { x: 598, y: 202 },
  { x: 562, y: 167 },
  { x: 562, y: 237 },
  { x: 598, y: 167 },
  { x: 598, y: 237 },
]
const PIVOT = { x: 600, y: 425 }
const tilt = reactive({ k: 0 })
const tiltDeg = computed(() => -tilt.k * 14)
watch(
  () => [s.rubs, s.view],
  () => {
    const k = s.view === 'static' && s.rubs > 0 ? Math.min(1, 0.45 + 0.11 * s.rubs) : 0
    gsap.to(tilt, { k, duration: 1.3, ease: 'elastic.out(1, 0.5)', overwrite: true })
  },
)

const woolEl = ref<SVGGElement | null>(null)
const flyer = ref<SVGGElement | null>(null)
const flyingIdx = ref(-1)
let flight: gsap.core.Tween | null = null

function toWorld(p: { x: number; y: number }) {
  const th = (tiltDeg.value * Math.PI) / 180
  const dx = p.x - PIVOT.x
  const dy = p.y - PIVOT.y
  return { x: PIVOT.x + dx * Math.cos(th) - dy * Math.sin(th), y: PIVOT.y + dx * Math.sin(th) + dy * Math.cos(th) }
}

function rub() {
  if (flyingIdx.value >= 0 || s.rubs >= MAX_RUBS) return
  const k = s.rubs
  const from = woolMinus[k]!
  const to = EXTRA[k]!
  flyingIdx.value = k
  if (woolEl.value) gsap.fromTo(woolEl.value, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.3)' })
  const prog = { p: 0 }
  const place = () => {
    const end = toWorld(to)
    const x = from.x + (end.x - from.x) * prog.p
    const y = from.y + (end.y - from.y) * prog.p - 90 * Math.sin(Math.PI * prog.p)
    flyer.value?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
  }
  place()
  flight = gsap.to(prog, {
    p: 1,
    duration: 0.75,
    ease: 'power1.inOut',
    onUpdate: place,
    onComplete: () => {
      s.rubs = k + 1
      flyingIdx.value = -1
      flight = null
    },
  })
}
function resetStatic() {
  flight?.kill()
  flight = null
  flyingIdx.value = -1
  s.rubs = 0
}
watch(() => props.step, () => {
  flight?.kill()
  flight = null
  flyingIdx.value = -1
})

/* ───────────────────────── ticker ───────────────────────── */
function tick(_t: number, dtMs: number) {
  const dt = paused.value ? 0 : Math.min(dtMs, 50) / 1000
  if (s.view === 'atom') {
    tA += dt
    placeAtom()
  } else if (s.view === 'metal') {
    simT += dt
    stepMetal(dt)
  }
}
watch(
  () => [s.view, s.electrons],
  () => {
    if (s.view === 'atom') placeAtom()
    else if (s.view === 'metal') stepMetal(0)
  },
  { flush: 'post' },
)
onMounted(() => {
  gsap.ticker.add(tick)
  tick(0, 0)
})
onBeforeUnmount(() => {
  gsap.ticker.remove(tick)
  flight?.kill()
  gsap.killTweensOf([lay, swing, tilt])
})

/* ───────────────────────── frame ───────────────────────── */
const metrics = computed(() => {
  switch (s.view) {
    case 'forces':
      return [
        { label: tr('Ball A', 'Bola A'), icon: 'A', value: sgn(s.a) },
        { label: tr('Ball B', 'Bola B'), icon: 'B', value: sgn(s.b) },
        { label: tr('Force', 'Fuerza'), icon: '⇄', value: forceText.value },
      ]
    case 'metal': {
      const m = [
        { label: tr('Free electrons', 'Electrones libres'), icon: '−', value: tr(`${N_FREE} shown`, `${N_FREE} visibles`) },
        { label: tr('Random speed', 'Velocidad aleatoria'), icon: '✳', value: '~1000 km/s' },
        { label: tr('Drift', 'Deriva'), icon: '→', value: s.push > 0.005 ? fmt(s.push * 1e-4, 'm/s', 2) : '0' },
        { label: tr('Current', 'Corriente'), icon: '↻', value: s.push > 0.005 ? tr('flowing', 'circulando') : tr('none', 'ninguna') },
      ]
      if (s.counter) m.push({ label: tr('Through gate', 'Por la puerta'), icon: '⊢', value: `${sgn(rate.value)} e⁻/s` })
      return m
    }
    case 'static':
      return [
        { label: tr('Wool', 'Lana'), icon: '≋', value: sgn(s.rubs) },
        { label: tr('Balloon', 'Globo'), icon: '◯', value: sgn(-s.rubs) },
        { label: tr('Electrons moved', 'Electrones movidos'), icon: '−', value: String(s.rubs) },
        { label: tr('Force', 'Fuerza'), icon: '⇄', value: s.rubs ? tr('attract', 'se atraen') : tr('none', 'ninguna') },
      ]
    default:
      return [
        { label: tr('Protons', 'Protones'), icon: '+', value: String(PROTONS) },
        { label: tr('Neutrons', 'Neutrones'), icon: '0', value: String(NEUTRONS) },
        { label: tr('Electrons', 'Electrones'), icon: '−', value: String(s.electrons) },
        {
          label: tr('Charge', 'Carga'),
          icon: '±',
          value: charge.value === 0 ? tr('0 (neutral)', '0 (neutro)') : `${sgn(charge.value)} (ion)`,
        },
      ]
  }
})

const legend = computed(() => {
  const electron = { label: tr('electron (−)', 'electrón (−)'), color: 'var(--amber)' }
  switch (s.view) {
    case 'forces':
      return [
        { label: tr('positive', 'positiva'), color: PROTON },
        { label: tr('negative', 'negativa'), color: 'var(--amber)' },
      ]
    case 'metal':
      return [
        { label: tr('free electron (−)', 'electrón libre (−)'), color: 'var(--amber)' },
        { label: tr('copper ion (+)', 'ion de cobre (+)'), color: 'var(--copper)' },
      ]
    case 'static':
      return [electron, { label: tr('positive charge (+)', 'carga positiva (+)'), color: PROTON }]
    default:
      return [
        { label: tr('proton (+)', 'protón (+)'), color: PROTON },
        { label: tr('neutron (0)', 'neutrón (0)'), color: NEUTRON },
        electron,
      ]
  }
})

const aria = computed(
  () =>
    ({
      atom: tr('An atom with protons, neutrons and orbiting electrons', 'Un átomo con protones, neutrones y electrones en órbita'),
      forces: tr('Two charged balls attracting or repelling', 'Dos bolas con carga que se atraen o se repelen'),
      metal: tr('Free electrons moving between fixed copper ions', 'Electrones libres moviéndose entre iones de cobre fijos'),
      static: tr('Rubbing a balloon on wool moves electrons', 'Frotar un globo con lana mueve electrones'),
    })[s.view],
)

const hasControls = computed(
  () => (s.view === 'atom' && s.controls) || s.view === 'forces' || (s.view === 'metal' && s.controls) || s.view === 'static',
)
</script>

<template>
  <SceneFrame :metrics="metrics" :legend="legend" :flow-legend="false" :aria-label="aria">
    <defs>
      <clipPath :id="`slab${uid}`">
        <rect :x="SL.x0" :y="SL.y0" :width="SL.x1 - SL.x0" :height="SL.y1 - SL.y0" rx="22" />
      </clipPath>
    </defs>

    <Transition v-bind="fx" mode="out-in">
      <!-- ───────────── single atom ───────────── -->
      <g v-if="s.view === 'atom'" key="atom">
        <!-- leaders (under everything) -->
        <g class="leader">
          <line v-if="!s.labels" x1="185" y1="135" :x2="lay.cx - 14" :y2="AY - 10" />
          <line v-if="s.labels" x1="151" y1="135" :x2="lay.cx - 19.9" :y2="AY - 11.5" />
          <line v-if="s.labels" x1="155" y1="335" :x2="lay.cx - 19.9" :y2="AY + 11.5" />
          <line :x1="lay.cx" y1="83" :x2="lay.cx" :y2="AY - R_OUT" />
        </g>

        <circle :cx="lay.cx" :cy="AY" :r="R_OUT" class="orbit" />
        <circle :cx="lay.cx" :cy="AY" :r="R_IN" class="orbit" />

        <g :transform="`translate(${lay.cx} ${AY})`">
          <circle r="44" class="nuc-glow" />
          <g v-for="(n, i) in NUCLEUS" :key="i" :transform="`translate(${n.x} ${n.y})`">
            <circle r="13" class="nucleon" :style="{ fill: n.p ? PROTON : NEUTRON }" />
            <path v-if="n.p" d="M-5 0H5M0 -5V5" class="nuc-plus" />
          </g>
        </g>

        <g v-for="i in s.electrons" :key="i" :ref="(el) => setAtomEl(i - 1, el)">
          <g class="pop">
            <circle r="8" class="electron" />
            <path d="M-3.5 0H3.5" class="e-minus" />
          </g>
        </g>

        <CircuitPill
          :x="lay.cx"
          :y="70"
          :text="s.labels ? tr('electron (−)', 'electrón (−)') : tr('electrons', 'electrones')"
          tone="amber"
          :size="12"
        />
        <Transition v-bind="fx">
          <g v-if="!s.labels"><CircuitPill :x="150" :y="135" :text="tr('nucleus', 'núcleo')" :size="12" /></g>
        </Transition>
        <Transition v-bind="fx">
          <g v-if="s.labels">
            <CircuitPill :x="105" :y="135" :text="tr('proton (+)', 'protón (+)')" tone="rose" :size="12" />
            <CircuitPill :x="105" :y="335" :text="tr('neutron (0)', 'neutrón (0)')" :size="12" />
          </g>
        </Transition>

        <!-- counts card -->
        <Transition v-bind="fx">
          <g v-if="s.labels" class="card-g">
            <rect x="548" y="118" width="220" height="240" rx="12" class="card-shadow" />
            <rect x="545" y="115" width="220" height="240" rx="12" class="card" />
            <text x="565" y="144" class="card-title">{{ tr('THIS ATOM', 'ESTE ÁTOMO') }}</text>
            <circle cx="571" cy="174" r="7" class="nucleon" :style="{ fill: PROTON }" />
            <text x="585" y="179" class="card-row">{{ PROTONS }} {{ tr('protons', 'protones') }}</text>
            <text x="745" y="179" text-anchor="end" class="card-val">+{{ PROTONS }}</text>
            <circle cx="571" cy="206" r="7" class="nucleon" :style="{ fill: NEUTRON }" />
            <text x="585" y="211" class="card-row">{{ NEUTRONS }} {{ tr('neutrons', 'neutrones') }}</text>
            <text x="745" y="211" text-anchor="end" class="card-val">0</text>
            <circle cx="571" cy="238" r="7" class="electron" />
            <text x="585" y="243" class="card-row">
              {{ s.electrons }} {{ s.electrons === 1 ? tr('electron', 'electrón') : tr('electrons', 'electrones') }}
            </text>
            <text x="745" y="243" text-anchor="end" class="card-val">{{ sgn(-s.electrons) }}</text>
            <line x1="563" y1="262" x2="747" y2="262" class="card-rule" />
            <text x="565" y="292" class="card-row strong">{{ tr('total charge', 'carga total') }}</text>
            <text x="745" y="293" text-anchor="end" class="card-total">{{ sgn(charge) }}</text>
            <CircuitPill :x="655" :y="328" :text="ionWord" :tone="charge === 0 ? 'green' : charge > 0 ? 'rose' : 'amber'" :size="12" />
          </g>
        </Transition>
      </g>

      <!-- ───────────── forces between charges ───────────── -->
      <g v-else-if="s.view === 'forces'" key="forces">
        <rect x="202" y="43" width="400" height="15" rx="5" class="beam-shadow" />
        <rect x="200" y="40" width="400" height="15" rx="5" class="beam" />
        <line :x1="PIV_A" :y1="PIV_Y" :x2="ballA.x" :y2="ballA.y - 40" class="thread" />
        <line :x1="PIV_B" :y1="PIV_Y" :x2="ballB.x" :y2="ballB.y - 40" class="thread" />
        <circle :cx="PIV_A" :cy="PIV_Y" r="4" class="pin" />
        <circle :cx="PIV_B" :cy="PIV_Y" r="4" class="pin" />

        <g v-for="(ball, bi) in [{ p: ballA, q: s.a, name: 'A', dir: prod < 0 ? 1 : -1 }, { p: ballB, q: s.b, name: 'B', dir: prod < 0 ? -1 : 1 }]" :key="ball.name">
          <circle :cx="ball.p.x + 3" :cy="ball.p.y + 4" r="40" class="ball-shadow" />
          <circle :cx="ball.p.x" :cy="ball.p.y" r="40" class="ball" :style="{ fill: ballFill(ball.q) }" />
          <ellipse :cx="ball.p.x - 15" :cy="ball.p.y - 18" rx="9" ry="5" class="ball-shine" />
          <text
            v-for="(sg, si) in signsFor(ball.q)"
            :key="si"
            :x="ball.p.x + sg.x"
            :y="ball.p.y + sg.y + 6"
            text-anchor="middle"
            class="ball-sign"
          >{{ sg.c > 0 ? '+' : '−' }}</text>
          <g v-if="prod !== 0" class="force">
            <path :d="arrow(ball.p.x, ball.p.y + 58, ball.dir).line" class="f-line" />
            <path :d="arrow(ball.p.x, ball.p.y + 58, ball.dir).head" class="f-head" />
          </g>
          <text :x="ball.p.x" :y="ball.p.y + 90" text-anchor="middle" class="ball-name">
            {{ tr('ball', 'bola') }} {{ ball.name }} · {{ chargeWord(ball.q) }}
          </text>
          <title>{{ bi === 0 ? tr('Ball A', 'Bola A') : tr('Ball B', 'Bola B') }}</title>
        </g>

        <CircuitPill
          :x="400"
          :y="400"
          :text="
            forceWord === 'attract'
              ? tr('opposite charges attract', 'cargas opuestas se atraen')
              : forceWord === 'repel'
                ? tr('like charges repel', 'cargas iguales se repelen')
                : s.a === 0 && s.b === 0
                  ? tr('both neutral: no force', 'ambas neutras: sin fuerza')
                  : tr('a neutral ball: no force', 'una bola neutra: sin fuerza')
          "
          :tone="forceWord === 'attract' ? 'green' : forceWord === 'repel' ? 'rose' : 'paper'"
          :size="13"
        />
      </g>

      <!-- ───────────── inside copper ───────────── -->
      <g v-else-if="s.view === 'metal'" key="metal">
        <Transition v-bind="fx">
          <g v-if="s.push > 0.01">
            <rect x="44" y="140" width="24" height="180" rx="6" class="term neg" />
            <text x="56" y="238" text-anchor="middle" class="term-t">−</text>
            <rect x="732" y="140" width="24" height="180" rx="6" class="term pos" />
            <text x="744" y="238" text-anchor="middle" class="term-t">+</text>
            <CircuitPill :x="90" :y="100" :text="tr('battery −', 'batería −')" tone="sky" :size="12" />
            <CircuitPill :x="710" :y="100" :text="tr('battery +', 'batería +')" tone="rose" :size="12" />
          </g>
        </Transition>

        <rect :x="SL.x0 + 3" :y="SL.y0 + 4" :width="SL.x1 - SL.x0" :height="SL.y1 - SL.y0" rx="22" class="slab-shadow" />
        <rect :x="SL.x0" :y="SL.y0" :width="SL.x1 - SL.x0" :height="SL.y1 - SL.y0" rx="22" class="slab" />
        <g :clip-path="`url(#slab${uid})`">
          <g v-for="(ion, i) in IONS" :key="i" :transform="`translate(${ion.x} ${ion.y})`">
            <circle r="15" class="ion" />
            <path d="M-5.5 0H5.5M0 -5.5V5.5" class="ion-plus" />
          </g>
          <g v-for="i in N_FREE" :key="i" :ref="(el) => setMetalEl(i - 1, el)">
            <circle r="6.5" class="electron" />
            <path d="M-3 0H3" class="e-minus thin" />
          </g>
        </g>
        <rect :x="SL.x0" :y="SL.y0" :width="SL.x1 - SL.x0" :height="SL.y1 - SL.y0" rx="22" class="slab-edge" />

        <Transition v-bind="fx">
          <g v-if="s.counter">
            <line ref="gateEl" :x1="GATE_X" :y1="SL.y0 - 8" :x2="GATE_X" :y2="SL.y1 + 8" class="gate" />
            <CircuitPill
              :x="400"
              :y="100"
              :text="tr(`gate: ${sgn(total)} so far · ${sgn(rate)}/s`, `puerta: ${sgn(total)} en total · ${sgn(rate)}/s`)"
              tone="green"
              :size="12"
            />
          </g>
        </Transition>

        <CircuitPill :x="200" :y="368" :text="tr('fixed Cu⁺ ion', 'ion Cu⁺ fijo')" :size="12" />
        <CircuitPill :x="600" :y="368" :text="tr('free electron', 'electrón libre')" tone="amber" :size="12" />
        <Transition v-bind="fx">
          <g v-if="s.push > 0.01"><CircuitPill :x="400" :y="368" :text="tr('drift → toward +', 'deriva → hacia +')" tone="green" :size="12" /></g>
        </Transition>
        <text x="400" y="414" text-anchor="middle" class="caption">
          {{
            s.push > 0.01
              ? tr('random jiggling + a slow steady drift = current', 'vaivén aleatorio + una deriva lenta y constante = corriente')
              : tr('random jiggling in every direction: no net flow', 'vaivén aleatorio en todas direcciones: sin flujo neto')
          }}
        </text>
      </g>

      <!-- ───────────── static electricity ───────────── -->
      <g v-else key="static">
        <g ref="woolEl">
          <circle v-for="(c, i) in WOOL" :key="'o' + i" :cx="c.x + 3" :cy="c.y + 4" :r="c.r" class="wool-shadow" />
          <circle v-for="(c, i) in WOOL" :key="'s' + i" :cx="c.x" :cy="c.y" :r="c.r" class="wool-outline" />
          <circle v-for="(c, i) in WOOL" :key="'f' + i" :cx="c.x" :cy="c.y" :r="c.r" class="wool" />
          <text v-for="(p, i) in woolGrid.plus" :key="'p' + i" :x="p.x" :y="p.y + 6" text-anchor="middle" class="plus-sign">+</text>
          <g
            v-for="(p, i) in woolMinus"
            :key="'m' + i"
            :transform="`translate(${p.x} ${p.y})`"
            class="slot"
            :class="{ gone: i < s.rubs || i === flyingIdx }"
          >
            <circle r="8" class="electron" />
            <path d="M-3.5 0H3.5" class="e-minus" />
          </g>
        </g>

        <path :d="`M580 300 C 566 340, 612 372, ${PIVOT.x} ${PIVOT.y}`" class="string" :transform="`rotate(${tiltDeg} ${PIVOT.x} ${PIVOT.y})`" />
        <circle :cx="PIVOT.x" :cy="PIVOT.y" r="5" class="pin" />
        <g :transform="`rotate(${tiltDeg} ${PIVOT.x} ${PIVOT.y})`">
          <ellipse cx="583" cy="204" rx="78" ry="92" class="balloon-shadow" />
          <ellipse cx="580" cy="200" rx="78" ry="92" class="balloon" />
          <path d="M571 302 L589 302 L580 290 Z" class="knot" />
          <ellipse cx="543" cy="140" rx="11" ry="24" transform="rotate(25 543 140)" class="balloon-shine" />
          <text v-for="(p, i) in balloonGrid.plus" :key="'p' + i" :x="p.x" :y="p.y + 6" text-anchor="middle" class="plus-sign">+</text>
          <g v-for="(p, i) in balloonGrid.minus" :key="'m' + i" :transform="`translate(${p.x} ${p.y})`">
            <circle r="8" class="electron" />
            <path d="M-3.5 0H3.5" class="e-minus" />
          </g>
          <g v-for="(p, i) in EXTRA" :key="'x' + i" :transform="`translate(${p.x} ${p.y})`" class="slot" :class="{ gone: i >= s.rubs }">
            <circle r="8" class="electron extra" />
            <path d="M-3.5 0H3.5" class="e-minus" />
          </g>
        </g>

        <g ref="flyer" class="flyer" :class="{ on: flyingIdx >= 0 }">
          <circle r="8" class="electron extra" />
          <path d="M-3.5 0H3.5" class="e-minus" />
        </g>

        <CircuitPill
          :x="220"
          :y="372"
          :text="s.rubs ? tr(`wool: ${sgn(s.rubs)}`, `lana: ${sgn(s.rubs)}`) : tr('wool: neutral', 'lana: neutra')"
          :tone="s.rubs ? 'rose' : 'paper'"
          :size="12"
        />
        <CircuitPill
          :x="700"
          :y="300"
          :text="s.rubs ? tr(`balloon: ${sgn(-s.rubs)}`, `globo: ${sgn(-s.rubs)}`) : tr('balloon: neutral', 'globo: neutro')"
          :tone="s.rubs ? 'amber' : 'paper'"
          :size="12"
        />
        <CircuitPill
          :x="400"
          :y="80"
          :text="s.rubs ? tr('opposite charges attract', 'cargas opuestas se atraen') : tr('press Rub to move electrons', 'presiona Frotar para mover electrones')"
          :tone="s.rubs ? 'green' : 'paper'"
          :size="12"
        />
      </g>
    </Transition>

    <template v-if="hasControls" #controls>
      <template v-if="s.view === 'atom'">
        <button class="btn" :disabled="s.electrons <= 0" @click="s.electrons--">{{ tr('− Remove electron', '− Quitar electrón') }}</button>
        <button class="btn" :disabled="s.electrons >= 5" @click="s.electrons++">{{ tr('+ Add electron', '+ Agregar electrón') }}</button>
        <button class="btn" :disabled="s.electrons === PROTONS" @click="s.electrons = PROTONS">{{ tr('Make neutral', 'Neutralizar') }}</button>
      </template>
      <template v-else-if="s.view === 'forces'">
        <UiSegment v-model="s.a" :label="tr('Ball A', 'Bola A')" :options="chargeOpts" />
        <UiSegment v-model="s.b" :label="tr('Ball B', 'Bola B')" :options="chargeOpts" />
      </template>
      <template v-else-if="s.view === 'metal'">
        <UiSlider
          v-model="s.push"
          :label="tr('Battery push', 'Empuje de la batería')"
          :min="0"
          :max="1"
          :step="0.05"
          :format="(v) => `${Math.round(v * 100)} %`"
        />
      </template>
      <template v-else>
        <button class="btn primary" :disabled="s.rubs >= MAX_RUBS || flyingIdx >= 0" @click="rub">
          {{ tr('Rub', 'Frotar') }} ({{ s.rubs }}/{{ MAX_RUBS }})
        </button>
        <button class="btn" :disabled="s.rubs === 0 && flyingIdx < 0" @click="resetStatic">{{ tr('Reset', 'Reiniciar') }}</button>
      </template>
    </template>
  </SceneFrame>
</template>

<style scoped>
.leader line {
  stroke: var(--muted);
  stroke-width: 1.5;
  stroke-dasharray: 3 4;
}
.orbit {
  fill: none;
  stroke: var(--line);
  stroke-width: 1.6;
  stroke-dasharray: 5 6;
}
.nuc-glow {
  fill: color-mix(in oklab, #e5604f 14%, transparent);
}
.nucleon {
  stroke: var(--ink);
  stroke-width: 1.8;
}
.nuc-plus {
  stroke: #fff;
  stroke-width: 2.4;
  stroke-linecap: round;
}
.electron {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.6;
}
.e-minus {
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linecap: round;
}
.e-minus.thin {
  stroke-width: 1.6;
}
.pop {
  transform-box: fill-box;
  transform-origin: center;
  animation: pop 0.45s cubic-bezier(0.3, 1.6, 0.5, 1);
}
@keyframes pop {
  from {
    transform: scale(0);
  }
}

/* card */
.card-shadow {
  fill: var(--ink);
}
.card {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.8;
}
.card-title {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  fill: var(--muted);
}
.card-row {
  font-size: 13px;
  font-weight: 600;
  fill: var(--ink);
}
.card-row.strong {
  font-weight: 800;
}
.card-val {
  font-size: 13px;
  font-weight: 800;
  fill: var(--ink);
  font-variant-numeric: tabular-nums;
}
.card-total {
  font-size: 20px;
  font-weight: 800;
  fill: var(--ink);
}
.card-rule {
  stroke: var(--line);
  stroke-width: 1.5;
}

/* forces */
.beam {
  fill: #b07a45;
  stroke: var(--ink);
  stroke-width: 2;
}
.beam-shadow,
.ball-shadow,
.slab-shadow,
.wool-shadow,
.balloon-shadow {
  fill: var(--ink);
}
.thread {
  stroke: var(--ink);
  stroke-width: 1.6;
}
.pin {
  fill: var(--ink);
}
.ball {
  stroke: var(--ink);
  stroke-width: 2.2;
  transition: fill 0.35s;
}
.ball-shine {
  fill: #fff;
  opacity: 0.55;
}
.ball-sign {
  font-size: 18px;
  font-weight: 800;
  fill: var(--ink);
}
.f-line {
  fill: none;
  stroke: var(--ink);
  stroke-width: 4;
  stroke-linecap: round;
}
.f-head {
  fill: var(--ink);
}
.ball-name {
  font-size: 12px;
  font-weight: 700;
  fill: var(--muted);
}

/* metal */
.slab {
  fill: color-mix(in oklab, var(--copper) 22%, var(--scene-bg));
}
.slab-edge {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2.2;
}
.ion {
  fill: var(--copper);
  stroke: var(--ink);
  stroke-width: 1.8;
}
.ion-plus {
  stroke: #fff;
  stroke-width: 2.4;
  stroke-linecap: round;
}
.term {
  stroke: var(--ink);
  stroke-width: 2;
}
.term.neg {
  fill: var(--sky);
}
.term.pos {
  fill: var(--rose);
}
.term-t {
  font-size: 22px;
  font-weight: 800;
  fill: var(--ink);
}
.gate {
  stroke: var(--pcb-ink);
  stroke-width: 3.5;
  stroke-dasharray: 8 6;
  stroke-linecap: round;
  opacity: 0.45;
}
.caption {
  font-size: 12px;
  font-weight: 600;
  fill: var(--muted);
}

/* static */
.wool-outline {
  fill: var(--ink);
  stroke: var(--ink);
  stroke-width: 4.4;
}
.wool {
  fill: var(--lilac);
}
.plus-sign {
  font-size: 19px;
  font-weight: 800;
  fill: var(--rose-ink);
}
.slot {
  transition: opacity 0.25s;
}
.slot.gone {
  opacity: 0;
}
.string {
  fill: none;
  stroke: var(--ink);
  stroke-width: 1.8;
}
.balloon {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2.2;
}
.balloon-shine {
  fill: #fff;
  opacity: 0.4;
}
.knot {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linejoin: round;
}
.electron.extra {
  stroke-width: 2;
}
.flyer {
  opacity: 0;
  pointer-events: none;
}
.flyer.on {
  opacity: 1;
}
</style>
