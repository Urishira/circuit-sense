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
npm run dev        # http://localhost:3000
npm run build      # production build → .output/
npm run generate   # static site (deploy to Vercel/Netlify/Cloudflare Pages)
```

## Course

| # | Chapter | Lessons |
|---|---------|---------|
| 01 | Foundations | Charge, Voltage & Current · Resistance & Ohm's Law · Reading Resistors |
| 02 | Circuits | Series & Parallel · Voltage Dividers · AC vs DC |
| 03 | Components | Diodes & LEDs · Capacitors & RC Timing · The Transistor Switch |
| 04 | Digital | Logic Gates |

Plus "coming soon" placeholders (multimeter, Kirchhoff, inductors, MOSFETs, 555, PWM, microcontrollers).

## How it's built

```
app/
  data/lessons.ts          ← ALL course content: chapters, lessons, steps, quizzes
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

## Add a lesson

1. Add a `Lesson` object to `app/data/lessons.ts` (steps with `title`, `body`, `tag`, optional `tip`, `changes`, `quiz`, and a `state` object).
2. Create `app/scenes/SceneYourThing.vue` with `useStepState(props, defaults, tweenKeys)` and draw with the `Circuit*` parts.
3. Register it in `app/scenes/index.ts`.

> Tip: anything wrapped in `<Transition v-bind="useSvgTransition()">` must be a plain `<g>`. GSAP writes its
> `transform`, which would otherwise override a part's own `translate(x y)`.
