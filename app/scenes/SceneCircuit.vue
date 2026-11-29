<script setup lang="ts">
/**
 * Lesson "What makes a circuit" — source, path, load and control; open vs closed,
 * where the energy goes, a short circuit across the bulb and a 1 A fuse that blows.
 *
 * Model: 9 V battery with 1.5 Ω internal resistance, 30 Ω bulb (≈ 0.29 A),
 * a bare shortcut wire of ≈ 0 Ω (≈ 6 A) and a 1 A fuse.
 * Current is drawn on separate paths so the short can carry current while the bulb carries none.
 */
import gsap from 'gsap'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const { paused } = useSim()
const fx = useSvgTransition()
const { tr } = useLocale()

const s = useStepState(props, {
  roles: false,
  closed: false,
  cut: false,
  energy: false,
  short: false,
  fuse: false,
  controls: false,
})

const V = 9
const R_INT = 1.5
const R_BULB = 30
const FUSE_A = 1

// ── geometry ──
const BX = 620 // bulb x (rotated 90°, leads at y 198 / 262)
const SX = 700 // shortcut wire x
const MAIN = `M130 188 V90 H${BX} V140` // + terminal → fuse → switch → top junction
const BULB_BRANCH = `M${BX} 140 V320` // through the bulb
const SHORT = `M${BX} 140 H${SX} V320 H${BX}` // the bare shortcut wire
const RET = `M${BX} 320 V370 H130 V312` // back into the − terminal
const GAP = { a: 360, b: 390 } // where the bottom wire is cut
const RET_A = `M${BX} 320 V370 H${GAP.b}`
const RET_B = `M${GAP.a} 370 H130 V312`

// ── which parts are editable on this step ──
const editCut = computed(() => props.state?.cut !== undefined || s.controls)
const editShort = computed(() => props.state?.short !== undefined || s.controls)

// ── fuse ──
const blown = ref(false)
const flash = ref<SVGCircleElement | null>(null)
const sparks = ref<SVGGElement | null>(null)
let blowTimer: gsap.core.Tween | null = null

function cancelBlow() {
  blowTimer?.kill()
  blowTimer = null
}
function blow() {
  blowTimer = null
  blown.value = true
  if (flash.value) {
    gsap.fromTo(flash.value, { attr: { r: 8 }, opacity: 1 }, { attr: { r: 75 }, opacity: 0, duration: 0.65, ease: 'power3.out' })
  }
  if (sparks.value) {
    gsap.fromTo(
      sparks.value,
      { opacity: 1, scale: 0.4, transformOrigin: '50% 50%' },
      { opacity: 0, scale: 1.7, duration: 0.55, ease: 'power2.out' },
    )
  }
}

// a fresh fuse on every step change, and whenever the fault (short) or the fuse is removed
watch(
  () => props.state,
  () => (blown.value = false),
)
watch(
  () => s.short,
  (v) => {
    if (!v) blown.value = false
  },
)
watch(
  () => s.fuse,
  (v) => {
    if (!v) blown.value = false
  },
)

// ── physics ──
const complete = computed(() => s.closed && !s.cut && !(s.fuse && blown.value))
const current = computed(() => {
  if (!complete.value) return 0
  return s.short ? V / R_INT : V / (R_INT + R_BULB)
})
const bulbCurrent = computed(() => (s.short ? 0 : current.value))
const brightness = computed(() => Math.min(1, (bulbCurrent.value ** 2 * R_BULB) / 2.4))
const lit = computed(() => brightness.value > 0.05)
const shorted = computed(() => s.short && complete.value)

// the fuse melts ~0.6 s after a short appears (waits while the sim is paused)
const armed = computed(() => s.fuse && s.short && s.closed && !s.cut && !blown.value && !paused.value)
watch(
  armed,
  (a) => {
    cancelBlow()
    if (a) blowTimer = gsap.delayedCall(0.6, blow)
  },
  { immediate: true },
)

// wire temperature 0..1 (heats fast, cools slowly)
const heat = reactive({ h: 0 })
watch(
  current,
  (i) => {
    const hot = i > FUSE_A
    gsap.to(heat, { h: hot ? 1 : 0, duration: hot ? 0.9 : 1.6, ease: 'power1.out', overwrite: true })
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  cancelBlow()
  gsap.killTweensOf(heat)
})

