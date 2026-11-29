<script setup lang="ts">
/**
 * Kirchhoff's laws — a battery, R1 in series with R2 ∥ R3.
 * KCL card at node A (current arrows + live sum) and a KVL loop walker that
 * marches round a chosen loop adding up the rises and drops.
 */
import gsap from 'gsap'

type Pt = [number, number]

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()

const s = useStepState(
  props,
  {
    V: 9,
    R1: 200,
    R2: 150,
    R3: 300,
    nodes: false,
    kcl: false,
    water: false,
    volts: false,
    loop: 0,
    flipI3: false,
    controls: [] as string[],
  },
  ['V', 'R1', 'R2', 'R3'],
)

// ── physics ──
const sim = computed(() => {
  const rp = (s.R2 * s.R3) / (s.R2 + s.R3)
  const i1 = s.V / (s.R1 + rp)
  const va = i1 * rp // node A voltage = drop across R2 and R3
  return { i1, i2: va / s.R2, i3: va / s.R3, va, v1: i1 * s.R1 }
})

const sp = (a: number) => flowSpeed(a, 0.04)
const col = (v: number) => (s.water ? 'var(--sky)' : s.volts ? voltColor(v, s.V) : undefined)
const flowKind = computed(() => (s.water ? 'water' : 'charge'))

// litres per second in the water analogy: 10 mA ↔ 1 L/s
const amt = (a: number) => (s.water ? fmt(a * 100, 'L/s', 2) : fmt(a, 'A'))
const signed = (v: number) => (Math.abs(v) < 1e-9 ? '0 V' : `${v < 0 ? '−' : '+'}${fmt(Math.abs(v), 'V', 3)}`)

// ── loops for the KVL walker ──
interface Term {
  at: Pt
  v: number
  note: string
}
interface Loop {
  name: string
  pts: Pt[]
  start: number
  terms: Term[]
}

const { tr } = useLocale()

const loops = computed<Record<number, Loop>>(() => {
  const { va, v1 } = sim.value
  return {
    1: {
      name: tr('loop 1', 'malla 1'),
      pts: [[90, 400], [90, 80], [340, 80], [340, 400], [90, 400]],
      start: 0,
      terms: [
        { at: [90, 245], v: s.V, note: tr('battery (− to +)', 'batería (− a +)') },
        { at: [220, 80], v: -v1, note: tr('R₁ (with I₁)', 'R₁ (con I₁)') },
        { at: [340, 245], v: -va, note: tr('R₂ (with I₂)', 'R₂ (con I₂)') },
      ],
    },
    2: {
      name: tr('loop 2', 'malla 2'),
      pts: [[340, 80], [500, 80], [500, 400], [340, 400], [340, 80]],
      start: va,
      terms: [
        { at: [500, 245], v: -va, note: tr('R₃ (with I₃)', 'R₃ (con I₃)') },
        { at: [340, 245], v: va, note: tr('R₂ (against I₂)', 'R₂ (contra I₂)') },
      ],
    },
    3: {
      name: tr('outer loop', 'malla externa'),
      pts: [[90, 400], [90, 80], [500, 80], [500, 400], [90, 400]],
      start: 0,
      terms: [
        { at: [90, 245], v: s.V, note: tr('battery (− to +)', 'batería (− a +)') },
        { at: [220, 80], v: -v1, note: tr('R₁ (with I₁)', 'R₁ (con I₁)') },
        { at: [500, 245], v: -va, note: tr('R₃ (with I₃)', 'R₃ (con I₃)') },
      ],
    },
  }
})

function measure(pts: Pt[]) {
  const segs: { a: Pt; b: Pt; len: number; acc: number }[] = []
  let acc = 0
  for (let k = 0; k < pts.length - 1; k++) {
    const a = pts[k]!
    const b = pts[k + 1]!
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    segs.push({ a, b, len, acc })
    acc += len
  }
  return { segs, total: acc }
}

const loop = computed(() => loops.value[s.loop] ?? null)
const geo = computed(() => (loop.value ? measure(loop.value.pts) : { segs: [], total: 0 }))

