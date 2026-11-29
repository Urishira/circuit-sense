<script setup lang="ts">
/**
 * MOSFETs — a low-side N-channel enhancement MOSFET switching a 12 V motor.
 * The gate voltage (not a current) opens a channel: a cutaway shows electrons
 * gathering under the insulated gate, a live Id–Vgs curve shows the operating point.
 * Toggles: logic-level vs standard part, gate pull-down, driver Hi-Z (floating gate),
 * flyback diode (with an inductive kick when the motor is switched off).
 */
import gsap from 'gsap'

type Part = 'logic' | 'standard'
const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()
const { tr } = useLocale()

const s = useStepState(
  props,
  {
    vgs: 0,
    part: 'logic' as Part,
    pulldown: true,
    connected: true,
    labels: false,
    cutaway: false,
    curve: false,
    compare: false,
    diode: false,
    inductive: false,
    controls: false,
    options: false,
  },
  ['vgs'],
)

// ── device model ──
const VDD = 12
const RL = 8 // motor ≈ 8 Ω → 1.5 A when fully on
const IMAX = VDD / RL
const PARTS: Record<Part, { name: string; vth: number; k: number; rmin: number; rc: number; spec: string }> = {
  // like an IRLZ44N: Vgs(th) 1–2 V, Rds(on) ≈ 25 mΩ at 5 V, 35 mΩ at 4 V
  logic: { name: 'logic-level', vth: 1.5, k: 3, rmin: 0.018, rc: 0.025, spec: 'Vth ≈ 1–2 V' },
  // like an IRFZ44N: Vgs(th) 2–4 V, Rds(on) 17.5 mΩ only promised at 10 V
  standard: { name: 'standard', vth: 3, k: 0.3, rmin: 0.014, rc: 0.02, spec: 'Vth ≈ 2–4 V' },
}

function solve(v: number, part: Part) {
  const p = PARTS[part]
  if (v <= p.vth) return { id: 0, vds: VDD, full: false }
  const ron = p.rmin + p.rc / (v - p.vth)
  const iLin = VDD / (RL + ron)
  const iSat = p.k * (v - p.vth) ** 2
  if (iSat < iLin) return { id: iSat, vds: VDD - iSat * RL, full: false }
  return { id: iLin, vds: iLin * ron, full: true }
}

// ── live gate voltage (follows the driver, a pull-down, or noise when floating) ──
const vg = ref(s.vgs)
const ig = ref(0)
const drift = ref(0)
const iFree = ref(0)
const spikeT = ref(0)
let floatTarget = 2
let wasOn = false
const CISS = 1.7e-9 // gate capacitance, ~1.7 nF for this size of part
const floating = computed(() => !s.connected && !s.pulldown)

watch(
  () => props.state,
  () => {
    iFree.value = 0
    spikeT.value = 0
    wasOn = false
    floatTarget = 2
  },
)

const op = computed(() => solve(vg.value, s.part))
const id = computed(() => op.value.id)
const vds = computed(() => op.value.vds)
const ploss = computed(() => id.value * vds.value)
const status = computed(() => (id.value < 1e-4 ? 'off' : op.value.full ? 'fully on' : 'partly on'))
const hot = computed(() => ploss.value > 1)
const statusText = computed(() =>
  status.value === 'off' ? tr('off', 'apagado') : status.value === 'fully on' ? tr('fully on', 'encendido') : tr('partly on', 'a medias'),
)
const partName = computed(() => (s.part === 'logic' ? tr('logic-level', 'nivel lógico') : tr('standard', 'estándar')))

// rotor
const rotor = ref<SVGGElement | null>(null)
let angle = 0

