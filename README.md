# Circuit Sense ⚡

An interactive electronics course built with **Nuxt 4**, **GSAP** and hand-drawn **SVG**.
Each lesson is a step-by-step walkthrough: a live circuit on one side, the explanation on the other.
Every step animates the circuit into a new state.

Inspired by the format of *Designed to Scale* (system design) and by the CodeNMore
"Beginner Electronics" series. The pedagogy (water analogy, Falstad-style voltage colours, myth busters)
draws on Falstad, Explorable Explanations and Ciechanowski-style "change one variable" widgets.

## Run it

Requires **Node 22.22+** (Nuxt 4.7). With nvm-windows you can run it without switching your global Node:

```powershell
$env:PATH = "$env:LOCALAPPDATA\nvm\v22.23.4;" + $env:PATH
npm install
npm run dev        # http://localhost:3000 (use --port to pick another)
npm run build      # production build → .output/
npm run generate   # static site (deploy to Vercel/Netlify/Cloudflare Pages)
```

## Course

22 lessons, 8 interactive steps each.

| # | Chapter | Lessons |
|---|---------|---------|
| 01 | The Basics | Atoms, Electrons & Charge · Conductors & Insulators · What Makes a Circuit · Units, Prefixes & Symbols · Energy, Power & Safety |
| 02 | Foundations | Charge, Voltage & Current · Resistance & Ohm's Law · Reading Resistors · Using a Multimeter |
| 03 | Circuits | Series & Parallel · Voltage Dividers · AC vs DC · Kirchhoff's Laws |
| 04 | Components | Diodes & LEDs · Capacitors & RC Timing · The Transistor Switch · Inductors & Relays · MOSFETs |
| 05 | Digital | Logic Gates · The 555 Timer · PWM & Dimming · Your First Microcontroller |

## How it's built

```
app/
  data/lessons.ts          ← types, chapters, and the content of the original lessons
  data/more/*.ts           ← one file per newer lesson (multimeter, kirchhoff, inductors, mosfets, 555, pwm, microcontrollers)
  scenes/Scene*.vue        ← one interactive SVG scene per lesson (code-split)
  components/circuit/*     ← reusable SVG parts: Battery, Bulb, Led, Resistor, Switch,
                             Capacitor, Meter, Pill, Wire, Flow (animated electrons)
  components/SceneFrame    ← metrics bar, legend, restart / pause / fullscreen
  components/StepCard, LessonStepper, LearnList, QuizCard, SearchPalette (Ctrl K), LessonDrawer
  composables/useStepState ← syncs a step's `state` into the scene and GSAP-tweens numbers
  composables/useSim       ← global pause / electron-vs-conventional flow / helpers (fmt, flowSpeed, voltColor)
  pages/learn/[lesson]/[step].vue
```

- **Electron flow**: `CircuitFlow` places dots along any SVG path with `getPointAtLength` on the GSAP ticker.
  Speed is signed and eased, so current can speed up, slow down or reverse (AC) smoothly.
- **Step transitions**: the lesson page is keyed by lesson (not step), so the scene stays mounted.
  `useStepState` tweens numeric values (volts, ohms…) from the previous step to the next one.
- **Keyboard**: ← / → change steps, Ctrl K searches, Esc closes overlays.
- Progress is saved to `localStorage`; dark mode follows the system and can be toggled.
- **English / Spanish**: the EN · ES switch in the header changes the whole course live (saved in a `cs-lang`
  cookie; a first visit from a Spanish browser starts in Spanish).

## Design

Two materials and one energy colour, inspired by a grainy monochrome space poster, an EV energy dashboard and
Apple's design language:

- **Light = paper space**: grey grainy paper, ink-black blobs, parts drawn like engravings (hatching, brushed metal).
- **Dark = night lab**: charcoal glass panels, orange energy that glows (electrons, lit parts, energised wires).
- **Type**: Unbounded (display: thin "instrument" titles, extruded hero), Inter (text), JetBrains Mono (readouts
  and every SVG label, whose fits were measured for a monospace face).
- **Tokens** live in `app/assets/css/main.css`; every scene uses them, so remapping a token restyles the course.
  Shared SVG materials (`url(#cs-metal)`, `url(#cs-hatch)`, `url(#cs-glass)`, `filter: url(#cs-glow)`,
  `url(#cs-lift)`) are defined once in `components/circuit/Defs.vue`.
- **Motion**: GSAP for scenes and entrances, spring easing on controls, a lift-and-fade between pages; everything
  respects `prefers-reduced-motion`.

## Translations

English is the source. Spanish is a text-only overlay, so the steps, states and quiz answers stay in one place:

- `app/data/ui.ts`: header, pager, cards and other app strings (`t('key')` from `useLocale()`).
- `app/data/es/<slug>.ts`: one `LessonText` per lesson (title, summary, learn list, step text, tips, quizzes),
  picked up automatically. The steps must match the English lesson one to one, and quiz options keep their order.
  A missing file just falls back to English.
- Scenes translate their own labels inline: `const { tr } = useLocale()` and `tr('Battery', 'Batería')`. Keep
  labels inside a `computed` so they update when the language changes.
- Pages and components read lessons through `useCourse()`, which returns the course in the current language.

## Add a lesson

1. Add a `Lesson` object in `app/data/more/your-thing.ts` and list it in a chapter in `app/data/lessons.ts` (steps with `title`, `body`, `tag`, optional `tip`, `changes`, `quiz`, and a `state` object).
2. Create `app/scenes/SceneYourThing.vue` with `useStepState(props, defaults, tweenKeys)` and draw with the `Circuit*` parts.
3. Register it in `app/scenes/index.ts`.
4. Add the Spanish text in `app/data/es/your-slug.ts` (see Translations above).

> Tip: anything wrapped in `<Transition v-bind="useSvgTransition()">` must be a plain `<g>`. GSAP writes its
> `transform`, which would otherwise override a part's own `translate(x y)`.
