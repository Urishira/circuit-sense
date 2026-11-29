<script setup lang="ts">
/**
 * Lesson 4 — two bulbs that glide between series and parallel layouts.
 * Wires fade out, bulbs move (GSAP), then the new wiring fades in.
 */
import gsap from 'gsap'

type Mode = 'single' | 'series' | 'parallel'
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()

const s = useStepState(props, {
  mode: 'single' as Mode,
  voltDrops: false,
  broken: null as number | null,
  clickToBreak: false,
  controls: false,
})

const V = 6
const RB = 20
const broken = reactive([false, false])
watch(
  () => props.state,
  () => {
    broken[0] = s.broken === 0
    broken[1] = s.broken === 1
  },
  { immediate: true },
)

// ── layout animation ──
const layout = ref<Mode>(s.mode)
const wiresOpacity = ref(1)
const SPOTS: Record<Mode, { x: number; y: number; r: number; s: number }[]> = {
  single: [
    { x: 430, y: 90, r: 0, s: 1 },
    { x: 560, y: 90, r: 0, s: 0 },
  ],
  series: [
    { x: 330, y: 90, r: 0, s: 1 },
    { x: 530, y: 90, r: 0, s: 1 },
  ],
  parallel: [
    { x: 430, y: 230, r: 90, s: 1 },
    { x: 620, y: 230, r: 90, s: 1 },
  ],
}
const bulbs = reactive(SPOTS[s.mode].map((p) => ({ ...p })))

watch(
  () => s.mode,
  (mode) => {
    const tl = gsap.timeline()
    tl.to(wiresOpacity, { value: 0, duration: 0.2 })
    tl.add(() => {
      layout.value = mode
    })
    bulbs.forEach((b, i) => tl.to(b, { ...SPOTS[mode][i], duration: 0.7, ease: 'power3.inOut' }, 0.2))
    tl.to(wiresOpacity, { value: 1, duration: 0.3 }, '>-0.1')
  },
)

// ── physics ──
const sim = computed(() => {
  const m = s.mode
  if (m === 'single') {
    const i = broken[0] ? 0 : V / RB
    return { total: i, i: [i, 0], v: [V, 0], rTotal: broken[0] ? Infinity : RB }
  }
  if (m === 'series') {
    const open = broken[0] || broken[1]
    const i = open ? 0 : V / (2 * RB)
    // with no current, the whole supply voltage appears across the gap (the broken bulb)
    const v = !open ? [V / 2, V / 2] : broken[0] && broken[1] ? [V / 2, V / 2] : broken[0] ? [V, 0] : [0, V]
    return { total: i, i: [i, i], v, rTotal: open ? Infinity : 2 * RB }
  }
  const i1 = broken[0] ? 0 : V / RB
  const i2 = broken[1] ? 0 : V / RB
  const live = (broken[0] ? 0 : 1) + (broken[1] ? 0 : 1)
  return { total: i1 + i2, i: [i1, i2], v: [V, V], rTotal: live ? RB / live : Infinity }
})
const brightness = (i: number) => Math.min(1, (sim.value.i[i]! ** 2 * RB) / 1.8)
const sp = (a: number) => flowSpeed(a, 0.6)

// node voltages for colouring
const vc = (v: number) => (s.voltDrops ? voltColor(v, V) : undefined)
const seriesMid = computed(() => {
  if (!broken[0] && !broken[1]) return V / 2
  return broken[0] ? 0 : V
})

const wires = computed(() => {
  switch (layout.value) {
    case 'single':
      return [
        { d: 'M110 168 V90 H398', v: V },
        { d: 'M462 90 H690 V370 H110 V292', v: 0 },
      ]
    case 'series':
      return [
        { d: 'M110 168 V90 H298', v: V },
        { d: 'M362 90 H498', v: seriesMid.value },
        { d: 'M562 90 H690 V370 H110 V292', v: 0 },
      ]
    default:
      return [
        { d: 'M110 168 V90 H620 V198', v: V },
        { d: 'M430 90 V198', v: V },
        { d: 'M430 262 V370 H110 V292', v: 0 },
        { d: 'M620 262 V370 H430', v: 0 },
      ]
  }
})

