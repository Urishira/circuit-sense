<script setup lang="ts">
/**
 * Lesson "conductors": a 9 V battery and bulb with a test slot in the bottom wire.
 * Whatever sits in the slot sets the current, I = 9 / (30 + R). A magnifier shows the
 * slot at atom scale (free electrons, bound electrons or swimming ions), or a cable cross-section.
 */
import gsap from 'gsap'

type Cls = 'conductor' | 'poor' | 'insulator'
type Look = 'free' | 'few' | 'bound' | 'gas' | 'ions' | 'body'
interface Mat {
  id: string
  short: string
  label: string
  R: number
  cls: Cls
  color: string
  look: Look
}

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()
const uid = useId()
const { tr } = useLocale()

const s = useStepState(props, { material: 'air', cable: false, picker: false })

const MATS: Mat[] = [
  { id: 'air', short: 'air', label: 'air', R: Infinity, cls: 'insulator', color: 'transparent', look: 'gas' },
  { id: 'copper', short: 'copper', label: 'copper', R: 0.01, cls: 'conductor', color: '#c8743a', look: 'free' },
  { id: 'aluminium', short: 'aluminium', label: 'aluminium', R: 0.02, cls: 'conductor', color: '#c3c8cf', look: 'free' },
  { id: 'graphite', short: 'graphite', label: 'pencil graphite', R: 15, cls: 'poor', color: '#55565c', look: 'few' },
  { id: 'saltwater', short: 'salt water', label: 'salt water', R: 60, cls: 'poor', color: '#8fc3e3', look: 'ions' },
  { id: 'body', short: 'body', label: 'body (dry hands)', R: 1e5, cls: 'poor', color: '#e3b08f', look: 'body' },
  { id: 'wood', short: 'wood', label: 'dry wood', R: 1e9, cls: 'insulator', color: '#b07a45', look: 'bound' },
  { id: 'glass', short: 'glass', label: 'glass', R: 1e12, cls: 'insulator', color: '#bfe0e6', look: 'bound' },
  { id: 'rubber', short: 'rubber', label: 'rubber', R: 1e13, cls: 'insulator', color: '#34343a', look: 'bound' },
  { id: 'plastic', short: 'plastic', label: 'plastic', R: 1e14, cls: 'insulator', color: '#3f7bd6', look: 'bound' },
]
const mat = computed(() => MATS.find((m) => m.id === s.material) ?? MATS[0]!)
/** Spanish [short, label] per material id */
const ES_NAMES: Record<string, [string, string]> = {
  air: ['aire', 'aire'],
  copper: ['cobre', 'cobre'],
  aluminium: ['aluminio', 'aluminio'],
  graphite: ['grafito', 'grafito de lápiz'],
  saltwater: ['agua salada', 'agua salada'],
  body: ['cuerpo', 'cuerpo (manos secas)'],
  wood: ['madera', 'madera seca'],
  glass: ['vidrio', 'vidrio'],
  rubber: ['caucho', 'caucho'],
  plastic: ['plástico', 'plástico'],
}
const shortOf = (m: Mat) => tr(m.short, ES_NAMES[m.id]?.[0] ?? m.short)
const labelOf = (m: Mat) => tr(m.label, ES_NAMES[m.id]?.[1] ?? m.label)
const matLabel = computed(() => labelOf(mat.value))
const matOpts = computed(() => MATS.map((m) => ({ value: m.id, label: shortOf(m) })))

/* ───────────── circuit ───────────── */
const V = 9
const R_BULB = 30
const current = computed(() => V / (R_BULB + mat.value.R))
const brightness = computed(() => Math.min(1, (current.value * current.value * R_BULB) / 2.7))
const speed = computed(() => flowSpeed(current.value, 0.3))

// slot x 330..470 on the bottom wire (y 370); the flow path skips the slot
const WIRE = 'M470 370 H670 V90 H130 V370 H330'
const FLOW = 'M330 370 H130 V90 H670 V370 H470'
const SLOT = { x0: 338, x1: 462, y0: 350, y1: 390 }

