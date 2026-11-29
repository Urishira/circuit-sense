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
    <!-- iron core -->
    <rect :x="-coreH + 2" y="-9" :width="coreH * 2" height="22" rx="3" class="core-shadow" />
    <rect :x="-coreH" y="-12" :width="coreH * 2" height="24" rx="3" class="core" />
    <line :x1="-coreH + 6" y1="-5" :x2="coreH - 6" y2="-5" class="core-shine" />
    <!-- front halves -->
    <path v-for="(cx, k) in xs" :key="'o' + k" :d="`M${cx} -22 A7 22 0 0 1 ${cx} 22`" class="front-outline" />
    <path v-for="(cx, k) in xs" :key="'f' + k" :d="`M${cx} -22 A7 22 0 0 1 ${cx} 22`" class="front" :style="{ stroke: wind }" />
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
.core-shadow {
  fill: var(--ink);
}
.core {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.core-shine {
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  opacity: 0.4;
}
.front-outline {
  fill: none;
  stroke: var(--ink);
  stroke-width: 7;
  stroke-linecap: round;
}
.front {
  fill: none;
  stroke-width: 3.6;
  stroke-linecap: round;
  transition: stroke 0.3s;
}
</style>
