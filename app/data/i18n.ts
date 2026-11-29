/**
 * Course translations. English is the source (lessons.ts + more/*.ts). Each other language is a
 * text-only overlay per lesson: same steps in the same order, no `state`, no quiz `answer` index.
 * Spanish overlays live in ./es/<slug>.ts and are picked up automatically.
 */
import type { Chapter, Lesson, Step } from './lessons'
import type { Locale } from '~/composables/useLocale'

export interface StepText {
  short: string
  title: string
  body: string
  /** text only; the tip kind comes from the English step */
  tip?: string
  changes?: string[]
  /** options must stay in the same order, so the English `answer` index still points at the right one */
  quiz?: { q: string; options: string[]; why: string }
}

export interface LessonText {
  title: string
  summary: string
  /** same order as the English `learn` list */
  learn: string[]
  steps: StepText[]
}

export interface ChapterText {
  title: string
  blurb: string
}

const esModules = import.meta.glob<{ default: LessonText }>('./es/*.ts', { eager: true })
const esLessons: Record<string, LessonText> = {}
for (const [path, mod] of Object.entries(esModules)) {
  const slug = path.replace(/^.*\/(.+)\.ts$/, '$1')
  if (slug !== 'chapters') esLessons[slug] = mod.default
}

const esChapters: Record<string, ChapterText> = {
  '01': { title: 'Lo básico', blurb: 'Qué es realmente la electricidad, antes de construir nada.' },
  '02': { title: 'Fundamentos', blurb: 'Voltaje, corriente y la ley que los gobierna.' },
  '03': { title: 'Circuitos', blurb: 'Combinar piezas: repartir voltaje, dividir corriente.' },
  '04': { title: 'Componentes', blurb: 'Las piezas de cualquier kit y cómo usarlas con seguridad.' },
  '05': { title: 'Digital', blurb: 'De voltajes a unos y ceros, y de ahí a las computadoras.' },
}

function localizeStep(step: Step, text: StepText | undefined): Step {
  if (!text) return step
  return {
    ...step,
    short: text.short,
    title: text.title,
    body: text.body,
    tip: step.tip && text.tip ? { kind: step.tip.kind, text: text.tip } : step.tip,
    changes: step.changes && text.changes?.length === step.changes.length ? text.changes : step.changes,
    quiz:
      step.quiz && text.quiz && text.quiz.options.length === step.quiz.options.length
        ? { ...step.quiz, q: text.quiz.q, options: text.quiz.options, why: text.quiz.why }
        : step.quiz,
  }
}

/** Dev-only: a translation that doesn't line up with the English silently falls back, so say so. */
function checkShape(lesson: Lesson, text: LessonText) {
  const warn = (msg: string) => console.warn(`[i18n] es/${lesson.slug}.ts: ${msg}`)
  if (text.steps.length !== lesson.steps.length) warn(`${text.steps.length} steps, English has ${lesson.steps.length}`)
  if (text.learn.length !== lesson.learn.length) warn(`${text.learn.length} learn items, English has ${lesson.learn.length}`)
  lesson.steps.forEach((s, i) => {
    const t = text.steps[i]
    if (!t) return
    if (!!s.tip !== !!t.tip) warn(`step ${i + 1} tip present in only one language`)
    if ((s.changes?.length ?? 0) !== (t.changes?.length ?? 0)) warn(`step ${i + 1} changes count differs`)
    if (!!s.quiz !== !!t.quiz || (s.quiz && s.quiz.options.length !== t.quiz?.options.length)) warn(`step ${i + 1} quiz differs`)
  })
}

export function localizeLesson(lesson: Lesson, locale: Locale): Lesson {
  if (locale === 'en') return lesson
  const text = esLessons[lesson.slug]
  if (!text) return lesson
  if (import.meta.dev) checkShape(lesson, text)
  return {
    ...lesson,
    title: text.title,
    summary: text.summary,
    learn: lesson.learn.map((l, i) => ({ ...l, text: text.learn[i] ?? l.text })),
    steps: lesson.steps.map((s, i) => localizeStep(s, text.steps[i])),
  }
}

export function localizeChapter(chapter: Chapter, locale: Locale): Chapter {
  const text = locale === 'es' ? esChapters[chapter.id] : undefined
  return {
    ...chapter,
    ...(text ?? {}),
    lessons: chapter.lessons.map((l) => ('soon' in l ? l : localizeLesson(l, locale))),
  }
}
