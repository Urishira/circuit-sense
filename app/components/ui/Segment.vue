<script setup lang="ts" generic="T extends string | number">
/** A small segmented control (radio group). */
defineProps<{ options: { value: T; label: string; color?: string }[]; label?: string }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="segment" role="radiogroup" :aria-label="label">
    <span v-if="label" class="seg-label">{{ label }}</span>
    <div class="seg-track">
      <button
        v-for="o in options"
        :key="String(o.value)"
        type="button"
        role="radio"
        :aria-checked="model === o.value"
        :class="{ on: model === o.value }"
        @click="model = o.value"
      >
        <span v-if="o.color" class="dot" :style="{ background: o.color }" />{{ o.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.segment {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.seg-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--muted);
}
.seg-track {
  display: inline-flex;
  border: 1.5px solid var(--ink);
  border-radius: 9px;
  overflow: hidden;
  background: var(--paper-2);
  box-shadow: var(--shadow-btn);
  width: fit-content;
  max-width: 100%;
  flex-wrap: wrap;
}
button {
  border: 0;
  background: transparent;
  padding: 5px 11px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.2s;
}
button + button {
  border-left: 1.5px solid var(--line);
}
button.on {
  background: var(--pcb);
}
html.dark button.on {
  color: var(--pcb-ink);
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1.5px solid var(--ink);
}
</style>
