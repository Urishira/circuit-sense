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
    <!-- instrument face: near-black in both themes, like a dashboard tile -->
    <rect x="-58" y="-26" width="116" height="52" rx="10" class="body" />
    <rect x="-56" y="-24" width="112" height="22" rx="8" class="sheen" />
    <circle cx="-38" cy="0" r="12" class="badge" />
    <text x="-38" y="5" text-anchor="middle" font-size="14" font-weight="800" class="badge-t">{{ kind }}</text>
    <text ref="valueEl" x="12" y="5" text-anchor="middle" font-size="14" font-weight="800" class="value">{{ value }}</text>
    <text v-if="caption" y="44" text-anchor="middle" font-size="11" font-weight="500" class="caption">{{ caption }}</text>
  </g>
</template>

<style scoped>
.meter {
  --meter-badge: var(--accent);
  --meter-badge-t: #ffffff;
}
.meter.V {
  /* fixed bright green: the screen is dark in both themes */
  --meter-badge: #7fdca8;
  --meter-badge-t: #0e0f11;
}
.body {
  fill: #0e0f11;
  stroke: #2c2e33;
  stroke-width: 1.5;
  filter: url(#cs-lift);
}
.sheen {
  fill: url(#cs-glass);
  opacity: 0.16;
  pointer-events: none;
}
.badge {
  fill: var(--meter-badge);
}
html.dark .badge {
  filter: url(#cs-glow);
}
.badge-t {
  fill: var(--meter-badge-t);
}
.value {
  fill: #f5f4f1;
  font-variant-numeric: tabular-nums;
}
.caption {
  fill: var(--muted);
}
</style>