function tick(_t: number, dtMs: number) {
  if (paused.value) return
  const dt = Math.min(0.05, dtMs / 1000)
  // gate node
  let target: number
  let tau: number
  if (s.connected) {
    target = s.vgs
    tau = 0.03
  } else if (s.pulldown) {
    target = 0
    tau = 0.05
  } else {
    floatTarget += (Math.random() - 0.5) * dt * 14
    if (Math.random() < dt * 0.9) floatTarget = Math.random() * 4.5
    floatTarget = Math.max(0, Math.min(4.5, floatTarget))
    target = floatTarget
    tau = 0.08
  }
  const before = vg.value
  let next = before + (target - before) * (1 - Math.exp(-dt / tau))
  if (Math.abs(target - next) < 1e-3) next = target
  vg.value = next
  // gate current = leakage (nA) + the brief pulse that charges the gate capacitance
  ig.value = (CISS * (next - before)) / dt

  // inductive kick when the motor current is cut
  if (id.value > IMAX * 0.5) wasOn = true
  if (wasOn && id.value < 0.05) {
    wasOn = false
    if (s.inductive) {
      if (s.diode) iFree.value = IMAX
      else spikeT.value = 1.6
    }
  }
  iFree.value *= Math.exp(-dt / 0.35)
  if (iFree.value < 0.01) iFree.value = 0
  spikeT.value = Math.max(0, spikeT.value - dt)

  drift.value = (drift.value + dt * (id.value / IMAX) * 60) % 108
  if (rotor.value) {
    angle += ((id.value + iFree.value) / IMAX) * dt * 600
    gsap.set(rotor.value, { rotation: angle, svgOrigin: '346 120' })
  }
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))

// ── flows ──
const loadSpeed = computed(() => flowSpeed(id.value, IMAX, 170))
const freeSpeed = computed(() => flowSpeed(iFree.value, IMAX, 170))
const pdCurrent = computed(() => (s.connected && s.pulldown ? vg.value / 10000 : 0))
const pdSpeed = computed(() => flowSpeed(pdCurrent.value, 0.0005, 70))

// ── cutaway: electrons gather under the gate ──
const N = 22
const fill = computed(() => {
  const vth = PARTS[s.part].vth
  return Math.max(0, Math.min(1, (vg.value - (vth - 0.9)) / 1.9))
})
const homes = Array.from({ length: N }, (_, i) => ({ x: 478 + ((i * 53) % 264), y: 148 + ((i * 29) % 42) }))
const electrons = computed(() =>
  homes.map((h, i) => {
    const p = Math.max(0, Math.min(1, (fill.value - i / N) * 3))
    const col = i % 11
    const row = Math.floor(i / 11)
    const cx = 556 + ((col * 9.8 + 5 + row * 4.9 + drift.value) % 108)
    const cy = 115 + row * 6
    return { x: h.x + (cx - h.x) * p, y: h.y + (cy - h.y) * p }
  }),
)
const plusCount = computed(() => Math.round(Math.max(0, Math.min(1, vg.value / 5)) * 8))
const channelText = computed(() =>
  fill.value < 0.15
    ? tr('no channel', 'sin canal')
    : fill.value < 0.999
      ? tr('channel forming', 'canal formándose')
      : tr('channel open', 'canal abierto'),
)

// ── Id–Vgs graph ──
const G = { x: 492, y: 258, w: 266, h: 134 }
const VMAX = 10
const IAX = 1.6
const gx = (v: number) => G.x + (Math.min(VMAX, Math.max(0, v)) / VMAX) * G.w
const gy = (i: number) => G.y + G.h - (i / IAX) * G.h
function curveFor(part: Part) {
  let d = ''
  for (let i = 0; i <= 200; i++) {
    const v = (i / 200) * VMAX
    d += `${i ? 'L' : 'M'}${gx(v).toFixed(1)} ${gy(solve(v, part).id).toFixed(1)}`
  }
  return d
}
const curves = { logic: curveFor('logic'), standard: curveFor('standard') }
const other = computed<Part>(() => (s.part === 'logic' ? 'standard' : 'logic'))