function trimN(n: number) {
  return String(Number(n.toPrecision(3)))
}
function fmtR(R: number) {
  if (!isFinite(R)) return '∞ Ω'
  if (R >= 1e12) return `${trimN(R / 1e12)} TΩ`
  if (R >= 1e9) return `${trimN(R / 1e9)} GΩ`
  return fmt(R, 'Ω')
}
function fmtI(I: number) {
  if (I === 0) return '0 A'
  if (I < 1e-12) return '< 1 pA'
  if (I < 1e-9) return `${trimN(I / 1e-12)} pA`
  return fmt(I, 'A')
}
const verdict = computed(
  () =>
    ({
      conductor: tr('conductor', 'conductor'),
      poor: tr('poor conductor', 'mal conductor'),
      insulator: tr('insulator', 'aislante'),
    })[mat.value.cls],
)
const tone = computed(() => ({ conductor: 'green', poor: 'amber', insulator: 'rose' } as const)[mat.value.cls])

/* ───────────── magnifier ───────────── */
const M = { x: 400, y: 215, r: 105 }
const BX0 = M.x - M.r
const BX1 = M.x + M.r
const BY0 = M.y - M.r
const BY1 = M.y + M.r
const mode = computed<Look | 'cable'>(() => (s.cable ? 'cable' : mat.value.look))

interface Mob {
  x: number
  y: number
  vx: number
  vy: number
  t: number
  q: number
}
interface Spot {
  x: number
  y: number
}

function lattice(sp: number, offsetRows = false): Spot[] {
  const out: Spot[] = []
  let row = 0
  for (let y = BY0 + sp / 2; y < BY1; y += sp, row++) {
    const dx = offsetRows && row % 2 ? sp / 2 : 0
    for (let x = BX0 + sp / 2 - (offsetRows ? sp / 2 : 0) + dx; x < BX1 + sp / 2; x += sp) {
      if (Math.hypot(x - M.x, y - M.y) < M.r + 12) out.push({ x, y })
    }
  }
  return out
}

const spots = shallowRef<Spot[]>([]) // fixed ions / bound atoms
const mobQ = shallowRef<number[]>([]) // what each mobile particle is (for rendering)
let mobs: Mob[] = []
const mobEls: (SVGGElement | null)[] = []
const boundEls: (SVGGElement | null)[] = []
function setMobEl(i: number, el: unknown) {
  mobEls[i] = (el as SVGGElement | null) ?? null
}
function setBoundEl(i: number, el: unknown) {
  boundEls[i] = (el as SVGGElement | null) ?? null
}

const SPEED: Record<string, number> = { free: 70, few: 70, gas: 22, ions: 30, body: 30 }
function kick(m: Mob, look: string) {
  const a = Math.random() * Math.PI * 2
  const v = SPEED[look] ?? 40
  m.vx = v * Math.cos(a)
  m.vy = v * Math.sin(a)
  m.t = look === 'gas' ? 1 + Math.random() * 1.5 : 0.2 + Math.random() * 0.45
}
function spawn(n: number, look: string, q: (i: number) => number): Mob[] {
  return Array.from({ length: n }, (_, i) => {
    const m = { x: BX0 + Math.random() * (BX1 - BX0), y: BY0 + Math.random() * (BY1 - BY0), vx: 0, vy: 0, t: 0, q: q(i) }
    kick(m, look)
    return m
  })
}

function build(look: Look | 'cable') {
  if (look === 'free') {
    spots.value = lattice(38)
    mobs = spawn(24, look, () => -1)
  } else if (look === 'few') {
    spots.value = lattice(34, true)
    mobs = spawn(8, look, () => -1)
  } else if (look === 'bound') {
    spots.value = lattice(48, true)
    mobs = []
  } else if (look === 'gas') {
    spots.value = []
    mobs = spawn(6, look, () => 0)
  } else if (look === 'ions' || look === 'body') {
    spots.value = []
    mobs = spawn(14, look, (i) => (i % 2 ? -1 : 1))
  } else {
    spots.value = []
    mobs = []
  }
  mobQ.value = mobs.map((m) => m.q)
}
watch(mode, build, { immediate: true })

