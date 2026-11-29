<script setup lang="ts">
/**
 * A knife switch on a horizontal wire, centred at (x, y). Contacts at x - 40 and x + 40.
 * The lever swings with GSAP; click it when `clickable`.
 */
import gsap from 'gsap'

const props = withDefaults(defineProps<{ x: number; y: number; closed: boolean; clickable?: boolean; label?: string }>(), {
  clickable: false,
})
const emit = defineEmits<{ toggle: [] }>()

const lever = ref<SVGGElement | null>(null)

function swing(closed: boolean, instant = false) {
  if (!lever.value) return
  gsap.to(lever.value, {
    rotation: closed ? 0 : -32,
    svgOrigin: '-40 0',
    duration: instant ? 0 : 0.55,
    ease: closed ? 'bounce.out' : 'back.out(2)',
  })
}

onMounted(() => swing(props.closed, true))
watch(
  () => props.closed,
  (c) => swing(c),
)
const { tr } = useLocale()
</script>

<template>
  <g
    class="switch"
    :class="{ clickable }"
    :transform="`translate(${x} ${y})`"
    :role="clickable ? 'button' : undefined"
    :tabindex="clickable ? 0 : undefined"
    :aria-label="clickable ? (closed ? tr('Open the switch', 'Abrir el interruptor') : tr('Close the switch', 'Cerrar el interruptor')) : undefined"
    @click="clickable && emit('toggle')"
    @keydown.enter.space.prevent="clickable && emit('toggle')"
  >
    <rect x="-58" y="-30" width="116" height="52" rx="12" class="hit" />
    <rect v-if="clickable" x="-58" y="-38" width="116" height="62" rx="12" class="hover-ring" />
    <!-- the base plate also hides the wire between the two contacts -->
    <rect x="-52" y="-9" width="104" height="22" rx="6" class="base-shadow" />
    <rect x="-52" y="-11" width="104" height="22" rx="6" class="base" />
    <circle cx="-40" cy="0" r="7" class="post" />
    <path d="M33 -9 L33 0 M47 -9 L47 0" class="clip" />
    <circle cx="40" cy="0" r="7" class="post" />
    <g ref="lever">
      <line x1="-40" y1="0" x2="44" y2="0" class="lever" />
      <circle cx="44" cy="0" r="5" class="knob" />
    </g>
    <circle cx="-40" cy="0" r="3" class="pivot" />
    <text v-if="label" y="44" text-anchor="middle" font-size="12" font-weight="700" class="label">{{ label }}</text>
  </g>
</template>

<style scoped>
.hit {
  fill: transparent;
}
.hover-ring {
  fill: none;
  stroke: var(--copper);
  stroke-width: 2;
  stroke-dasharray: 4 5;
}
.base-shadow {
  fill: var(--ink);
  transform: translate(2px, 1px);
}
.base {
  fill: #e8dcc8;
  stroke: var(--ink);
  stroke-width: 2;
}
.post {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.clip {
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
}
.lever {
  stroke: var(--ink);
  stroke-width: 7;
  stroke-linecap: round;
}
.knob {
  fill: var(--rose-ink);
  stroke: var(--ink);
  stroke-width: 2;
}
.pivot {
  fill: var(--paper-3);
}
.label {
  fill: var(--muted);
}
</style>
