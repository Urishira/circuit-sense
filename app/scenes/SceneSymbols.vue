<script setup lang="ts">
/**
 * Lesson "Units, Prefixes & Symbols".
 *  - units:     four quantity cards (V, I, R, P)
 *  - prefix:    a log ruler n … M with a tweened marker, readout, slider + unit picker, examples
 *  - symbols:   realistic parts on top, their schematic symbols below (staggered), hover to pair
 *  - schematic: a pictorial LED circuit next to its schematic, hover to match parts and wires
 */
import gsap from 'gsap'

type View = 'units' | 'prefix' | 'symbols' | 'schematic'
type Unit = 'A' | 'V' | 'Ω' | 'F'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { tr } = useLocale()

const s = useStepState(props, {
  view: 'units' as View,
  value: 0.02,
  unit: 'A' as Unit,
  examples: false,
  morph: false,
  extras: false,
})

const hover = ref<string | null>(null)
watch(
  () => s.view,
  () => (hover.value = null),
)

const pillW = (text: string, size: number) => text.length * size * 0.61 + size * 1.6

/* ═════════════════════════ units ═════════════════════════ */
const CARDS = computed(() => [
  { key: 'V', name: tr('Voltage', 'Voltaje'), sym: 'V', unit: tr('volt (V)', 'voltio (V)'), desc: tr('the push', 'el empuje'), tone: 'amber' as const, fill: 'var(--amber)', x: 45, y: 45 },
  { key: 'I', name: tr('Current', 'Corriente'), sym: 'I', unit: tr('ampere (A)', 'amperio (A)'), desc: tr('the flow', 'el flujo'), tone: 'sky' as const, fill: 'var(--sky)', x: 415, y: 45 },
  { key: 'R', name: tr('Resistance', 'Resistencia'), sym: 'R', unit: tr('ohm (Ω)', 'ohmio (Ω)'), desc: tr('opposition', 'oposición'), tone: 'rose' as const, fill: 'var(--rose)', x: 45, y: 245 },
  { key: 'P', name: tr('Power', 'Potencia'), sym: 'P', unit: tr('watt (W)', 'vatio (W)'), desc: tr('energy per second', 'energía por segundo'), tone: 'green' as const, fill: 'var(--pcb)', x: 415, y: 245 },
])
const BULB_RAYS = [-150, -115, -90, -65, -30].map((deg) => {
  const a = (deg * Math.PI) / 180
  return { x1: 18 * Math.cos(a), y1: -6 + 18 * Math.sin(a), x2: 26 * Math.cos(a), y2: -6 + 26 * Math.sin(a) }
})

/* ═════════════════════════ prefix ruler ═════════════════════════ */
const UNIT_NAMES: Record<Unit, [string, string]> = { A: ['ampere', 'amperio'], V: ['volt', 'voltio'], Ω: ['ohm', 'ohmio'], F: ['farad', 'faradio'] }
const unitName = (u: Unit) => tr(...UNIT_NAMES[u])
const PREFIXES = [
  { e: -9, p: 'n', name: 'nano', es: 'nano', factor: '0.000000001' },
  { e: -6, p: 'µ', name: 'micro', es: 'micro', factor: '0.000001' },
  { e: -3, p: 'm', name: 'milli', es: 'mili', factor: '0.001' },
  { e: 0, p: '', name: 'base unit', es: 'unidad base', factor: '1' },
  { e: 3, p: 'k', name: 'kilo', es: 'kilo', factor: '1000' },
  { e: 6, p: 'M', name: 'mega', es: 'mega', factor: '1 000 000' },
]
const prefixName = (p: (typeof PREFIXES)[number]) => tr(p.name, p.es)
const VMIN = 1e-9
const VMAX = 1e7
const AX = { x0: 70, x1: 740, y: 185, lmin: -9, lmax: 7 }
const xOf = (l: number) => AX.x0 + ((l - AX.lmin) / (AX.lmax - AX.lmin)) * (AX.x1 - AX.x0)
const clampV = (v: number) => Math.min(VMAX, Math.max(VMIN, v))
const DECADES = Array.from({ length: AX.lmax - AX.lmin + 1 }, (_, i) => AX.lmin + i).filter((l) => l % 3 !== 0)
const ARCS = PREFIXES.slice(0, -1).map((p, i) => {
  const a = xOf(p.e) + 12
  const b = xOf(PREFIXES[i + 1]!.e) - 12
  return { d: `M${a} 76 Q${(a + b) / 2} 44 ${b} 76`, head: `M${b - 5} 67 L${b} 76 L${b - 10} 74`, mid: (a + b) / 2 }
})