const flows = computed(() => {
  const t = sim.value
  if (layout.value !== 'parallel') {
    return [{ d: 'M110 292 V90 H690 V370 H110 Z', speed: sp(t.total) }]
  }
  return [
    { d: 'M110 292 V90 H430', speed: sp(t.total) },
    { d: 'M430 90 H620', speed: sp(t.i[1]!) },
    { d: 'M430 90 V370', speed: sp(t.i[0]!) },
    { d: 'M620 90 V370 H430', speed: sp(t.i[1]!) },
    { d: 'M430 370 H110 V292', speed: sp(t.total) },
  ]
})

function toggleBulb(i: number) {
  if (!s.clickToBreak && !s.controls) return
  broken[i] = !broken[i]
}

const labelPos = (i: number) => {
  const b = bulbs[i]!
  return b.r ? { x: b.x + 70, y: b.y } : { x: b.x, y: b.y + 62 }
}

const { tr } = useLocale()
const modeLabel = (m: Mode) =>
  m === 'single' ? tr('single', 'un foco') : m === 'series' ? tr('series', 'serie') : tr('parallel', 'paralelo')

const metrics = computed(() => [
  { label: tr('Layout', 'Conexión'), icon: '⎇', value: modeLabel(s.mode) },
  { label: tr('Battery current', 'Corriente batería'), icon: '↻', value: fmt(sim.value.total, 'A') },
  { label: tr('Total R', 'R total'), icon: 'Ω', value: fmt(sim.value.rTotal, 'Ω') },
  { label: tr('Bulb 1', 'Foco 1'), icon: '☀', value: `${fmt(sim.value.v[0]!, 'V', 2)}` },
  ...(s.mode !== 'single' ? [{ label: tr('Bulb 2', 'Foco 2'), icon: '☀', value: `${fmt(sim.value.v[1]!, 'V', 2)}` }] : []),
])

const modeOptions = computed(() => [
  { value: 'series' as Mode, label: tr('series', 'serie') },
  { value: 'parallel' as Mode, label: tr('parallel', 'paralelo') },
])
</script>

<template>
  <SceneFrame :metrics="metrics" :aria-label="tr('Series and parallel bulbs', 'Focos en serie y en paralelo')" :legend="s.voltDrops ? [{ label: '6 V', color: 'var(--v-high)' }, { label: '0 V', color: 'var(--v-zero)' }] : []">
    <g :opacity="wiresOpacity">
      <CircuitWire v-for="w in wires" :key="layout + w.d" :d="w.d" :color="vc(w.v)" />
      <CircuitFlow v-for="f in flows" :key="layout + f.d" :d="f.d" :speed="f.speed" />
    </g>

    <CircuitBattery :x="110" :y="230" :volts="V" />

    <g v-for="(b, i) in bulbs" :key="i" :transform="`translate(${b.x} ${b.y}) scale(${b.s}) translate(${-b.x} ${-b.y})`">
      <CircuitBulb
        :x="b.x"
        :y="b.y"
        :rotate="b.r"
        :brightness="brightness(i)"
        :broken="broken[i]"
        :clickable="s.clickToBreak || s.controls"
        @click="toggleBulb(i)"
      />
    </g>

    <Transition v-bind="fx">
      <g v-if="s.voltDrops && wiresOpacity > 0.5">
        <template v-for="i in s.mode === 'single' ? 1 : 2" :key="i">
          <CircuitPill
            :x="labelPos(i - 1).x"
            :y="labelPos(i - 1).y"
            :text="`${fmt(sim.v[i - 1]!, 'V', 2)} · ${fmt(sim.i[i - 1]!, 'A')}`"
            :size="11"
            :tone="broken[i - 1] ? 'rose' : 'paper'"
          />
        </template>
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.clickToBreak && !s.controls">
        <CircuitPill :x="430" :y="430" :text="tr('click a bulb to break or fix it', 'haz clic en un foco para romperlo o repararlo')" tone="green" :size="11" />
      </g>
    </Transition>

    <template v-if="s.controls" #controls>
      <UiSegment
        v-model="s.mode"
        :label="tr('Wiring', 'Conexión')"
        :options="modeOptions"
      />
      <button class="btn" @click="broken[0] = broken[1] = false">{{ tr('Fix all bulbs', 'Reparar todos los focos') }}</button>
      <span class="hint">{{ tr('Tip: click a bulb to break it.', 'Consejo: haz clic en un foco para romperlo.') }}</span>
    </template>
  </SceneFrame>
</template>

<style scoped>
.hint {
  font-size: 12px;
  color: var(--muted);
}
</style>