const hot = (base: string) => `color-mix(in oklab, var(--accent) ${Math.round(heat.h * 88)}%, ${base})`
const BARE = 'color-mix(in oklab, var(--faint) 55%, var(--paper-3))'

const sp = (a: number) => flowSpeed(a, 6, 220)
const flows = computed(() => {
  const i = current.value
  const list = [
    { d: MAIN, speed: sp(i) },
    { d: BULB_BRANCH, speed: sp(bulbCurrent.value) },
  ]
  if (s.short) list.push({ d: SHORT, speed: sp(i) })
  if (s.cut) list.push({ d: RET_A, speed: 0 }, { d: RET_B, speed: 0 })
  else list.push({ d: RET, speed: sp(i) })
  return list
})
const hotPaths = computed(() => [MAIN, ...(s.cut ? [RET_A, RET_B] : [RET]), ...(s.short ? [SHORT] : [])])

// light rays (right of the bulb) and heat squiggles (left of it)
const RAYS = [-50, -25, 0, 25, 50].map((deg) => {
  const a = (deg * Math.PI) / 180
  return { x1: BX + 42 * Math.cos(a), y1: 230 + 42 * Math.sin(a), x2: BX + 58 * Math.cos(a), y2: 230 + 58 * Math.sin(a) }
})
const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4 + 0.3
  return { x1: 14 * Math.cos(a), y1: 14 * Math.sin(a), x2: 30 * Math.cos(a), y2: 30 * Math.sin(a) }
})
/** a rising heat wave, drawn upward from (x, y) */
const squiggle = (x: number, y: number) => `M${x} ${y} q 5 -8 0 -16 q -5 -8 0 -16 q 5 -8 0 -16`

// ── actions ──
const toggleSwitch = () => (s.closed = !s.closed)
function toggleCut() {
  if (editCut.value) s.cut = !s.cut
}
function toggleShort() {
  if (editShort.value) s.short = !s.short
}
function replaceFuse() {
  if (blown.value) blown.value = false
}

const fuseText = computed(() => (!s.fuse ? tr('none', 'ninguno') : blown.value ? tr('blown', 'fundido') : 'ok · 1 A'))
const metrics = computed(() => [
  { label: tr('Current', 'Corriente'), icon: '↻', value: fmt(current.value, 'A', 2), warn: current.value > FUSE_A },
  { label: tr('Bulb', 'Foco'), icon: '☀', value: lit.value ? tr('on', 'encendido') : tr('off', 'apagado') },
  {
    label: tr('Circuit', 'Circuito'),
    icon: '⎔',
    value: shorted.value ? tr('short!', '¡corto!') : complete.value ? tr('closed', 'cerrado') : tr('open', 'abierto'),
    warn: shorted.value,
  },
  { label: tr('Fuse', 'Fusible'), icon: '⊟', value: fuseText.value, warn: s.fuse && shorted.value },
])
</script>

