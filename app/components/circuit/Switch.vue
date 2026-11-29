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
    :class="{ clickable, closed }"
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
    <rect x="-52" y="-11" width="104" height="22" rx="6" class="base" />
    <rect x="-50" y="-9" width="100" height="8" rx="4" class="base-sheen" />
    <rect x="-52" y="-11" width="104" height="22" rx="6" class="base-edge" />
    <circle cx="-40" cy="0" r="7" class="post" />
    <path d="M33 -9 L33 0 M47 -9 L47 0" class="clip" />
    <circle cx="40" cy="0" r="7" class="post" />
    <g ref="lever">
      <!-- a rect (not a line) so the metal gradient has a box to fill -->
      <rect x="-43.5" y="-3.5" width="91" height="7" rx="3.5" class="lever" />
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
  stroke: var(--accent);
  stroke-width: 2;
  stroke-dasharray: 4 5;
  opacity: 0.55;
  transition: opacity 0.2s;
}
.clickable:hover .hover-ring,
.clickable:focus-visible .hover-ring {
  opacity: 1;
}
.base {
  fill: var(--paper-3);
  filter: url(#cs-lift);
}
.base-sheen {
  fill: url(#cs-glass);
  opacity: 0.7;
}
.base-edge {
  fill: none;
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.8;
}
.post {
  fill: url(#cs-metal);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.8;
}
.clip {
  stroke: var(--part-edge, var(--ink));
  stroke-width: 3;
  stroke-linecap: round;
}
.lever {
  fill: url(#cs-metal);
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.4;
}
.knob {
  fill: #1b1c1f;
  stroke: var(--part-edge, var(--ink));
  stroke-width: 1.8;
}
.pivot {
  fill: var(--accent);
  transition: filter 0.2s;
}
html.dark .closed .pivot {
  filter: url(#cs-glow);
}
.label {
  fill: var(--muted);
}
</style>