/** distance along the loop to a point that lies on it (all segments are axis-aligned) */
function distTo(p: Pt) {
  for (const g of geo.value.segs) {
    const [x1, y1] = g.a
    const [x2, y2] = g.b
    const onV = x1 === x2 && p[0] === x1 && p[1] >= Math.min(y1, y2) && p[1] <= Math.max(y1, y2)
    const onH = y1 === y2 && p[1] === y1 && p[0] >= Math.min(x1, x2) && p[0] <= Math.max(x1, x2)
    if (onV || onH) return g.acc + Math.hypot(p[0] - x1, p[1] - y1)
  }
  return 0
}

function pointAt(d: number): Pt {
  for (const g of geo.value.segs) {
    if (d <= g.acc + g.len) {
      const t = g.len ? (d - g.acc) / g.len : 0
      return [g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t]
    }
  }
  const last = loop.value?.pts.at(-1)
  return last ?? [0, 0]
}

const walk = ref(0)
let hold = 0
const LAP = 7 // seconds per lap

function tick(_t: number, dtMs: number) {
  if (paused.value || !loop.value) return
  const L = geo.value.total
  if (walk.value >= L) {
    hold += dtMs
    if (hold > 1600) {
      hold = 0
      walk.value = 0
    }
    return
  }
  walk.value = Math.min(L, walk.value + (L / LAP) * (dtMs / 1000))
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))
watch(
  () => s.loop,
  () => {
    walk.value = 0
    hold = 0
  },
)

const terms = computed(() => (loop.value ? loop.value.terms.map((t) => ({ ...t, passed: distTo(t.at) <= walk.value })) : []))
const done = computed(() => !!loop.value && walk.value >= geo.value.total)
const runSum = computed(() => {
  const v = terms.value.filter((t) => t.passed).reduce((a, t) => a + t.v, 0)
  return Math.abs(v) < 1e-9 ? 0 : v
})
const altitude = computed(() => (loop.value?.start ?? 0) + runSum.value)
const walker = computed(() => pointAt(walk.value))
const loopPath = computed(() => (loop.value ? `M${loop.value.pts.map((p) => p.join(' ')).join(' L')}` : ''))

// cards on the right
const kclRows = computed(() => {
  const { i1, i2, i3 } = sim.value
  if (s.flipI3)
    return [
      { t: tr('guess: I₃ flows INTO A', 'supón: I₃ ENTRA a A'), c: 'muted' },
      { t: 'I₁ + I₃ = I₂', c: '' },
      { t: `${amt(i1)} + I₃ = ${amt(i2)}`, c: '' },
      { t: `→ I₃ = −${amt(i3)}`, c: 'bad' },
    ]
  return [
    { t: s.water ? tr('flow in = flow out', 'entrada = salida') : 'I₁ = I₂ + I₃', c: '' },
    { t: `${amt(i1)} = ${amt(i2)} + ${amt(i3)}`, c: 'good' },
  ]
})
const kclH = computed(() => 40 + kclRows.value.length * 22)
const kvlY = computed(() => (s.kcl ? Math.max(170, 24 + kclH.value + 16) : 24))
const kvlH = computed(() => 40 + (terms.value.length + 2) * 22 + 6)

const twoSig = (v: number) => {
  const p = 10 ** (Math.floor(Math.log10(v)) - 1)
  return Math.round(v / p) * p
}

const metrics = computed(() => [
  { label: tr('Battery', 'Batería'), icon: '⚡', value: fmt(s.V, 'V', 3) },
  { label: 'I₁', icon: '→', value: fmt(sim.value.i1, 'A') },
  { label: 'I₂', icon: '↓', value: fmt(sim.value.i2, 'A') },
  { label: 'I₃', icon: '↓', value: fmt(sim.value.i3, 'A') },
  { label: tr('Node A', 'Nodo A'), icon: 'A', value: fmt(sim.value.va, 'V') },
])

const legend = computed(() =>
  s.volts && !s.water
    ? [
        { label: `${fmt(s.V, 'V', 3)}`, color: 'var(--v-high)' },
        { label: '0 V', color: 'var(--v-zero)' },
      ]
    : [],
)
</script>