<template>
  <SceneFrame
    :metrics="metrics"
    :aria-label="
      tr(
        'Battery, fuse, switch and bulb circuit with an optional short circuit',
        'Circuito con batería, fusible, interruptor y foco, con un cortocircuito opcional',
      )
    "
  >
    <!-- battery glows when it is being shorted -->
    <ellipse cx="130" cy="250" rx="58" ry="88" class="bat-glow" :opacity="heat.h * 0.4" />

    <!-- red-hot glow under the wires that carry the big current -->
    <g :opacity="heat.h * 0.32" class="anim" :class="{ paused }">
      <path v-for="d in hotPaths" :key="'g' + d" :d="d" class="wire-glow" />
    </g>

    <!-- ghost of the shortcut: click to add it -->
    <g
      v-if="editShort && !s.short"
      class="clickable ghost"
      role="button"
      tabindex="0"
      :aria-label="tr('Add a short circuit across the bulb', 'Agregar un cortocircuito entre los extremos del foco')"
      @click="toggleShort"
      @keydown.enter.space.prevent="toggleShort"
    >
      <path :d="SHORT" class="ghost-line" />
      <path :d="`M${BX + 12} 140 H${SX} V320 H${BX + 12}`" class="hit" />
    </g>

    <!-- wires -->
    <CircuitWire :d="MAIN" :color="hot('var(--copper)')" />
    <CircuitWire :d="BULB_BRANCH" />
    <template v-if="s.cut">
      <CircuitWire :d="RET_A" :color="hot('var(--copper)')" />
      <CircuitWire :d="RET_B" :color="hot('var(--copper)')" />
    </template>
    <CircuitWire v-else :d="RET" :color="hot('var(--copper)')" />
    <CircuitWire v-if="s.short" :d="SHORT" :color="hot(BARE)" />
    <g v-if="s.short" class="junctions">
      <circle :cx="BX" cy="140" r="6" />
      <circle :cx="BX" cy="320" r="6" />
    </g>

    <!-- current -->
    <CircuitFlow v-for="f in flows" :key="f.d" :d="f.d" :speed="f.speed" />

    <!-- frayed ends of the cut wire -->
    <Transition v-bind="fx">
      <g v-if="s.cut" class="frayed">
        <path :d="`M${GAP.a} 370 l7 -6 M${GAP.a} 370 l8 2 M${GAP.a} 370 l5 7`" />
        <path :d="`M${GAP.b} 370 l-7 -6 M${GAP.b} 370 l-8 2 M${GAP.b} 370 l-5 7`" />
      </g>
    </Transition>

    <!-- parts -->
    <CircuitBattery :x="130" :y="250" :volts="V" />
    <CircuitSwitch :x="400" :y="90" :closed="s.closed" clickable @toggle="toggleSwitch" />
    <CircuitBulb :x="BX" :y="230" :rotate="90" :brightness="brightness" />

    <!-- glass fuse on the top-left wire, contacts at x 190 / 270 -->
    <Transition v-bind="fx">
      <g v-if="s.fuse">
        <g
          transform="translate(230 90)"
          class="fuse"
          :class="{ clickable: blown, blown }"
          :role="blown ? 'button' : 'img'"
          :tabindex="blown ? 0 : undefined"
          :aria-label="blown ? tr('Blown fuse: click to replace it', 'Fusible fundido: haz clic para cambiarlo') : tr('1 A fuse', 'Fusible de 1 A')"
          @click="replaceFuse"
          @keydown.enter.space.prevent="replaceFuse"
        >
          <rect x="-48" y="-22" width="96" height="44" rx="12" class="hit-rect" />
          <rect x="-48" y="-22" width="96" height="44" rx="12" class="hover-ring" />
          <rect x="-27" y="-9" width="54" height="18" rx="4" class="glass" />
          <path v-if="!blown" d="M-26 0 C-18 -6 -12 6 -4 0 S10 -6 26 0" class="element" />
          <g v-else>
            <ellipse cx="0" cy="0" rx="17" ry="7" class="soot" />
            <path d="M-26 0 C-20 -4 -14 3 -9 -1" class="element" />
            <path d="M9 1 C14 -3 20 4 26 0" class="element" />
            <circle cx="-9" cy="-1" r="2" class="bead" />
            <circle cx="9" cy="1" r="2" class="bead" />
          </g>
          <path d="M-22 -5 H18" class="glass-shine" />
          <rect x="-40" y="-11" width="15" height="22" rx="3" class="cap" />
          <rect x="25" y="-11" width="15" height="22" rx="3" class="cap" />
          <circle ref="flash" r="8" class="flash" opacity="0" />
          <g ref="sparks" opacity="0" class="sparks">
            <line v-for="(l, i) in SPARKS" :key="i" :x1="l.x1" :y1="l.y1" :x2="l.x2" :y2="l.y2" />
          </g>
          <text y="36" text-anchor="middle" font-size="12" font-weight="700" :class="blown ? 'fuse-label bad' : 'fuse-label'">
            {{ blown ? tr('fuse blown', 'fusible fundido') : tr('1 A fuse', 'fusible 1 A') }}
          </text>
        </g>
      </g>
    </Transition>

    <!-- clickable bottom wire (cut / repair) -->
    <g
      v-if="editCut"
      class="clickable"
      role="button"
      tabindex="0"
      :aria-label="s.cut ? tr('Repair the bottom wire', 'Reparar el cable de abajo') : tr('Cut the bottom wire', 'Cortar el cable de abajo')"
      @click="toggleCut"
      @keydown.enter.space.prevent="toggleCut"
    >
      <rect x="150" y="352" width="450" height="36" rx="12" class="hover-ring" />
      <path d="M160 370 H590" class="hit" />
    </g>

    <!-- clickable shortcut (remove) -->
    <g
      v-if="editShort && s.short"
      class="clickable"
      role="button"
      tabindex="0"
      :aria-label="tr('Remove the short circuit', 'Quitar el cortocircuito')"
      @click="toggleShort"
      @keydown.enter.space.prevent="toggleShort"
    >
      <path :d="`M${BX + 12} 140 H${SX} V320 H${BX + 12}`" class="hit" />
    </g>

    <!-- energy: light rays and heat -->
    <Transition v-bind="fx">
      <g v-if="s.energy && lit">
        <g class="anim" :class="{ paused }">
          <line v-for="(r, i) in RAYS" :key="i" :x1="r.x1" :y1="r.y1" :x2="r.x2" :y2="r.y2" class="ray" :style="{ animationDelay: `${i * 0.15}s` }" />
          <path v-for="(x, i) in [550, 566, 582]" :key="'h' + i" :d="squiggle(x, i === 1 ? 262 : 258)" class="squiggle" :style="{ animationDelay: `${i * 0.35}s` }" />
        </g>
      </g>
    </Transition>

    <!-- battery heating -->
    <Transition v-bind="fx">
      <g v-if="heat.h > 0.35">
        <g class="anim" :class="{ paused }">
          <path v-for="(x, i) in [58, 72, 86]" :key="'b' + i" :d="squiggle(x, i === 1 ? 276 : 272)" class="squiggle" :style="{ animationDelay: `${i * 0.3}s` }" />
          <g class="pulse">
            <CircuitPill :x="272" :y="215" :text="tr('battery heating!', '¡batería caliente!')" tone="rose" :size="11" icon="⚠" />
          </g>
        </g>
      </g>
    </Transition>

    <!-- role labels -->
    <Transition v-bind="fx">
      <g v-if="s.roles">
        <CircuitPill :x="252" :y="250" :text="tr('source: battery', 'fuente: batería')" tone="amber" :size="12" />
        <CircuitPill :x="375" :y="338" :text="tr('path: wires', 'camino: cables')" :size="12" />
        <CircuitPill :x="530" :y="230" :text="tr('load: bulb', 'carga: foco')" tone="sky" :size="12" />
        <CircuitPill :x="400" :y="140" :text="tr('control: switch', 'control: interruptor')" tone="green" :size="12" />
      </g>
    </Transition>

    <!-- energy labels -->
    <Transition v-bind="fx">
      <g v-if="s.energy">
        <CircuitPill :x="252" :y="250" :text="tr('chemical energy', 'energía química')" tone="amber" :size="11" />
        <CircuitPill :x="520" :y="62" :text="tr('electrical energy →', 'energía eléctrica →')" :size="11" />
        <CircuitPill :x="560" :y="300" :text="tr('light + heat', 'luz + calor')" tone="rose" :size="11" />
      </g>
    </Transition>

    <!-- shortcut label -->
    <Transition v-bind="fx">
      <g v-if="s.short"><CircuitPill :x="702" :y="115" :text="tr('bare wire ≈ 0 Ω', 'cable desnudo ≈ 0 Ω')" :size="11" /></g>
    </Transition>

    <!-- hints -->
    <Transition v-bind="fx">
      <g v-if="!s.closed"><CircuitPill :x="400" :y="26" :text="tr('click to close', 'clic para cerrar')" tone="green" :size="11" /></g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="editCut && !s.controls">
        <CircuitPill
          :x="375"
          :y="408"
          :text="s.cut ? tr('click to repair', 'clic para reparar') : tr('click to cut', 'clic para cortar')"
          tone="green"
          :size="11"
        />
      </g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="editShort && !s.controls">
        <CircuitPill
          :x="702"
          :y="345"
          :text="s.short ? tr('click to remove', 'clic para quitar') : tr('click to add short', 'clic: crear corto')"
          tone="green"
          :size="11"
        />
      </g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="s.fuse && blown"><CircuitPill :x="230" :y="158" :text="tr('click to replace', 'clic para cambiar')" tone="green" :size="11" /></g>
    </Transition>

    <template v-if="s.controls" #controls>
      <button class="btn" @click="toggleSwitch">{{ s.closed ? tr('Open switch', 'Abrir interruptor') : tr('Close switch', 'Cerrar interruptor') }}</button>
      <button class="btn" @click="s.cut = !s.cut">{{ s.cut ? tr('Repair wire', 'Reparar cable') : tr('Cut wire', 'Cortar cable') }}</button>
      <button class="btn" @click="s.short = !s.short">{{ s.short ? tr('Remove short', 'Quitar corto') : tr('Add short', 'Agregar corto') }}</button>
      <button class="btn" @click="s.fuse = !s.fuse">{{ s.fuse ? tr('Remove fuse', 'Quitar fusible') : tr('Fit fuse', 'Poner fusible') }}</button>
      <button v-if="s.fuse && blown" class="btn primary" @click="replaceFuse">{{ tr('Replace fuse', 'Cambiar fusible') }}</button>
    </template>
  </SceneFrame>
