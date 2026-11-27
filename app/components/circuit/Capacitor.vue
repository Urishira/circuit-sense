<script setup lang="ts">
/**
 * A capacitor drawn as two plates across a vertical gap, centred at (x, y).
 * Leads at (x, y - 50) top and (x, y + 50) bottom. `charge` 0..1 fills the plates
 * with + (top) and − (bottom) marks. Positive charge → top plate positive.
 */
const props = withDefaults(defineProps<{ x: number; y: number; charge: number; label?: string }>(), {})

const N = 7
const shown = computed(() => Math.round(Math.max(0, Math.min(1, Math.abs(props.charge))) * N))
const topSign = computed(() => (props.charge >= 0 ? '+' : '−'))
const botSign = computed(() => (props.charge >= 0 ? '−' : '+'))
</script>

<template>
  <g class="cap" :transform="`translate(${x} ${y})`">
    <line x1="0" y1="-50" x2="0" y2="-12" class="lead" />
    <line x1="0" y1="12" x2="0" y2="50" class="lead" />
    <rect x="-38" y="-22" width="76" height="12" rx="3" class="shadow" />
    <rect x="-38" y="12" width="76" height="12" rx="3" class="shadow" />
    <rect x="-40" y="-24" width="80" height="12" rx="3" class="plate top" />
    <rect x="-40" y="12" width="80" height="12" rx="3" class="plate bot" />
    <rect x="-40" y="-12" width="80" height="24" class="gap" />
    <g font-size="13" font-weight="800">
      <text
        v-for="i in N"
        :key="'t' + i"
        :x="-33 + (i - 1) * 11"
        y="-30"
        text-anchor="middle"
        class="sign pos"
        :class="{ on: i <= shown }"
      >{{ topSign }}</text>
      <text
        v-for="i in N"
        :key="'b' + i"
        :x="-33 + (i - 1) * 11"
        y="42"
        text-anchor="middle"
        class="sign neg"
        :class="{ on: i <= shown }"
      >{{ botSign }}</text>
    </g>
    <text v-if="label" x="52" y="5" font-size="13" font-weight="700" class="label">{{ label }}</text>
  </g>
</template>

<style scoped>
.lead {
  stroke: var(--ink);
  stroke-width: 6;
}
.shadow {
  fill: var(--ink);
  transform: translate(2px, 3px);
}
.plate {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.gap {
  fill: var(--sky);
  opacity: 0.5;
}
.sign {
  opacity: 0;
  transition: opacity 0.3s, transform 0.3s;
}
.sign.on {
  opacity: 1;
}
.pos {
  fill: var(--rose-ink);
}
.neg {
  fill: var(--sky-ink);
}
.label {
  fill: var(--ink);
}
</style>
