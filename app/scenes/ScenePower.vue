<script setup lang="ts">
/**
 * Energy, power & safety.
 *  - view 'power':   source + lamp, live P = V × I, optional energy meter (time ×60)
 *  - view 'battery': a big gauge draining over an 8 s loop, mAh ÷ mA = h
 *  - view 'body':    a person touching two terminals, current on a log "effect" scale
 */
import gsap from 'gsap'

const props = defineProps<{ state?: Record<string, unknown>; step: number }>()
const fx = useSvgTransition()
const { paused } = useSim()
const { tr } = useLocale()

type View = 'power' | 'battery' | 'body'
const s = useStepState(
  props,
  { view: 'power' as View, volts: 12, ohms: 6, controls: false, energy: false, mah: 2000, ma: 200, wet: false, rules: false },
  ['volts', 'ohms', 'mah', 'ma'],
)

const sig3 = (n: number) => String(Number(n.toPrecision(3)))
const twoSig = (v: number) => {
  const p = 10 ** (Math.floor(Math.log10(v)) - 1)
  return Math.round(v / p) * p
}

/* ══════════════════════ POWER ══════════════════════ */
const LOOP = 'M120 178 V90 H420 V390 H120 Z'
const amps = computed(() => s.volts / s.ohms)
const watts = computed(() => s.volts * amps.value)
const lampGlow = computed(() => Math.min(1, Math.sqrt(watts.value / 60)))
const speed = computed(() => (s.view === 'power' ? flowSpeed(amps.value, 2) : 0))

// energy meter (1 real second = 1 simulated minute)
const TIME_SCALE = 60
const simSec = ref(0)
const joules = ref(0)
const disc = ref(0)
function resetEnergy() {
  simSec.value = 0
  joules.value = 0
}
const wh = computed(() => joules.value / 3600)
const elapsed = computed(() => {
  const t = Math.floor(simSec.value)
  if (t < 3600) return `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, '0')} s`
  return `${Math.floor(t / 3600)} h ${String(Math.floor((t % 3600) / 60)).padStart(2, '0')} min`
})
const discMark = computed(() => ({ x: 520 + Math.sin(disc.value) * 34, front: Math.cos(disc.value) > 0 }))

/* ══════════════════════ BATTERY ══════════════════════ */
const LOOP_S = 8 // seconds of animation for the full run time
const HOLD_S = 1.2
const phase = ref(0) // 0 → 1 drained
let hold = 0
const hours = computed(() => s.mah / s.ma)
const left = computed(() => 1 - phase.value)
const pct = computed(() => Math.round(left.value * 100))
function hoursText(h: number) {
  if (h < 1) return `${Math.round(h * 60)} min`
  if (h < 48) return `${sig3(h)} h`
  return `${sig3(h / 24)} ${tr('days', 'días')}`
}
const gaugeTone = computed(() => (left.value > 0.5 ? 'full' : left.value > 0.2 ? 'mid' : 'low'))
const GAUGE = { x: 86, y: 106, w: 348, h: 108 }
const CAPS = computed(() => [
  { text: tr('AA ≈ 2000 mAh', 'pila AA ≈ 2000 mAh'), v: 2000 },
  { text: tr('phone ≈ 4000 mAh', 'celular ≈ 4000 mAh'), v: 4000 },
  { text: tr('coin cell ≈ 220 mAh', 'pila de botón ≈ 220 mAh'), v: 220 },
])
const LOADS = computed(() => [
  { text: 'LED ≈ 20 mA', v: 20 },
  { text: 'Arduino ≈ 50 mA', v: 50 },
  { text: tr('small motor ≈ 500 mA', 'motor pequeño ≈ 500 mA'), v: 500 },
])
const near = (a: number, b: number) => Math.abs(a - b) / b < 0.04

/* ══════════════════════ BODY ══════════════════════ */
const skin = reactive({ r: s.wet ? 1000 : 100000 })
watch(
  () => s.wet,
  (w) => gsap.to(skin, { r: w ? 1000 : 100000, duration: 0.8, ease: 'power2.inOut', overwrite: true }),
)
const bodyI = computed(() => s.volts / skin.r)

