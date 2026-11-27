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

const fills: Record<string, string> = {
  paper: 'var(--paper-3)',
  amber: 'var(--amber-soft)',
  green: 'var(--pcb)',
  rose: 'var(--rose)',
  sky: 'var(--sky)',
  ink: 'var(--ink)',
}
</script>

<template>
  <g class="pill" :transform="`translate(${x} ${y})`">
    <rect
      v-if="shadow"
      :x="-width / 2 + 2"
      :y="-height / 2 + 2.5"
      :width="width"
      :height="height"
      :rx="height / 2"
      class="shadow"
    />
    <rect
      :x="-width / 2"
      :y="-height / 2"
      :width="width"
      :height="height"
      :rx="height / 2"
      :style="{ fill: fills[tone] }"
      class="body"
    />
    <text
      :y="size * 0.36"
      text-anchor="middle"
      :font-size="size"
      font-weight="700"
      :style="{ fill: tone === 'ink' ? 'var(--paper)' : 'var(--ink)' }"
    >
      <tspan v-if="icon">{{ icon }} </tspan>{{ text }}
    </text>
  </g>
</template>

<style scoped>
.shadow {
  fill: var(--ink);
}
.body {
  stroke: var(--ink);
  stroke-width: 1.6;
}
</style>