const boundAnchors = computed(() => (mode.value === 'bound' ? spots.value.length : mode.value === 'gas' ? mobQ.value.length : 0))

// electrons drift left → right through the slot (conventional current runs right → left there)
const drift = computed(() => 55 * (current.value / 0.3))

let tB = 0
function tick(_t: number, dtMs: number) {
  const dt = paused.value ? 0 : Math.min(dtMs, 50) / 1000
  tB += dt
  const look = mode.value
  const W = BX1 - BX0
  const d = drift.value
  for (let i = 0; i < mobs.length; i++) {
    const m = mobs[i]!
    if (dt > 0) {
      m.t -= dt
      if (m.t <= 0) kick(m, look)
      // electrons and − ions drift right, + ions drift left
      const dv = look === 'gas' ? 0 : m.q < 0 ? d : -d
      m.x += (m.vx + dv) * dt
      m.y += m.vy * dt
      if (m.y < BY0) {
        m.y = 2 * BY0 - m.y
        m.vy = -m.vy
      } else if (m.y > BY1) {
        m.y = 2 * BY1 - m.y
        m.vy = -m.vy
      }
      if (look === 'gas') {
        if (m.x < BX0 + 20 || m.x > BX1 - 20) m.vx = -m.vx
      }
      if (m.x > BX1) m.x -= W
      else if (m.x < BX0) m.x += W
    }
    mobEls[i]?.setAttribute('transform', `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`)
  }
  // bound electrons jiggle around their atom (static lattice, or drifting air molecules)
  const n = boundAnchors.value
  for (let i = 0; i < n; i++) {
    const a = look === 'gas' ? mobs[i] : spots.value[i]
    if (!a) continue
    for (let k = 0; k < 2; k++) {
      const el = boundEls[i * 2 + k]
      if (!el) continue
      const ang = tB * 2.6 * (i % 2 ? 1 : -1) + k * Math.PI + i * 1.3
      const r = 15 + 2.5 * Math.sin(tB * 7 + i + k * 2)
      el.setAttribute('transform', `translate(${(a.x + r * Math.cos(ang)).toFixed(1)} ${(a.y + r * Math.sin(ang)).toFixed(1)})`)
    }
  }
}
onMounted(() => {
  gsap.ticker.add(tick)
  tick(0, 0)
})
onBeforeUnmount(() => gsap.ticker.remove(tick))

const magBg = computed(() => {
  switch (mode.value) {
    case 'free':
    case 'few':
      return `color-mix(in oklab, ${mat.value.color} 22%, var(--paper-3))`
    case 'bound':
      return `color-mix(in oklab, ${mat.value.color} 16%, var(--paper-3))`
    case 'ions':
      return 'color-mix(in oklab, var(--sky) 55%, var(--paper-3))'
    case 'body':
      return 'color-mix(in oklab, #e3b08f 35%, var(--paper-3))'
    default:
      return 'var(--paper-3)'
  }
})
const caption = computed(
  () =>
    ({
      free: tr('free electrons drift →', 'electrones libres derivan →'),
      few: tr('only a few free electrons', 'pocos electrones libres'),
      bound: tr('electrons stuck to atoms', 'electrones atados al átomo'),
      gas: tr('air: electrons stay bound', 'aire: electrones ligados'),
      ions: tr('+ and − ions swim', 'iones + y − nadan'),
      body: tr('salty water, dry skin', 'agua salada, piel seca'),
      cable: tr('cable cross-section', 'corte del cable'),
    })[mode.value],
)

