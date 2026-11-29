<script setup lang="ts">
/**
 * Lesson 10 — logic gates. Toggle inputs; a pulse travels along the wire (GSAP),
 * and the output only changes when the signal "arrives".
 */
import gsap from 'gsap'

type Gate = 'BUF' | 'NOT' | 'AND' | 'OR' | 'NAND' | 'XOR'
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { tr } = useLocale()

const s = useStepState(props, {
  gate: 'AND' as Gate,
  a: 0,
  b: 0,
  table: false,
  picker: false,
  levels: false,
})

const FN: Record<Gate, (a: number, b: number) => number> = {
  BUF: (a) => a,
  NOT: (a) => 1 - a,
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  NAND: (a, b) => 1 - (a & b),
  XOR: (a, b) => a ^ b,
}
const single = computed(() => s.gate === 'BUF' || s.gate === 'NOT')
const target = computed(() => FN[s.gate](s.a, single.value ? 0 : s.b))
const out = ref(target.value)

// ── geometry ──
const GX = 420
const outX = computed(() => (['NOT', 'NAND'].includes(s.gate) ? 488 : s.gate === 'OR' || s.gate === 'XOR' ? 476 : 470))
const wireA = computed(() => (single.value ? 'M182 160 H300 V230 H372' : 'M182 160 H300 V210 H372'))
const wireB = 'M182 300 H300 V250 H372'
const wireOut = computed(() => `M${outX.value} 230 H566`)
const shape = computed(() => {
  switch (s.gate) {
    case 'BUF':
    case 'NOT':
      return 'M372 180 L372 280 L472 230 Z'
    case 'AND':
    case 'NAND':
      return 'M372 180 H420 A50 50 0 0 1 420 280 H372 Z'
    default:
      return 'M362 180 Q395 230 362 280 Q440 280 476 230 Q440 180 362 180 Z'
  }
})
const bubble = computed(() => s.gate === 'NOT' || s.gate === 'NAND')

const col = (v: number) => (v ? 'var(--v-high)' : 'var(--v-zero)')

// ── signal pulses ──
const pulseLayer = ref<SVGGElement | null>(null)
const measure = ref<SVGPathElement | null>(null)
function pulse(d: string, color: string, duration = 0.45) {
  return new Promise<void>((resolve) => {
    if (!pulseLayer.value || !measure.value) return resolve()
    measure.value.setAttribute('d', d)
    const len = measure.value.getTotalLength()
    const pts = Array.from({ length: 21 }, (_, i) => measure.value!.getPointAtLength((i / 20) * len))
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    dot.setAttribute('r', '9')
    dot.setAttribute('class', 'pulse')
    dot.style.fill = color
    pulseLayer.value.appendChild(dot)
    const p = { t: 0 }
    gsap.to(p, {
      t: 20,
      duration,
      ease: 'power1.inOut',
      onUpdate() {
        const i = Math.min(19, Math.floor(p.t))
        const f = p.t - i
        const a = pts[i]!
        const b = pts[i + 1]!
        dot.setAttribute('cx', String(a.x + (b.x - a.x) * f))
        dot.setAttribute('cy', String(a.y + (b.y - a.y) * f))
      },
      onComplete() {
        gsap.to(dot, { opacity: 0, duration: 0.2, onComplete: () => dot.remove() })
        resolve()
      },
    })
  })
}

let seq = 0
async function propagate(fromInput: 'a' | 'b' | null) {
  const id = ++seq
  if (fromInput) await pulse(fromInput === 'a' ? wireA.value : wireB, col(fromInput === 'a' ? s.a : s.b))
  if (id !== seq) return
  const next = target.value
  if (next !== out.value) {
    await pulse(wireOut.value, col(next), 0.3)
    if (id !== seq) return
  }
  out.value = next
}

function toggle(which: 'a' | 'b') {
  s[which] = s[which] ? 0 : 1
  propagate(which)
}

// step or gate changes settle immediately
watch(
  () => [s.gate, props.state],
  () => {
    seq++
    out.value = target.value
  },
)

