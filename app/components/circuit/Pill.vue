<script setup lang="ts">
/** A rounded label in SVG, centred on (x, y). Width is estimated from the monospace font. */
const props = withDefaults(
  defineProps<{
    x: number
    y: number
    text: string
    tone?: 'paper' | 'amber' | 'green' | 'rose' | 'sky' | 'ink'
    size?: number
    icon?: string
    shadow?: boolean
  }>(),
  { tone: 'paper', size: 13, shadow: true },
)

const width = computed(() => {
  const chars = props.text.length + (props.icon ? 2 : 0)
  return chars * props.size * 0.61 + props.size * 1.6
})
const height = computed(() => props.size * 2.1)

/** fill · 1px tone-matched border · text colour */
const tones: Record<string, { fill: string; border: string; text: string }> = {
  paper: { fill: 'var(--paper-3)', border: 'var(--line)', text: 'var(--ink)' },
  amber: {
    fill: 'var(--amber-soft)',
    border: 'color-mix(in oklab, var(--amber) 45%, var(--amber-soft))',
    text: 'var(--ink)',
  },
  green: { fill: 'var(--pcb)', border: 'color-mix(in oklab, var(--pcb-ink) 30%, var(--pcb))', text: 'var(--pcb-ink)' },
  rose: { fill: 'var(--rose)', border: 'color-mix(in oklab, var(--rose-ink) 30%, var(--rose))', text: 'var(--rose-ink)' },
  sky: { fill: 'var(--sky)', border: 'color-mix(in oklab, var(--sky-ink) 30%, var(--sky))', text: 'var(--sky-ink)' },
  ink: { fill: 'var(--ink)', border: 'var(--ink)', text: 'var(--paper)' },
}
const t = computed(() => tones[props.tone] ?? tones.paper!)
</script>

<template>
  <g class="pill" :transform="`translate(${x} ${y})`">
    <rect
      :x="-width / 2"
      :y="-height / 2"
      :width="width"
      :height="height"
      :rx="height / 2"
      :style="{ fill: t.fill, stroke: t.border }"
      class="body"
      :class="{ lifted: shadow }"
    />
    <text :y="size * 0.36" text-anchor="middle" :font-size="size" font-weight="700" :style="{ fill: t.text }">
      <tspan v-if="icon">{{ icon }} </tspan>{{ text }}
    </text>
  </g>
</template>

<style scoped>
.body {
  stroke-width: 1;
  transition: fill 0.25s, stroke 0.25s;
}
.lifted {
  filter: url(#cs-lift-sm);
}
</style>
