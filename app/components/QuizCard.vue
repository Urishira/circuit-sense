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
  padding: 18px;
  border-radius: 18px;
  background: var(--paper-2);
  border: 1px solid var(--line-soft);
}
html.dark .quiz {
  background: #1a1c20;
  border-color: #2a2d32;
}
.q {
  margin: 8px 0 12px;
  font-weight: 650;
  font-size: 15px;
}
.options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.opt {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 11px 14px;
  text-align: left;
  font-size: 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--paper-3);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, transform 0.35s var(--ease-spring);
}
html.dark .opt {
  background: #202227;
  border-color: #30333a;
}
.opt:hover {
  border-color: var(--ink);
}
.opt:active {
  transform: scale(0.985);
}
.letter {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 700;
  background: var(--paper-2);
  border: 1px solid var(--line);
}
.opt.right {
  border-color: var(--accent);
  background: var(--accent-soft);
  box-shadow: 0 0 22px -8px var(--accent-glow);
}
.opt.right .letter {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}
.opt.wrong {
  border-color: var(--rose-ink);
  background: var(--rose);
}
.why {
  margin: 12px 0 0;
  font-size: 14px;
  color: var(--muted);
}
.why.ok {
  color: var(--ink);
}
</style>