// stranded core: 1 + 6 + 12 strands
const STRANDS: Spot[] = [{ x: 0, y: 0 }]
for (let i = 0; i < 6; i++) STRANDS.push({ x: 22 * Math.cos((i * Math.PI) / 3), y: 22 * Math.sin((i * Math.PI) / 3) })
for (let i = 0; i < 12; i++) STRANDS.push({ x: 44 * Math.cos((i * Math.PI) / 6 + 0.26), y: 44 * Math.sin((i * Math.PI) / 6 + 0.26) })

/* ───────────── frame ───────────── */
const metrics = computed(() => [
  { label: tr('Material', 'Material'), icon: '▭', value: matLabel.value },
  { label: tr('Resistance', 'Resistencia'), icon: 'Ω', value: fmtR(mat.value.R) },
  { label: tr('Current', 'Corriente'), icon: '↻', value: fmtI(current.value) },
  { label: tr('Verdict', 'Veredicto'), icon: '✓', value: verdict.value },
])
const legend = computed(() => {
  switch (mode.value) {
    case 'ions':
    case 'body':
      return [
        { label: tr('positive ion (+)', 'ion positivo (+)'), color: '#e5604f' },
        { label: tr('negative ion (−)', 'ion negativo (−)'), color: 'var(--sky)' },
      ]
    case 'free':
    case 'few':
      return [{ label: tr('metal atom (+)', 'átomo metálico (+)'), color: mat.value.color }]
    case 'bound':
    case 'gas':
      return [{ label: tr('atom', 'átomo'), color: mode.value === 'gas' ? 'var(--lilac)' : mat.value.color }]
    default:
      return [
        { label: tr('copper', 'cobre'), color: '#c8743a' },
        { label: tr('plastic', 'plástico'), color: '#3f7bd6' },
      ]
  }
})
</script>