const BANDS = computed(() => [
  { lo: 1e-4, hi: 1e-3, label: tr('not felt', 'no se siente'), fill: 'var(--pcb)' },
  { lo: 1e-3, hi: 5e-3, label: tr('tingle', 'cosquilleo'), fill: 'color-mix(in oklab, var(--pcb) 40%, var(--amber-soft))' },
  { lo: 5e-3, hi: 1e-2, label: tr('painful shock', 'descarga dolorosa'), fill: 'var(--amber-soft)' },
  { lo: 1e-2, hi: 3e-2, label: tr("can't let go", 'no puedes soltarte'), fill: 'var(--amber)' },
  { lo: 3e-2, hi: 5e-2, label: tr('breathing difficulty', 'cuesta respirar'), fill: 'color-mix(in oklab, var(--rose) 55%, var(--amber))' },
  { lo: 5e-2, hi: 1, label: tr('heart danger', 'peligro cardíaco'), fill: 'var(--rose)' },
])
const SC = { x: 494, w: 28, top: 60, bottom: 410 }
const sy = (i: number) => {
  const c = Math.max(1e-4, Math.min(1, i))
  return SC.bottom - ((Math.log10(c) + 4) / 4) * (SC.bottom - SC.top)
}
const TICKS = [
  { v: 1e-4, t: '0.1 mA' },
  { v: 1e-3, t: '1 mA' },
  { v: 1e-2, t: '10 mA' },
  { v: 1e-1, t: '100 mA' },
  { v: 1, t: '1 A' },
]
const bandIdx = computed(() => {
  const i = bodyI.value
  if (i < 1e-3) return 0
  const k = BANDS.value.findIndex((b) => i >= b.lo && i < b.hi)
  return k < 0 ? BANDS.value.length - 1 : k
})
const effect = computed(() => BANDS.value[bandIdx.value]!.label)
const ARMS = 'M240 108 L236 160 L272 212 L300 228 L328 212 L364 160 L360 108'
const bodySpeed = computed(() => (s.view === 'body' && bodyI.value > 2e-5 ? flowSpeed(bodyI.value, 0.05, 150) : 0))
const RULES = computed(() => [
  tr('Low volts: battery/USB', 'Bajo voltaje: pila/USB'),
  tr('Power off to rewire', 'Apaga antes de cambiar'),
  tr('Never short a cell', 'Nunca cortocircuites'),
  tr('Hot or smoky? Unplug', '¿Calor o humo? ¡Apaga!'),
  tr('Wear eye protection', 'Usa lentes protectores'),
])
const sourceName = computed(() =>
  s.volts >= 100 ? tr('mains!', '¡red eléctrica!') : s.volts > 24 ? tr('high voltage', 'alto voltaje') : tr('battery-level', 'nivel de batería'),
)

/* ══════════════════════ ticker ══════════════════════ */
function tick(_t: number, dt: number) {
  if (paused.value) return
  const sec = Math.min(dt, 100) / 1000
  if (s.view === 'power') {
    if (s.energy) {
      disc.value += sec * Math.min(14, 0.4 + watts.value / 8)
      simSec.value += sec * TIME_SCALE
      joules.value += watts.value * sec * TIME_SCALE
    }
  } else if (s.view === 'battery') {
    if (phase.value >= 1) {
      hold += sec
      if (hold > HOLD_S) {
        phase.value = 0
        hold = 0
      }
    } else phase.value = Math.min(1, phase.value + sec / LOOP_S)
  }
}
onMounted(() => gsap.ticker.add(tick))
onBeforeUnmount(() => gsap.ticker.remove(tick))

watch(
  () => props.state,
  () => {
    resetEnergy()
    phase.value = 0
    hold = 0
  },
)