// ── readouts ──
const igText = computed(() => (Math.abs(ig.value) < 1e-9 ? '≈ 0 A' : fmt(Math.abs(ig.value), 'A', 2)))
const rdsText = computed(() => (id.value < 1e-4 ? tr('open', 'abierto') : fmt(vds.value / id.value, 'Ω', 2)))
const metrics = computed(() => [
  { label: tr('Gate V(G–S)', 'Voltaje G–S'), icon: 'G', value: fmt(vg.value, 'V', 2) },
  { label: tr('Drain current', 'Corriente D'), icon: 'D', value: fmt(id.value, 'A', 2) },
  { label: tr('Gate current', 'Corriente G'), icon: '↯', value: igText.value },
  { label: 'R(D–S)', icon: 'Ω', value: rdsText.value },
  { label: tr('Heat in FET', 'Calor en FET'), icon: '♨', value: fmt(ploss.value, 'W', 2), warn: hot.value },
  { label: tr('State', 'Estado'), icon: '◉', value: statusText.value },
])

const legend = computed(() => [
  ...(s.curve ? [{ label: tr('operating point', 'punto de operación'), color: 'var(--amber)' }] : []),
  ...(s.cutaway
    ? [
        { label: tr('n-type', 'tipo n'), color: 'var(--sky)' },
        { label: tr('p-type', 'tipo p'), color: 'var(--rose)' },
      ]
    : []),
])

function toggleOn() {
  s.vgs = vg.value > PARTS[s.part].vth + 0.5 ? 0 : 5
}
</script>

