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
    <!-- glowing rim, only visible while conducting -->
    <rect x="-26" y="-13" width="52" height="26" rx="6" class="aura" />
    <rect x="-26" y="-13" width="52" height="26" rx="6" class="body" />
    <!-- metal cathode band -->
    <rect x="-22" y="-13" width="7" height="26" class="band" />
    <rect x="-24" y="-11" width="48" height="8" rx="4" class="shine" />
    <g class="symbol">
      <path d="M11 -9 L-7 0 L11 9 Z" class="tri" />
      <line x1="-9" y1="-10" x2="-9" y2="10" class="bar" />
    </g>
    <rect x="-26" y="-13" width="52" height="26" rx="6" class="outline" />
  </g>
</template>

<style scoped>
.fdiode {
  /* the symbol sits on a dark body, so it is drawn light in both themes */
  --diode-body: var(--ink);
  --diode-mark: var(--paper-3);
}
html.dark .fdiode {
  --diode-body: #232529;
  --diode-mark: var(--ink);
}
.aura {
  fill: none;
  stroke: var(--accent);
  stroke-width: 3;
  opacity: 0;
  filter: url(#cs-glow);
  transition: opacity 0.3s;
}
.active .aura {
  opacity: 1;
}
.body {
  fill: var(--diode-body);
  filter: url(#cs-lift);
}
.band {
  fill: url(#cs-metal);
}
.shine {
  fill: url(#cs-glass);
  opacity: 0.6;
}
.outline {
  fill: none;
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2;
  transition: stroke 0.3s;
}
.tri {
  fill: var(--diode-mark);
  transition: fill 0.3s;
}
.bar {
  stroke: var(--diode-mark);
  stroke-width: 3.2;
  stroke-linecap: round;
  transition: stroke 0.3s;
}
.active .tri {
  fill: var(--accent);
}
.active .bar {
  stroke: var(--accent);
}
.active .outline {
  stroke: var(--accent);
}
html.dark .active .symbol {
  filter: url(#cs-glow);
}
</style>
