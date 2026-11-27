<script setup lang="ts">
/** A chunky two-tone wire: dark outline + coloured core (copper by default, or a voltage colour). */
withDefaults(defineProps<{ d: string; color?: string; dashed?: boolean }>(), {
  color: 'var(--copper)',
  dashed: false,
})
</script>

<template>
  <g class="wire">
    <path :d="d" class="wire-outer" />
    <path :d="d" class="wire-inner" :style="{ stroke: color }" :stroke-dasharray="dashed ? '6 7' : undefined" />
  </g>
</template>
