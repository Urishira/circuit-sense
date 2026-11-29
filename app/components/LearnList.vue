<script setup lang="ts">
import gsap from 'gsap'

const props = defineProps<{ items: { text: string; at: number }[]; current: number }>()
const boxes = ref<HTMLElement[]>([])
const { t } = useLocale()

watch(
  () => props.current,
  (now, before) => {
    props.items.forEach((it, i) => {
      if (it.at <= now && it.at > (before ?? -1) && boxes.value[i]) {
        gsap.fromTo(boxes.value[i]!, { scale: 0.4, rotate: -20 }, { scale: 1, rotate: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      }
    })
  },
)
</script>

<template>
  <section class="learn panel">
    <span class="eyebrow">{{ t('learn.title') }}</span>
    <ul>
      <li v-for="(it, i) in items" :key="i" :class="{ done: it.at <= current }">
        <span :ref="(el) => (boxes[i] = el as HTMLElement)" class="box" aria-hidden="true">
          <svg v-if="it.at <= current" viewBox="0 0 16 16" width="12" height="12"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
        {{ it.text }}
      </li>
    </ul>
  </section>
</template>

<style scoped>
.learn {
  padding: 14px 18px;
}
ul {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
}
li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--muted);
  margin: 6px 0;
}
li.done {
  color: var(--ink);
}
.box {
  display: grid;
  place-items: center;
  flex: none;
  width: 18px;
  height: 18px;
  border: 1.5px solid var(--line);
  border-radius: 4px;
  background: var(--paper-3);
}
.done .box {
  background: var(--pcb);
  border-color: var(--ink);
  color: var(--ink);
}
</style>
