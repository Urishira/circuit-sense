# Circuit Sense ⚡

The landing page for **Circuit Sense**, an interactive electronics course on its way. One page, built with
**Nuxt 4**, **GSAP** and hand-drawn **SVG**: a poster hero whose power button runs electrons and lights a bulb,
what the course offers, its five chapters, and a waitlist sign-up.

## Run it

Requires **Node 22.22+** (Nuxt 4.7). With nvm-windows you can run it without switching your global Node:

```powershell
$env:PATH = "$env:LOCALAPPDATA\nvm\v22.23.4;" + $env:PATH
npm install
npm run dev        # http://localhost:3000 (use --port to pick another)
npm run generate   # static site in .output/public (Vercel, Netlify, Cloudflare Pages…)
```

## Waitlist

Both sign-up forms POST JSON to the URL in `NUXT_PUBLIC_WAITLIST_ENDPOINT`:

```json
{ "email": "you@example.com", "lang": "en", "source": "hero" }
```

`source` is `hero` or `footer`. The request sends `Accept: application/json`, and any 2xx response counts as
success. That fits a Formspree form URL, a Cloudflare Worker, or a Supabase table through its REST API.
Set the variable where the site is built, because a static build bakes it in:

```powershell
$env:NUXT_PUBLIC_WAITLIST_ENDPOINT = "https://formspree.io/f/your-form-id"
npm run generate
```

With no endpoint set, the form sends nothing and tells visitors sign-ups aren't open yet. A hidden `company`
field catches bots: when it is filled, the form shows success without sending anything.

## How it's built

```
app/
  pages/index.vue            ← the landing page: hero, features, chapter outline, waitlist, footer
  components/HeroArt.vue     ← the poster drawing (ink blobs, floating engraved parts, cable to the bulb)
  components/WaitlistForm.vue
  components/AppHeader.vue   ← logo, EN · ES switch, theme toggle, "Join" link
  components/circuit/Flow    ← electrons moving along any SVG path (getPointAtLength on the GSAP ticker)
  components/circuit/Defs    ← shared SVG materials: metal, hatch, glass, glow, lift
  data/ui.ts                 ← every string, English and Spanish
```

- **English / Spanish**: the EN · ES switch changes the page live (saved in a `cs-lang` cookie; a first visit
  from a Spanish browser starts in Spanish). Add a string to both `en` and `es` in `app/data/ui.ts`.
- Dark mode follows the system and can be toggled; everything respects `prefers-reduced-motion`.

## Design

Two materials and one energy colour, inspired by a grainy monochrome space poster, an EV energy dashboard and
Apple's design language:

- **Light = paper space**: grey grainy paper, ink-black blobs, parts drawn like engravings (hatching, brushed metal).
- **Dark = night lab**: charcoal glass panels, orange energy that glows (electrons, lit parts, energised wires).
- **Type**: Unbounded (display: thin "instrument" titles, extruded hero), Inter (text), JetBrains Mono (SVG labels).
- **Tokens** live in `app/assets/css/main.css`.
