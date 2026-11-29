<script setup lang="ts">
/**
 * An incandescent bulb that sits *on* a wire. Leads at (x ± 32, y) before rotation.
 * `brightness` 0..1 drives the glow; GSAP tweens it so changes feel physical.
 */
import gsap from 'gsap'

const props = withDefaults(
  defineProps<{ x: number; y: number; brightness: number; rotate?: number; broken?: boolean; clickable?: boolean }>(),
  { rotate: 0, broken: false, clickable: false },
)
defineEmits<{ click: [] }>()

const glow = reactive({ b: props.brightness })
watch(
  () => props.brightness,
  (b) => gsap.to(glow, { b, duration: 0.35, ease: 'power2.out', overwrite: true }),
)

const uid = useId()
const glassFill = computed(() => `color-mix(in oklab, #ffd35a ${Math.round(glow.b * 85)}%, var(--paper-3))`)
const filament = computed(() => (glow.b > 0.04 ? `color-mix(in oklab, #fff4c2 ${Math.round(glow.b * 100)}%, #9a5a2a)` : 'var(--ink)'))
const { tr } = useLocale()
</script>

<template>
  <g
    class="bulb"
    :class="{ clickable }"
    :transform="`translate(${x} ${y}) rotate(${rotate})`"
    role="img"
    :aria-label="broken ? tr('broken bulb', 'foco fundido') : tr(`bulb at ${Math.round(brightness * 100)}% brightness`, `foco al ${Math.round(brightness * 100)}% de brillo`)"
    @click="clickable && $emit('click')"
  >
    <defs>
      <radialGradient :id="`g${uid}`">
        <stop offset="0" stop-color="#ffe27a" stop-opacity="0.95" />
        <stop offset="0.45" stop-color="#ffc94a" stop-opacity="0.45" />
        <stop offset="1" stop-color="#ffb52e" stop-opacity="0" />
      </radialGradient>
    </defs>
    <circle r="95" :fill="`url(#g${uid})`" :opacity="broken ? 0 : glow.b" class="halo" />
    <circle v-if="clickable" r="40" class="hover-ring" />
    <!-- base / leads -->
    <rect x="-34" y="-7" width="16" height="14" rx="3" class="base" />
    <rect x="18" y="-7" width="16" height="14" rx="3" class="base" />
    <!-- glass -->
    <circle r="26" class="glass" :style="{ fill: broken ? 'var(--paper-2)' : glassFill }" />
    <path d="M-12 -14 A18 18 0 0 1 4 -20" class="shine" />
    <!-- filament -->
    <path
      v-if="!broken"
      d="M-18 0 L-10 0 L-7 -9 L-3 7 L1 -9 L5 7 L9 -9 L12 0 L18 0"
      class="filament"
      :style="{ stroke: filament }"
    />
    <g v-else class="crack">
      <path d="M-18 0 L-10 0 L-7 -9 L-4 -2" />
      <path d="M3 4 L5 7 L9 -9 L12 0 L18 0" />
      <path d="M-14 -16 L-4 -6 L-9 2 L2 10" class="crack-line" />
    </g>
  </g>
</template>

<style scoped>
.halo {
  pointer-events: none;
}
.base {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.glass {
  stroke: var(--ink);
  stroke-width: 2.2;
  transition: fill 0.2s;
}
.shine {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  opacity: 0.7;
}
.filament {
  fill: none;
  stroke-width: 2.4;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.crack path {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2.2;
  stroke-linecap: round;
}
.crack .crack-line {
  stroke: var(--rose-ink);
  stroke-width: 1.6;
}
.hover-ring {
  fill: none;
  stroke: var(--copper);
  stroke-width: 2;
  stroke-dasharray: 4 5;
}
</style>
