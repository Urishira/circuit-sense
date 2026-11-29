<script setup lang="ts">
/**
 * A handheld digital multimeter, 180 × 300, centred at (x, y).
 *  - LCD display at the top (value right-aligned, unit, small status flags)
 *  - rotary dial centred at (x, y + 14): OFF, V⎓, Ω, continuity, A⎓
 *  - jacks at y + 108:  A (x − 55) · COM (x) · VΩ (x + 55)
 * The dial pointer turns with GSAP; with `interactive` the dial labels are clickable
 * and emit `select` with the mode key ('off' | 'V' | 'ohm' | 'beep' | 'A').
 */
import gsap from 'gsap'

const props = withDefaults(
  defineProps<{
    x: number
    y: number
    mode: string
    value?: string
    unit?: string
    flags?: { text: string; warn?: boolean }[]
    beep?: boolean
    interactive?: boolean
  }>(),
  { value: '', unit: '', flags: () => [], beep: false, interactive: false },
)
const emit = defineEmits<{ select: [mode: string] }>()

const DIAL_Y = 14
const R_LABEL = 58
const POSITIONS = [
  { key: 'off', label: 'OFF', angle: -90 },
  { key: 'V', label: 'V⎓', angle: -45 },
  { key: 'ohm', label: 'Ω', angle: 0 },
  { key: 'beep', label: '•)))', angle: 45 },
  { key: 'A', label: 'A⎓', angle: 90 },
].map((p) => {
  const r = (p.angle * Math.PI) / 180
  return { ...p, lx: R_LABEL * Math.sin(r), ly: DIAL_Y - R_LABEL * Math.cos(r) }
})

const pointer = ref<SVGGElement | null>(null)
const valueEl = ref<SVGTextElement | null>(null)
const angleOf = (m: string) => POSITIONS.find((p) => p.key === m)?.angle ?? -90

function turn(instant = false) {
  if (!pointer.value) return
  gsap.to(pointer.value, {
    rotation: angleOf(props.mode),
    svgOrigin: `0 ${DIAL_Y}`,
    duration: instant ? 0 : 0.6,
    ease: 'back.out(2.2)',
  })
}
onMounted(() => turn(true))
watch(
  () => props.mode,
  () => turn(),
)
watch(
  () => props.value,
  () => {
    if (valueEl.value) gsap.fromTo(valueEl.value, { opacity: 0.35 }, { opacity: 1, duration: 0.25, ease: 'power1.out' })
  },
)

const JACKS = [
  { key: 'A', label: 'A', x: -55, red: true },
  { key: 'COM', label: 'COM', x: 0, red: false },
  { key: 'VΩ', label: 'VΩ', x: 55, red: true },
]
const { tr } = useLocale()
</script>

<template>
  <g class="multimeter" :transform="`translate(${x} ${y})`" role="img" :aria-label="tr(`multimeter reading ${value} ${unit}`, `multímetro marca ${value} ${unit}`)">
    <!-- charcoal case (soft lift) + shaded right flank + top sheen + face -->
    <rect x="-90" y="-150" width="180" height="300" rx="24" class="holster" />
    <path d="M30 -150 H66 A24 24 0 0 1 90 -126 V126 A24 24 0 0 1 66 150 H30 Z" class="flank" />
    <rect x="-84" y="-146" width="168" height="60" rx="20" class="sheen" />
    <rect x="-90" y="-150" width="180" height="300" rx="24" class="holster-edge" />
    <rect x="-78" y="-138" width="156" height="276" rx="16" class="face" />

    <!-- display -->
    <rect x="-66" y="-126" width="132" height="58" rx="6" class="lcd" :class="{ dim: mode === 'off' }" />
    <rect x="-64" y="-124" width="128" height="22" rx="5" class="lcd-glass" />
    <g v-if="mode !== 'off'">
      <text x="-60" y="-113" class="flag">
        <tspan v-for="(f, i) in flags" :key="f.text" :dx="i ? 7 : 0" :class="{ warn: f.warn }">{{ f.text }}</tspan>
      </text>
      <text v-if="beep" x="60" y="-113" text-anchor="end" class="flag">•)))</text>
      <text ref="valueEl" x="32" y="-78" text-anchor="end" class="digits">{{ value }}</text>
      <text x="37" y="-78" class="unit">{{ unit }}</text>
    </g>

    <!-- dial -->
    <g class="dial">
      <line
        v-for="p in POSITIONS"
        :key="'t' + p.key"
        :x1="p.lx * 0.66"
        :y1="DIAL_Y + (p.ly - DIAL_Y) * 0.66"
        :x2="p.lx * 0.76"
        :y2="DIAL_Y + (p.ly - DIAL_Y) * 0.76"
        class="tick"
      />
      <g
        v-for="p in POSITIONS"
        :key="p.key"
        :class="{ clickable: interactive }"
        :role="interactive ? 'button' : undefined"
        :tabindex="interactive ? 0 : undefined"
        :aria-label="interactive ? tr(`Turn dial to ${p.label}`, `Girar el selector a ${p.label}`) : undefined"
        @click="interactive && emit('select', p.key)"
        @keydown.enter.space.prevent="interactive && emit('select', p.key)"
      >
        <circle :cx="p.lx" :cy="p.ly" r="13" class="hit" :class="{ on: mode === p.key }" />
        <text :x="p.lx" :y="p.ly + 4" text-anchor="middle" class="dial-t" :class="{ on: mode === p.key }">{{ p.label }}</text>
      </g>
      <circle cx="0" :cy="DIAL_Y" r="34" class="knob" />
      <circle cx="0" :cy="DIAL_Y" r="24" class="knob-in" />
      <g ref="pointer">
        <rect x="-6" :y="DIAL_Y - 33" width="12" height="40" rx="5" class="grip" />
        <line x1="0" :y1="DIAL_Y - 30" x2="0" :y2="DIAL_Y - 14" class="pointer" />
      </g>
    </g>

    <!-- jacks -->
    <g v-for="j in JACKS" :key="j.key">
      <text :x="j.x" y="90" text-anchor="middle" class="jack-t">{{ j.label }}</text>
      <circle :cx="j.x" cy="108" r="12" class="jack-ring" :class="{ red: j.red }" />
      <circle :cx="j.x" cy="108" r="6" class="jack-hole" />
    </g>
  </g>