</template>

<style scoped>
.bat-glow {
  fill: var(--accent);
  filter: url(#cs-glow);
  pointer-events: none;
}
.wire-glow {
  fill: none;
  stroke: var(--accent);
  filter: url(#cs-glow);
  stroke-width: 20;
  stroke-linecap: round;
  stroke-linejoin: round;
  animation: flicker 0.9s ease-in-out infinite alternate;
}
.ghost-line {
  fill: none;
  stroke: var(--muted);
  stroke-width: 2.5;
  stroke-dasharray: 6 7;
  stroke-linejoin: round;
  opacity: 0.55;
  transition: opacity 0.2s;
}
.ghost:hover .ghost-line {
  opacity: 1;
}
.hit {
  fill: none;
  stroke: transparent;
  stroke-width: 28;
  pointer-events: stroke;
}
.hit-rect {
  fill: transparent;
}
.junctions circle {
  fill: var(--ink);
}
.frayed path {
  fill: none;
  stroke: var(--copper);
  stroke-width: 2.4;
  stroke-linecap: round;
}
.glass {
  fill: color-mix(in oklab, var(--sky) 45%, var(--paper-3));
  stroke: var(--ink);
  stroke-width: 2;
  filter: url(#cs-lift);
}
.glass-shine {
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  opacity: 0.55;
}
.element {
  fill: none;
  stroke: var(--ink-2);
  stroke-width: 1.8;
  stroke-linecap: round;
}
.blown .glass {
  fill: color-mix(in oklab, var(--faint) 45%, var(--paper-3));
}
.soot {
  fill: #121214;
  opacity: 0.45;
}
.bead {
  fill: var(--ink-2);
}
.cap {
  fill: url(#cs-metal);
  stroke: var(--ink);
  stroke-width: 2;
  filter: url(#cs-lift);
}
.flash {
  fill: var(--amber);
  filter: url(#cs-glow);
  pointer-events: none;
}
.sparks {
  filter: url(#cs-glow);
}
.sparks line {
  stroke: var(--amber);
  stroke-width: 2.5;
  stroke-linecap: round;
}
.fuse-label {
  fill: var(--muted);
}
.fuse-label.bad {
  fill: var(--rose-ink);
}
.ray {
  stroke: var(--amber);
  stroke-width: 3.5;
  stroke-linecap: round;
  animation: shine 1.2s ease-in-out infinite alternate;
}
.squiggle {
  fill: none;
  stroke: var(--rose-ink);
  stroke-width: 2.2;
  stroke-linecap: round;
  animation: rise 1.4s ease-in-out infinite;
}
.pulse {
  transform-box: fill-box;
  transform-origin: center;
  animation: pulse 0.8s ease-in-out infinite alternate;
}
.anim.paused *,
.anim.paused {
  animation-play-state: paused;
}
@keyframes flicker {
  from {
    opacity: 0.75;
  }
  to {
    opacity: 1;
  }
}
@keyframes shine {
  from {
    opacity: 0.35;
  }
  to {
    opacity: 1;
  }
}
@keyframes rise {
  0% {
    transform: translateY(6px);
    opacity: 0;
  }
  50% {
    opacity: 0.9;
  }
  100% {
    transform: translateY(-10px);
    opacity: 0;
  }
}
@keyframes pulse {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.08);
  }
}
</style>