<template>
  <SceneFrame :metrics="metrics" :legend="legend" :flow-legend="!s.water" :aria-label="tr(`Kirchhoff's laws: a battery with R1 in series with R2 and R3 in parallel`, 'Leyes de Kirchhoff: una batería con R1 en serie con R2 y R3 en paralelo')">
    <!-- loop highlight (behind everything) -->
    <Transition v-bind="fx">
      <g v-if="loop" :key="s.loop">
        <path :d="loopPath" class="loop-hl" />
      </g>
    </Transition>

    <!-- wires -->
    <CircuitWire d="M90 183 V80 H170" :color="col(s.V)" />
    <CircuitWire d="M270 80 H500 V195" :color="col(sim.va)" />
    <CircuitWire d="M340 80 V195" :color="col(sim.va)" />
    <CircuitWire d="M340 295 V400" :color="col(0)" />
    <CircuitWire d="M500 295 V400 H90 V307" :color="col(0)" />

    <CircuitFlow d="M340 400 H90 V80 H340" :speed="sp(sim.i1)" :kind="flowKind" />
    <CircuitFlow d="M340 80 V400" :speed="sp(sim.i2)" :kind="flowKind" />
    <CircuitFlow d="M340 80 H500 V400 H340" :speed="sp(sim.i3)" :kind="flowKind" />

    <CircuitBattery :x="90" :y="245" :volts="s.V" />
    <CircuitResistor :x="220" :y="80" :ohms="s.R1" />
    <CircuitResistor :x="340" :y="245" :rotate="90" :ohms="s.R2" />
    <CircuitResistor :x="500" :y="245" :rotate="90" :ohms="s.R3" />
    <CircuitPill :x="220" :y="118" :text="`R₁ ${fmt(s.R1, 'Ω', 2)}`" :size="11" />
    <CircuitPill :x="270" :y="245" :text="`R₂ ${fmt(s.R2, 'Ω', 2)}`" :size="11" />
    <CircuitPill :x="430" :y="245" :text="`R₃ ${fmt(s.R3, 'Ω', 2)}`" :size="11" />

    <!-- nodes -->
    <circle v-if="s.kcl" cx="340" cy="80" r="13" class="node-ring" />
    <circle cx="340" cy="80" r="6" class="node" />
    <circle cx="340" cy="400" r="6" class="node" />

    <Transition v-bind="fx">
      <g v-if="s.nodes">
        <CircuitPill :x="366" :y="104" text="A" tone="amber" :size="12" />
        <CircuitPill :x="366" :y="376" text="B" tone="amber" :size="12" />
        <CircuitPill :x="215" :y="330" :text="tr('↻ loop 1', '↻ malla 1')" tone="sky" :size="11" />
        <CircuitPill :x="420" :y="330" :text="tr('↻ loop 2', '↻ malla 2')" tone="sky" :size="11" />
      </g>
    </Transition>

    <!-- node voltages -->
    <Transition v-bind="fx">
      <g v-if="s.volts && !s.water">
        <CircuitPill :x="130" :y="56" :text="fmt(s.V, 'V', 3)" tone="green" :size="10" />
        <CircuitPill :x="535" :y="160" :text="fmt(sim.va, 'V', 3)" tone="green" :size="10" />
        <CircuitPill :x="420" :y="426" text="0 V" :size="10" />
      </g>
    </Transition>

    <!-- KCL arrows (conventional current direction) -->
    <Transition v-bind="fx">
      <g v-if="s.kcl">
        <path d="M-8 -8 L7 0 L-8 8 Z" transform="translate(302 80)" class="arrow" />
        <path d="M-8 -8 L7 0 L-8 8 Z" transform="translate(340 142) rotate(90)" class="arrow" />
        <path d="M-8 -8 L7 0 L-8 8 Z" :transform="`translate(420 80) rotate(${s.flipI3 ? 180 : 0})`" class="arrow" :class="{ guess: s.flipI3 }" />
        <CircuitPill :x="305" :y="46" :text="`I₁ ${amt(sim.i1)}`" tone="amber" :size="11" />
        <CircuitPill :x="398" :y="142" :text="`I₂ ${amt(sim.i2)}`" tone="amber" :size="11" />
        <CircuitPill :x="420" :y="46" :text="s.flipI3 ? 'I₃ = ?' : `I₃ ${amt(sim.i3)}`" :tone="s.flipI3 ? 'rose' : 'amber'" :size="11" />
      </g>
    </Transition>

    <!-- KCL card -->
    <Transition v-bind="fx">
      <g v-if="s.kcl">
        <rect x="570" y="24" width="210" :height="kclH" rx="12" class="card" />
        <text x="586" y="46" class="card-t">{{ s.water ? tr('Pipe T-junction (A)', 'Tubería en T (A)') : tr('KCL at node A', 'LCK en el nodo A') }}</text>
        <text v-for="(r, k) in kclRows" :key="k" x="586" :y="72 + k * 22" class="row" :class="r.c">{{ r.t }}</text>
      </g>
    </Transition>

    <!-- KVL card + walker -->
    <Transition v-bind="fx">
      <g v-if="loop">
        <rect x="570" :y="kvlY" width="210" :height="kvlH" rx="12" class="card" />
        <text x="586" :y="kvlY + 22" class="card-t">{{ tr('KVL', 'LVK') }} · {{ loop.name }}</text>
        <text v-for="(t, k) in terms" :key="k" x="586" :y="kvlY + 48 + k * 22" class="row term" :class="{ passed: t.passed, rise: t.v > 0 }">
          {{ signed(t.v) }} · {{ t.note }}
        </text>
        <text x="586" :y="kvlY + 52 + terms.length * 22" class="row sum" :class="{ good: done }">
          {{ done ? `Σ = ${signed(runSum)} ✓` : `${tr('Σ so far', 'Σ hasta ahora')} = ${signed(runSum)}` }}
        </text>
        <text x="586" :y="kvlY + 74 + terms.length * 22" class="row muted">{{ tr('altitude now:', 'altura actual:') }} {{ fmt(altitude, 'V', 3) }}</text>
      </g>
    </Transition>
    <g v-if="loop" :transform="`translate(${walker[0]} ${walker[1]})`" class="walker">
      <circle r="13" class="walker-halo" />
      <circle r="8" class="walker-dot" />
    </g>

    <template v-if="s.controls.length" #controls>
      <template v-if="s.controls.includes('values')">
        <UiSlider v-model="s.V" :label="tr('Battery', 'Batería')" :min="1" :max="12" :step="0.5" :format="(v) => fmt(v, 'V', 3)" />
        <UiSlider v-model="s.R1" label="R₁" :min="10" :max="10000" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
        <UiSlider v-model="s.R2" label="R₂" :min="10" :max="10000" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
        <UiSlider v-model="s.R3" label="R₃" :min="10" :max="10000" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
      </template>
      <UiSegment
        v-if="s.controls.includes('loop')"
        v-model="s.loop"
        :label="tr('Walk a loop', 'Recorrer malla')"
        :options="[
          { value: 1, label: tr('loop 1', 'malla 1') },
          { value: 2, label: tr('loop 2', 'malla 2') },
          { value: 3, label: tr('outer', 'externa') },
        ]"
      />
    </template>
  </SceneFrame>