/* ══════════════════════ metrics / controls ══════════════════════ */
const metrics = computed(() => {
  if (s.view === 'battery')
    return [
      { label: tr('Capacity', 'Capacidad'), icon: '▮', value: `${Math.round(s.mah)} mAh` },
      { label: tr('Load', 'Consumo'), icon: '↻', value: fmt(s.ma / 1000, 'A', 2) },
      { label: tr('Run time', 'Duración'), icon: '◷', value: hoursText(hours.value) },
      { label: tr('Charge left', 'Carga restante'), icon: '%', value: `${pct.value}%`, warn: left.value < 0.2 },
    ]
  if (s.view === 'body')
    return [
      { label: tr('Voltage', 'Voltaje'), icon: '⚡', value: fmt(s.volts, 'V', 3) },
      { label: tr('Skin', 'Piel'), icon: 'Ω', value: fmt(skin.r, 'Ω', 2) },
      { label: tr('Body current', 'Corriente en el cuerpo'), icon: '↻', value: fmt(bodyI.value, 'A', 2), warn: bodyI.value >= 0.01 },
      { label: tr('Effect', 'Efecto'), icon: '♥', value: effect.value, warn: bodyI.value >= 0.01 },
    ]
  const m = [
    { label: tr('Voltage', 'Voltaje'), icon: '⚡', value: fmt(s.volts, 'V', 3) },
    { label: tr('Resistance', 'Resistencia'), icon: 'Ω', value: fmt(s.ohms, 'Ω', 2) },
    { label: tr('Current', 'Corriente'), icon: '↻', value: fmt(amps.value, 'A', 3) },
    { label: tr('Power', 'Potencia'), icon: '☀', value: fmt(watts.value, 'W', 3) },
  ]
  if (s.energy) m.push({ label: tr('Energy', 'Energía'), icon: '∑', value: fmt(wh.value, 'Wh', 3) })
  return m
})

const showControls = computed(
  () => (s.view === 'power' && (s.controls || s.energy)) || s.view === 'battery' || (s.view === 'body' && s.controls),
)
const skinMode = computed({
  get: () => (s.wet ? 'wet' : 'dry'),
  set: (v: string) => (s.wet = v === 'wet'),
})
const voltsSnap = (v: number) => (v < 10 ? Math.round(v * 2) / 2 : twoSig(v))
</script>

