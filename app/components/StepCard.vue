<script setup lang="ts">
import gsap from 'gsap'
import { tagStyles, type Step } from '~/data/lessons'

const props = defineProps<{ step: Step; index: number; total: number }>()
const card = ref<HTMLElement | null>(null)

watch(
  () => props.index,
  async (now, before) => {
    await nextTick()
    if (!card.value) return
    const dir = now > (before ?? 0) ? 1 : -1
    gsap.fromTo(
      card.value.querySelectorAll('.anim'),
      { opacity: 0, x: 18 * dir },
      { opacity: 1, x: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out' },
    )
  },
)

const { t } = useLocale()
const tag = computed(() => ({ ...tagStyles[props.step.tag], label: t(`tag.${props.step.tag}`) }))
const tipTitle = computed(() => ({ know: t('tip.know'), warn: t('tip.warn'), myth: t('tip.myth') }))
const tipIcon = { know: '💡', warn: '⚠️', myth: '🔎' }
</script>

<template>
  <article ref="card" class="step-card panel">
    <header class="anim">
      <span class="eyebrow">{{ t('step.count', { n: index + 1, total }) }}</span>
      <span class="tag" :style="{ background: tag.bg, color: tag.fg }">{{ tag.label }}</span>
    </header>
    <h2 class="anim">{{ step.title }}</h2>
    <!-- eslint-disable-next-line vue/no-v-html : lesson copy is authored in-repo -->
    <div class="body anim" v-html="step.body" />

    <aside v-if="step.tip" class="tip anim" :class="step.tip.kind">
      <span class="tip-icon" aria-hidden="true">{{ tipIcon[step.tip.kind] }}</span>
      <div>
        <span class="tip-title">{{ tipTitle[step.tip.kind] }}</span>
        <p>{{ step.tip.text }}</p>
      </div>
    </aside>

    <div v-if="step.changes?.length" class="changes anim">
      <span class="eyebrow">{{ t('step.changed') }}</span>
      <ul>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <li v-for="c in step.changes" :key="c"><span class="plus">+</span><span v-html="c.replace(/^\+ /, '')" /></li>
      </ul>
    </div>

    <QuizCard v-if="step.quiz" :key="index" class="anim" :quiz="step.quiz" />
  </article>
</template>

<style scoped>
.step-card {
  padding: 24px 24px 22px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.tag {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.35em 0.85em;
  border-radius: 999px;
}
h2 {
  font-family: var(--display);
  font-weight: 500;
  font-size: clamp(20px, 1.9vw, 26px);
  line-height: 1.15;
  margin-bottom: 14px;
}
.body {
  font-size: 15.5px;
  line-height: 1.65;
  color: var(--ink);
}
.body :deep(p) {
  margin: 0 0 0.85em;
}
.body :deep(ul) {
  padding-left: 1.1em;
  margin: 0.4em 0 0.9em;
}
.body :deep(li) {
  margin: 0.3em 0;
}
.body :deep(li)::marker {
  color: var(--accent);
}
.body :deep(.formula) {
  margin: 0 0.1em;
}
.tip {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 16px;
  background: var(--paper-2);
  border: 1px solid var(--line-soft);
  position: relative;
  overflow: hidden;
}
.tip::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--pcb-ink);
}
.tip.warn::before,
.tip.myth::before {
  background: var(--accent);
}
html.dark .tip {
  background: #1c1e22;
  border-color: #2a2d32;
}
.tip-icon {
  font-size: 18px;
  line-height: 1.3;
}
.tip-title {
  display: block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 3px;
}
.tip p {
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
}
.changes {
  margin-top: 16px;
}
.changes ul {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.changes li {
  display: flex;
  gap: 10px;
  align-items: baseline;
  font-size: 14px;
}
.plus {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 18px;
  height: 18px;
  border-radius: 6px;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 800;
  color: var(--accent-ink);
  background: var(--accent);
}
</style>