<template>
  <SceneFrame
    :metrics="metrics"
    :legend="legend"
    :aria-label="tr('Battery and bulb with a material test slot', 'Batería y foco con una ranura para probar materiales')"
  >
    <defs>
      <clipPath :id="`mag${uid}`">
        <circle :cx="M.x" :cy="M.y" :r="M.r" />
      </clipPath>
    </defs>

    <CircuitWire :d="WIRE" />
    <CircuitFlow :d="FLOW" :speed="speed" />
    <CircuitBattery :x="130" :y="250" :volts="V" />
    <CircuitBulb :x="670" :y="230" :rotate="90" :brightness="brightness" />

    <!-- test slot -->
    <g class="slot">
      <rect x="322" y="356" width="16" height="28" rx="3" class="clamp" />
      <rect x="462" y="356" width="16" height="28" rx="3" class="clamp" />
      <rect
        v-if="mat.id === 'air'"
        :x="SLOT.x0"
        :y="SLOT.y0"
        :width="SLOT.x1 - SLOT.x0"
        :height="SLOT.y1 - SLOT.y0"
        rx="6"
        class="air"
      />
      <g v-else>
        <rect :x="SLOT.x0 + 2" :y="SLOT.y0 + 3" :width="SLOT.x1 - SLOT.x0" :height="SLOT.y1 - SLOT.y0" :rx="mat.id === 'body' ? 18 : 6" class="block-shadow" />
        <rect
          :x="SLOT.x0"
          :y="SLOT.y0"
          :width="SLOT.x1 - SLOT.x0"
          :height="SLOT.y1 - SLOT.y0"
          :rx="mat.id === 'body' ? 18 : 6"
          class="block"
          :class="mat.id"
          :style="{ fill: mat.color }"
        />
        <path v-if="mat.id === 'wood'" d="M346 362 C 380 356, 420 368, 454 360 M346 378 C 380 372, 420 384, 454 376" class="grain" />
        <g v-if="mat.id === 'saltwater'" class="bubbles">
          <circle cx="362" cy="378" r="3" />
          <circle cx="400" cy="366" r="2.5" />
          <circle cx="436" cy="380" r="3.5" />
        </g>
        <line v-if="mat.id !== 'rubber'" :x1="SLOT.x0 + 8" :y1="SLOT.y0 + 7" :x2="SLOT.x1 - 30" :y2="SLOT.y0 + 7" class="block-shine" />
      </g>
    </g>
    <CircuitPill :x="400" :y="418" :text="matLabel" :tone="tone" :size="12" />

    <!-- magnifier -->
    <line x1="326" y1="289" :x2="SLOT.x0" :y2="SLOT.y0" class="cone" />
    <line x1="474" y1="289" :x2="SLOT.x1" :y2="SLOT.y0" class="cone" />
    <circle :cx="M.x + 4" :cy="M.y + 5" :r="M.r + 4" class="mag-shadow" />
    <circle :cx="M.x" :cy="M.y" :r="M.r" class="mag-bg" :style="{ fill: magBg }" />

    <g :clip-path="`url(#mag${uid})`">
      <Transition v-bind="fx" mode="out-in">
        <!-- metals: fixed + ions with free electrons drifting between them -->
        <g v-if="mode === 'free' || mode === 'few'" :key="'metal'">
          <g v-for="(p, i) in spots" :key="'l' + i" :transform="`translate(${p.x} ${p.y})`">
            <circle :r="mode === 'few' ? 10 : 11" class="atom" :style="{ fill: mat.color }" />
            <path v-if="mode === 'free'" d="M-4.5 0H4.5M0 -4.5V4.5" class="atom-plus" :class="mat.id" />
          </g>
          <g v-for="(q, i) in mobQ" :key="'e' + i" :ref="(el) => setMobEl(i, el)">
            <circle r="5.5" class="electron" />
          </g>
        </g>

        <!-- insulators: electrons jiggle around their own atoms -->
        <g v-else-if="mode === 'bound' || mode === 'gas'" :key="'bound'">
          <template v-if="mode === 'bound'">
            <circle v-for="(p, i) in spots" :key="'a' + i" :cx="p.x" :cy="p.y" r="8" class="atom" :style="{ fill: mat.color }" />
          </template>
          <template v-else>
            <g v-for="(q, i) in mobQ" :key="'m' + i" :ref="(el) => setMobEl(i, el)">
              <circle cx="-6" r="8" class="atom gas" />
              <circle cx="6" r="8" class="atom gas" />
            </g>
          </template>
          <g v-for="i in boundAnchors * 2" :key="'b' + i" :ref="(el) => setBoundEl(i - 1, el)">
            <circle r="4.5" class="electron" />
          </g>
        </g>

        <!-- salt water / body: ions swim -->
        <g v-else-if="mode === 'ions' || mode === 'body'" :key="'ions'">
          <g v-for="(q, i) in mobQ" :key="'i' + i" :ref="(el) => setMobEl(i, el)">
            <template v-if="q > 0">
              <circle r="10" class="ion-pos" />
              <path d="M-4.5 0H4.5M0 -4.5V4.5" class="ion-pos-sign" />
            </template>
            <template v-else>
              <circle r="12.5" class="ion-neg" />
              <path d="M-5 0H5" class="ion-neg-sign" />
            </template>
          </g>
        </g>

        <!-- cable cross-section -->
        <g v-else :key="'cable'">
          <circle :cx="M.x" :cy="M.y" r="84" class="jacket" />
          <circle :cx="M.x" :cy="M.y" r="84" class="jacket-shine" />
          <circle :cx="M.x" :cy="M.y" r="57" class="core-bg" />
          <g v-for="(p, i) in STRANDS" :key="i" :transform="`translate(${M.x + p.x} ${M.y + p.y})`">
            <circle r="11" class="strand" />
            <circle cx="-3" cy="-3" r="3.5" class="strand-shine" />
          </g>
        </g>
      </Transition>
    </g>
    <circle :cx="M.x" :cy="M.y" :r="M.r" class="mag-rim" />
    <circle :cx="M.x" :cy="M.y" :r="M.r - 6" class="mag-rim-inner" />
    <CircuitPill :x="M.x" :y="114" :text="caption" :size="11" />

    <Transition v-bind="fx">
      <g v-if="mode === 'cable'">
        <line x1="275" y1="150" x2="368" y2="196" class="leader" />
        <line x1="514" y1="150" x2="452" y2="164" class="leader" />
        <CircuitPill :x="225" :y="150" :text="tr('copper core', 'núcleo de cobre')" tone="amber" :size="12" />
        <text x="225" y="182" text-anchor="middle" class="sub">{{ tr('conductor', 'conductor') }}</text>
        <CircuitPill :x="575" :y="150" :text="tr('plastic jacket', 'funda plástica')" tone="sky" :size="12" />
        <text x="575" y="182" text-anchor="middle" class="sub">{{ tr('insulator', 'aislante') }}</text>
      </g>
    </Transition>

    <template v-if="s.picker" #controls>
      <UiSegment v-model="s.material" :label="tr('Material in the slot', 'Material en la ranura')" :options="matOpts" />
    </template>
  </SceneFrame>
