import gsap from 'gsap'

export interface SceneProps {
  state?: Record<string, unknown>
  step: number
}

/**
 * Keeps a scene's local, user-editable state in sync with the current lesson step.
 * Whenever the step changes, every key resets to `defaults` merged with the step's
 * `state`. Keys listed in `tween` animate numerically with GSAP instead of jumping.
 */
export function useStepState<T extends Record<string, unknown>>(
  props: SceneProps,
  defaults: T,
  tween: (keyof T)[] = [],
) {
  const s = reactive({ ...defaults, ...(props.state ?? {}) }) as T

  watch(
    () => props.state,
    (st) => {
      const next = { ...defaults, ...(st ?? {}) } as T
      const animated: Record<string, number> = {}
      for (const key of Object.keys(next) as (keyof T)[]) {
        const to = next[key]
        if (tween.includes(key) && typeof to === 'number' && typeof s[key] === 'number' && s[key] !== to) {
          animated[key as string] = to
        } else {
          ;(s as Record<keyof T, unknown>)[key] = to
        }
      }
      gsap.killTweensOf(s)
      if (Object.keys(animated).length) gsap.to(s, { ...animated, duration: 0.9, ease: 'power2.inOut' })
    },
  )

  return s
}
