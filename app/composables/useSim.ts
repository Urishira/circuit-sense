/**
 * Global simulation settings shared by every scene:
 *  - paused: freezes the electron animation
 *  - flow: draw moving electrons (real particles) or conventional current (+ → −)
 *  - resetKey: bump it to remount the active scene ("restart")
 */
export type FlowMode = 'electron' | 'conventional'

export function useSim() {
  const paused = useState('sim-paused', () => false)
  const flow = useState<FlowMode>('sim-flow', () => 'electron')
  const resetKey = useState('sim-reset', () => 0)

  function restart() {
    resetKey.value++
    paused.value = false
  }

  return { paused, flow, resetKey, restart }
}

/** Map a current (in amps) to an on-screen dot speed in px/s. Signed: + follows the path direction. */
export function flowSpeed(amps: number, fullScale = 0.1, max = 190) {
  const a = Math.abs(amps)
  if (a < 1e-6) return 0
  // sqrt keeps tiny currents visible while big ones don't get silly-fast
  const s = Math.min(max, 18 + (max - 18) * Math.sqrt(Math.min(1, a / fullScale)))
  return Math.sign(amps) * s
}

/** Pretty-print engineering values: 0.015 → "15 mA", 4700 → "4.7 kΩ". */
export function fmt(value: number, unit: string, digits = 3): string {
  if (!isFinite(value)) return `∞ ${unit}`
  const a = Math.abs(value)
  if (a === 0) return `0 ${unit}`
  const prefixes: [number, string][] = [
    [1e6, 'M'],
    [1e3, 'k'],
    [1, ''],
    [1e-3, 'm'],
    [1e-6, 'µ'],
    [1e-9, 'n'],
  ]
  for (const [scale, p] of prefixes) {
    if (a >= scale * 0.9995) {
      const n = value / scale
      return `${trim(n, digits)} ${p}${unit}`
    }
  }
  return `${trim(value / 1e-9, digits)} n${unit}`
}

function trim(n: number, digits: number) {
  const s = Number(n.toPrecision(digits))
  return String(s)
}

/** Interpolate a wire color by its voltage: 0 V → grey, vMax → green. */
export function voltColor(v: number, vMax: number) {
  const t = Math.max(0, Math.min(1, vMax ? v / vMax : 0))
  return `color-mix(in oklab, var(--v-high) ${Math.round(t * 100)}%, var(--v-zero))`
}
