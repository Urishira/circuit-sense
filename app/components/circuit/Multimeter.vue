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
    <!-- holster + face -->
    <rect x="-86" y="-146" width="180" height="300" rx="24" class="shadow" />
    <rect x="-90" y="-150" width="180" height="300" rx="24" class="holster" />
    <rect x="-78" y="-138" width="156" height="276" rx="16" class="face" />

    <!-- display -->
    <rect x="-66" y="-126" width="132" height="58" rx="6" class="lcd" :class="{ dim: mode === 'off' }" />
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
      <circle cx="2" :cy="DIAL_Y + 3" r="34" class="knob-shadow" />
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
.shadow {
  fill: var(--ink);
}
.holster {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2.4;
}
.face {
  fill: color-mix(in oklab, var(--ink) 86%, var(--paper));
  stroke: var(--ink);
  stroke-width: 1.5;
}
.lcd {
  fill: color-mix(in oklab, var(--pcb) 75%, var(--paper-3));
  stroke: var(--ink);
  stroke-width: 2;
  transition: fill 0.3s;
}
.lcd.dim {
  fill: color-mix(in oklab, var(--pcb) 30%, var(--v-zero));
}
.flag {
  font-size: 8.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  fill: var(--ink);
  opacity: 0.75;
}
.flag .warn {
  fill: var(--rose-ink);
}
.digits {
  font-size: 28px;
  font-weight: 800;
  fill: var(--ink);
  font-variant-numeric: tabular-nums;
}
.unit {
  font-size: 13px;
  font-weight: 800;
  fill: var(--ink);
}
.tick {
  stroke: var(--paper);
  stroke-width: 2;
  opacity: 0.6;
}
.hit {
  fill: transparent;
  stroke: transparent;
  stroke-width: 1.5;
  transition: fill 0.2s;
}
.hit.on {
  fill: var(--amber);
  stroke: #1d1b18;
}
.clickable:hover .hit {
  stroke: var(--amber);
}
.dial-t {
  font-size: 11px;
  font-weight: 800;
  fill: var(--paper);
  opacity: 0.8;
  pointer-events: none;
}
.dial-t.on {
  fill: #1d1b18;
  opacity: 1;
}
.knob-shadow {
  fill: #000;
  opacity: 0.35;
}
.knob {
  fill: var(--paper-2);
  stroke: var(--ink);
  stroke-width: 2.2;
}
.knob-in {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1.5;
}
.grip {
  fill: #2a2622;
  stroke: var(--ink);
  stroke-width: 1.5;
}
.pointer {
  stroke: var(--amber);
  stroke-width: 3;
  stroke-linecap: round;
}
.jack-t {
  font-size: 10px;
  font-weight: 800;
  fill: var(--paper);
}
.jack-ring {
  fill: color-mix(in oklab, var(--ink) 70%, var(--paper));
  stroke: var(--paper);
  stroke-width: 3;
}
.jack-ring.red {
  stroke: #d64535;
}
.jack-hole {
  fill: #121010;
}
</style>