</template>

<style scoped>
/* The instrument is a dark object in both themes (dashboard style), so its
   internal colours are fixed; only the outer rim follows the theme. */
.holster {
  fill: #2a2c31;
  filter: url(#cs-lift);
}
.flank {
  fill: #000;
  opacity: 0.22;
}
.sheen {
  fill: url(#cs-glass);
  opacity: 0.35;
}
.holster-edge {
  fill: none;
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2.4;
}
html.dark .holster-edge {
  stroke: rgba(255, 255, 255, 0.16);
}
.face {
  fill: #17181b;
  stroke: var(--accent);
  stroke-width: 1.2;
  stroke-opacity: 0.75;
}
.lcd {
  fill: #0b0c0e;
  stroke: #33353a;
  stroke-width: 1.5;
  transition: fill 0.3s;
}
.lcd.dim {
  fill: #141518;
}
.lcd-glass {
  fill: url(#cs-glass);
  opacity: 0.12;
  pointer-events: none;
}
.flag {
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  fill: #ffb648;
  opacity: 0.75;
}
.flag .warn {
  fill: #ff6b57;
}
.digits {
  font-size: 28px;
  font-weight: 800;
  fill: #ffb648;
  font-variant-numeric: tabular-nums;
}
.unit {
  font-size: 13px;
  font-weight: 800;
  fill: #ffb648;
}
html.dark .digits,
html.dark .unit {
  filter: url(#cs-glow);
}
.tick {
  stroke: #c9c8c4;
  stroke-width: 2;
  opacity: 0.5;
}
.hit {
  fill: transparent;
  stroke: transparent;
  stroke-width: 1.5;
  transition: fill 0.2s;
}
.hit.on {
  fill: var(--accent);
  stroke: none;
}
html.dark .hit.on {
  filter: url(#cs-glow);
}
.clickable:hover .hit {
  stroke: var(--accent);
}
.dial-t {
  font-size: 11px;
  font-weight: 800;
  fill: #e9e8e4;
  opacity: 0.8;
  pointer-events: none;
}
.dial-t.on {
  fill: #ffffff;
  opacity: 1;
}
.knob {
  fill: url(#cs-metal);
  stroke: #0b0c0e;
  stroke-width: 2.2;
  filter: url(#cs-lift);
}
.knob-in {
  fill: url(#cs-metal-h);
  stroke: rgba(0, 0, 0, 0.3);
  stroke-width: 1.5;
}
.grip {
  fill: #1b1c1f;
  stroke: #0b0c0e;
  stroke-width: 1.5;
}
.pointer {
  stroke: var(--accent);
  stroke-width: 3;
  stroke-linecap: round;
}
.jack-t {
  font-size: 10px;
  font-weight: 800;
  fill: #e9e8e4;
}
.jack-ring {
  fill: #101113;
  /* COM: black jack, lifted off the charcoal face by a faint rim */
  stroke: #45474d;
  stroke-width: 3;
}
.jack-ring.red {
  stroke: #d64535;
}
.jack-hole {
  fill: #050506;
}
</style>