<template>
  <SceneFrame :metrics="metrics" :flow-legend="s.view !== 'battery'" :aria-label="tr('Power, energy, battery life and electrical safety', 'Potencia, energía, duración de la batería y seguridad eléctrica')">
    <Transition v-bind="fx" mode="out-in">
      <!-- ═════════════ POWER ═════════════ -->
      <g v-if="s.view === 'power'" key="power">
        <CircuitWire :d="LOOP" />
        <CircuitFlow :d="LOOP" :speed="speed" />
        <CircuitBattery :x="120" :y="240" :volts="s.volts" />
        <CircuitBulb :x="420" :y="240" :rotate="90" :brightness="lampGlow" />
        <CircuitPill :x="318" :y="240" :text="`${tr('lamp', 'foco')} · ${fmt(s.ohms, 'Ω', 2)}`" :size="12" />
        <CircuitPill :x="270" :y="132" :text="`I = ${fmt(amps, 'A', 3)}`" tone="amber" :size="12" />

        <!-- live formula -->
        <rect x="460" y="30" width="320" height="180" rx="14" class="card" />
        <text x="480" y="58" class="eyebrow-t">{{ tr('POWER', 'POTENCIA') }}</text>
        <text x="760" y="58" text-anchor="end" class="rule-t">P = V × I</text>
        <text x="480" y="104" class="big-t">{{ fmt(s.volts, 'V', 3) }} × {{ fmt(amps, 'A', 3) }}</text>
        <text x="480" y="150" class="huge-t">= {{ fmt(watts, 'W', 3) }}</text>
        <text x="480" y="178" class="small-t">I = V ÷ R = {{ fmt(s.volts, 'V', 3) }} ÷ {{ fmt(s.ohms, 'Ω', 2) }} = {{ fmt(amps, 'A', 3) }}</text>
        <text x="480" y="198" class="small-t">{{
          tr(`each second ${fmt(watts, 'J', 3)} become light + heat`, `cada segundo ${fmt(watts, 'J', 3)} se hacen luz + calor`)
        }}</text>

        <!-- energy meter -->
        <Transition v-bind="fx">
          <g v-if="s.energy">
            <rect x="460" y="230" width="320" height="200" rx="14" class="card" />
            <text x="480" y="256" class="eyebrow-t">{{ tr('ENERGY METER', 'MEDIDOR DE ENERGÍA') }}</text>
            <text x="760" y="256" text-anchor="end" class="rule-t">{{ tr('time × 60', 'tiempo × 60') }}</text>
            <rect x="478" y="300" width="84" height="56" rx="8" class="window" />
            <ellipse cx="520" cy="328" rx="34" ry="9" class="disc" />
            <rect v-if="discMark.front" :x="discMark.x - 3" y="320" width="6" height="16" rx="2" class="disc-mark" />
            <text x="520" y="372" text-anchor="middle" class="tiny-t">{{ tr('spins with power', 'gira con potencia') }}</text>
            <g class="rows">
              <text x="584" y="300" class="row-l">{{ tr('time', 'tiempo') }}</text>
              <text x="760" y="300" text-anchor="end" class="row-v">{{ elapsed }}</text>
              <text x="584" y="334" class="row-l">{{ tr('joules', 'julios') }}</text>
              <text x="760" y="334" text-anchor="end" class="row-v">{{ fmt(joules, 'J', 3) }}</text>
              <text x="584" y="368" class="row-l">{{ tr('watt-hours', 'vatios-hora') }}</text>
              <text x="760" y="368" text-anchor="end" class="row-v accent">{{ fmt(wh, 'Wh', 3) }}</text>
            </g>
            <text x="480" y="410" class="small-t">
              E = P × t = {{ fmt(watts, 'W', 3) }} × {{ sig3(simSec / 3600) }} h = {{ fmt(wh, 'Wh', 3) }}
            </text>
          </g>
        </Transition>
      </g>

      <!-- ═════════════ BATTERY ═════════════ -->
      <g v-else-if="s.view === 'battery'" key="battery">
        <rect x="74" y="94" width="380" height="140" rx="22" class="shadow" />
        <rect x="450" y="132" width="24" height="56" rx="6" class="nub" />
        <rect x="70" y="90" width="380" height="140" rx="22" class="cell" />
        <rect :x="GAUGE.x" :y="GAUGE.y" :width="GAUGE.w" :height="GAUGE.h" rx="12" class="well" />
        <rect
          :x="GAUGE.x"
          :y="GAUGE.y"
          :width="Math.max(0, GAUGE.w * left)"
          :height="GAUGE.h"
          rx="12"
          class="charge"
          :class="gaugeTone"
        />
        <line
          v-for="q in [0.25, 0.5, 0.75]"
          :key="q"
          :x1="GAUGE.x + GAUGE.w * q"
          :x2="GAUGE.x + GAUGE.w * q"
          :y1="GAUGE.y + 8"
          :y2="GAUGE.y + GAUGE.h - 8"
          class="quarter"
        />
        <text x="260" y="174" text-anchor="middle" class="pct-t">{{ pct }}%</text>
        <text x="260" y="262" text-anchor="middle" class="small-t">
          {{
            tr(`${hoursText(hours * phase)} of ${hoursText(hours)} (8 s here)`, `${hoursText(hours * phase)} de ${hoursText(hours)} (aquí, 8 s)`)
          }}
        </text>

        <rect x="70" y="284" width="404" height="140" rx="14" class="card" />
        <text x="88" y="312" class="eyebrow-t">{{ tr('RUN TIME', 'DURACIÓN') }}</text>
        <text x="456" y="312" text-anchor="end" class="rule-t">{{ tr('capacity ÷ load', 'capacidad ÷ consumo') }}</text>
        <text x="88" y="360" class="mid-t">{{ Math.round(s.mah) }} mAh ÷ {{ sig3(s.ma) }} mA = {{ sig3(hours) }} h</text>
        <text x="88" y="398" class="accent-t">≈ {{ hoursText(hours) }}</text>
        <text x="456" y="398" text-anchor="end" class="tiny-t">{{ tr('best case', 'en el mejor caso') }}</text>

        <text x="520" y="100" class="eyebrow-t">{{ tr('TYPICAL CAPACITY', 'CAPACIDAD TÍPICA') }}</text>
        <g v-for="(c, i) in CAPS" :key="c.text" class="clickable" @click="s.mah = c.v">
          <CircuitPill :x="640" :y="136 + i * 40" :text="c.text" :size="12" :tone="near(s.mah, c.v) ? 'amber' : 'paper'" />
        </g>
        <text x="520" y="280" class="eyebrow-t">{{ tr('TYPICAL LOAD', 'CONSUMO TÍPICO') }}</text>
        <g v-for="(l, i) in LOADS" :key="l.text" class="clickable" @click="s.ma = l.v">
          <CircuitPill :x="640" :y="316 + i * 40" :text="l.text" :size="12" :tone="near(s.ma, l.v) ? 'sky' : 'paper'" />
        </g>
        <text x="760" y="440" text-anchor="end" class="tiny-t">{{ tr('click a label to try it', 'haz clic en una etiqueta para probarla') }}</text>
      </g>

      <!-- ═════════════ BODY ═════════════ -->
      <g v-else key="body">
        <!-- source -->
        <rect x="203" y="28" width="200" height="56" rx="10" class="shadow" />
        <rect x="200" y="24" width="200" height="56" rx="10" class="source" :class="{ hot: s.volts >= 50 }" />
        <text x="300" y="54" text-anchor="middle" class="src-t">{{ fmt(s.volts, 'V', 3) }}</text>
        <text x="300" y="72" text-anchor="middle" class="tiny-t">{{ sourceName }}</text>
        <text x="222" y="72" text-anchor="middle" class="sign-t">+</text>
        <text x="378" y="72" text-anchor="middle" class="sign-t">−</text>
        <rect x="231" y="80" width="18" height="22" rx="3" class="post" />
        <rect x="351" y="80" width="18" height="22" rx="3" class="post" />

        <!-- person -->
        <g class="person" :class="{ jolt: bodyI >= 0.01 }">
          <path d="M284 290 L278 384 M316 290 L322 384" class="limb-o" />
          <path d="M284 290 L278 384 M316 290 L322 384" class="limb-i" />
          <path d="M240 108 L236 160 L272 212 M360 108 L364 160 L328 212" class="limb-o" />
          <path d="M240 108 L236 160 L272 212 M360 108 L364 160 L328 212" class="limb-i" />
          <rect x="264" y="196" width="72" height="106" rx="26" class="skin" />
          <rect x="293" y="178" width="14" height="22" class="skin no-stroke" />
          <circle cx="300" cy="160" r="22" class="skin" />
          <circle cx="292" cy="156" r="2.4" class="face" />
          <circle cx="308" cy="156" r="2.4" class="face" />
          <path v-if="bodyI < 0.005" d="M292 166 Q300 172 308 166" class="mouth" />
          <ellipse v-else cx="300" cy="169" rx="4" ry="5" class="face" />
          <circle cx="240" cy="108" r="10" class="skin" />
          <circle cx="360" cy="108" r="10" class="skin" />
          <CircuitFlow :d="ARMS" :speed="bodySpeed" :spacing="18" :r="3.8" :visible="bodySpeed !== 0" />
          <g transform="translate(300 240)">
            <g class="heart" :class="{ danger: bodyI >= 0.05 }">
              <path d="M0 4 C-8 -5 -15 2 -9 9 L0 17 L9 9 C15 2 8 -5 0 4 Z" />
            </g>
          </g>
        </g>
        <g v-if="s.wet" class="drops">
          <path d="M224 118 q-5 8 0 11 q5 -3 0 -11 Z" />
          <path d="M376 118 q-5 8 0 11 q5 -3 0 -11 Z" />
          <path d="M258 140 q-4 6 0 9 q4 -3 0 -9 Z" />
          <path d="M342 140 q-4 6 0 9 q4 -3 0 -9 Z" />
        </g>
        <g v-if="bodyI >= 0.001" class="sparks">
          <path d="M222 96 l6 4 -5 3 7 4" />
          <path d="M378 96 l-6 4 5 3 -7 4" />
        </g>
        <CircuitPill :x="300" :y="424" :text="`${tr('skin', 'piel')} ≈ ${fmt(skin.r, 'Ω', 2)} · ${s.wet ? tr('wet', 'mojada') : tr('dry', 'seca')}`" :tone="s.wet ? 'sky' : 'paper'" :size="12" />

        <!-- formula / rules (left column) -->
        <Transition v-bind="fx" mode="out-in">
          <g v-if="!s.rules" key="calc">
            <text x="24" y="116" class="eyebrow-t">{{ tr('HAND TO HAND', 'DE MANO A MANO') }}</text>
            <text x="24" y="150" class="rule-t big">I = V ÷ R</text>
            <text x="24" y="178" class="calc-t">= {{ fmt(s.volts, 'V', 3) }} ÷ {{ fmt(skin.r, 'Ω', 2) }}</text>
            <text x="24" y="214" class="mid-t">= {{ fmt(bodyI, 'A', 2) }}</text>
            <text x="24" y="244" class="effect-t" :class="{ bad: bodyI >= 0.01 }">→ {{ effect }}</text>
          </g>
          <g v-else key="rules">
            <rect x="20" y="120" width="198" height="214" rx="12" class="card" />
            <text x="34" y="146" class="eyebrow-t">{{ tr('BENCH RULES', 'REGLAS DEL TALLER') }}</text>
            <g v-for="(r, i) in RULES" :key="r" :transform="`translate(34 ${176 + i * 32})`">
              <rect x="0" y="-10" width="13" height="13" rx="3" class="check-box" />
              <path d="M2.5 -3.5 L5.5 0 L11 -7.5" class="check" />
              <text x="20" y="1" class="rule-item">{{ r }}</text>
            </g>
          </g>
        </Transition>

        <!-- effect scale -->
        <text :x="SC.x" y="42" class="eyebrow-t">{{ tr('EFFECT ON THE BODY', 'EFECTO EN EL CUERPO') }}</text>
        <rect
          v-for="b in BANDS"
          :key="b.label"
          :x="SC.x"
          :y="sy(b.hi)"
          :width="SC.w"
          :height="sy(b.lo) - sy(b.hi)"
          :style="{ fill: b.fill }"
          class="band"
        />
        <rect :x="SC.x" :y="SC.top" :width="SC.w" :height="SC.bottom - SC.top" rx="3" class="band-frame" />
        <g v-for="t in TICKS" :key="t.t">
          <line :x1="SC.x - 6" :x2="SC.x" :y1="sy(t.v)" :y2="sy(t.v)" class="tick-l" />
          <text :x="SC.x - 10" :y="sy(t.v) + 4" text-anchor="end" class="tick-t">{{ t.t }}</text>
        </g>
        <g v-for="(b, i) in BANDS" :key="'l' + b.label">
          <rect
            v-if="i === bandIdx"
            :x="SC.x + SC.w + 6"
            :y="(sy(b.lo) + sy(b.hi)) / 2 - 10"
            :width="b.label.length * 6.8 + 14"
            height="20"
            rx="10"
            class="band-hl"
          />
          <text
            :x="SC.x + SC.w + 13"
            :y="(sy(b.lo) + sy(b.hi)) / 2 + 4"
            class="band-t"
            :class="{ on: i === bandIdx }"
          >{{ b.label }}</text>
        </g>
        <g class="marker">
          <line :x1="SC.x - 4" :x2="SC.x + SC.w + 4" :y1="sy(bodyI)" :y2="sy(bodyI)" />
          <circle :cx="SC.x + SC.w / 2" :cy="sy(bodyI)" r="6" />
        </g>
      </g>
    </Transition>

    <template v-if="showControls" #controls>
      <template v-if="s.view === 'power'">
        <UiSlider v-model="s.volts" :label="tr('Voltage', 'Voltaje')" :min="1" :max="24" :step="0.5" :format="(v) => fmt(v, 'V', 3)" />
        <UiSlider v-model="s.ohms" :label="tr('Lamp resistance', 'Resistencia del foco')" :min="2" :max="200" log :snap="twoSig" :format="(v) => fmt(v, 'Ω', 2)" />
        <button v-if="s.energy" class="btn" @click="resetEnergy">{{ tr('Reset meter', 'Reiniciar medidor') }}</button>
      </template>
      <template v-else-if="s.view === 'battery'">
        <UiSlider v-model="s.mah" :label="tr('Capacity', 'Capacidad')" :min="200" :max="5000" :step="50" :format="(v) => `${Math.round(v)} mAh`" />
        <UiSlider v-model="s.ma" :label="tr('Load', 'Consumo')" :min="5" :max="1000" log :snap="twoSig" :format="(v) => `${sig3(v)} mA`" />
      </template>
      <template v-else>
        <UiSlider v-model="s.volts" :label="tr('Voltage', 'Voltaje')" :min="1.5" :max="230" log :snap="voltsSnap" :format="(v) => fmt(v, 'V', 3)" />
        <UiSegment
          v-model="skinMode"
          :label="tr('Skin', 'Piel')"
          :options="[
            { value: 'dry', label: tr('dry ≈ 100 kΩ', 'seca ≈ 100 kΩ') },
            { value: 'wet', label: tr('wet ≈ 1 kΩ', 'mojada ≈ 1 kΩ'), color: 'var(--sky)' },
          ]"
        />
        <button class="btn" @click="s.volts = 9">9 V</button>
        <button class="btn" @click="s.volts = 230">230 V</button>
      </template>
    </template>
  </SceneFrame>