// truth table
const rows = computed(() =>
  single.value
    ? [0, 1].map((a) => ({ a, b: null as number | null, q: FN[s.gate](a, 0) }))
    : [0, 1].flatMap((a) => [0, 1].map((b) => ({ a, b: b as number | null, q: FN[s.gate](a, b) }))),
)
const activeRow = computed(() => (single.value ? s.a : s.a * 2 + s.b))
const T = { x: 664, y: 110, row: 34 }
const hl = ref<SVGRectElement | null>(null)
watch(activeRow, (r) => {
  if (hl.value) gsap.to(hl.value, { attr: { y: T.y + 28 + r * T.row }, duration: 0.35, ease: 'power3.out' })
})

const gates: Gate[] = ['NOT', 'AND', 'OR', 'NAND', 'XOR']
const metrics = computed(() => [
  { label: tr('Gate', 'Compuerta'), icon: '⊐', value: s.gate === 'BUF' ? tr('wire', 'cable') : s.gate },
  { label: tr('Input A', 'Entrada A'), icon: 'A', value: `${s.a} (${s.a ? 5 : 0} V)` },
  ...(single.value ? [] : [{ label: tr('Input B', 'Entrada B'), icon: 'B', value: `${s.b} (${s.b ? 5 : 0} V)` }]),
  { label: tr('Output', 'Salida'), icon: 'Q', value: `${out.value} (${out.value ? 5 : 0} V)` },
])
const legend = computed(() => [
  { label: tr('1 · high (5 V)', '1 · alto (5 V)'), color: 'var(--v-high)' },
  { label: tr('0 · low (0 V)', '0 · bajo (0 V)'), color: 'var(--v-zero)' },
])
</script>

<template>
  <SceneFrame :metrics="metrics" :flow-legend="false" :aria-label="tr('Logic gate simulator', 'Simulador de compuertas lógicas')" :legend="legend">
    <path ref="measure" d="M0 0" fill="none" stroke="none" />

    <CircuitWire :d="wireA" :color="col(s.a)" />
    <Transition v-bind="fx">
      <g v-if="!single"><CircuitWire :d="wireB" :color="col(s.b)" /></g>
    </Transition>
    <CircuitWire :d="wireOut" :color="col(out)" />
    <CircuitWire d="M634 230 H640 V290" />
    <path d="M622 290 H658 M630 298 H650 M637 306 H643" class="ground" />

    <!-- input toggles -->
    <g
      v-for="k in (single ? ['a'] : ['a', 'b']) as ('a' | 'b')[]"
      :key="k"
      class="toggle clickable"
      role="switch"
      :aria-checked="!!s[k]"
      :aria-label="`${tr('Input', 'Entrada')} ${k.toUpperCase()}`"
      tabindex="0"
      :transform="`translate(130 ${k === 'a' ? 160 : 300})`"
      @click="toggle(k)"
      @keydown.enter.space.prevent="toggle(k)"
    >
      <rect x="-50" y="-26" width="100" height="52" rx="14" class="t-shadow" />
      <rect x="-52" y="-28" width="100" height="52" rx="14" class="t-body" :class="{ on: s[k] }" />
      <circle :cx="s[k] ? 22 : -26" cy="-2" r="17" class="knob" />
      <text :x="s[k] ? -14 : 12" y="4" text-anchor="middle" class="t-label">{{ k.toUpperCase() }}={{ s[k] }}</text>
    </g>

    <!-- gate -->
    <g class="gate">
      <path :d="shape" class="g-shadow" transform="translate(3 4)" />
      <path :d="shape" class="g-body" :class="{ hi: out }" />
      <path v-if="s.gate === 'XOR'" d="M350 180 Q383 230 350 280" class="g-extra" />
      <circle v-if="bubble" :cx="480" cy="230" r="8" class="g-bubble" />
      <text :x="s.gate === 'OR' || s.gate === 'XOR' ? 410 : GX - 10" y="236" text-anchor="middle" class="g-name">
        {{ s.gate === 'BUF' ? '' : s.gate }}
      </text>
    </g>

    <CircuitLed :x="600" :y="230" color="#3cc152" :brightness="out ? 1 : 0" />
    <text x="600" y="282" text-anchor="middle" class="q-label">Q = {{ out }}</text>

    <Transition v-bind="fx">
      <g v-if="s.levels">
        <CircuitPill :x="240" :y="128" :text="s.a ? '5 V → 1' : '0 V → 0'" :tone="s.a ? 'green' : 'paper'" :size="11" />
        <CircuitPill :x="520" :y="196" :text="out ? '5 V' : '0 V'" :size="11" />
      </g>
    </Transition>

    <g ref="pulseLayer" />

    <!-- truth table -->
    <Transition v-bind="fx">
      <g v-if="s.table" class="table">
        <rect :x="T.x - 10" :y="T.y - 10" width="140" :height="38 + rows.length * T.row" rx="10" class="tb-card" />
        <rect ref="hl" :x="T.x - 4" :y="T.y + 28 + activeRow * T.row" width="128" :height="T.row - 4" rx="6" class="tb-hl" />
        <text :x="T.x + 20" :y="T.y + 14" text-anchor="middle" class="th">A</text>
        <text v-if="!single" :x="T.x + 60" :y="T.y + 14" text-anchor="middle" class="th">B</text>
        <text :x="T.x + 100" :y="T.y + 14" text-anchor="middle" class="th">Q</text>
        <line :x1="T.x - 4" :x2="T.x + 124" :y1="T.y + 22" :y2="T.y + 22" class="tb-line" />
        <g v-for="(r, i) in rows" :key="i">
          <text :x="T.x + 20" :y="T.y + 48 + i * T.row" text-anchor="middle" class="td">{{ r.a }}</text>
          <text v-if="r.b !== null" :x="T.x + 60" :y="T.y + 48 + i * T.row" text-anchor="middle" class="td">{{ r.b }}</text>
          <text :x="T.x + 100" :y="T.y + 48 + i * T.row" text-anchor="middle" class="td q" :class="{ one: r.q }">{{ r.q }}</text>
        </g>
      </g>
    </Transition>

    <template v-if="s.picker" #controls>
      <UiSegment v-model="s.gate" :label="tr('Gate', 'Compuerta')" :options="gates.map((g) => ({ value: g, label: g }))" />
      <span class="hint">{{ tr('Click A and B in the scene to toggle the inputs.', 'Haz clic en A y B en la escena para cambiar las entradas.') }}</span>
    </template>
  </SceneFrame>
