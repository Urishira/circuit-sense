<script setup lang="ts">
/** A chunky two-tone wire: dark outline + coloured core (graphite by default, or a voltage colour). */
withDefaults(defineProps<{ d: string; color?: string; dashed?: boolean }>(), {
  color: 'var(--wire)',
  dashed: false,
})
</script>

<template>
  <g class="wire">
    <path :d="d" class="wire-outer" />
    <path :d="d" class="wire-inner" :style="{ stroke: color }" :stroke-dasharray="dashed ? '6 7' : undefined" />
  </g>
</template>