</template>

<style scoped>
.card {
  fill: var(--paper-3);
  stroke: var(--line);
  stroke-width: 1.5;
}
.shadow {
  fill: var(--ink);
}
.eyebrow-t {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  fill: var(--muted);
}
.rule-t {
  font-size: 12px;
  font-weight: 800;
  fill: var(--copper);
}
.rule-t.big {
  font-size: 15px;
}
.big-t {
  font-size: 26px;
  font-weight: 800;
  fill: var(--ink);
}
.huge-t {
  font-size: 38px;
  font-weight: 800;
  fill: var(--copper);
}
.mid-t {
  font-size: 22px;
  font-weight: 800;
  fill: var(--ink);
}
.calc-t {
  font-size: 14px;
  font-weight: 700;
  fill: var(--ink);
}
.small-t {
  font-size: 11.5px;
  fill: var(--muted);
}
.tiny-t {
  font-size: 10px;
  fill: var(--muted);
}
.accent-t {
  font-size: 14px;
  font-weight: 800;
  fill: var(--copper);
}

/* energy meter */
.window {
  fill: var(--paper-2);
  stroke: var(--ink);
  stroke-width: 1.8;
}
.disc {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 1.8;
}
.disc-mark {
  fill: var(--rose-ink);
}
.row-l {
  font-size: 11px;
  fill: var(--muted);
}
.row-v {
  font-size: 16px;
  font-weight: 800;
  fill: var(--ink);
  font-variant-numeric: tabular-nums;
}
.row-v.accent {
  fill: var(--copper);
}

