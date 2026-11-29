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
/* iOS-style segmented control */
.segment {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.seg-label {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}
.seg-track {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
  width: fit-content;
  max-width: 100%;
  padding: 3px;
  border: 1px solid var(--line-soft);
  border-radius: 999px;
  background: color-mix(in oklab, var(--ink) 6%, var(--paper-2));
}
html.dark .seg-track {
  background: #0f1012;
  border-color: #2a2d32;
}
button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  transition: background 0.3s var(--ease-out), color 0.25s, box-shadow 0.3s, transform 0.35s var(--ease-spring);
}
button:hover {
  color: var(--ink);
}
button:active {
  transform: scale(0.95);
}
button.on {
  background: var(--paper-3);
  color: var(--ink);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.5) inset, 0 2px 8px -3px rgba(0, 0, 0, 0.35);
}
html.dark button.on {
  background: #2a2d33;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.08) inset, 0 2px 8px -3px rgba(0, 0, 0, 0.8);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px color-mix(in oklab, var(--ink) 15%, transparent);
}
</style>
