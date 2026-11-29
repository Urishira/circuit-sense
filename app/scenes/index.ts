import type { Component } from 'vue'

/** Scene components are code-split: each lesson only loads its own scene. */
export const scenes: Record<string, () => Promise<Component>> = {
  SceneAtoms: () => import('./SceneAtoms.vue'),
  SceneMaterials: () => import('./SceneMaterials.vue'),
  SceneCircuit: () => import('./SceneCircuit.vue'),
  SceneSymbols: () => import('./SceneSymbols.vue'),
  ScenePower: () => import('./ScenePower.vue'),
  SceneMultimeter: () => import('./SceneMultimeter.vue'),
  SceneKirchhoff: () => import('./SceneKirchhoff.vue'),
  SceneInductor: () => import('./SceneInductor.vue'),
  SceneMosfet: () => import('./SceneMosfet.vue'),
  Scene555: () => import('./Scene555.vue'),
  ScenePwm: () => import('./ScenePwm.vue'),
  SceneMicrocontroller: () => import('./SceneMicrocontroller.vue'),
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