</template>

<style scoped>
.ground {
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
}
.t-shadow {
  fill: var(--ink);
}
.t-body {
  fill: var(--paper-2);
  stroke: var(--ink);
  stroke-width: 2;
  transition: fill 0.25s;
}
.t-body.on {
  fill: var(--pcb);
}
.knob {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
  transition: cx 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.t-label {
  font-size: 13px;
  font-weight: 800;
  fill: var(--ink);
  transition: x 0.25s;
}
.toggle:focus-visible {
  outline: none;
}
.toggle:focus-visible .t-body {
  stroke: var(--copper);
  stroke-width: 3;
}
.g-shadow {
  fill: var(--ink);
}
.g-body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.5;
  stroke-linejoin: round;
  transition: fill 0.3s;
}
.g-body.hi {
  fill: color-mix(in oklab, var(--pcb) 70%, var(--paper-3));
}
.g-extra {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2.5;
}
.g-bubble {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.5;
}
.g-name {
  font-size: 15px;
  font-weight: 800;
  fill: var(--ink);
}
.q-label {
  font-size: 13px;
  font-weight: 800;
  fill: var(--ink);
}
:deep(.pulse) {
  stroke: var(--ink);
  stroke-width: 2;
  filter: drop-shadow(0 0 6px rgba(80, 220, 110, 0.8));
}
.tb-card {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.8;
}
.tb-hl {
  fill: var(--amber-soft);
  stroke: var(--ink);
  stroke-width: 1.5;
}
.th {
  font-size: 13px;
  font-weight: 800;
  fill: var(--muted);
}
.tb-line {
  stroke: var(--line);
}
.td {
  font-size: 15px;
  font-weight: 700;
  fill: var(--ink);
}
.td.q.one {
  fill: var(--v-high);
}
.hint {
  font-size: 12px;
  color: var(--muted);
}
</style>