</template>

<style scoped>
.loop-hl {
  fill: none;
  stroke: var(--lilac);
  stroke-width: 24;
  stroke-linejoin: round;
  opacity: 0.85;
}
.node {
  fill: var(--ink);
}
.node-ring {
  fill: none;
  stroke: var(--rose-ink);
  stroke-width: 2.5;
  stroke-dasharray: 5 4;
  transform-box: fill-box;
  transform-origin: center;
  animation: pulse 1.6s ease-in-out infinite;
}
@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.35);
    opacity: 0.5;
  }
}
.arrow {
  fill: var(--sky-ink);
  stroke: var(--ink);
  stroke-width: 1.8;
  stroke-linejoin: round;
}
.arrow.guess {
  fill: var(--paper-3);
  stroke-dasharray: 3 2;
}
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1;
}
.card-t {
  font-size: 12px;
  font-weight: 800;
  fill: var(--ink);
}
.row {
  font-size: 11.5px;
  font-weight: 700;
  fill: var(--ink);
}
.row.muted {
  fill: var(--muted);
  font-weight: 500;
}
.row.good {
  fill: var(--pcb-ink);
}
.row.bad {
  fill: var(--rose-ink);
}
.row.term {
  opacity: 0.35;
  transition: opacity 0.3s;
}
.row.term.passed {
  opacity: 1;
}
.row.term.rise {
  fill: var(--pcb-ink);
}
.walker-halo {
  fill: var(--rose);
  opacity: 0.55;
}
.walker-dot {
  fill: var(--rose-ink);
  stroke: var(--ink);
  stroke-width: 2;
}
</style>
