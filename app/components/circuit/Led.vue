<script setup lang="ts">
/**
 * An LED on a wire, centred at (x, y); leads at x ± 34. Anode on the left unless `flipped`.
 * Shows the diode symbol inside the dome so the direction is always readable.
 * When `burnt` flips to true it pops with a GSAP flash + smoke puff.
 */
import gsap from 'gsap'

const props = withDefaults(
  defineProps<{ x: number; y: number; color: string; brightness: number; flipped?: boolean; burnt?: boolean; rotate?: number }>(),
  { flipped: false, burnt: false, rotate: 0 },
)

const uid = useId()
const glow = reactive({ b: props.brightness })
const smoke = ref<SVGGElement | null>(null)
const flash = ref<SVGCircleElement | null>(null)

watch(
  () => props.brightness,
  (b) => gsap.to(glow, { b, duration: 0.35, ease: 'power2.out', overwrite: true }),
)

watch(
  () => props.burnt,
  (burnt) => {
    if (!burnt || !smoke.value || !flash.value) return
    gsap.fromTo(flash.value, { attr: { r: 10 }, opacity: 1 }, { attr: { r: 90 }, opacity: 0, duration: 0.5, ease: 'power3.out' })
    const puffs = smoke.value.querySelectorAll('circle')
    gsap.fromTo(
      puffs,
      { y: 0, opacity: 0.85, scale: 0.4, transformOrigin: 'center' },
      { y: -70, x: () => gsap.utils.random(-18, 18), opacity: 0, scale: 1.8, duration: 1.8, stagger: 0.12, ease: 'power1.out' },
    )
  },
)

const domeFill = computed(() =>
  props.burnt ? '#5d5750' : `color-mix(in oklab, ${props.color} ${Math.round(35 + glow.b * 65)}%, var(--paper-3))`,
)
</script>

<template>
  <g class="led" :transform="`translate(${x} ${y}) rotate(${rotate})`">
    <defs>
      <radialGradient :id="`l${uid}`">
        <stop offset="0" :stop-color="color" stop-opacity="0.9" />
        <stop offset="0.5" :stop-color="color" stop-opacity="0.35" />
        <stop offset="1" :stop-color="color" stop-opacity="0" />
      </radialGradient>
    </defs>
    <circle r="80" :fill="`url(#l${uid})`" :opacity="burnt ? 0 : glow.b" class="halo" />
    <circle ref="flash" r="10" fill="#fff6c8" opacity="0" />
    <!-- body -->
    <circle r="25" class="shadow" />
    <circle r="25" class="dome" :style="{ fill: domeFill }" />
    <path d="M-12 -14 A16 16 0 0 1 2 -19" class="shine" />
    <!-- diode symbol (triangle points toward the cathode) -->
    <g :transform="flipped ? 'scale(-1 1)' : undefined" class="symbol">
      <path d="M-9 -10 L9 0 L-9 10 Z" />
      <line x1="10" y1="-11" x2="10" y2="11" />
    </g>
    <g ref="smoke" class="smoke">
      <circle cx="-6" cy="-24" r="9" opacity="0" />
      <circle cx="4" cy="-28" r="11" opacity="0" />
      <circle cx="10" cy="-22" r="8" opacity="0" />
      <circle cx="-2" cy="-30" r="10" opacity="0" />
    </g>
  </g>
</template>

<style scoped>
.halo {
  pointer-events: none;
}
.shadow {
  fill: var(--ink);
  transform: translate(2.5px, 3px);
}
.dome {
  stroke: var(--ink);
  stroke-width: 2.2;
}
.shine {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  opacity: 0.6;
}
.symbol path {
  fill: var(--ink);
  opacity: 0.85;
}
.symbol line {
  stroke: var(--ink);
  stroke-width: 3;
  opacity: 0.85;
}
.smoke circle {
  fill: #8b857d;
}
</style>
