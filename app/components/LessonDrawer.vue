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
  background: rgba(8, 8, 10, 0.32);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
.panel {
  position: absolute;
  top: 12px;
  left: 12px;
  bottom: 12px;
  width: min(360px, calc(100vw - 24px));
  overflow-y: auto;
  padding: 18px 18px 26px;
  border: 1px solid var(--glass-border);
  border-radius: 28px;
  background: var(--glass-strong);
  backdrop-filter: blur(28px) saturate(1.6);
  -webkit-backdrop-filter: blur(28px) saturate(1.6);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.12) inset, var(--shadow-hard);
  scrollbar-width: thin;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.chapter {
  margin-top: 18px;
}
h3 {
  font-family: var(--display);
  font-weight: 400;
  font-size: 13px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin-bottom: 8px;
}
.num {
  color: var(--accent);
  font-weight: 800;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
li a,
li .soon {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  font-size: 13.5px;
  text-decoration: none;
  border-radius: 12px;
  transition: background 0.2s, transform 0.35s var(--ease-spring);
}
li a:hover {
  background: color-mix(in oklab, var(--ink) 7%, transparent);
}
li a:active {
  transform: scale(0.98);
}
li a.current {
  background: var(--ink);
  color: var(--paper);
  font-weight: 650;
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
  width: 10px;
  height: 10px;
  flex: none;
  border-radius: 50%;
  border: 1.5px solid var(--faint);
}
.status.started {
  border-color: var(--accent);
  background: linear-gradient(90deg, var(--accent) 50%, transparent 50%);
}
.status.done {
  border-color: var(--accent);
  background: var(--accent);
  box-shadow: 0 0 8px var(--accent-glow);
}
</style>
