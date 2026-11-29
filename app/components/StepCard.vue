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
  padding: 18px 20px 20px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.tag {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 3px 10px;
  border-radius: 99px;
  border: 1.5px solid var(--ink);
}
h2 {
  font-size: 22px;
  margin: 10px 0 10px;
}
.body {
  font-size: 14.5px;
  line-height: 1.75;
}
.body :deep(ul) {
  padding-left: 1.2em;
  margin: 0;
}
.body :deep(li) {
  margin: 4px 0;
}
.body :deep(.formula) {
  margin: 2px 0;
}
.tip {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: var(--r);
  border: 1.5px solid var(--pcb-ink);
  background: var(--pcb-soft);
}
.tip.warn,
.tip.myth {
  border-color: var(--rose-ink);
  background: color-mix(in oklab, var(--rose) 45%, var(--paper-3));
}
.tip-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border: 1.5px solid var(--ink);
  border-radius: 8px;
  background: var(--paper-3);
  font-size: 15px;
}
.tip-title {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.tip p {
  margin: 2px 0 0;
  font-size: 13.5px;
}
.changes {
  margin-top: 16px;
}
.changes ul {
  list-style: none;
  padding: 0;
  margin: 6px 0 0;
}
.changes li {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 13px;
  margin: 4px 0;
}
.plus {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: var(--pcb);
  color: var(--pcb-ink);
  font-weight: 800;
  font-size: 12px;
}
</style>
