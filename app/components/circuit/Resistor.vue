<script setup lang="ts">
/**
 * A through-hole resistor sitting on a wire, centred at (x, y). Leads end at x ± 50 (before rotation).
 * Colour bands are computed from `ohms`, or given explicitly with `bands`.
 * `heat` 0..1 makes it glow and shimmer.
 */
import { bandsFor, bandColor } from '~/utils/resistor'

const props = withDefaults(
  defineProps<{ x: number; y: number; ohms?: number; bands?: string[]; rotate?: number; heat?: number; scale?: number; label?: string }>(),
  { rotate: 0, heat: 0, scale: 1 },
)

const colors = computed(() => (props.bands ?? bandsFor(props.ohms ?? 1000)).map(bandColor))
const bodyFill = computed(() =>
  props.heat > 0.02 ? `color-mix(in oklab, #ff5a2a ${Math.round(Math.min(1, props.heat) * 70)}%, #e9cfa3)` : '#e9cfa3',
)
</script>

<template>
  <g class="resistor" :transform="`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`">
    <g v-if="heat > 0.6" class="heat-waves">
      <path d="M-14 -26 q 5 -8 0 -16 q -5 -8 0 -16" />
      <path d="M0 -26 q 5 -8 0 -16 q -5 -8 0 -16" />
      <path d="M14 -26 q 5 -8 0 -16 q -5 -8 0 -16" />
    </g>
    <!-- metal leads -->
    <rect x="-50" y="-2.5" width="15" height="5" rx="1.5" class="leg" />
    <rect x="35" y="-2.5" width="15" height="5" rx="1.5" class="leg" />
    <!-- ceramic body: soft lift; glows when it runs hot -->
    <g class="lifted">
      <path
        d="M-30 -14 Q-36 -14 -36 -7 L-36 7 Q-36 14 -30 14 L-22 14 Q-18 10 -14 10 L14 10 Q18 10 22 14 L30 14 Q36 14 36 7 L36 -7 Q36 -14 30 -14 L22 -14 Q18 -10 14 -10 L-14 -10 Q-18 -10 -22 -14 Z"
        class="body"
        :class="{ hot: heat > 0.5 }"
        :style="{ fill: bodyFill }"
      />
    </g>
    <!-- engraved shading along the underside, glaze highlight on top (both under the bands) -->
    <path d="M-36 3 V7 Q-36 14 -30 14 H-22 Q-18 10 -14 10 H14 Q18 10 22 14 H30 Q36 14 36 7 V3 Z" class="hatch" />
    <rect x="-33" y="-9" width="66" height="6" rx="3" class="glaze" />
    <rect x="-27" y="-13" width="6" height="26" :style="{ fill: colors[0] }" class="band" />
    <rect x="-13" y="-10" width="6" height="20" :style="{ fill: colors[1] }" class="band" />
    <rect x="-2" y="-10" width="6" height="20" :style="{ fill: colors[2] }" class="band" />
    <rect x="22" y="-13" width="5" height="26" :style="{ fill: colors[3] }" class="band" />
    <text v-if="label" y="36" text-anchor="middle" font-size="13" font-weight="700" class="label" :transform="`rotate(${-rotate})`">
      {{ label }}
    </text>
  </g>
</template>

<style scoped>
.leg {
  fill: url(#cs-metal);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.2;
}
.lifted {
  filter: url(#cs-lift);
}
.body {
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2;
  transition: fill 0.4s;
}
.body.hot {
  filter: url(#cs-glow);
}
.hatch {
  fill: url(#cs-hatch);
  opacity: 0.45;
  pointer-events: none;
}
/* in the dark theme the hatch is light and would read as a highlight on the beige ceramic,
   so the underside is shaded with a plain soft shadow instead */
html.dark .hatch {
  fill: #000;
  opacity: 0.16;
}
.glaze {
  fill: url(#cs-glass);
  pointer-events: none;
}
.band {
  stroke: rgba(0, 0, 0, 0.25);
  stroke-width: 0.6;
  transition: fill 0.25s;
}
.label {
  fill: var(--ink);
}
.heat-waves path {
  fill: none;
  stroke: var(--accent);
  stroke-width: 2;
  stroke-linecap: round;
  opacity: 0.8;
  animation: rise 1.2s ease-in-out infinite;
}
.heat-waves path:nth-child(2) {
  animation-delay: 0.3s;
}
.heat-waves path:nth-child(3) {
  animation-delay: 0.6s;
}
@keyframes rise {
  0% {
    transform: translateY(6px);
    opacity: 0;
  }
  50% {
    opacity: 0.85;
  }
  100% {
    transform: translateY(-8px);
    opacity: 0;
  }
}
</style>