// marker position, tweened in log space so it glides along the ruler
const shown = reactive({ l: Math.log10(clampV(s.value)) })
watch(
  () => s.value,
  (v) => gsap.to(shown, { l: Math.log10(clampV(v)), duration: 0.6, ease: 'power3.out', overwrite: true }),
)
onBeforeUnmount(() => gsap.killTweensOf(shown))

function prefixOf(v: number) {
  const e = Math.max(-9, Math.min(6, Math.floor(Math.log10(Math.abs(v) * 1.0005) / 3) * 3))
  return PREFIXES.find((p) => p.e === e)!
}
function trimNum(str: string) {
  return str.includes('.') ? str.replace(/0+$/, '').replace(/\.$/, '') : str
}
/** plain decimal: 0.02, 4700, 1 000 000, 0.0000001 */
function plain(v: number) {
  const mag = Math.floor(Math.log10(Math.abs(v)))
  const str = trimNum(v.toFixed(Math.max(0, 2 - mag)))
  if (Math.abs(v) < 10000) return str
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}
const mant = (v: number, e: number) => String(Number((v / 10 ** e).toPrecision(3)))

const pre = computed(() => prefixOf(s.value))
const prefixed = computed(() => `${mant(s.value, pre.value.e)} ${pre.value.p}${s.unit}`)
const readout = computed(() => {
  if (pre.value.e !== 0) return { left: `${plain(s.value)} ${s.unit}`, right: prefixed.value }
  // already in the base unit: show it one prefix step smaller instead
  return { left: prefixed.value, right: `${mant(s.value, -3)} m${s.unit}` }
})
const subline = computed(() =>
  pre.value.e === 0
    ? tr(`no prefix needed: ${prefixed.value} is already in the base unit`, `sin prefijo: ${prefixed.value} ya está en la unidad base`)
    : tr(
        `${prefixed.value} means ${mant(s.value, pre.value.e)} × ${pre.value.factor} ${s.unit}`,
        `${prefixed.value} significa ${mant(s.value, pre.value.e)} × ${pre.value.factor} ${s.unit}`,
      ),
)
const band = computed(() => {
  const e = prefixOf(10 ** shown.l).e
  const a = xOf(e)
  return { x: a - 6, w: Math.min(AX.x1, xOf(e + 3)) - a + 12, e }
})
const markerX = computed(() => xOf(shown.l))

type Ex = { text: string; value: number; unit: Unit }
function layoutRow(items: Ex[], size: number, gap: number, start: number) {
  let x = start
  return items.map((it) => {
    const w = pillW(it.text, size)
    const out = { ...it, x: x + w / 2, w }
    x += w + gap
    return out
  })
}
const EXAMPLES = computed(() => {
  const items: Ex[] = [
    { text: tr('20 mA LED', 'LED 20 mA'), value: 0.02, unit: 'A' },
    { text: tr('4.7 kΩ resistor', 'resistor 4.7 kΩ'), value: 4700, unit: 'Ω' },
    { text: tr('100 µF capacitor', 'capacitor 100 µF'), value: 1e-4, unit: 'F' },
    { text: tr('3.3 V logic', 'lógica 3.3 V'), value: 3.3, unit: 'V' },
    { text: tr('230 V mains', 'enchufe 230 V'), value: 230, unit: 'V' },
    { text: '1 MΩ', value: 1e6, unit: 'Ω' },
    { text: '100 nF', value: 1e-7, unit: 'F' },
  ]
  const total = items.reduce((a, it) => a + pillW(it.text, 11), 0) + 12 * (items.length - 1)
  return layoutRow(items, 11, 12, 400 - total / 2)
})
const SH_ITEMS: Ex[] = [
  { text: '4k7 = 4.7 kΩ', value: 4700, unit: 'Ω' },
  { text: '2R2 = 2.2 Ω', value: 2.2, unit: 'Ω' },
  { text: '1M = 1 MΩ', value: 1e6, unit: 'Ω' },
  { text: '100n = 100 nF', value: 1e-7, unit: 'F' },
]
const SH_LABEL = computed(() => tr('on schematics:', 'en esquemas:'))
const SH_START = computed(() => {
  const shLabelW = SH_LABEL.value.length * 11 * 0.6
  const shTotal = shLabelW + 12 + SH_ITEMS.reduce((a, it) => a + pillW(it.text, 11), 0) + 12 * (SH_ITEMS.length - 1)
  return 400 - shTotal / 2
})
const SHORTHAND = computed(() => layoutRow(SH_ITEMS, 11, 12, SH_START.value + SH_LABEL.value.length * 11 * 0.6 + 12))
const isActive = (it: Ex) => it.unit === s.unit && Math.abs(s.value / it.value - 1) < 1e-6
function pick(it: Ex) {
  s.unit = it.unit
  s.value = it.value
}

