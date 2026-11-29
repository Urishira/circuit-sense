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
  padding: 18px 22px;
}
ul {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
li {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  font-size: 14px;
  color: var(--muted);
  transition: color 0.3s;
}
li.done {
  color: var(--ink);
}
.box {
  display: grid;
  place-items: center;
  flex: none;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border-radius: 7px;
  border: 1.5px solid var(--line);
  color: var(--accent-ink);
  transition: background 0.3s, border-color 0.3s, box-shadow 0.3s;
}
.done .box {
  background: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 0 12px -2px var(--accent-glow);
}
</style>
