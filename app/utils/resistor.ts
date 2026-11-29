export const DIGIT_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'] as const
export const MULT_COLORS = [...DIGIT_COLORS, 'gold', 'silver'] as const
export const TOL_COLORS = ['brown', 'red', 'gold', 'silver'] as const

export const COLOR_HEX: Record<string, string> = {
  black: '#1d1b18',
  brown: '#7a4a2a',
  red: '#d8392b',
  orange: '#ee8a2a',
  yellow: '#f4d03f',
  green: '#3e9a4a',
  blue: '#2f6fd0',
  violet: '#8a52c8',
  grey: '#8f8a85',
  white: '#fbfaf6',
  gold: '#c9a227',
  silver: '#c4c9cf',
  none: 'transparent',
}

/** Spanish display names for the band colours (keys stay English everywhere in code/state). */
export const COLOR_NAMES_ES: Record<string, string> = {
  black: 'negro',
  brown: 'marrón',
  red: 'rojo',
  orange: 'naranja',
  yellow: 'amarillo',
  green: 'verde',
  blue: 'azul',
  violet: 'violeta',
  grey: 'gris',
  white: 'blanco',
  gold: 'dorado',
  silver: 'plateado',
}

/** Display name of a band colour in the given language ('en' returns the key itself). */
export const colorName = (name: string, locale: string = 'en') => (locale === 'es' ? (COLOR_NAMES_ES[name] ?? name) : name)

export const TOLERANCE: Record<string, number> = { brown: 1, red: 2, gold: 5, silver: 10 }

export const bandColor = (name: string) => COLOR_HEX[name] ?? name

export function multiplierOf(color: string) {
  if (color === 'gold') return 0.1
  if (color === 'silver') return 0.01
  return 10 ** DIGIT_COLORS.indexOf(color as (typeof DIGIT_COLORS)[number])
}

export function valueOf(bands: string[]) {
  const d1 = DIGIT_COLORS.indexOf(bands[0] as never)
  const d2 = DIGIT_COLORS.indexOf(bands[1] as never)
  return (d1 * 10 + d2) * multiplierOf(bands[2] ?? 'black')
}

/** Approximate 4-band colours for any resistance (rounded to 2 significant digits). */
export function bandsFor(ohms: number): string[] {
  if (ohms <= 0) return ['black', 'black', 'black', 'gold']
  let exp = Math.floor(Math.log10(ohms)) - 1
  let digits = Math.round(ohms / 10 ** exp)
  if (digits >= 100) {
    digits = Math.round(digits / 10)
    exp += 1
  }
  const d1 = Math.floor(digits / 10)
  const d2 = digits % 10
  const mult = exp >= 0 ? DIGIT_COLORS[Math.min(9, exp)]! : exp === -1 ? 'gold' : 'silver'
  return [DIGIT_COLORS[d1]!, DIGIT_COLORS[d2]!, mult, 'gold']
}

/** Snap to the nearest E12 value, useful for "pick a standard resistor". */
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]
export function nextE12(ohms: number) {
  if (ohms <= 0) return 0
  const exp = Math.floor(Math.log10(ohms)) - 1
  const base = ohms / 10 ** exp
  const hit = E12.find((e) => e >= base - 1e-9)
  return hit ? hit * 10 ** exp : 100 * 10 ** exp
}