/* ═════════════════════════ symbols ═════════════════════════ */
const COLS = computed(() => [
  { key: 'battery', name: tr('battery', 'batería'), cap: tr('long line = +', 'línea larga = +'), x: 100 },
  { key: 'resistor', name: 'resistor', cap: 'zigzag', x: 250 },
  { key: 'lamp', name: tr('lamp', 'foco'), cap: tr('circle + cross', 'círculo + cruz'), x: 400 },
  { key: 'switch', name: tr('switch', 'interruptor'), cap: tr('gap = open', 'hueco = abierto'), x: 550 },
  { key: 'led', name: 'LED', cap: tr('arrow + bar', 'flecha + barra'), x: 700 },
])
/** staggered pop-in for the symbol row */
function stagger(i: number) {
  return {
    css: false,
    onEnter(el: Element, done: () => void) {
      gsap.fromTo(
        el,
        { opacity: 0, y: 16, scale: 0.85, transformOrigin: 'center center' },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, delay: 0.15 + i * 0.14, ease: 'back.out(1.7)', onComplete: done },
      )
    },
    onLeave(el: Element, done: () => void) {
      gsap.to(el, { opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: done })
    },
  }
}

/* ═════════════════════════ schematic ═════════════════════════ */
const sw = ref(true)
watch(
  () => props.state,
  () => (sw.value = true),
)
const P_WIRES = [
  { key: 'nA', d: 'M80 133 V80 H170' },
  { key: 'nB', d: 'M210 80 H260' },
  { key: 'nC', d: 'M320 80 H350 V175' },
  { key: 'nD', d: 'M350 215 V310 H80 V257' },
]
const S_WIRES = [
  { key: 'nA', d: 'M470 177 V80 H582' },
  { key: 'nB', d: 'M618 80 H730 V155' },
  { key: 'nC', d: 'M730 215 V290 H612' },
  { key: 'nD', d: 'M588 290 H470 V193' },
]
const BOXES: Record<string, { p: number[]; s: number[] }> = {
  battery: { p: [42, 127, 100, 138], s: [444, 162, 60, 46] },
  switch: { p: [110, 32, 120, 74], s: [570, 52, 60, 44] },
  resistor: { p: [242, 62, 96, 36], s: [712, 148, 36, 74] },
  led: { p: [318, 163, 64, 64], s: [578, 270, 46, 58] },
}
const PART_NAMES = computed<Record<string, string>>(() => ({
  battery: tr('battery', 'batería'),
  switch: tr('switch', 'interruptor'),
  resistor: 'resistor',
  led: 'LED',
  lamp: tr('lamp', 'foco'),
  nA: tr('wire + → switch', 'cable + → interruptor'),
  nB: tr('wire switch → R', 'cable interruptor → R'),
  nC: tr('wire R → LED', 'cable R → LED'),
  nD: tr('wire LED → −', 'cable LED → −'),
}))
const shift = reactive({ y: s.extras ? 0 : 45 })
watch(
  () => s.extras,
  (x) => gsap.to(shift, { y: x ? 0 : 45, duration: 0.6, ease: 'power2.inOut', overwrite: true }),
)
onBeforeUnmount(() => gsap.killTweensOf(shift))
function toggleSwitch() {
  sw.value = !sw.value
}

/* ═════════════════════════ metrics ═════════════════════════ */
const metrics = computed(() => {
  const h = hover.value
  switch (s.view) {
    case 'units': {
      const c = CARDS.value.find((k) => k.key === h)
      return [
        { label: tr('Quantities', 'Magnitudes'), icon: '#', value: '4' },
        { label: tr('Focused', 'En foco'), icon: '◎', value: c ? c.name : '—' },
        { label: tr('Symbol', 'Símbolo'), icon: '∑', value: c ? c.sym : '—' },
        { label: tr('Unit', 'Unidad'), icon: '⚖', value: c ? c.unit : '—' },
      ]
    }
    case 'prefix':
      return [
        { label: tr('Value', 'Valor'), icon: '≡', value: prefixed.value },
        { label: tr('Plain', 'Decimal'), icon: '0.', value: `${plain(s.value)} ${s.unit}` },
        { label: tr('Prefix', 'Prefijo'), icon: '×', value: pre.value.p ? `${pre.value.p} · ${prefixName(pre.value)}` : tr('none', 'ninguno') },
        { label: tr('Unit', 'Unidad'), icon: '⚖', value: `${unitName(s.unit)} (${s.unit})` },
      ]
    case 'symbols': {
      const c = COLS.value.find((k) => k.key === h)
      return [
        { label: tr('Parts', 'Piezas'), icon: '#', value: '5' },
        { label: tr('Showing', 'Mostrando'), icon: '◫', value: s.morph ? tr('part + symbol', 'pieza + símbolo') : tr('real parts', 'piezas reales') },
        { label: tr('Hover', 'Cursor'), icon: '◎', value: c ? c.name : '—' },
      ]
    }
    default:
      return [
        { label: tr('Parts', 'Piezas'), icon: '#', value: '4' },
        { label: tr('Wires', 'Cables'), icon: '⌇', value: '4' },
        { label: tr('Hover', 'Cursor'), icon: '◎', value: h ? PART_NAMES.value[h] ?? h : '—' },
        ...(s.extras ? [{ label: tr('Ground', 'Tierra'), icon: '⏚', value: '− = 0 V' }] : []),
      ]
  }
})

