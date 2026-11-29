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
    <!-- + nub -->
    <rect x="-11" y="-62" width="22" height="12" rx="3" class="nub" />
    <!-- shell (soft lift instead of a hard offset shadow) -->
    <rect x="-30" y="-52" width="60" height="108" rx="10" class="body" />
    <!-- cylinder roundness: brushed sheen across the shell -->
    <rect x="-30" y="-52" width="60" height="108" rx="10" class="round" />
    <!-- copper cap band -->
    <rect x="-30" y="-52" width="60" height="34" rx="10" class="cap" />
    <rect x="-30" y="-28" width="60" height="10" class="cap" />
    <!-- engraved shading on the shadow side -->
    <path d="M12 -52 H20 A10 10 0 0 1 30 -42 V46 A10 10 0 0 1 20 56 H12 Z" class="hatch" />
    <line x1="-30" x2="30" y1="-18" y2="-18" class="edge" />
    <!-- crisp ink outline on top of the shading -->
    <rect x="-30" y="-52" width="60" height="108" rx="10" class="outline" />
    <!-- glass shine -->
    <rect x="-22" y="-47" width="6" height="24" rx="3" class="shine" />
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
.body {
  fill: var(--paper-3);
  filter: url(#cs-lift);
}
.round {
  fill: url(#cs-metal-h);
  opacity: 0.35;
}
.cap {
  fill: var(--copper);
}
.hatch {
  fill: url(#cs-hatch);
  opacity: 0.7;
}
html.dark .hatch {
  opacity: 0.35;
}
.edge {
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2;
}
.outline {
  fill: none;
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2;
}
.nub {
  fill: url(#cs-metal-h);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.8;
}
.shine {
  fill: url(#cs-glass);
}
.volts {
  fill: var(--ink);
}
.signs text {
  fill: var(--ink);
}
</style>