/* battery gauge */
.cell {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.5;
}
.nub {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.well {
  fill: var(--paper-2);
  stroke: var(--line);
  stroke-width: 1.5;
}
.charge {
  transition: fill 0.4s;
}
.charge.full {
  fill: var(--v-high);
}
.charge.mid {
  fill: var(--amber);
}
.charge.low {
  fill: var(--rose-ink);
}
.quarter {
  stroke: var(--paper-3);
  stroke-width: 2;
  stroke-dasharray: 4 5;
  opacity: 0.7;
}
.pct-t {
  font-size: 38px;
  font-weight: 800;
  fill: var(--ink);
  paint-order: stroke;
  stroke: var(--paper-3);
  stroke-width: 5px;
  stroke-linejoin: round;
}

/* body */
.source {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.2;
  transition: fill 0.3s;
}
.source.hot {
  fill: var(--rose);
}
.src-t {
  font-size: 22px;
  font-weight: 800;
  fill: var(--ink);
}
.sign-t {
  font-size: 15px;
  font-weight: 800;
  fill: var(--ink);
}
.post {
  fill: #b9b1a5;
  stroke: var(--ink);
  stroke-width: 2;
}
.limb-o {
  fill: none;
  stroke: var(--ink);
  stroke-width: 20;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.limb-i {
  fill: none;
  stroke: var(--copper-soft);
  stroke-width: 15;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.skin {
  fill: var(--copper-soft);
  stroke: var(--ink);
  stroke-width: 2.5;
}
.skin.no-stroke {
  stroke: none;
}
.face {
  fill: var(--ink);
}
.mouth {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linecap: round;
}
.heart path {
  fill: var(--rose);
  stroke: var(--rose-ink);
  stroke-width: 1.6;
}
.heart {
  transform-box: fill-box;
  transform-origin: center;
  animation: beat 1s ease-in-out infinite;
}
.heart.danger {
  animation: flutter 0.18s linear infinite;
}
.heart.danger path {
  fill: var(--rose-ink);
}
.person.jolt {
  animation: jolt 0.12s linear infinite;
}
.drops path {
  fill: #6fb3e8;
  stroke: var(--ink);
  stroke-width: 1;
}
.sparks path {
  fill: none;
  stroke: var(--amber);
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  animation: flicker 0.25s steps(2) infinite;
}
@keyframes beat {
  0%,
  100% {
    transform: scale(1);
  }
  15% {
    transform: scale(1.18);
  }
  30% {
    transform: scale(1);
  }
}
@keyframes flutter {
  0% {
    transform: translate(0, 0) scale(1.05);
  }
  50% {
    transform: translate(1px, -1px) scale(0.95);
  }
  100% {
    transform: translate(0, 0) scale(1.05);
  }
}
@keyframes jolt {
  0%,
  100% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(-1.5px, 1px);
  }
  75% {
    transform: translate(1.5px, -1px);
  }
}
@keyframes flicker {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0.2;
  }
}
.effect-t {
  font-size: 12px;
  font-weight: 800;
  fill: var(--pcb-ink);
}
.effect-t.bad {
  fill: var(--rose-ink);
}
.check-box {
  fill: var(--pcb);
  stroke: var(--ink);
  stroke-width: 1.4;
}
.check {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.rule-item {
  font-size: 11px;
  font-weight: 700;
  fill: var(--ink);
}

/* effect scale */
.band {
  stroke: none;
}
.band-frame {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
}
.tick-l {
  stroke: var(--ink);
  stroke-width: 1.5;
}
.tick-t {
  font-size: 10.5px;
  fill: var(--muted);
}
.band-t {
  font-size: 11px;
  fill: var(--muted);
}
.band-t.on {
  font-weight: 800;
  fill: var(--ink);
}
.band-hl {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 1.4;
}
.marker line {
  stroke: var(--ink);
  stroke-width: 3;
  stroke-linecap: round;
}
.marker circle {
  fill: var(--paper-3);
  stroke: var(--ink);
  stroke-width: 2.2;
}
</style>