const value = computed({
  get: () => s.value,
  set: (v: number) => (s.value = v),
})
const snap2 = (v: number) => Number(v.toPrecision(2))
</script>

<template>
  <SceneFrame :metrics="metrics" :flow-legend="false" :aria-label="tr('Units, prefixes and schematic symbols', 'Unidades, prefijos y símbolos esquemáticos')">
    <Transition v-bind="fx" mode="out-in">
      <!-- ════════ UNITS ════════ -->
      <g v-if="s.view === 'units'" key="units">
        <g
          v-for="c in CARDS"
          :key="c.key"
          :transform="`translate(${c.x} ${c.y})`"
          class="card"
          :class="{ hl: hover === c.key }"
          @pointerenter="hover = c.key"
          @pointerleave="hover = null"
        >
          <rect x="3" y="4" width="340" height="170" rx="14" class="card-shadow" />
          <rect width="340" height="170" rx="14" class="card-body" />
          <circle cx="62" cy="85" r="36" class="badge" :style="{ fill: c.fill }" />
          <text x="62" y="97" text-anchor="middle" font-size="34" font-weight="800" class="ink">{{ c.sym }}</text>
          <text x="118" y="56" font-size="20" font-weight="800" class="ink">{{ c.name }}</text>
          <text x="118" y="82" font-size="12" class="muted">{{ tr('symbol', 'símbolo') }}: {{ c.sym }}</text>
          <text x="118" y="102" font-size="12" class="muted">{{ tr('unit', 'unidad') }}: {{ c.unit }}</text>
          <CircuitPill :x="118 + pillW(c.desc, 11) / 2" :y="134" :text="c.desc" :tone="c.tone" :size="11" />

          <!-- icons -->
          <g transform="translate(290 85)">
            <path v-if="c.key === 'V'" d="M6 -30 L-14 4 H-1 L-6 30 L14 -6 H1 Z" class="bolt" />
            <g v-else-if="c.key === 'I'">
              <CircuitWire d="M-32 8 H32" />
              <circle v-for="dx in [-18, 0, 18]" :key="dx" :cx="dx" cy="8" r="4.6" class="e-dot" />
              <path d="M-20 -14 H18 M10 -21 L19 -14 L10 -7" class="flow-arrow" />
            </g>
            <path v-else-if="c.key === 'R'" d="M-32 0 H-20 L-15 -12 L-5 12 L5 -12 L15 12 L20 0 H32" class="zig" />
            <g v-else>
              <line v-for="(r, i) in BULB_RAYS" :key="i" :x1="r.x1" :y1="r.y1" :x2="r.x2" :y2="r.y2" class="ray" />
              <circle cx="0" cy="-6" r="13" class="bulb-glass" />
              <rect x="-6" y="7" width="12" height="9" rx="2" class="bulb-base" />
            </g>
          </g>
        </g>
      </g>

      <!-- ════════ PREFIX RULER ════════ -->
      <g v-else-if="s.view === 'prefix'" key="prefix">
        <!-- active prefix band -->
        <rect :x="band.x" y="88" :width="band.w" height="112" rx="10" class="band" />

        <!-- ×1000 arrows -->
        <g v-for="(a, i) in ARCS" :key="'a' + i">
          <path :d="a.d" class="arc" />
          <path :d="a.head" class="arc" />
          <text :x="a.mid" y="50" text-anchor="middle" font-size="11" font-weight="700" class="muted">×1000</text>
        </g>

        <!-- prefix labels -->
        <g v-for="p in PREFIXES" :key="p.e" :class="{ on: band.e === p.e }" class="prefix">
          <text :x="xOf(p.e)" y="112" text-anchor="middle" font-size="24" font-weight="800" class="p-sym">{{ p.p || s.unit }}</text>
          <text :x="xOf(p.e)" y="132" text-anchor="middle" font-size="11" font-weight="700" class="muted">{{ prefixName(p) }}</text>
          <text :x="xOf(p.e)" y="148" text-anchor="middle" font-size="10.5" class="muted">× {{ p.factor }}</text>
          <line :x1="xOf(p.e)" :x2="xOf(p.e)" y1="171" y2="199" class="tick big" />
        </g>

        <!-- axis -->
        <line :x1="AX.x0" :x2="AX.x1" :y1="AX.y" :y2="AX.y" class="axis" />
        <line v-for="l in DECADES" :key="'d' + l" :x1="xOf(l)" :x2="xOf(l)" y1="179" y2="191" class="tick" />

        <!-- marker -->
        <line :x1="markerX" :x2="markerX" y1="194" y2="222" class="stem" />
        <circle :cx="markerX" :cy="AX.y" r="9" class="marker" />
        <CircuitPill :x="Math.min(725, Math.max(75, markerX))" :y="236" :text="prefixed" tone="amber" :size="13" />

        <!-- readout -->
        <text x="400" y="306" text-anchor="middle" font-size="30" font-weight="800">
          <tspan class="ink">{{ readout.left }}</tspan><tspan class="muted"> = </tspan><tspan class="accent">{{ readout.right }}</tspan>
        </text>
        <text x="400" y="336" text-anchor="middle" font-size="12" class="muted">{{ subline }}</text>

        <!-- examples -->
        <Transition v-bind="fx">
          <g v-if="s.examples">
            <g
              v-for="e in EXAMPLES"
              :key="e.text"
              class="clickable chip"
              role="button"
              tabindex="0"
              :aria-label="`${tr('Show', 'Mostrar')} ${e.text}`"
              @click="pick(e)"
              @keydown.enter.space.prevent="pick(e)"
            >
              <CircuitPill :x="e.x" :y="386" :text="e.text" :tone="isActive(e) ? 'green' : 'paper'" :size="11" />
            </g>
            <text :x="SH_START" y="426" font-size="11" font-weight="700" class="muted">{{ SH_LABEL }}</text>
            <g
              v-for="e in SHORTHAND"
              :key="e.text"
              class="clickable chip"
              role="button"
              tabindex="0"
              :aria-label="`${tr('Show', 'Mostrar')} ${e.text}`"
              @click="pick(e)"
              @keydown.enter.space.prevent="pick(e)"
            >
              <CircuitPill :x="e.x" :y="422" :text="e.text" :tone="isActive(e) ? 'green' : 'sky'" :size="11" />
            </g>
          </g>
        </Transition>
      </g>

      <!-- ════════ PARTS → SYMBOLS ════════ -->
      <g v-else-if="s.view === 'symbols'" key="symbols">
        <g v-for="(c, i) in COLS" :key="c.key">
          <!-- highlight -->
          <rect v-if="hover === c.key" :x="c.x - 65" y="52" width="130" height="184" rx="12" class="hl-box" />
          <rect v-if="hover === c.key && s.morph" :x="c.x - 65" y="280" width="130" height="124" rx="12" class="hl-box" />

          <!-- realistic part -->
          <g v-if="c.key === 'battery'">
            <CircuitWire :d="`M${c.x} 62 V198`" />
            <g :transform="`translate(${c.x} 130) scale(0.78) translate(${-c.x} -130)`">
              <CircuitBattery :x="c.x" :y="130" :volts="9" />
            </g>
          </g>
          <g v-else-if="c.key === 'resistor'">
            <CircuitWire :d="`M${c.x - 55} 130 H${c.x + 55}`" />
            <CircuitResistor :x="c.x" :y="130" :ohms="4700" />
          </g>
          <g v-else-if="c.key === 'lamp'">
            <CircuitWire :d="`M${c.x - 55} 130 H${c.x + 55}`" />
            <CircuitBulb :x="c.x" :y="130" :brightness="0" />
          </g>
          <g v-else-if="c.key === 'switch'">
            <CircuitWire :d="`M${c.x - 60} 130 H${c.x + 60}`" />
            <CircuitSwitch :x="c.x" :y="130" :closed="false" />
          </g>
          <g v-else>
            <CircuitWire :d="`M${c.x - 55} 130 H${c.x + 55}`" />
            <CircuitLed :x="c.x" :y="130" color="#ec4a36" :brightness="0.4" />
          </g>
          <text :x="c.x" y="224" text-anchor="middle" font-size="13" font-weight="800" class="ink" :class="{ accent: hover === c.key }">{{ c.name }}</text>

          <!-- schematic symbol -->
          <Transition v-bind="stagger(i)">
            <g v-if="s.morph">
              <g class="link" :class="{ on: hover === c.key }">
                <line :x1="c.x" :x2="c.x" y1="238" y2="270" />
                <path :d="`M${c.x - 6} 263 L${c.x} 271 L${c.x + 6} 263`" />
              </g>
              <g class="sym" :class="{ on: hover === c.key }">
                <template v-if="c.key === 'battery'">
                  <path :d="`M${c.x} 288 V312 M${c.x} 326 V352`" />
                  <path :d="`M${c.x - 20} 312 H${c.x + 20}`" />
                  <path :d="`M${c.x - 10} 326 H${c.x + 10}`" class="thick" />
                  <text :x="c.x + 26" y="314" font-size="14" font-weight="800" class="sym-t">+</text>
                  <text :x="c.x + 18" y="338" font-size="14" font-weight="800" class="sym-t">−</text>
                </template>
                <path v-else-if="c.key === 'resistor'" :d="`M${c.x - 50} 320 H${c.x - 30} L${c.x - 25} 308 L${c.x - 15} 332 L${c.x - 5} 308 L${c.x + 5} 332 L${c.x + 15} 308 L${c.x + 25} 332 L${c.x + 30} 320 H${c.x + 50}`" />
                <template v-else-if="c.key === 'lamp'">
                  <path :d="`M${c.x - 50} 320 H${c.x - 18} M${c.x + 18} 320 H${c.x + 50}`" />
                  <circle :cx="c.x" cy="320" r="18" class="open" />
                  <path :d="`M${c.x - 12.7} 307.3 L${c.x + 12.7} 332.7 M${c.x + 12.7} 307.3 L${c.x - 12.7} 332.7`" />
                </template>
                <template v-else-if="c.key === 'switch'">
                  <path :d="`M${c.x - 50} 320 H${c.x - 20} M${c.x + 20} 320 H${c.x + 50}`" />
                  <path :d="`M${c.x - 20} 320 L${c.x + 16} 301`" />
                  <circle :cx="c.x - 20" cy="320" r="3.5" class="solid" />
                  <circle :cx="c.x + 20" cy="320" r="3.5" class="solid" />
                </template>
                <template v-else>
                  <path :d="`M${c.x - 50} 320 H${c.x - 12} M${c.x + 12} 320 H${c.x + 50}`" />
                  <path :d="`M${c.x - 12} 306 L${c.x + 12} 320 L${c.x - 12} 334 Z`" class="open" />
                  <path :d="`M${c.x + 12} 306 V334`" />
                  <path :d="`M${c.x + 4} 302 L${c.x + 16} 286 M${c.x + 15} 294 L${c.x + 16} 286 L${c.x + 8.6} 289.2`" class="thin" />
                  <path :d="`M${c.x + 14} 306 L${c.x + 26} 290 M${c.x + 25} 298 L${c.x + 26} 290 L${c.x + 18.6} 293.2`" class="thin" />
                </template>
              </g>
              <text :x="c.x" y="392" text-anchor="middle" font-size="11" class="muted">{{ c.cap }}</text>
            </g>
          </Transition>

          <!-- hover targets -->
          <rect :x="c.x - 65" y="52" width="130" height="184" class="hit" @pointerenter="hover = c.key" @pointerleave="hover = null" />
          <rect v-if="s.morph" :x="c.x - 65" y="280" width="130" height="124" class="hit" @pointerenter="hover = c.key" @pointerleave="hover = null" />
        </g>
      </g>

      <!-- ════════ SCHEMATIC ════════ -->
      <g v-else key="schematic">
        <g :transform="`translate(0 ${shift.y})`">
          <text x="200" y="24" text-anchor="middle" font-size="11" font-weight="800" letter-spacing="1.5" class="muted">{{ tr('REAL CIRCUIT', 'CIRCUITO REAL') }}</text>
          <text x="600" y="24" text-anchor="middle" font-size="11" font-weight="800" letter-spacing="1.5" class="muted">{{ tr('SCHEMATIC', 'ESQUEMA') }}</text>
          <line x1="400" x2="400" y1="40" y2="320" class="divider" />

          <!-- highlights -->
          <template v-if="hover && BOXES[hover]">
            <rect :x="BOXES[hover]!.p[0]" :y="BOXES[hover]!.p[1]" :width="BOXES[hover]!.p[2]" :height="BOXES[hover]!.p[3]" rx="10" class="hl-box" />
            <rect :x="BOXES[hover]!.s[0]" :y="BOXES[hover]!.s[1]" :width="BOXES[hover]!.s[2]" :height="BOXES[hover]!.s[3]" rx="10" class="hl-box" />
          </template>

          <!-- pictorial -->
          <CircuitWire v-for="w in P_WIRES" :key="'p' + w.key" :d="w.d" :color="hover === w.key ? 'var(--amber)' : undefined" />
          <CircuitBattery :x="80" :y="195" :volts="9" />
          <CircuitSwitch :x="170" :y="80" :closed="sw" />
          <CircuitResistor :x="290" :y="80" :ohms="330" />
          <CircuitLed :x="350" :y="195" :rotate="90" color="#ec4a36" :brightness="sw ? 0.85 : 0" />
          <text x="150" y="199" font-size="12" font-weight="700" class="muted">{{ tr('battery', 'batería') }}</text>
          <text x="170" y="124" text-anchor="middle" font-size="12" font-weight="700" class="muted">{{ tr('switch', 'interruptor') }}</text>
          <text x="290" y="118" text-anchor="middle" font-size="12" font-weight="700" class="muted">330 Ω</text>
          <text x="312" y="199" text-anchor="end" font-size="12" font-weight="700" class="muted">{{ tr('red LED', 'LED rojo') }}</text>

          <!-- schematic -->
          <path v-for="w in S_WIRES" :key="'s' + w.key" :d="w.d" class="sch" :class="{ on: hover === w.key }" />
          <g class="sch-part" :class="{ on: hover === 'battery' }">
            <path d="M452 177 H488" />
            <path d="M461 193 H479" class="thick" />
            <text x="492" y="174" font-size="13" font-weight="800" class="sym-t">+</text>
          </g>
          <g class="sch-part" :class="{ on: hover === 'switch' }">
            <path :d="sw ? 'M582 80 L615 75' : 'M582 80 L612 61'" />
            <circle cx="582" cy="80" r="3.5" class="solid" />
            <circle cx="618" cy="80" r="3.5" class="solid" />
          </g>
          <g class="sch-part" :class="{ on: hover === 'resistor' }">
            <path d="M730 155 L740 160 L720 170 L740 180 L720 190 L740 200 L720 210 L730 215" />
          </g>
          <g class="sch-part" :class="{ on: hover === 'led' }">
            <path d="M612 278 L588 290 L612 302 Z" class="open" />
            <path d="M588 278 V302" />
            <path d="M604 306 L612 322 M612.5 313.9 L612 322 L605.3 317.5" class="thin" />
            <path d="M592 306 L600 322 M600.5 313.9 L600 322 L593.3 317.5" class="thin" />
          </g>
          <text x="510" y="197" font-size="12" font-weight="700" class="muted">B1 9 V</text>
          <text x="600" y="114" text-anchor="middle" font-size="12" font-weight="700" class="muted">S1</text>
          <text x="704" y="189" text-anchor="end" font-size="12" font-weight="700" class="muted">R1 330 Ω</text>
          <text x="600" y="262" text-anchor="middle" font-size="12" font-weight="700" class="muted">{{ tr('D1 red LED', 'D1 LED rojo') }}</text>

          <!-- ground on the − rail -->
          <Transition v-bind="fx">
            <g v-if="s.extras">
              <g class="sch-part">
                <path d="M520 290 V306 M506 306 H534 M511 312 H529 M516 318 H524" />
                <circle cx="520" cy="290" r="4.5" class="solid" />
              </g>
              <text x="540" y="316" font-size="11" font-weight="700" class="muted">0 V</text>
            </g>
          </Transition>

          <!-- hover targets: wires first, parts on top -->
          <path v-for="w in P_WIRES" :key="'hp' + w.key" :d="w.d" class="hit-line" @pointerenter="hover = w.key" @pointerleave="hover = null" />
          <path v-for="w in S_WIRES" :key="'hs' + w.key" :d="w.d" class="hit-line" @pointerenter="hover = w.key" @pointerleave="hover = null" />
          <template v-for="(b, k) in BOXES" :key="'hb' + k">
            <rect
              :x="b.p[0]"
              :y="b.p[1]"
              :width="b.p[2]"
              :height="b.p[3]"
              class="hit"
              :class="{ clickable: k === 'switch' }"
              @pointerenter="hover = k"
              @pointerleave="hover = null"
              @click="k === 'switch' && toggleSwitch()"
            />
            <rect :x="b.s[0]" :y="b.s[1]" :width="b.s[2]" :height="b.s[3]" class="hit" @pointerenter="hover = k" @pointerleave="hover = null" />
          </template>
        </g>

        <Transition v-bind="fx">
          <g v-if="!s.extras">
            <CircuitPill :x="400" :y="418" :text="tr('hover a part or wire to find its partner', 'pasa el cursor sobre una pieza o cable para ver su pareja')" tone="green" :size="11" />
          </g>
        </Transition>

        <!-- junction, crossing and ground examples -->
        <Transition v-bind="fx">
          <g v-if="s.extras">
            <g v-for="(ex, i) in ['junction', 'crossing', 'ground']" :key="ex" :transform="`translate(${50 + i * 240} 346)`">
              <rect x="2" y="3" width="220" height="92" rx="12" class="card-shadow" />
              <rect width="220" height="92" rx="12" class="card-body" />
              <text x="110" y="20" text-anchor="middle" font-size="12" font-weight="800" class="ink">
                {{ ex === 'junction' ? tr('junction dot', 'punto de unión') : ex === 'crossing' ? tr('crossing', 'cruce') : tr('ground', 'tierra') }}
              </text>
              <g class="sch-part">
                <template v-if="ex === 'junction'">
                  <path d="M65 40 H155 M110 40 V62" />
                  <circle cx="110" cy="40" r="5" class="solid" />
                </template>
                <path v-else-if="ex === 'crossing'" d="M65 47 H155 M110 32 V62" />
                <path v-else d="M110 30 V44 M92 44 H128 M98 51 H122 M104 58 H116" />
              </g>
              <text x="110" y="82" text-anchor="middle" font-size="11" class="muted">
                {{
                  ex === 'junction'
                    ? tr('dot = connected', 'punto = conectados')
                    : ex === 'crossing'
                      ? tr('no dot = not connected', 'sin punto = sin conexión')
                      : tr('ground = 0 V reference', 'tierra = referencia 0 V')
                }}
              </text>
            </g>
          </g>
        </Transition>
      </g>
    </Transition>

    <template v-if="s.view === 'prefix'" #controls>
      <UiSlider v-model="value" :label="tr('Value', 'Valor')" :min="1e-9" :max="1e7" log :snap="snap2" :format="(v) => fmt(v, s.unit, 3)" />
      <UiSegment
        v-model="s.unit"
        :label="tr('Unit', 'Unidad')"
        :options="[
          { value: 'A', label: 'A' },
          { value: 'V', label: 'V' },
          { value: 'Ω', label: 'Ω' },
          { value: 'F', label: 'F' },
        ]"
      />
    </template>
  </SceneFrame>
