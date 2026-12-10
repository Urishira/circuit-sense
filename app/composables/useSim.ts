/**
 * Shared settings for the animated electrons (CircuitFlow):
 *  - paused: freezes the animation
 *  - flow: draw moving electrons (real particles) or conventional current (+ → −)
 */
export type FlowMode = 'electron' | 'conventional'

export function useSim() {
  const paused = useState('sim-paused', () => false)
  const flow = useState<FlowMode>('sim-flow', () => 'electron')
  return { paused, flow }
}
