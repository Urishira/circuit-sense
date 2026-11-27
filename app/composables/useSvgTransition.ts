import gsap from 'gsap'

/**
 * JS hooks for <Transition :css="false"> that pop SVG groups in and out with GSAP.
 * The transitioned child must be a plain <g> wrapper: GSAP writes its `transform`,
 * which would otherwise clobber a part's own translate(x y).
 */
export function useSvgTransition(opts: { y?: number; scale?: number; duration?: number } = {}) {
  const { y = 12, scale = 0.9, duration = 0.5 } = opts
  return {
    css: false,
    onEnter(el: Element, done: () => void) {
      gsap.fromTo(
        el,
        { opacity: 0, y, scale, transformOrigin: 'center center' },
        { opacity: 1, y: 0, scale: 1, duration, ease: 'back.out(1.7)', onComplete: done },
      )
    },
    onLeave(el: Element, done: () => void) {
      gsap.to(el, { opacity: 0, y: -y / 2, scale: 0.96, duration: duration * 0.5, ease: 'power2.in', onComplete: done })
    },
  }
}