<template>
  <SceneFrame :metrics="metrics" :legend="legend" :aria-label="tr('N-channel MOSFET switching a 12 V motor', 'MOSFET de canal N conmutando un motor de 12 V')">
    <!-- load loop: 12 V → motor → drain … source → ground -->
    <CircuitWire d="M60 168 V50 H346 V89" />
    <CircuitWire d="M346 151 V196" />
    <CircuitWire d="M346 304 V420 H60 V292" />
    <!-- gate drive -->
    <CircuitWire d="M196 250 H226" :color="s.connected ? voltColor(vg, 5) : 'var(--v-zero)'" :dashed="!s.connected" />
    <CircuitWire d="M226 250 H310" :color="voltColor(vg, 5)" />
    <CircuitWire d="M158 278 V420" />

    <CircuitFlow d="M60 168 V50 H346 V304 V420 H60 V292" :speed="loadSpeed" :spacing="24" />
    <CircuitFlow d="M196 250 H226 V420 H158 V278" :speed="pdSpeed" :spacing="22" thin :visible="pdCurrent > 0" />

    <CircuitBattery :x="60" :y="230" :volts="VDD" />

    <!-- gate pull-down -->
    <Transition v-bind="fx">
      <g v-if="s.pulldown">
        <CircuitWire d="M226 250 V285" />
        <CircuitWire d="M226 385 V420" />
        <CircuitResistor :x="226" :y="335" :ohms="10000" :rotate="90" />
        <CircuitPill :x="189" :y="335" text="10 kΩ" :size="9" />
        <circle cx="226" cy="250" r="5" class="node" />
        <circle cx="226" cy="420" r="5" class="node" />
      </g>
    </Transition>
    <circle cx="158" cy="420" r="5" class="node" />

    <!-- gate driver -->
    <g class="driver">
      <rect x="123" y="225" width="76" height="56" rx="10" class="d-shadow" />
      <rect x="120" y="222" width="76" height="56" rx="10" class="d-body" :class="{ hiz: !s.connected }" />
      <text x="158" y="240" text-anchor="middle" class="d-cap">{{ tr('gate drive', 'driver G') }}</text>
      <text x="158" y="264" text-anchor="middle" class="d-val">{{ s.connected ? `${Number(s.vgs.toFixed(1))} V` : 'Hi-Z' }}</text>
    </g>

    <!-- motor -->
    <g class="motor">
      <circle cx="349" cy="123" r="31" class="m-shadow" />
      <circle cx="346" cy="120" r="31" class="m-body" />
      <g ref="rotor">
        <path d="M346 96 L352 120 L346 144 L340 120 Z" class="blade" />
        <path d="M322 120 L346 114 L370 120 L346 126 Z" class="blade" />
      </g>
      <circle cx="346" cy="120" r="6" class="hub" />
      <text x="306" y="98" text-anchor="end" class="m-t">M</text>
    </g>

    <!-- flyback diode across the motor (cathode to +12 V) -->
    <Transition v-bind="fx">
      <g v-if="s.diode">
        <CircuitWire d="M346 68 H410 V172 H346" />
        <CircuitFlow d="M346 68 V172 H410 V68 H346" :speed="freeSpeed" :spacing="20" :visible="iFree > 0" />
        <path d="M398 134 L422 134 L410 112 Z" class="diode" />
        <line x1="398" y1="110" x2="422" y2="110" class="diode-bar" />
        <text x="410" y="94" text-anchor="middle" class="tiny">flyback</text>
        <circle cx="346" cy="68" r="5" class="node" />
        <circle cx="346" cy="172" r="5" class="node" />
      </g>
    </Transition>

    <!-- N-channel enhancement MOSFET symbol -->
    <g class="fet">
      <circle cx="337" cy="253" r="44" class="f-shadow" />
      <circle cx="334" cy="250" r="44" class="f-body" :class="{ on: status === 'fully on', mid: status === 'partly on', hot }" />
      <circle v-if="hot" cx="334" cy="250" r="52" class="f-heat" :style="{ opacity: Math.min(1, ploss / 4) }" />
      <line x1="310" y1="228" x2="310" y2="272" class="f-gate" />
      <line x1="322" y1="224" x2="322" y2="238" class="f-chan" />
      <line x1="322" y1="243" x2="322" y2="257" class="f-chan" />
      <line x1="322" y1="262" x2="322" y2="276" class="f-chan" />
      <path d="M322 232 H346 V196" class="f-lead" />
      <path d="M322 268 H346 V304" class="f-lead" />
      <path d="M346 250 V268" class="f-lead" />
      <path d="M346 250 H330" class="f-lead" />
      <path d="M324 250 L334 244 L334 256 Z" class="f-arrow" />
    </g>

    <Transition v-bind="fx">
      <g v-if="s.labels">
        <CircuitPill :x="270" :y="272" text="G" tone="sky" :size="12" />
        <CircuitPill :x="372" :y="196" text="D" tone="amber" :size="12" />
        <CircuitPill :x="372" :y="304" text="S" tone="green" :size="12" />
      </g>
    </Transition>

    <Transition v-bind="fx">
      <g v-if="s.options || s.part === 'standard'">
        <CircuitPill :x="296" :y="332" :text="partName" :tone="s.part === 'logic' ? 'green' : 'paper'" :size="10" />
        <CircuitPill :x="296" :y="360" :text="PARTS[s.part].spec" :size="10" />
      </g>
    </Transition>

    <CircuitMeter :x="250" :y="175" :value="igText" :caption="tr('gate current', 'corriente en G')" />

    <Transition v-bind="fx">
      <g v-if="spikeT > 0"><CircuitPill :x="226" :y="80" :text="tr('⚡ drain spike!', '⚡ ¡pico en drenador!')" tone="rose" :size="11" /></g>
    </Transition>
    <Transition v-bind="fx">
      <g v-if="floating"><CircuitPill :x="226" :y="108" :text="tr('gate floating', 'compuerta flotante')" tone="rose" :size="11" /></g>
    </Transition>

    <!-- cutaway of the channel -->
    <Transition v-bind="fx">
      <g v-if="s.cutaway && !s.compare" class="cut">
        <rect x="440" y="20" width="340" height="194" rx="12" class="card" />
        <text x="456" y="42" class="c-title">{{ tr('INSIDE THE MOSFET', 'DENTRO DEL MOSFET') }}</text>
        <CircuitPill :x="712" :y="40" :text="channelText" :tone="fill >= 0.999 ? 'green' : fill > 0.15 ? 'amber' : 'paper'" :size="10" :shadow="false" />
        <!-- terminal leads -->
        <text x="518" y="68" text-anchor="middle" class="c-term">S</text>
        <text x="610" y="68" text-anchor="middle" class="c-term">G</text>
        <text x="702" y="68" text-anchor="middle" class="c-term">D</text>
        <path d="M518 72 V98 M610 72 V80 M702 72 V98" class="c-lead" />
        <!-- body -->
        <rect x="466" y="110" width="288" height="86" rx="6" class="p-body" />
        <rect x="480" y="104" width="76" height="36" rx="12" class="n-well" />
        <rect x="664" y="104" width="76" height="36" rx="12" class="n-well" />
        <rect x="466" y="104" width="288" height="6" class="p-cover" />
        <text x="518" y="131" text-anchor="middle" class="c-n">n+</text>
        <text x="702" y="131" text-anchor="middle" class="c-n">n+</text>
        <text x="744" y="188" text-anchor="end" class="tiny">{{ tr('p-type body', 'cuerpo tipo p') }}</text>
        <!-- channel glow -->
        <rect x="556" y="110" width="108" height="16" class="chan" :style="{ opacity: fill * 0.9 }" />
        <!-- metals + oxide -->
        <rect x="494" y="96" width="48" height="14" rx="2" class="metal" />
        <rect x="678" y="96" width="48" height="14" rx="2" class="metal" />
        <rect x="550" y="98" width="120" height="12" class="oxide" />
        <text x="610" y="107" text-anchor="middle" class="ox-t">{{ tr('oxide (glass)', 'óxido (vidrio)') }}</text>
        <rect x="556" y="80" width="108" height="18" rx="2" class="metal gate" />
        <text v-for="i in plusCount" :key="i" :x="568 + (i - 1) * 12.5" y="93.5" text-anchor="middle" class="plus">+</text>
        <!-- electrons -->
        <circle v-for="(e, i) in electrons" :key="i" :cx="e.x" :cy="e.y" r="3.4" class="e" />
      </g>
    </Transition>

    <!-- MOSFET vs BJT -->
    <Transition v-bind="fx">
      <g v-if="s.compare" class="cmp">
        <rect x="440" y="20" width="340" height="194" rx="12" class="card" />
        <text x="625" y="44" text-anchor="middle" class="th">MOSFET</text>
        <text x="722" y="44" text-anchor="middle" class="th">BJT (NPN)</text>
        <line x1="452" x2="768" y1="54" y2="54" class="rule" />
        <text x="454" y="76" class="tl">{{ tr('switched by', 'se controla con') }}</text>
        <text x="625" y="76" text-anchor="middle" class="td">{{ tr('gate voltage', 'voltaje en G') }}</text>
        <text x="722" y="76" text-anchor="middle" class="td">{{ tr('base current', 'corriente en B') }}</text>
        <text x="454" y="104" class="tl">{{ tr('control I', 'I de control') }}</text>
        <text x="625" y="104" text-anchor="middle" class="td good">≈ 0 (nA)</text>
        <text x="722" y="104" text-anchor="middle" class="td">15–150 mA</text>
        <text x="454" y="132" class="tl">{{ tr('on-state', 'encendido') }}</text>
        <text x="625" y="132" text-anchor="middle" class="td">R(on) ≈ 0.03 Ω</text>
        <text x="722" y="132" text-anchor="middle" class="td">V(CE) ≈ 0.3 V</text>
        <text x="454" y="160" class="tl">{{ tr('heat @ 1.5 A', 'calor a 1.5 A') }}</text>
        <text x="625" y="160" text-anchor="middle" class="td good">≈ 0.07 W</text>
        <text x="722" y="160" text-anchor="middle" class="td">≈ 0.45 W</text>
        <text x="454" y="188" class="tl">{{ tr('good for', 'ideal para') }}</text>
        <text x="625" y="188" text-anchor="middle" class="td">{{ tr('big loads', 'cargas grandes') }}</text>
        <text x="722" y="188" text-anchor="middle" class="td">{{ tr('small, cheap', 'chico, barato') }}</text>
      </g>
    </Transition>

    <!-- Id vs Vgs -->
    <Transition v-bind="fx">
      <g v-if="s.curve" class="graph">
        <rect x="446" y="228" width="330" height="210" rx="12" class="card" />
        <line :x1="gx(PARTS[s.part].vth)" :x2="gx(PARTS[s.part].vth)" :y1="G.y" :y2="G.y + G.h" class="vth" />
        <text :x="gx(PARTS[s.part].vth) + 4" :y="G.y + 26" class="vth-t">Vth</text>
        <line :x1="G.x" :x2="G.x + G.w" :y1="gy(IMAX)" :y2="gy(IMAX)" class="cap-line" />
        <text :x="G.x + G.w" :y="gy(IMAX) - 6" text-anchor="end" class="tick">{{ tr('fully on: V/R = 1.5 A', 'encendido total: V/R = 1.5 A') }}</text>
        <path v-if="s.options" :d="curves[other]" class="ghost" />
        <path :d="curves[s.part]" class="curve" />
        <path :d="`M${G.x} ${G.y} V${G.y + G.h} H${G.x + G.w}`" class="axis" />
        <text :x="G.x - 6" :y="gy(IMAX) + 4" text-anchor="end" class="tick">1.5A</text>
        <text :x="G.x - 6" :y="G.y + G.h + 4" text-anchor="end" class="tick">0</text>
        <text :x="G.x - 6" :y="G.y - 10" class="tick">I(D)</text>
        <template v-for="v in [3.3, 5, 10]" :key="v">
          <line :x1="gx(v)" :x2="gx(v)" :y1="G.y + G.h" :y2="G.y + G.h + 5" class="axis" />
          <text :x="gx(v)" :y="G.y + G.h + 18" text-anchor="middle" class="tick">{{ v }}</text>
        </template>
        <text :x="G.x + G.w" :y="G.y + G.h + 36" text-anchor="end" class="tick">{{ tr('V(G–S) in volts →', 'V(G–S) en voltios →') }}</text>
        <circle :cx="gx(vg)" :cy="gy(id)" r="6.5" class="pt" :class="{ hot }" />
      </g>
    </Transition>

    <template v-if="s.controls || s.options" #controls>
      <template v-if="s.controls">
        <UiSlider v-model="s.vgs" :label="tr('Gate drive V(G–S)', 'Voltaje de compuerta V(G–S)')" :min="0" :max="10" :step="0.1" :format="(v) => `${v.toFixed(1)} V`" />
        <button class="btn" :class="{ primary: vg <= PARTS[s.part].vth }" @click="toggleOn">
          {{ vg > PARTS[s.part].vth + 0.5 ? tr('Switch off (0 V)', 'Apagar (0 V)') : tr('Switch on (5 V)', 'Encender (5 V)') }}
        </button>
      </template>
      <template v-if="s.options">
        <UiSegment
          v-model="s.part"
          :label="tr('Part', 'Pieza')"
          :options="[
            { value: 'logic', label: tr('Logic-level', 'Nivel lógico') },
            { value: 'standard', label: tr('Standard', 'Estándar') },
          ]"
        />
        <button class="btn" :class="{ primary: s.connected }" @click="s.connected = !s.connected">
          {{ tr('Driver pin', 'Pin del driver') }}: {{ s.connected ? tr('output', 'salida') : tr('Hi-Z (floating)', 'Hi-Z (flotante)') }}
        </button>
        <button class="btn" :class="{ primary: s.pulldown }" @click="s.pulldown = !s.pulldown">Pull-down: {{ s.pulldown ? tr('on', 'sí') : tr('off', 'no') }}</button>
        <button v-if="s.inductive" class="btn" :class="{ primary: s.diode }" @click="s.diode = !s.diode">
          {{ tr('Flyback diode', 'Diodo flyback') }}: {{ s.diode ? tr('on', 'sí') : tr('off', 'no') }}
        </button>
      </template>
    </template>
  </SceneFrame>
