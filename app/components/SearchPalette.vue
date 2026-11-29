<script setup lang="ts">
import gsap from 'gsap'
const open = useState('search-open', () => false)
const { t } = useLocale()
const { allLessons, findLesson } = useCourse()
const q = ref('')
const active = ref(0)
const input = ref<HTMLInputElement | null>(null)

interface Hit {
  to: string
  title: string
  sub: string
  text: string
  isLesson: boolean
}

const strip = (html: string) => html.replace(/<[^>]+>/g, ' ')
/** lower-case and drop accents, so "energia" finds "energía" */
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

const index = computed<Hit[]>(() =>
  allLessons.value.flatMap((l) => {
    const ch = findLesson(l.slug)?.chapter
    return [
      {
        to: `/learn/${l.slug}/1`,
        title: l.title,
        sub: `${ch?.id}. ${ch?.title} · ${t('search.lesson')}`,
        text: fold(`${l.title} ${l.summary}`),
        isLesson: true,
      },
      ...l.steps.map((s, i) => ({
        to: `/learn/${l.slug}/${i + 1}`,
        title: s.title,
        sub: `${l.title} · ${t('search.step', { n: i + 1 })}`,
        text: fold(`${s.title} ${strip(s.body)}`),
        isLesson: false,
      })),
    ]
  }),
)

const results = computed(() => {
  const term = fold(q.value.trim())
  if (!term) return index.value.filter((h) => h.isLesson)
  const words = term.split(/\s+/)
  return index.value
    .map((h) => {
      const hay = h.text
      const titleHit = fold(h.title).includes(term) ? 10 : 0
      const score = words.every((w) => hay.includes(w)) ? 1 + titleHit : 0
      return { h, score }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((r) => r.h)
})

watch(results, () => (active.value = 0))
watch(open, async (o) => {
  if (o) {
    q.value = ''
    await nextTick()
    input.value?.focus()
  }
})

function go(hit?: Hit) {
  if (!hit) return
  open.value = false
  navigateTo(hit.to)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    active.value = Math.min(results.value.length - 1, active.value + 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    active.value = Math.max(0, active.value - 1)
  } else if (e.key === 'Enter') {
    go(results.value[active.value])
  }
}

function onEnter(el: Element, done: () => void) {
  gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15 })
  gsap.fromTo(el.querySelector('.box'), { y: -14, scale: 0.97 }, { y: 0, scale: 1, duration: 0.3, ease: 'back.out(2)', onComplete: done })
}
function onLeave(el: Element, done: () => void) {
  gsap.to(el, { opacity: 0, duration: 0.12, onComplete: done })
}
</script>

<template>
  <Teleport to="body">
    <Transition :css="false" @enter="onEnter" @leave="onLeave">
      <div v-if="open" class="scrim" @click.self="open = false">
        <div class="box" role="dialog" :aria-label="t('search.aria')">
          <div class="field">
            <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2" /><path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
            <input ref="input" v-model="q" :placeholder="t('search.placeholder')" :aria-label="t('search.input')" @keydown="onKey" />
            <span class="kbd">Esc</span>
          </div>
          <ul>
            <li v-for="(r, i) in results" :key="r.to">
              <button :class="{ active: i === active }" @mouseenter="active = i" @click="go(r)">
                <span class="t">{{ r.title }}</span>
                <span class="s">{{ r.sub }}</span>
              </button>
            </li>
            <li v-if="!results.length" class="empty">{{ t('search.empty', { q }) }}</li>
          </ul>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.scrim {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 12vh;
  background: rgba(8, 8, 10, 0.32);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
.box {
  width: min(600px, calc(100vw - 24px));
  overflow: hidden;
  border: 1px solid var(--glass-border);
  border-radius: 26px;
  background: var(--glass-strong);
  backdrop-filter: blur(28px) saturate(1.6);
  -webkit-backdrop-filter: blur(28px) saturate(1.6);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.12) inset, var(--shadow-hard);
}
.field {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-bottom: 1px solid var(--line-soft);
  color: var(--muted);
}
input {
  flex: 1;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: 17px;
  color: var(--ink);
}
ul {
  list-style: none;
  margin: 0;
  padding: 8px;
  max-height: 52vh;
  overflow-y: auto;
}
li button {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 10px 12px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}
li button.active {
  background: var(--ink);
  color: var(--paper);
}
li button.active .s {
  color: color-mix(in oklab, var(--paper) 70%, transparent);
}
.t {
  font-weight: 650;
}
.s {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
}
.empty {
  padding: 16px;
  color: var(--muted);
}
</style>
