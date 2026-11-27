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
  gap: 4px;
  min-width: 180px;
  flex: 1;
}
label {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  gap: 8px;
}
.name {
  color: var(--muted);
  font-weight: 700;
}
.val {
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 22px;
  background: transparent;
  cursor: pointer;
}
input[type='range']::-webkit-slider-runnable-track {
  height: 8px;
  border-radius: 99px;
  border: 1.5px solid var(--ink);
  background: linear-gradient(90deg, var(--amber) var(--fill), var(--paper-2) var(--fill));
}
input[type='range']::-moz-range-track {
  height: 8px;
  border-radius: 99px;
  border: 1.5px solid var(--ink);
  background: linear-gradient(90deg, var(--amber) var(--fill), var(--paper-2) var(--fill));
}
input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  margin-top: -7.5px;
  border-radius: 6px;
  border: 1.5px solid var(--ink);
  background: var(--paper-3);
  box-shadow: 1.5px 2px 0 var(--ink);
  transition: transform 0.15s;
}
input[type='range']::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 6px;
  border: 1.5px solid var(--ink);
  background: var(--paper-3);
  box-shadow: 1.5px 2px 0 var(--ink);
}
input[type='range']:active::-webkit-slider-thumb {
  transform: scale(1.15);
}
input[type='range']:focus-visible {
  outline: 2px solid var(--copper);
  outline-offset: 2px;
  border-radius: 6px;
}
</style>
