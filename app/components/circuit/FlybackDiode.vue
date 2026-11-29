<script setup lang="ts">
/**
 * A diode on a wire, centred at (x, y); leads at x ± 30 before rotation.
 * The triangle points to the cathode, which sits on the LEFT (−x) side.
 * `active` lights the body while it conducts (e.g. carrying flyback current).
 */
withDefaults(defineProps<{ x: number; y: number; rotate?: number; active?: boolean }>(), { rotate: 0, active: false })
</script>

<template>
  <g class="fdiode" :class="{ active }" :transform="`translate(${x} ${y}) rotate(${rotate})`">
    <rect x="-24" y="-11" width="50" height="26" rx="6" class="shadow" />
    <rect x="-26" y="-13" width="52" height="26" rx="6" class="body" />
    <path d="M11 -9 L-7 0 L11 9 Z" class="tri" />
    <line x1="-9" y1="-10" x2="-9" y2="10" class="bar" />
  </g>
</template>

<style scoped>
.shadow {
  fill: var(--ink);
}
.body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
  transition: fill 0.3s;
}
.active .body {
  fill: var(--amber-soft);
}
.tri {
  fill: var(--ink);
}
.bar {
  stroke: var(--ink);
  stroke-width: 3.2;
  stroke-linecap: round;
}
</style>