</template>

<style scoped>
.clamp {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.air {
  fill: none;
  stroke: var(--muted);
  stroke-width: 1.8;
  stroke-dasharray: 5 5;
}
.block-shadow {
  fill: var(--ink);
}
.block {
  stroke: var(--ink);
  stroke-width: 2;
  transition: fill 0.35s;
}
.block.glass,
.block.saltwater {
  fill-opacity: 0.8;
}
.block-shine {
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  opacity: 0.45;
}
.grain {
  fill: none;
  stroke: #7a5129;
  stroke-width: 1.6;
}
.bubbles circle {
  fill: #fff;
  opacity: 0.7;
}
.cone {
  stroke: var(--muted);
  stroke-width: 1.6;
  stroke-dasharray: 5 5;
}
.mag-shadow {
  fill: var(--ink);
}
.mag-bg {
  stroke: none;
  transition: fill 0.4s;
}
.mag-rim {
  fill: none;
  stroke: var(--ink);
  stroke-width: 6;
}
.mag-rim-inner {
  fill: none;
  stroke: #fff;
  stroke-width: 2;
  opacity: 0.35;
}
.atom {
  stroke: var(--ink);
  stroke-width: 1.6;
  transition: fill 0.35s;
}
.atom.gas {
  fill: var(--lilac);
}
.atom-plus {
  stroke: #fff;
  stroke-width: 2.2;
  stroke-linecap: round;
}
.atom-plus.aluminium {
  stroke: #2d3340;
}
.electron {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.4;
}
.ion-pos {
  fill: #e5604f;
  stroke: var(--ink);
  stroke-width: 1.6;
}
.ion-pos-sign {
  stroke: #fff;
  stroke-width: 2.2;
  stroke-linecap: round;
}
.ion-neg {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 1.6;
}
.ion-neg-sign {
  stroke: var(--sky-ink);
  stroke-width: 2.6;
  stroke-linecap: round;
}
.jacket {
  fill: #3f7bd6;
  stroke: var(--ink);
  stroke-width: 2.2;
}
.jacket-shine {
  fill: none;
  stroke: #fff;
  stroke-width: 6;
  stroke-dasharray: 60 470;
  stroke-dashoffset: -300;
  opacity: 0.25;
}
.core-bg {
  fill: #6b3a18;
  stroke: var(--ink);
  stroke-width: 1.6;
}
.strand {
  fill: #c8743a;
  stroke: #5a2e10;
  stroke-width: 1.4;
}
.strand-shine {
  fill: #f3c08f;
  opacity: 0.8;
}
.leader {
  stroke: var(--muted);
  stroke-width: 1.5;
  stroke-dasharray: 3 4;
}
.sub {
  font-size: 11px;
  font-weight: 700;
  fill: var(--muted);
}
</style>