</template>

<style scoped>
.node {
  fill: var(--ink);
}
.d-shadow,
.m-shadow,
.f-shadow {
  fill: var(--ink);
}
.d-body {
  fill: var(--lilac);
  stroke: var(--ink);
  stroke-width: 2;
}
.d-body.hiz {
  fill: var(--paper-2);
  stroke-dasharray: 5 4;
}
.d-cap {
  font-size: 9.5px;
  font-weight: 700;
  fill: var(--muted);
  text-transform: uppercase;
}
.d-val {
  font-size: 15px;
  font-weight: 800;
  fill: var(--ink);
}
.m-body {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 2.2;
}
.blade {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.6;
}
.hub {
  fill: var(--ink);
}
.m-t {
  font-weight: 800;
  font-size: 16px;
  fill: var(--ink);
}
.diode {
  fill: var(--ink);
}
.diode-bar {
  stroke: var(--ink);
  stroke-width: 4;
  stroke-linecap: round;
}
.tiny {
  font-size: 10px;
  font-weight: 700;
  fill: var(--muted);
}
.f-body {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.2;
  transition: fill 0.3s;
}
.f-body.mid {
  fill: var(--amber-soft);
}
.f-body.on {
  fill: var(--pcb);
}
.f-body.hot {
  fill: var(--rose);
}
.f-heat {
  fill: none;
  stroke: var(--rose-ink);
  stroke-width: 3;
  stroke-dasharray: 4 6;
}
.f-gate {
  stroke: var(--ink);
  stroke-width: 4;
  stroke-linecap: round;
}
.f-chan {
  stroke: var(--ink);
  stroke-width: 5;
  stroke-linecap: round;
}
.f-lead {
  fill: none;
  stroke: var(--ink);
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.f-arrow {
  fill: var(--ink);
}
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1.5;
}
.c-title {
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  fill: var(--muted);
}
.c-term {
  font-size: 13px;
  font-weight: 800;
  fill: var(--ink);
}
.c-lead {
  stroke: var(--ink);
  stroke-width: 2.5;
  fill: none;
}
.p-body {
  fill: color-mix(in oklab, var(--rose) 75%, var(--paper-3));
  stroke: var(--ink);
  stroke-width: 1.8;
}
.p-cover {
  fill: var(--paper-3);
}
.n-well {
  fill: var(--sky);
  stroke: var(--ink);
  stroke-width: 1.6;
}
.c-n {
  font-size: 12px;
  font-weight: 800;
  fill: var(--sky-ink);
}
.chan {
  fill: var(--amber);
  transition: opacity 0.2s;
}
.metal {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 1.6;
}
.oxide {
  fill: var(--paper-2);
  stroke: var(--ink);
  stroke-width: 1.2;
}
.ox-t {
  font-size: 8.5px;
  font-weight: 700;
  fill: var(--muted);
}
.plus {
  font-size: 13px;
  font-weight: 800;
  fill: var(--rose-ink);
}
.e {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 1.2;
}
.th {
  font-size: 12px;
  font-weight: 800;
  fill: var(--ink);
}
.rule {
  stroke: var(--line);
}
.tl {
  font-size: 10.5px;
  font-weight: 700;
  fill: var(--muted);
}
.td {
  font-size: 11px;
  font-weight: 700;
  fill: var(--ink);
}
.td.good {
  fill: var(--v-high);
}
.axis {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.curve {
  fill: none;
  stroke: var(--copper);
  stroke-width: 3;
  stroke-linejoin: round;
}
.ghost {
  fill: none;
  stroke: var(--faint);
  stroke-width: 2;
  stroke-dasharray: 5 5;
}
.cap-line {
  stroke: var(--line);
  stroke-dasharray: 4 4;
}
.vth {
  stroke: var(--lilac-ink);
  stroke-dasharray: 3 4;
}
.vth-t {
  font-size: 10.5px;
  font-weight: 800;
  fill: var(--lilac-ink);
}
.pt {
  fill: var(--amber);
  stroke: var(--ink);
  stroke-width: 2;
}
.pt.hot {
  fill: var(--rose-ink);
}
.tick {
  font-size: 10.5px;
  fill: var(--muted);
}
</style>
