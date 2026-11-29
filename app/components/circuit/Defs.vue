<script setup lang="ts">
/**
 * Shared SVG materials, rendered once in app.vue and referenced by id from any scene:
 *   url(#cs-metal)     vertical brushed metal        url(#cs-metal-h)  horizontal metal
 *   url(#cs-hatch)     engraving hatch (shading)     url(#cs-dots)     stipple
 *   url(#cs-energy)    orange energy fade            url(#cs-glass)    glass highlight
 *   filter: url(#cs-glow)   soft glow for lit things
 *   filter: url(#cs-lift)   soft drop shadow for parts that sit above the board
 *   filter: url(#cs-lift-sm) lighter drop shadow for pills / labels
 *   var(--part-edge)        outline colour for parts (ink in light, soft rim in dark)
 * Colours come from CSS variables, so the materials follow the light/dark theme.
 */
</script>

<template>
  <svg class="cs-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="cs-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color: var(--metal-hi)" />
        <stop offset="0.55" style="stop-color: var(--metal-lo)" />
        <stop offset="1" style="stop-color: var(--metal-hi)" stop-opacity="0.85" />
      </linearGradient>
      <linearGradient id="cs-metal-h" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style="stop-color: var(--metal-lo)" />
        <stop offset="0.35" style="stop-color: var(--metal-hi)" />
        <stop offset="1" style="stop-color: var(--metal-lo)" />
      </linearGradient>
      <linearGradient id="cs-energy" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style="stop-color: var(--accent)" />
        <stop offset="1" style="stop-color: var(--accent)" stop-opacity="0.15" />
      </linearGradient>
      <linearGradient id="cs-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.55" />
        <stop offset="0.5" stop-color="#fff" stop-opacity="0.08" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </linearGradient>
      <pattern id="cs-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="5" style="stroke: var(--ink)" stroke-width="1.1" stroke-opacity="0.32" />
      </pattern>
      <pattern id="cs-dots" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.7" style="fill: var(--ink)" fill-opacity="0.3" />
      </pattern>
      <filter id="cs-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="cs-lift" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity="0.28" />
      </filter>
      <!-- a lighter lift for small flat things (labels / pills) -->
      <filter id="cs-lift-sm" x="-10%" y="-30%" width="120%" height="190%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#000" flood-opacity="0.16" />
      </filter>
    </defs>
  </svg>
</template>

<style>
/* outline colour for circuit parts: crisp ink on paper, a softer rim in the night lab
   (full white outlines read as chalk on charcoal). Use as var(--part-edge, var(--ink)). */
:root {
  --part-edge: var(--ink);
}
html.dark {
  --part-edge: rgba(243, 242, 239, 0.42);
}
</style>

<style scoped>
.cs-defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
</style>
