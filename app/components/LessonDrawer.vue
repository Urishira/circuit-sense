<script setup lang="ts">
import gsap from 'gsap'
import { isLesson } from '~/data/lessons'

const open = useState('drawer-open', () => false)
const { t } = useLocale()
const { chapters } = useCourse()
const route = useRoute()
const { progress } = useProgress()
const panel = ref<HTMLElement | null>(null)

watch(
  () => route.fullPath,
  () => (open.value = false),
)

function onEnter(el: Element, done: () => void) {
  const tl = gsap.timeline({ onComplete: done })
  tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 })
  tl.fromTo(el.querySelector('.panel'), { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0)
  tl.fromTo(el.querySelectorAll('.lesson'), { x: -12, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.02, duration: 0.25 }, 0.1)
}
function onLeave(el: Element, done: () => void) {
  gsap.to(el, { opacity: 0, duration: 0.18, onComplete: done })
}

const done = (slug: string, steps: number) => (progress.value[slug] ?? -1) >= steps - 1
</script>

<template>
  <Teleport to="body">
    <Transition :css="false" @enter="onEnter" @leave="onLeave">
      <div v-if="open" class="scrim" @click.self="open = false">
        <nav ref="panel" class="panel" :aria-label="t('drawer.aria')">
          <div class="head">
            <span class="eyebrow">{{ t('drawer.title') }}</span>
            <button class="icon-btn" :aria-label="t('drawer.close')" @click="open = false">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
            </button>
          </div>
          <section v-for="c in chapters" :key="c.id" class="chapter">
            <h3><span class="num">{{ c.id }}.</span> {{ c.title }}</h3>
            <ul>
              <li v-for="l in c.lessons" :key="l.slug" class="lesson">
                <NuxtLink
                  v-if="isLesson(l)"
                  :to="`/learn/${l.slug}/1`"
                  :class="{ current: route.params.lesson === l.slug }"
                >
                  <span class="status" :class="{ done: done(l.slug, l.steps.length), started: progress[l.slug] !== undefined }" />
                  {{ l.title }}
                </NuxtLink>
                <span v-else class="soon"><span class="status" />{{ l.title }} <em>{{ t('drawer.soon') }}</em></span>
              </li>
            </ul>
          </section>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.scrim {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(29, 27, 24, 0.35);
  backdrop-filter: blur(2px);
}
.panel {
  position: absolute;
  top: 10px;
  left: 10px;
  bottom: 10px;
  width: min(340px, calc(100vw - 20px));
  overflow-y: auto;
  padding: 16px 18px 24px;
  background: var(--paper-2);
  border: 1.5px solid var(--ink);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-hard);
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.chapter {
  margin-top: 16px;
}
h3 {
  font-size: 13px;
  margin-bottom: 6px;
}
.num {
  color: var(--copper);
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
  border-left: 1.5px solid var(--line);
  margin-left: 6px;
}
li a,
li .soon {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  margin-left: -7px;
  font-size: 13px;
  text-decoration: none;
  border-radius: 7px;
}
li a:hover {
  background: var(--paper-3);
}
li a.current {
  background: var(--pcb);
  font-weight: 700;
}
html.dark li a.current {
  color: var(--pcb-ink);
}
.soon {
  color: var(--faint);
}
.soon em {
  font-size: 10px;
  font-style: normal;
  border: 1px solid var(--line);
  border-radius: 99px;
  padding: 0 6px;
}
.status {
  width: 12px;
  height: 12px;
  flex: none;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: var(--paper-2);
}
.status.started {
  border-color: var(--ink);
  background: linear-gradient(90deg, var(--amber) 50%, var(--paper-3) 50%);
}
.status.done {
  border-color: var(--ink);
  background: var(--v-high);
}
</style>
