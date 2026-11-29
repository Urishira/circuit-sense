<script setup lang="ts">
/**
 * Labelled range slider. With `log`, the track is logarithmic (great for resistances:
 * 10 Ω … 100 kΩ get equal room). `format` renders the live value.
 */
const props = withDefaults(
  defineProps<{
    label: string
    min: number
    max: number
    step?: number
    log?: boolean
    format?: (v: number) => string
    snap?: (v: number) => number
  }>(),
  { step: 1, log: false },
)
const model = defineModel<number>({ required: true })
const id = useId()

const pos = computed({
  get() {
    if (!props.log) return model.value
    const lo = Math.log10(props.min)
    const hi = Math.log10(props.max)
    return ((Math.log10(Math.max(props.min, model.value)) - lo) / (hi - lo)) * 1000
  },
  set(v: number) {
    let out = v
    if (props.log) {
      const lo = Math.log10(props.min)
      const hi = Math.log10(props.max)
      out = 10 ** (lo + (v / 1000) * (hi - lo))
    }
    model.value = props.snap ? props.snap(out) : out
  },
})

const fill = computed(() => {
  const p = props.log ? pos.value / 1000 : (model.value - props.min) / (props.max - props.min)
  return `${Math.max(0, Math.min(1, p)) * 100}%`
})
</script>

<template>
  <div class="slider">
    <label :for="id">
      <span class="name">{{ label }}</span>
      <output :for="id" class="val">{{ format ? format(model) : model }}</output>
    </label>
    <input
      :id="id"
      v-model.number="pos"
      type="range"
      :min="log ? 0 : min"
      :max="log ? 1000 : max"
      :step="log ? 1 : step"
      :style="{ '--fill': fill }"
    />
  </div>
</template>

<style scoped>
.slider {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 180px;
  flex: 1;
}
label {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.name {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}
.val {
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 26px;
  background: transparent;
  cursor: pointer;
}
input[type='range']::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--accent) var(--fill), color-mix(in oklab, var(--ink) 14%, transparent) var(--fill));
}
input[type='range']::-moz-range-track {
  height: 6px;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--accent) var(--fill), color-mix(in oklab, var(--ink) 14%, transparent) var(--fill));
}
input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  margin-top: -9px;
  border-radius: 50%;
  border: 0;
  background: #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.06), 0 3px 8px rgba(0, 0, 0, 0.3);
  transition: transform 0.3s var(--ease-spring), box-shadow 0.3s;
}
input[type='range']::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 0;
  background: #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.06), 0 3px 8px rgba(0, 0, 0, 0.3);
}
input[type='range']:hover::-webkit-slider-thumb {
  box-shadow: 0 0 0 6px color-mix(in oklab, var(--accent) 22%, transparent), 0 3px 8px rgba(0, 0, 0, 0.3);
}
input[type='range']:active::-webkit-slider-thumb {
  transform: scale(1.12);
}
input[type='range']:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 8px;
}
</style>
