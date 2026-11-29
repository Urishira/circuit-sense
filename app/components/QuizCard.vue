<script setup lang="ts">
import gsap from 'gsap'
import type { Quiz } from '~/data/lessons'

const props = defineProps<{ quiz: Quiz }>()
const { t } = useLocale()
const picked = ref<number | null>(null)
const optionEls = ref<HTMLElement[]>([])
const correct = computed(() => picked.value === props.quiz.answer)

function pick(i: number) {
  if (picked.value !== null && correct.value) return
  picked.value = i
  const el = optionEls.value[i]
  if (!el) return
  if (i === props.quiz.answer) {
    gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
  } else {
    gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.2, 0.25)' })
  }
}
</script>

<template>
  <section class="quiz">
    <span class="eyebrow">{{ t('quiz.title') }}</span>
    <p class="q">{{ quiz.q }}</p>
    <div class="options">
      <button
        v-for="(o, i) in quiz.options"
        :key="o"
        :ref="(el) => (optionEls[i] = el as HTMLElement)"
        class="opt"
        :class="{ right: picked !== null && i === quiz.answer && correct, wrong: picked === i && !correct }"
        @click="pick(i)"
      >
        <span class="letter">{{ 'ABCD'[i] }}</span>{{ o }}
      </button>
    </div>
    <p v-if="picked !== null" class="why" :class="{ ok: correct }">
      <b>{{ correct ? t('quiz.right') : t('quiz.wrong') }}</b>
      <template v-if="correct"> {{ quiz.why }}</template>
    </p>
  </section>
</template>

<style scoped>
.quiz {
  margin-top: 18px;
  padding: 14px;
  border: 1.5px dashed var(--line);
  border-radius: var(--r);
  background: var(--paper-2);
}
.q {
  font-weight: 700;
  margin: 6px 0 10px;
}
.options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 8px;
}
.opt {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 8px 10px;
  border: 1.5px solid var(--line);
  border-radius: 8px;
  background: var(--paper-3);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.opt:hover {
  border-color: var(--ink);
}
.letter {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1.5px solid var(--ink);
  font-size: 11px;
  font-weight: 800;
}
.opt.right {
  background: var(--pcb);
  border-color: var(--ink);
}
.opt.wrong {
  background: var(--rose);
  border-color: var(--rose-ink);
}
.why {
  margin: 10px 0 0;
  font-size: 13.5px;
  color: var(--rose-ink);
}
.why.ok {
  color: var(--ink);
}
</style>
