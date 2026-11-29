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
  <g class="cap" :class="{ charged: shown > 0 }" :transform="`translate(${x} ${y})`">
    <!-- metal leads (rects, so the brushed gradient has a box to live in) -->
    <rect x="-3" y="-50" width="6" height="38" class="lead" />
    <rect x="-3" y="12" width="6" height="38" class="lead" />
    <g class="plates">
      <rect x="-40" y="-24" width="80" height="12" rx="3" class="plate top" />
      <rect x="-40" y="12" width="80" height="12" rx="3" class="plate bot" />
    </g>
    <!-- dielectric: a tinted gap with an engraved stipple -->
    <rect x="-40" y="-12" width="80" height="24" class="gap" />
    <rect x="-40" y="-12" width="80" height="24" class="gap-dots" />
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
  fill: url(#cs-metal-h);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.2;
}
.plates {
  filter: url(#cs-lift);
}
.plate {
  fill: url(#cs-metal);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 2;
  transition: stroke 0.3s;
}
.gap {
  fill: var(--sky);
  opacity: 0.5;
}
.gap-dots {
  fill: url(#cs-dots);
  opacity: 0.6;
}
html.dark .gap-dots {
  opacity: 0.35;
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
/* stored energy: the plates pick up an orange rim in the night lab */
html.dark .charged .plate {
  stroke: var(--accent);
}
.label {
  fill: var(--ink);
}
</style>
