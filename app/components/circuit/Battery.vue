<script setup lang="ts">
/**
 * A chunky cylindrical cell drawn vertically, centred at (x, y).
 * + terminal at (x, y - 62), − terminal at (x, y + 62).
 */
withDefaults(defineProps<{ x: number; y: number; volts: number; polarity?: boolean; label?: string }>(), {
  polarity: true,
})
</script>

<template>
  <g class="battery" :transform="`translate(${x} ${y})`">
    <!-- shadow -->
    <rect x="-28" y="-50" width="60" height="108" rx="10" class="shadow" />
    <!-- nub -->
    <rect x="-11" y="-62" width="22" height="12" rx="3" class="nub" />
    <!-- body -->
    <rect x="-30" y="-52" width="60" height="108" rx="10" class="body" />
    <rect x="-30" y="-52" width="60" height="34" rx="10" class="cap" />
    <rect x="-30" y="-28" width="60" height="10" class="cap" />
    <line x1="-30" x2="30" y1="-18" y2="-18" class="edge" />
    <!-- shine -->
    <rect x="-22" y="-10" width="6" height="56" rx="3" class="shine" />
    <text y="20" text-anchor="middle" font-size="16" font-weight="800" class="volts">
      {{ label ?? `${Number(volts.toFixed(1))}V` }}
    </text>
    <g v-if="polarity" font-weight="800" font-size="18" class="signs">
      <text x="44" y="-38">+</text>
      <text x="44" y="56">−</text>
    </g>
    <rect x="-9" y="56" width="18" height="6" rx="2" class="nub" />
  </g>
</template>

<style scoped>
.shadow {
  fill: var(--ink);
  transform: translate(3px, 4px);
}
.body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2;
}
.cap {
  fill: var(--copper);
}
.edge {
  stroke: var(--ink);
  stroke-width: 2;
}
.nub {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.shine {
  fill: #fff;
  opacity: 0.35;
}
.volts {
  fill: var(--ink);
}
.signs text {
  fill: var(--ink);
}
</style>
