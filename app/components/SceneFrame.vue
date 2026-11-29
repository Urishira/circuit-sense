<script setup lang="ts">
import gsap from 'gsap'

export interface Metric {
  label: string
  value: string
  icon?: string
  warn?: boolean
}

const props = withDefaults(
  defineProps<{
    metrics?: Metric[]
    legend?: { label: string; color: string }[]
    viewBox?: string
    ariaLabel?: string
    /** show the electron / conventional-current legend entry */
    flowLegend?: boolean
  }>(),
  { metrics: () => [], legend: () => [], viewBox: '0 0 800 460', ariaLabel: undefined, flowLegend: true },
)

const { paused, restart, flow } = useSim()
const { t } = useLocale()
const frame = ref<HTMLElement | null>(null)
const metricEls = ref<HTMLElement[]>([])
const isFull = ref(false)

watch(
  () => props.metrics.map((m) => m.value),
  (now, before) => {
    now.forEach((v, i) => {
      if (before && before[i] !== v && metricEls.value[i]) {
        gsap.fromTo(
          metricEls.value[i]!,
          { backgroundColor: 'var(--amber-soft)', y: -2 },
          { backgroundColor: 'var(--paper-3)', y: 0, duration: 0.8, ease: 'power2.out', clearProps: 'backgroundColor' },
        )
      }
    })
  },
)

async function toggleFull() {
  if (!frame.value) return
  if (document.fullscreenElement) await document.exitFullscreen()
  else await frame.value.requestFullscreen?.()
}

function onFsChange() {
  isFull.value = document.fullscreenElement === frame.value
}

onMounted(() => document.addEventListener('fullscreenchange', onFsChange))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', onFsChange))

const defaultLegend = computed(() =>
  flow.value === 'electron'
    ? [{ label: t('scene.electron'), color: 'var(--amber)' }]
    : [{ label: t('scene.conventional'), color: '#f08a5d' }],
)
</script>

<template>
  <section ref="frame" class="scene-frame" :class="{ full: isFull }">
    <div class="topbar">
      <div class="metrics" role="status" aria-live="polite">
        <div
          v-for="(m, i) in metrics"
          :key="m.label"
          :ref="(el) => (metricEls[i] = el as HTMLElement)"
          class="metric"
          :class="{ warn: m.warn }"
        >
          <span class="m-label"><span v-if="m.icon" class="m-icon">{{ m.icon }}</span>{{ m.label }}</span>
          <span class="m-value">{{ m.value }}</span>
        </div>
      </div>
      <div class="overlay"><slot name="overlay" /></div>
    </div>

    <div class="stage">
      <svg class="scene-svg" :viewBox="viewBox" role="img" :aria-label="ariaLabel ?? t('scene.aria')">
        <slot />
      </svg>
    </div>

    <div v-if="$slots.controls" class="controls">
      <slot name="controls" />
    </div>

    <div class="bottombar">
      <ul class="legend">
        <li v-for="l in [...(flowLegend ? defaultLegend : []), ...legend]" :key="l.label">
          <span class="swatch" :style="{ background: l.color }" />{{ l.label }}
        </li>
      </ul>
      <div class="buttons">
        <button class="icon-btn sm" :title="t('scene.restart')" :aria-label="t('scene.restart')" @click="restart">
          <svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <button
          class="icon-btn sm"
          :class="{ active: paused }"
          :title="paused ? t('scene.resume') : t('scene.pause')"
          :aria-label="paused ? t('scene.resumeAria') : t('scene.pauseAria')"
          @click="paused = !paused"
        >
          <svg v-if="!paused" viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" /></svg>
          <svg v-else viewBox="0 0 24 24" width="16" height="16"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>
        </button>
        <button class="icon-btn sm" :title="isFull ? t('scene.exitFullscreen') : t('scene.fullscreen')" :aria-label="t('scene.toggleFullscreen')" @click="toggleFull">
          <svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.scene-frame {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1.5px solid var(--line);
  border-radius: var(--r-lg);
  background-color: var(--scene-bg);
  background-image: radial-gradient(var(--scene-dot) 1.6px, transparent 1.8px);
  background-size: 20px 20px;
  background-position: 10px 10px;
  box-shadow: var(--shadow-soft);
  overflow: hidden;
}
.scene-frame.full {
  border-radius: 0;
  justify-content: center;
  padding: 24px;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}
.metrics {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.metric {
  display: flex;
  flex-direction: column;
  min-width: 82px;
  padding: 5px 10px 6px;
  border: 1.5px solid var(--line);
  border-radius: 8px;
  background: var(--paper-3);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
}
.metric.warn {
  border-color: var(--rose-ink);
  background: var(--rose) !important;
}
.m-label {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
  display: flex;
  gap: 4px;
  align-items: center;
}
.m-icon {
  font-size: 11px;
}
.m-value {
  font-size: 15px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}
.stage {
  flex: 1;
  display: grid;
  place-items: center;
  min-height: 0;
}
.full .stage svg {
  max-height: calc(100vh - 260px);
}
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  align-items: center;
  padding: 10px 12px;
  border: 1.5px dashed var(--line);
  border-radius: var(--r);
  background: color-mix(in oklab, var(--paper-3) 85%, transparent);
}
.bottombar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 8px;
}
.legend {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 11px;
  color: var(--muted);
}
.legend li {
  display: flex;
  align-items: center;
  gap: 6px;
}
.swatch {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1.5px solid var(--ink);
}
.buttons {
  display: flex;
  gap: 6px;
}
.icon-btn.sm {
  width: 32px;
  height: 32px;
}
@media (max-width: 600px) {
  .scene-frame {
    padding: 8px;
  }
  .metric {
    min-width: 0;
    padding: 3px 7px 4px;
  }
  .m-value {
    font-size: 12.5px;
  }
  .m-label {
    font-size: 8.5px;
  }
}
</style>
