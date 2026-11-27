import type { Component } from 'vue'

/** Scene components are code-split: each lesson only loads its own scene. */
export const scenes: Record<string, () => Promise<Component>> = {
  SceneBasics: () => import('./SceneBasics.vue'),
  SceneOhm: () => import('./SceneOhm.vue'),
  SceneColorCode: () => import('./SceneColorCode.vue'),
  SceneSeriesParallel: () => import('./SceneSeriesParallel.vue'),
  SceneDivider: () => import('./SceneDivider.vue'),
  SceneAcDc: () => import('./SceneAcDc.vue'),
  SceneLed: () => import('./SceneLed.vue'),
  SceneCapacitor: () => import('./SceneCapacitor.vue'),
  SceneTransistor: () => import('./SceneTransistor.vue'),
  SceneLogic: () => import('./SceneLogic.vue'),
}
