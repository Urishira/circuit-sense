<script setup lang="ts">
/** Lesson 3 — a giant resistor whose bands you can click, with a live decoded value. */
import gsap from 'gsap'
import { DIGIT_COLORS, MULT_COLORS, TOL_COLORS, COLOR_HEX, TOLERANCE, multiplierOf, valueOf, colorName } from '~/utils/resistor'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()

const s = useStepState(props, {
  bands: ['yellow', 'violet', 'red', 'gold'] as string[],
  focus: null as number[] | null,
  legend: false,
  range: false,
  picker: false,
  flipHint: false,
  challenge: 0,
})

// copy so clicks don't mutate the lesson data
const bands = ref<string[]>([...s.bands])
watch(
  () => s.bands,
  (b) => (bands.value = [...b]),
)

const value = computed(() => valueOf(bands.value))
const tol = computed(() => TOLERANCE[bands.value[3]!] ?? 20)
const digitOf = (c: string) => DIGIT_COLORS.indexOf(c as never)
const multLabel = computed(() => {
  const m = multiplierOf(bands.value[2]!)
  return m >= 1 ? `×${fmt(m, '', 3).trim()}` : `×${m}`
})
const solved = computed(() => s.challenge > 0 && Math.abs(value.value - s.challenge) < 1e-6)

const options = [DIGIT_COLORS, DIGIT_COLORS, MULT_COLORS, TOL_COLORS] as const
function cycle(i: number) {
  if (!s.picker) return
  const list = options[i] as readonly string[]
  const at = list.indexOf(bands.value[i]!)
  bands.value[i] = list[(at + 1) % list.length]!
}
function setBand(i: number, c: string) {
  bands.value[i] = c
}

// layout: body scaled ×4.2 around (400,150)
const SCALE = 4.2
const bandX = [-27, -13, -2, 22]
const bandW = [6, 6, 6, 5]
const screenX = (i: number) => 400 + (bandX[i]! + bandW[i]! / 2) * SCALE
const bandLabels = computed(() => [
  String(digitOf(bands.value[0]!)),
  String(digitOf(bands.value[1]!)),
  multLabel.value,
  `±${tol.value}%`,
])
const { tr, locale } = useLocale()
const roles = computed(() => [
  tr('digit 1', 'dígito 1'),
  tr('digit 2', 'dígito 2'),
  tr('multiplier', 'multiplicador'),
  tr('tolerance', 'tolerancia'),
])
const cName = (c: string) => colorName(c, locale.value)
const isFocus = (i: number) => !s.focus || s.focus.includes(i)

// celebrate a solved challenge
const confetti = ref<SVGGElement | null>(null)
watch(solved, (ok) => {
  if (!ok || !confetti.value) return
  const bits = confetti.value.querySelectorAll('rect')
  gsap.fromTo(
    bits,
    { x: 0, y: 0, opacity: 1, rotation: 0 },
    {
      x: () => gsap.utils.random(-260, 260),
      y: () => gsap.utils.random(-160, 60),
      rotation: () => gsap.utils.random(-360, 360),
      opacity: 0,
      duration: 1.6,
      ease: 'power3.out',
      stagger: 0.01,
    },
  )
})
const confettiColors = ['#f2c14e', '#3e9a4a', '#d8392b', '#2f6fd0', '#8a52c8', '#ee8a2a']

