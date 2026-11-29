<script setup lang="ts">
/**
 * A wound coil (inductor / electromagnet) drawn along the x axis, centred at (x, y).
 * With `leads`, wire stubs end at x ± (length / 2 + 10) before rotation.
 * `energy` 0..1 warms the copper windings while current flows.
 * `core` is the iron core's half-length (defaults to just inside the windings).
 */
const props = withDefaults(
  defineProps<{ x: number; y: number; length?: number; rotate?: number; energy?: number; core?: number; leads?: boolean; turns?: number }>(),
  { length: 160, rotate: 0, energy: 0, leads: true },
)

const h = computed(() => props.length / 2)
const n = computed(() => props.turns ?? Math.max(4, Math.round(props.length / 16)))
const xs = computed(() => {
  const a = -h.value + 10
  const b = h.value - 10
  return Array.from({ length: n.value }, (_, k) => a + (k * (b - a)) / (n.value - 1))
})
const coreH = computed(() => props.core ?? h.value - 4)
const wind = computed(() => `color-mix(in oklab, var(--amber) ${Math.round(Math.max(0, Math.min(1, props.energy)) * 60)}%, var(--copper))`)
</script>

<template>
  <g class="coil" :transform="`translate(${x} ${y}) rotate(${rotate})`">
    <template v-if="leads">
      <path :d="`M${-h - 10} 0 H${xs[0]}`" class="wire-outer" />
      <path :d="`M${-h - 10} 0 H${xs[0]}`" class="wire-inner lead" />
      <path :d="`M${h + 10} 0 H${xs[xs.length - 1]}`" class="wire-outer" />
      <path :d="`M${h + 10} 0 H${xs[xs.length - 1]}`" class="wire-inner lead" />
    </template>
    <!-- back halves of the turns -->
    <path v-for="(cx, k) in xs" :key="'b' + k" :d="`M${cx} -22 A7 22 0 0 0 ${cx} 22`" class="back" />
    <!-- iron core (brushed metal, engraved underside) -->
    <rect :x="-coreH" y="-12" :width="coreH * 2" height="24" rx="3" class="core" />
    <rect :x="-coreH + 1" y="2" :width="coreH * 2 - 2" height="9" rx="2" class="core-hatch" />
    <rect :x="-coreH + 5" y="-10" :width="coreH * 2 - 10" height="7" rx="3" class="core-shine" />
    <!-- front halves -->
    <path v-for="(cx, k) in xs" :key="'o' + k" :d="`M${cx} -22 A7 22 0 0 1 ${cx} 22`" class="front-outline" />
    <g class="fronts" :class="{ hot: energy > 0.15 }">
      <path v-for="(cx, k) in xs" :key="'f' + k" :d="`M${cx} -22 A7 22 0 0 1 ${cx} 22`" class="front" :style="{ stroke: wind }" />
    </g>
  </g>
</template>

<style scoped>
.lead {
  stroke: var(--copper);
}
.back {
  fill: none;
  stroke: var(--copper);
  stroke-width: 3;
  opacity: 0.45;
}
.core {
  fill: url(#cs-metal);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2;
  filter: url(#cs-lift);
}
.core-hatch {
  fill: url(#cs-hatch);
  opacity: 0.6;
}
html.dark .core-hatch {
  opacity: 0.3;
}
.core-shine {
  fill: url(#cs-glass);
}
.front-outline {
  fill: none;
  stroke: var(--ink);
  stroke-width: 7;
  stroke-linecap: round;
}
/* same near-black outline as the wires in the night lab */
html.dark .front-outline {
  stroke: #050506;
}
html.dark .fronts.hot {
  filter: url(#cs-glow);
}
.front {
  fill: none;
  stroke-width: 3.6;
  stroke-linecap: round;
  transition: stroke 0.3s;
}
</style>
