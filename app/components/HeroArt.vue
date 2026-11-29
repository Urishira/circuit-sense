<script setup lang="ts">
/**
 * The home hero's drawing: ink blobs with engraved, floating parts (an atom, a battery,
 * a resistor, an LED, a capacitor and a bulb). One cable joins the battery to the bulb;
 * when `powered` is on, the cable turns orange, electrons run through it and the bulb lights.
 */
import gsap from 'gsap'

const props = defineProps<{ powered: boolean }>()
const root = ref<SVGSVGElement | null>(null)

const CABLE = 'M214 318 C 240 760, 960 905, 1190 668'
const orbit = (rx: number, ry: number) => `M${-rx} 0 a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`
const ORBIT = orbit(128, 40)

const glow = ref(0)
const speed = ref(0)
watch(
  () => props.powered,
  (on) => {
    gsap.to(glow, { value: on ? 1 : 0, duration: on ? 0.9 : 0.4, ease: on ? 'power2.out' : 'power1.in' })
    gsap.to(speed, { value: on ? 150 : 0, duration: 1.1, ease: 'power2.inOut' })
  },
  { immediate: true },
)

let ctx: gsap.Context | undefined
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  ctx = gsap.context(() => {
    gsap.from('.blob', { scale: 0.6, opacity: 0, transformOrigin: 'center', duration: 1.2, stagger: 0.12, ease: 'expo.out' })
    gsap.from('.float', { y: 40, opacity: 0, duration: 1.1, stagger: 0.1, delay: 0.3, ease: 'power3.out' })
    // weightless drift, like the astronaut on the reference poster
    gsap.utils.toArray<SVGGElement>('.drift').forEach((el, i) => {
      gsap.to(el, {
        y: i % 2 ? 14 : -16,
        rotation: i % 2 ? -4 : 5,
        transformOrigin: 'center',
        duration: 4.5 + i * 0.7,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      })
    })
  }, root.value!)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <svg ref="root" class="hero-art" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <radialGradient id="ha-bulb">
        <stop offset="0" stop-color="#ffd9a3" stop-opacity="0.95" />
        <stop offset="0.35" stop-color="#ff8a3d" stop-opacity="0.5" />
        <stop offset="1" stop-color="#ff5b1f" stop-opacity="0" />
      </radialGradient>
      <clipPath id="ha-nucleus"><circle r="46" /></clipPath>
      <clipPath id="ha-batt"><rect x="-38" y="-110" width="76" height="220" rx="16" /></clipPath>
      <clipPath id="ha-glass"><path d="M0 -112 C 58 -112, 84 -64, 72 -18 C 64 12, 38 30, 34 60 L -34 60 C -38 30, -64 12, -72 -18 C -84 -64, -58 -112, 0 -112 Z" /></clipPath>
    </defs>

    <!-- ink blobs -->
    <g class="blobs">
      <path class="blob" d="M1046 74c74-58 214-60 290 6 78 68 84 196 18 276-62 76-196 98-286 52-96-50-118-160-92-238 10-34 36-70 70-96z" />
      <path class="blob" d="M40 270c48-78 176-96 252-40 80 58 92 182 30 252-58 66-176 74-246 28C8 464-6 346 40 270z" />
      <path class="blob" d="M-40 690c40-110 196-150 304-96 104 52 132 186 70 266H-60c-12-56-8-118 20-170z" />
      <path class="blob" d="M1180 560c80-62 230-50 300 30v270h-372c-36-102-14-230 72-300z" />
      <g class="stars">
        <circle cx="1120" cy="300" r="2" /><circle cx="1290" cy="96" r="1.6" /><circle cx="1350" cy="250" r="2.4" />
        <circle cx="110" cy="320" r="1.8" /><circle cx="250" cy="450" r="2.2" /><circle cx="60" cy="760" r="2" />
        <circle cx="210" cy="640" r="1.5" /><circle cx="1300" cy="700" r="2" /><circle cx="1420" cy="620" r="1.6" />
        <path d="M1384 40v22M1373 51h22" class="spark" />
        <path d="M300 600v18M291 609h18" class="spark" />
      </g>
    </g>

    <!-- energy cable: battery → bulb -->
    <g class="float">
      <path :d="CABLE" class="cable-outer" />
      <path :d="CABLE" class="cable-inner" :style="{ stroke: `color-mix(in oklab, var(--accent) ${Math.round(glow * 100)}%, var(--wire))` }" />
      <CircuitFlow :d="CABLE" :speed="speed" :spacing="34" :r="5" :visible="speed > 1" />
    </g>

    <!-- atom on the top-right blob -->
    <g class="float" transform="translate(1196 214)">
      <g class="drift">
        <g transform="rotate(-18)"><path :d="ORBIT" class="orbit" /><CircuitFlow :d="ORBIT" :speed="60 + speed * 0.6" :spacing="190" :r="6" /></g>
        <g transform="rotate(42)"><path :d="ORBIT" class="orbit" /><CircuitFlow :d="ORBIT" :speed="48 + speed * 0.5" :spacing="210" :r="6" /></g>
        <g transform="rotate(-78)"><path :d="ORBIT" class="orbit" /><CircuitFlow :d="ORBIT" :speed="70 + speed * 0.7" :spacing="230" :r="6" /></g>
        <circle r="46" class="engrave" />
        <g clip-path="url(#ha-nucleus)">
          <circle cx="22" cy="20" r="46" fill="url(#cs-hatch)" />
          <circle cx="-14" cy="-6" r="10" class="cell" /><circle cx="12" cy="-16" r="10" class="cell" />
          <circle cx="4" cy="12" r="10" class="cell" /><circle cx="-18" cy="18" r="9" class="cell" /><circle cx="24" cy="10" r="9" class="cell" />
        </g>
        <path d="M-26 -30 A40 40 0 0 1 6 -42" class="shine" />
      </g>
    </g>

    <!-- AA battery on the left blob -->
    <g class="float" transform="translate(190 380) rotate(-16)">
      <g class="drift">
        <rect x="-15" y="-126" width="30" height="18" rx="5" fill="url(#cs-metal-h)" class="line" />
        <rect x="-38" y="-110" width="76" height="220" rx="16" class="engrave" />
        <g clip-path="url(#ha-batt)">
          <rect x="-38" y="-110" width="76" height="62" class="cap" />
          <rect x="12" y="-110" width="40" height="220" fill="url(#cs-hatch)" />
        </g>
        <rect x="-38" y="-110" width="76" height="220" rx="16" class="line" fill="none" />
        <line x1="-38" x2="38" y1="-48" y2="-48" class="line" />
        <text y="24" text-anchor="middle" class="bat-t">1.5V</text>
        <path d="M-4 -86h8M0 -90v8" class="mark" />
        <rect x="-26" y="-36" width="7" height="120" rx="3.5" fill="url(#cs-glass)" />
      </g>
    </g>

    <!-- resistor drifting at the top-left -->
    <g class="float" transform="translate(372 132) rotate(24)">
      <g class="drift">
        <path d="M-120 0H-48M48 0H120" class="lead" />
        <rect x="-50" y="-19" width="100" height="38" rx="18" class="engrave" />
        <rect x="-30" y="-19" width="9" height="38" fill="#7a4a2a" />
        <rect x="-12" y="-19" width="9" height="38" fill="#111" />
        <rect x="6" y="-19" width="9" height="38" class="band-accent" />
        <rect x="28" y="-19" width="7" height="38" fill="#c9a24a" />
        <rect x="-50" y="2" width="100" height="17" fill="url(#cs-hatch)" />
        <rect x="-50" y="-19" width="100" height="38" rx="18" class="line" fill="none" />
      </g>
    </g>

    <!-- LED bottom-left -->
    <g class="float" transform="translate(520 742) rotate(-10)">
      <g class="drift">
        <path d="M-10 18V86M10 18V70" class="lead" />
        <path d="M-26 20H26V-6A26 26 0 0 0 -26 -6Z" class="engrave" />
        <path d="M-26 20H26V-6A26 26 0 0 0 -26 -6Z" class="led-lens" :style="{ opacity: 0.25 + glow * 0.75 }" />
        <rect x="-30" y="18" width="60" height="8" rx="2" class="engrave" />
        <path d="M-14 -8A14 14 0 0 1 0 -22" class="shine" />
      </g>
    </g>

    <!-- capacitor bottom-right -->
    <g class="float" transform="translate(930 790) rotate(8)">
      <g class="drift">
        <path d="M-10 46V96M10 46V84" class="lead" />
        <rect x="-30" y="-50" width="60" height="96" rx="12" class="engrave" />
        <rect x="12" y="-50" width="18" height="96" fill="url(#cs-hatch)" />
        <rect x="-30" y="-50" width="14" height="96" class="cap" />
        <rect x="-30" y="-50" width="60" height="96" rx="12" class="line" fill="none" />
        <path d="M-23 -30v8M-23 0v8M-23 30v8" class="minus" />
      </g>
    </g>

    <!-- bulb on the bottom-right blob -->
    <g class="float" transform="translate(1196 520) rotate(-8)">
      <g class="drift">
        <circle r="220" fill="url(#ha-bulb)" :opacity="glow" class="halo" />
        <path d="M0 -112 C 58 -112, 84 -64, 72 -18 C 64 12, 38 30, 34 60 L -34 60 C -38 30, -64 12, -72 -18 C -84 -64, -58 -112, 0 -112 Z" class="glass" />
        <g clip-path="url(#ha-glass)">
          <rect x="18" y="-120" width="80" height="190" fill="url(#cs-hatch)" :opacity="1 - glow * 0.8" />
        </g>
        <path d="M0 -112 C 58 -112, 84 -64, 72 -18 C 64 12, 38 30, 34 60 L -34 60 C -38 30, -64 12, -72 -18 C -84 -64, -58 -112, 0 -112 Z" class="line" fill="none" />
        <path d="M-14 56V-12M14 56V-12" class="wire-thin" />
        <path d="M-14 -12 L-9 -30 L-3 -12 L3 -30 L9 -12 L14 -30" class="filament" :style="{ opacity: 0.5 + glow * 0.5 }" :filter="glow > 0.05 ? 'url(#cs-glow)' : undefined" />
        <path d="M-46 -78 A56 56 0 0 1 -6 -100" class="shine" />
        <g transform="translate(0 60)">
          <rect x="-36" y="0" width="72" height="16" rx="4" fill="url(#cs-metal-h)" class="line" />
          <rect x="-33" y="16" width="66" height="14" rx="4" fill="url(#cs-metal-h)" class="line" />
          <rect x="-30" y="30" width="60" height="14" rx="4" fill="url(#cs-metal-h)" class="line" />
          <path d="M-16 44 L0 60 L16 44" class="engrave" />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.hero-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.blob {
  fill: var(--blob);
}
.stars circle {
  fill: var(--paper-3);
  opacity: 0.8;
}
.spark {
  stroke: var(--paper-3);
  stroke-width: 2;
  stroke-linecap: round;
}
.engrave {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.4;
  stroke-linejoin: round;
}
.line {
  stroke: var(--ink);
  stroke-width: 2.4;
  stroke-linejoin: round;
}
.mark,
.minus {
  stroke: var(--ink);
  stroke-width: 2.4;
  stroke-linecap: round;
}
.minus {
  stroke: var(--paper-3);
}
.cell {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.cap {
  fill: var(--accent);
}
.band-accent {
  fill: var(--accent);
}
.bat-t {
  font-family: var(--display);
  font-weight: 800;
  font-size: 22px;
  fill: var(--ink);
}
.orbit {
  fill: none;
  stroke: var(--paper-3);
  stroke-opacity: 0.55;
  stroke-width: 1.6;
}
.shine {
  fill: none;
  stroke: #fff;
  stroke-width: 4;
  stroke-linecap: round;
  opacity: 0.7;
}
.lead,
.wire-thin {
  fill: none;
  stroke: var(--ink);
  stroke-width: 4;
  stroke-linecap: round;
}
.wire-thin {
  stroke-width: 2;
}
.cable-outer {
  fill: none;
  stroke: var(--ink);
  stroke-width: 14;
  stroke-linecap: round;
}
.cable-inner {
  fill: none;
  stroke-width: 7;
  stroke-linecap: round;
}
.glass {
  fill: var(--paper-3);
  stroke: none;
}
.filament {
  fill: none;
  stroke: var(--accent);
  stroke-width: 3;
  stroke-linejoin: round;
}
.led-lens {
  fill: #ff4a2a;
}
.halo {
  mix-blend-mode: normal;
}
:global(html.dark .hero-art .engrave),
:global(html.dark .hero-art .glass) {
  fill: #17191c;
}
:global(html.dark .hero-art .stars circle),
:global(html.dark .hero-art .spark) {
  fill: #f3f2ef;
  stroke: #f3f2ef;
  opacity: 0.6;
}
:global(html.dark .hero-art .orbit) {
  stroke: #f3f2ef;
  stroke-opacity: 0.3;
}
:global(html.dark .hero-art .minus) {
  stroke: #f3f2ef;
}
</style>