</template>

<style scoped>
.ink {
  fill: var(--ink);
}
.muted {
  fill: var(--muted);
}
.accent {
  fill: var(--copper);
}
/* cards */
.card-shadow {
  fill: var(--ink);
}
.card-body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.8;
  transition: stroke 0.2s;
}
.card.hl .card-body {
  stroke: var(--copper);
  stroke-width: 3;
}
.badge {
  stroke: var(--ink);
  stroke-width: 2;
}
.bolt {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linejoin: round;
}
.e-dot {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.4;
}
.flow-arrow,
.zig {
  fill: none;
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.flow-arrow {
  stroke: var(--sky-ink);
}
.ray {
  stroke: var(--amber);
  stroke-width: 3;
  stroke-linecap: round;
}
.bulb-glass {
  fill: var(--amber-soft);
  stroke: var(--ink);
  stroke-width: 2;
}
.bulb-base {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
/* ruler */
.band {
  fill: var(--amber-soft);
  stroke: var(--amber);
  stroke-width: 1.5;
}
.arc {
  fill: none;
  stroke: var(--muted);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.p-sym {
  fill: var(--muted);
  transition: fill 0.2s;
}
.prefix.on .p-sym {
  fill: var(--copper);
}
.axis {
  stroke: var(--ink);
  stroke-width: 2.5;
  stroke-linecap: round;
}
.tick {
  stroke: var(--ink);
  stroke-width: 1.5;
}
.tick.big {
  stroke-width: 2.5;
}
.stem {
  stroke: var(--ink);
  stroke-width: 1.5;
  stroke-dasharray: 3 3;
}
.marker {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
/* symbols */
.hl-box {
  fill: var(--amber-soft);
  stroke: var(--copper);
  stroke-width: 2;
  stroke-dasharray: 5 5;
}
.link line,
.link path {
  fill: none;
  stroke: var(--muted);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.link line {
  stroke-dasharray: 4 4;
}
.link.on line,
.link.on path {
  stroke: var(--copper);
}
.sym path,
.sym circle,
.sch-part path,
.sch-part circle {
  fill: none;
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke 0.2s;
}
.sym .thick,
.sch-part .thick {
  stroke-width: 6;
  stroke-linecap: butt;
}
.sym .thin,
.sch-part .thin {
  stroke-width: 2;
}
.sym .open,
.sch-part .open {
  fill: var(--paper-3);
}
.sym .solid,
.sch-part .solid {
  fill: var(--ink);
  stroke-width: 1;
}
.sym.on path,
.sym.on circle,
.sch-part.on path,
.sch-part.on circle {
  stroke: var(--copper);
}
.sym.on .solid,
.sch-part.on .solid {
  fill: var(--copper);
}
.sym-t {
  fill: var(--ink);
}
.hit {
  fill: transparent;
}
/* schematic */
.divider {
  stroke: var(--line);
  stroke-width: 1.5;
  stroke-dasharray: 6 6;
}
.sch {
  fill: none;
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke 0.2s, stroke-width 0.2s;
}
.sch.on {
  stroke: var(--copper);
  stroke-width: 5;
}
.hit-line {
  fill: none;
  stroke: transparent;
  stroke-width: 18;
  pointer-events: stroke;
}
</style>