const valueText = ref<SVGTextElement | null>(null)
watch(value, () => {
  if (valueText.value) gsap.fromTo(valueText.value, { scale: 1.12, svgOrigin: '400 342' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' })
})

const metrics = computed(() => [
  { label: tr('Digits', 'Dígitos'), icon: '#', value: `${digitOf(bands.value[0]!)}${digitOf(bands.value[1]!)}` },
  { label: tr('Multiplier', 'Multiplicador'), icon: '×', value: multLabel.value },
  { label: tr('Tolerance', 'Tolerancia'), icon: '±', value: `${tol.value}%` },
  { label: tr('Value', 'Valor'), icon: 'Ω', value: fmt(value.value, 'Ω') },
])

const BODY =
  'M-30 -14 Q-36 -14 -36 -7 L-36 7 Q-36 14 -30 14 L-22 14 Q-18 10 -14 10 L14 10 Q18 10 22 14 L30 14 Q36 14 36 7 L36 -7 Q36 -14 30 -14 L22 -14 Q18 -10 14 -10 L-14 -10 Q-18 -10 -22 -14 Z'
</script>

<template>
  <SceneFrame :metrics="metrics" :flow-legend="false" :aria-label="tr('Resistor colour code decoder', 'Decodificador del código de colores de resistores')">
    <!-- leads -->
    <line x1="60" y1="150" x2="740" y2="150" class="lead" />
    <g :transform="`translate(400 150) scale(${SCALE})`">
      <path :d="BODY" class="body-shadow" />
      <path :d="BODY" class="body" />
      <rect
        v-for="(b, i) in bands"
        :key="i"
        :x="bandX[i]"
        :y="i === 0 || i === 3 ? -13.4 : -10"
        :width="bandW[i]"
        :height="i === 0 || i === 3 ? 26.8 : 20"
        :style="{ fill: COLOR_HEX[b] }"
        class="band"
        :class="{ dim: !isFocus(i), clickable: s.picker }"
        @click="cycle(i)"
      />
    </g>

    <!-- focus rings + labels -->
    <g v-for="i in 4" :key="'l' + i" class="label" :class="{ dim: !isFocus(i - 1) }">
      <rect
        v-if="s.focus?.includes(i - 1)"
        :x="screenX(i - 1) - 20"
        y="80"
        width="40"
        height="140"
        rx="10"
        class="focus-ring"
      />
      <line :x1="screenX(i - 1)" :x2="screenX(i - 1)" y1="212" :y2="i === 2 ? 262 : 236" class="tick" />
      <text :x="screenX(i - 1)" :y="i === 2 ? 282 : 256" text-anchor="middle" class="band-val">{{ bandLabels[i - 1] }}</text>
      <text :x="screenX(i - 1)" :y="i === 2 ? 298 : 272" text-anchor="middle" class="band-role">{{ roles[i - 1] }}</text>
    </g>

    <Transition v-bind="fx">
      <g v-if="s.flipHint">
        <path d="M180 60 H610" class="arrow" marker-end="url(#cc-arrow)" />
        <CircuitPill :x="400" :y="52" :text="tr('read left → right · gold band on the right', 'lee de izquierda → derecha · dorado a la derecha')" tone="amber" :size="12" />
      </g>
    </Transition>
    <defs>
      <marker id="cc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L10 5 L0 10 z" fill="var(--ink)" />
      </marker>
    </defs>

    <!-- decoded value -->
    <text ref="valueText" x="400" y="346" text-anchor="middle" class="value">
      {{ fmt(value, 'Ω') }} <tspan class="tol">±{{ tol }}%</tspan>
    </text>
    <Transition v-bind="fx">
      <g v-if="s.range">
        <text x="400" y="368" text-anchor="middle" class="range">
          {{ tr('real part:', 'pieza real:') }} {{ fmt(value * (1 - tol / 100), 'Ω', 4) }} – {{ fmt(value * (1 + tol / 100), 'Ω', 4) }}
        </text>
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.challenge">
        <CircuitPill :x="400" :y="398" :text="solved ? tr('✓ That\'s 10 kΩ, brown-black-orange!', '✓ ¡Son 10 kΩ: marrón-negro-naranja!') : `${tr('target:', 'objetivo:')} ${fmt(s.challenge, 'Ω')}`" :tone="solved ? 'green' : 'paper'" :size="13" />
      </g>
    </Transition>
    <g ref="confetti" transform="translate(400 330)">
      <rect v-for="n in 36" :key="n" x="-4" y="-3" width="8" height="6" :fill="confettiColors[n % 6]" opacity="0" />
    </g>

    <!-- colour legend -->
    <Transition v-bind="fx">
      <g v-if="s.legend && !s.challenge" class="legend">
        <g v-for="(c, d) in DIGIT_COLORS" :key="c" :transform="`translate(${148 + d * 56} 412)`">
          <rect x="-22" y="-14" width="44" height="28" rx="6" :style="{ fill: COLOR_HEX[c] }" class="swatch" />
          <text y="5" text-anchor="middle" class="sw-t" :class="{ light: ['black', 'brown', 'blue', 'violet', 'red', 'green'].includes(c) }">{{ d }}</text>
        </g>
      </g>
    </Transition>

    <template v-if="s.picker" #controls>
      <div class="pickers">
        <div v-for="(list, i) in options" :key="i" class="picker">
          <span class="p-label">{{ roles[i] }}</span>
          <div class="chips">
            <button
              v-for="c in list"
              :key="c"
              class="chip-c"
              :class="{ on: bands[i] === c }"
              :style="{ background: COLOR_HEX[c] }"
              :title="cName(c)"
              :aria-label="`${roles[i]}: ${cName(c)}`"
              @click="setBand(i, c)"
            />
          </div>
        </div>
      </div>
    </template>
  </SceneFrame>
</template>

<style scoped>
.lead {
  stroke: #9b958c;
  stroke-width: 6;
  stroke-linecap: round;
}
.body-shadow {
  fill: var(--ink);
  transform: translate(0.6px, 0.8px);
}
.body {
  fill: #e9cfa3;
  stroke: var(--ink);
  stroke-width: 0.5;
}
.band {
  stroke: rgba(0, 0, 0, 0.3);
  stroke-width: 0.25;
  transition: fill 0.25s, opacity 0.3s;
}
.band.dim {
  opacity: 0.35;
}
.label {
  transition: opacity 0.3s;
}
.label.dim {
  opacity: 0.3;
}
.focus-ring {
  fill: none;
  stroke: var(--copper);
  stroke-width: 2.5;
  stroke-dasharray: 6 5;
}
.tick {
  stroke: var(--ink);
  stroke-width: 1.5;
}
.band-val {
  font-size: 17px;
  font-weight: 800;
  fill: var(--ink);
}
.band-role {
  font-size: 10.5px;
  fill: var(--muted);
}
.value {
  font-size: 34px;
  font-weight: 800;
  fill: var(--ink);
  letter-spacing: -0.03em;
}
.tol {
  font-size: 20px;
  fill: var(--muted);
}
.range {
  font-size: 12.5px;
  fill: var(--muted);
}
.arrow {
  stroke: var(--ink);
  stroke-width: 2;
  fill: none;
}
.swatch {
  stroke: var(--ink);
  stroke-width: 1.5;
}
.sw-t {
  font-size: 13px;
  font-weight: 800;
  fill: #1d1b18;
}
.sw-t.light {
  fill: #fff;
}
.pickers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 10px 18px;
  width: 100%;
}
.p-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}
.chip-c {
  width: 20px;
  height: 20px;
  border-radius: 5px;
  border: 1.5px solid var(--ink);
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s;
}
.chip-c:hover {
  transform: translateY(-2px);
}
.chip-c.on {
  outline: 2.5px solid var(--copper);
  outline-offset: 1.5px;
}
</style>
