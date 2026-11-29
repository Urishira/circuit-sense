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
const glassFill = computed(() => `color-mix(in oklab, #ffd35a ${Math.round(glow.b * 85)}%, var(--glass))`)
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
    <g class="body">
      <!-- base / leads (brushed metal) -->
      <rect x="-34" y="-7" width="16" height="14" rx="3" class="base" />
      <rect x="18" y="-7" width="16" height="14" rx="3" class="base" />
      <!-- opaque backing so the wire never shows through the glass -->
      <circle r="26" class="backing" />
    </g>
    <!-- glass -->
    <circle r="26" class="glass" :style="{ fill: broken ? 'var(--paper-2)' : glassFill }" />
    <!-- engraved shading on the shadow side of the glass; fades as the bulb lights up -->
    <path
      d="M24.43 -8.89 A26 26 0 0 1 -8.89 24.43 A40 40 0 0 0 24.43 -8.89 Z"
      class="hatch"
      :style="{ opacity: broken ? 0.7 : 0.75 - glow.b * 0.6 }"
    />
    <circle r="26" class="glass-edge" />
    <!-- glass highlight -->
    <path d="M-20.68 -3.65 A21 21 0 0 1 7.18 -19.73 A45 45 0 0 0 -20.68 -3.65 Z" class="shine" />
    <!-- filament -->
    <path
      v-if="!broken"
      d="M-18 0 L-10 0 L-7 -9 L-3 7 L1 -9 L5 7 L9 -9 L12 0 L18 0"
      class="filament"
      :class="{ lit: glow.b > 0.12 }"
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
.body {
  filter: url(#cs-lift);
}
.base {
  fill: url(#cs-metal);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.8;
}
.backing {
  fill: var(--scene-bg);
}
.glass {
  stroke: none;
  transition: fill 0.2s;
}
.hatch {
  fill: url(#cs-hatch);
  pointer-events: none;
}
html.dark .hatch {
  fill: url(#cs-dots);
}
.glass-edge {
  fill: none;
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2.2;
}
.shine {
  fill: url(#cs-glass);
  pointer-events: none;
}
.filament {
  fill: none;
  stroke-width: 2.4;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.filament.lit {
  filter: url(#cs-glow);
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
  stroke: var(--accent);
  stroke-width: 2;
  stroke-dasharray: 4 5;
}
</style>
