<script setup lang="ts">
/**
 * A round multimeter readout centred on (x, y): "A" for ammeter, "V" for voltmeter.
 * The value text pulses briefly whenever it changes.
 */
import gsap from 'gsap'

const props = withDefaults(defineProps<{ x: number; y: number; kind?: 'A' | 'V'; value: string; caption?: string }>(), {
  kind: 'A',
})

const valueEl = ref<SVGTextElement | null>(null)
watch(
  () => props.value,
  () => {
    if (valueEl.value) gsap.fromTo(valueEl.value, { scale: 1.18, transformOrigin: 'center' }, { scale: 1, duration: 0.35, ease: 'back.out(3)' })
  },
)
</script>

<template>
  <g class="meter" :class="kind" :transform="`translate(${x} ${y})`">
    <rect x="-56" y="-24" width="116" height="52" rx="10" class="shadow" />
    <rect x="-58" y="-26" width="116" height="52" rx="10" class="body" />
    <circle cx="-38" cy="0" r="12" class="badge" />
    <text x="-38" y="5" text-anchor="middle" font-size="14" font-weight="800" class="badge-t">{{ kind }}</text>
    <text ref="valueEl" x="12" y="5" text-anchor="middle" font-size="14" font-weight="800" class="value">{{ value }}</text>
    <text v-if="caption" y="44" text-anchor="middle" font-size="11" font-weight="500" class="caption">{{ caption }}</text>
  </g>
</template>

<style scoped>
.shadow {
  fill: var(--ink);
  transform: translate(2px, 2px);
}
.body {
  stroke: var(--ink);
  stroke-width: 2;
  fill: var(--paper-3);
}
.badge {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.6;
}
.V .badge {
  fill: var(--pcb);
}
.badge-t,
.value {
  fill: var(--ink);
}
.caption {
  fill: var(--muted);
}
</style>
