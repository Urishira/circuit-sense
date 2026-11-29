import { chapters as baseChapters, isLesson, type Chapter, type Lesson } from '~/data/lessons'
import { localizeChapter } from '~/data/i18n'
import type { Locale } from './useLocale'

const cache = new Map<Locale, { chapters: Chapter[]; allLessons: Lesson[] }>()

function build(locale: Locale) {
  let hit = cache.get(locale)
  if (!hit) {
    const chapters = baseChapters.map((c) => localizeChapter(c, locale))
    hit = { chapters, allLessons: chapters.flatMap((c) => c.lessons.filter(isLesson)) }
    cache.set(locale, hit)
  }
  return hit
}

/** The course in the current language: same structure as ~/data/lessons, but reactive to the locale. */
export function useCourse() {
  const { locale } = useLocale()
  const course = computed(() => build(locale.value))
  const chapters = computed(() => course.value.chapters)
  const allLessons = computed(() => course.value.allLessons)

  function findLesson(slug: string) {
    for (const chapter of chapters.value) {
      const lessons = chapter.lessons.filter(isLesson)
      const index = lessons.findIndex((l) => l.slug === slug)
      if (index >= 0) return { lesson: lessons[index]!, chapter, index, count: lessons.length }
    }
    return null
  }

  function nextLesson(slug: string) {
    const i = allLessons.value.findIndex((l) => l.slug === slug)
    return i >= 0 ? allLessons.value[i + 1] ?? null : null
  }

  return { chapters, allLessons, findLesson, nextLesson }
}
