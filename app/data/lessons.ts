/**
 * The whole course lives here. Each lesson is a sequence of steps; every step
 * carries a `state` object that its scene component animates to with GSAP.
 */
export type Tag = 'concept' | 'technique' | 'try it' | 'pitfall' | 'recap' | 'analogy' | 'myth'

export interface Quiz {
  q: string
  options: string[]
  answer: number
  why: string
}

export interface Step {
  short: string
  title: string
  tag: Tag
  body: string
  tip?: { kind: 'know' | 'warn' | 'myth'; text: string }
  changes?: string[]
  state?: Record<string, unknown>
  quiz?: Quiz
}

export interface Lesson {
  slug: string
  title: string
  summary: string
  minutes: number
  level: 'Beginner' | 'Intermediate'
  scene: string
  learn: { text: string; at: number }[]
  steps: Step[]
}

export interface SoonLesson {
  slug: string
  title: string
  soon: true
}

export interface Chapter {
  id: string
  title: string
  blurb: string
  lessons: (Lesson | SoonLesson)[]
}

export const isLesson = (l: Lesson | SoonLesson): l is Lesson => !('soon' in l)

/* ═══════════════════════════════ 01 · FOUNDATIONS ═══════════════════════════════ */

const electricity: Lesson = {
  slug: 'electricity',
  title: 'Charge, Voltage & Current',
  summary: 'Close a switch and watch what really moves — and what doesn\'t — when a bulb lights up.',
  minutes: 10,
  level: 'Beginner',
  scene: 'SceneBasics',
  learn: [
    { text: 'Why a circuit must be a closed loop', at: 1 },
    { text: 'Wires are already full of electrons', at: 2 },
    { text: 'Voltage = push, current = flow', at: 5 },
    { text: 'Current is not "used up" by a bulb', at: 5 },
    { text: 'Electron flow vs conventional current', at: 6 },
  ],
  steps: [
    {
      short: 'The loop',
      title: 'A battery, a switch, a bulb',
      tag: 'concept',
      body: 'This is the smallest useful circuit. A <b class="term">battery</b> provides energy, a <b class="term">bulb</b> turns it into light, and copper <b class="term">wires</b> connect everything in a loop.<br><br>The switch is <em>open</em>, so there is a gap in the loop. Nothing happens.',
      tip: { kind: 'know', text: 'A circuit only works as a complete, unbroken loop. "Circuit" comes from "circle".' },
      changes: ['Battery 9 V', 'Switch: open', 'Bulb: off'],
      state: { closed: false, electrons: false },
    },
    {
      short: 'Electrons',
      title: 'The wires are already full',
      tag: 'concept',
      body: 'Metals such as copper have <b class="term">free electrons</b>, tiny negative charges that can drift between atoms. They are spread through <em>every</em> part of the loop, including the bulb\'s filament.<br><br>The battery does <b>not</b> supply electrons. It only pushes the ones that are already there.',
      tip: { kind: 'myth', text: 'Myth: "the battery is full of electricity that runs out into the wire." The charge carriers are already in the wire; the battery supplies the push.' },
      changes: ['+ Free electrons shown', 'Still no movement: the loop is open'],
      state: { closed: false, electrons: true },
    },
    {
      short: 'Close it',
      title: 'Close the switch',
      tag: 'try it',
      body: 'Click the switch (or press Next) to close the gap. Watch closely: <b>every electron starts moving at the same moment</b>, everywhere in the loop, and the bulb lights instantly.<br><br>The bulb doesn\'t wait for electrons to travel from the battery. The push travels through the wire almost at the speed of light.',
      tip: { kind: 'know', text: 'Individual electrons actually drift slowly, often less than a millimetre per second. The animation is sped up a lot.' },
      changes: ['Switch: closed', 'Current: 300 mA', 'Bulb: on'],
      state: { closed: true, electrons: true },
    },
    {
      short: 'Voltage',
      title: 'Voltage is the push',
      tag: 'analogy',
      body: 'Think of water. The battery is a pump that lifts water to a higher tank. The <b class="term">height difference</b> is the <b class="term">voltage</b> (volts, V). The more height, the harder the water is pushed through the pipe.<br><br>Voltage is always measured <em>between two points</em>. A battery labelled "9 V" has 9 V between its + and − terminals.',
      tip: { kind: 'warn', text: 'Every analogy breaks somewhere. In a real wire nothing "spills out" when you open the loop; the charges simply stop moving.' },
      changes: ['+ Water analogy', '+ Terminal labels: + and −'],
      state: { closed: true, electrons: true, water: true, polarity: true },
    },
    {
      short: 'Current',
      title: 'Current is the flow',
      tag: 'concept',
      body: '<b class="term">Current</b> is how much charge passes a point each second, measured in <b>amperes</b> (A). In water terms, it is litres per second through the pipe.<br><br>Look at the two meters: the current going <em>into</em> the bulb equals the current coming <em>out</em>. The bulb takes <b>energy</b> from the flow, not the flow itself.',
      tip: { kind: 'myth', text: 'Myth: "the bulb uses up current." In one loop the current is the same everywhere. What gets used is energy, which leaves as light and heat.' },
      changes: ['+ Ammeter before the bulb: 300 mA', '+ Ammeter after the bulb: 300 mA'],
      state: { closed: true, electrons: true, polarity: true, meters: true },
    },
    {
      short: 'Direction',
      title: 'Which way does it flow?',
      tag: 'concept',
      body: 'Electrons are negative, so they move from the <b>−</b> terminal round to the <b>+</b> terminal. Early scientists guessed the opposite before electrons were discovered, and we still draw <b class="term">conventional current</b> going from + to −.<br><br>Use the toggle in the scene to switch views. Both describe the same circuit; schematics and formulas use conventional current.',
      changes: ['+ Flow toggle: electrons ↔ conventional'],
      state: { closed: true, electrons: true, polarity: true, meters: true, flowToggle: true },
    },
    {
      short: 'Try it',
      title: 'Your turn: change the voltage',
      tag: 'try it',
      body: 'Swap batteries with the slider and toggle the switch. A higher voltage pushes harder, so <b>more current</b> flows and the bulb burns brighter.<br><br>Watch the meters: they always agree with each other.',
      changes: ['+ Battery voltage slider', '+ Clickable switch'],
      state: { closed: true, electrons: true, polarity: true, meters: true, flowToggle: true, controls: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>A circuit needs a <b>closed loop</b>.</li><li>Wires are already full of free electrons; the battery <b>pushes</b> them.</li><li><b>Voltage</b> (V) is the push between two points; <b>current</b> (A) is the flow rate.</li><li>Current is the same all around a single loop. Bulbs convert <b>energy</b>, not current.</li></ul>',
      state: { closed: true, electrons: true, polarity: true, meters: true, flowToggle: true, controls: true },
      quiz: {
        q: 'Current into a bulb is 0.3 A. What is the current coming out of it?',
        options: ['Less than 0.3 A, because the bulb used some', 'Exactly 0.3 A', '0 A, because it all became light', 'It depends on the bulb colour'],
        answer: 1,
        why: 'Charge isn\'t destroyed. Whatever flows in must flow out, so the current is equal on both sides. The bulb takes energy, not charge.',
      },
    },
  ],
}

const ohm: Lesson = {
  slug: 'ohms-law',
  title: 'Resistance & Ohm\'s Law',
  summary: 'One equation runs almost every circuit. Drag the voltage and resistance and watch the current answer.',
  minutes: 12,
  level: 'Beginner',
  scene: 'SceneOhm',
  learn: [
    { text: 'What resistance is (and its unit, the ohm)', at: 0 },
    { text: 'V = I × R and how to rearrange it', at: 3 },
    { text: 'Power: why resistors get hot', at: 4 },
    { text: 'A battery fixes voltage, not current', at: 5 },
  ],
  steps: [
    {
      short: 'Resistance',
      title: 'Meet resistance',
      tag: 'concept',
      body: 'A <b class="term">resistor</b> deliberately makes it harder for current to flow, like a narrow section of pipe. Its <b class="term">resistance</b> is measured in <b>ohms (Ω)</b>.<br><br>Here a 5 V supply pushes through a 100 Ω resistor and <b>50 mA</b> flows.',
      changes: ['Supply 5 V', 'Resistor 100 Ω', 'Current 50 mA'],
      state: { V: 5, R: 100 },
    },
    {
      short: 'Push harder',
      title: 'Double the voltage…',
      tag: 'concept',
      body: 'Raise the supply to 10 V. With twice the push through the same resistor, the current <b>doubles</b> to 100 mA.<br><br>On the graph, the point slides up a straight line. Current is <b>proportional</b> to voltage.',
      changes: ['Supply 5 V → 10 V', 'Current 50 → 100 mA', '+ V–I graph'],
      state: { V: 10, R: 100, graph: true },
    },
    {
      short: 'Narrow it',
      title: '…or double the resistance',
      tag: 'concept',
      body: 'Now keep 10 V but use a 200 Ω resistor. Twice the opposition <b>halves</b> the current back to 50 mA.<br><br>The line on the graph gets <b>flatter</b>: its slope is 1/R.',
      changes: ['Resistor 100 → 200 Ω', 'Current 100 → 50 mA', 'Line slope halves'],
      state: { V: 10, R: 200, graph: true },
    },
    {
      short: 'V = I × R',
      title: 'Ohm\'s law',
      tag: 'technique',
      body: 'Both experiments are captured in one rule: <span class="formula">V = I × R</span><br><br>Click a letter in the triangle to cover it, and the triangle shows how to calculate it from the other two. For example, I = V ÷ R = 10 ÷ 200 = 0.05 A.',
      tip: { kind: 'know', text: 'Keep units consistent: volts, amps, ohms. 50 mA is 0.05 A; 4.7 kΩ is 4700 Ω.' },
      changes: ['+ Ohm\'s triangle (click a letter)'],
      state: { V: 10, R: 200, graph: true, triangle: true },
    },
    {
      short: 'Heat',
      title: 'Power: resistors get hot',
      tag: 'pitfall',
      body: 'A resistor turns electrical energy into <b>heat</b>. The rate is <b class="term">power</b>, in watts: <span class="formula">P = V × I</span><br><br>At 12 V through 100 Ω: I = 0.12 A, so P = 1.44 W. A standard tiny resistor is rated for <b>0.25 W</b>, so this one would scorch.',
      tip: { kind: 'warn', text: 'Always check P = V²/R against the resistor\'s power rating. Hot resistors drift in value, smell, and eventually burn.' },
      changes: ['Supply 12 V', 'Power 1.44 W > 0.25 W rating', 'Resistor overheating'],
      state: { V: 12, R: 100, graph: true, heat: true },
    },
    {
      short: 'Fixed V',
      title: 'A battery fixes the voltage',
      tag: 'myth',
      body: 'A very common misconception is that a battery always delivers the same current. It doesn\'t: it holds the <b>voltage</b> steady and the <b>resistance decides the current</b>.<br><br>Slide R and watch: V never moves, I jumps around.',
      tip: { kind: 'myth', text: 'Myth: "a 9 V battery gives 9 V of current." Volts and amps are different things. The battery sets V; the circuit sets I.' },
      changes: ['+ Resistance slider', 'Voltage locked at 9 V'],
      state: { V: 9, R: 220, graph: true, controls: ['R'] },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Both sliders are free now. Try to predict the current <em>before</em> you let go, then check the meter.<br><br>Challenge: find a combination that makes exactly <b>20 mA</b> (hint: 5 V and 250 Ω, or 9 V and 450 Ω…).',
      state: { V: 9, R: 330, graph: true, triangle: true, heat: true, controls: ['V', 'R'] },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li><b>Resistance</b> (Ω) opposes current.</li><li><span class="formula">V = I × R</span>: double V → double I; double R → half I.</li><li><span class="formula">P = V × I</span>: resistors turn power into heat; respect the wattage rating.</li><li>A battery sets the voltage; the circuit\'s resistance sets the current.</li></ul>',
      state: { V: 9, R: 330, graph: true, triangle: true, heat: true, controls: ['V', 'R'] },
      quiz: {
        q: 'A 9 V battery is connected to a 1 kΩ resistor. What current flows?',
        options: ['9 A', '9 mA', '0.9 mA', '1 A'],
        answer: 1,
        why: 'I = V ÷ R = 9 ÷ 1000 = 0.009 A, which is 9 mA.',
      },
    },
  ],
}

const colorCode: Lesson = {
  slug: 'color-code',
  title: 'Reading Resistors',
  summary: 'Resistors are too small for printed numbers, so they wear colour bands. Learn to read them at a glance.',
  minutes: 8,
  level: 'Beginner',
  scene: 'SceneColorCode',
  learn: [
    { text: 'The 10 colours and their digits', at: 1 },
    { text: 'The multiplier band', at: 2 },
    { text: 'Tolerance and real-world ranges', at: 3 },
    { text: 'Decode any 4-band resistor', at: 6 },
  ],
  steps: [
    {
      short: 'Bands',
      title: 'Why colour bands?',
      tag: 'concept',
      body: 'A ¼-watt resistor is about 6 mm long, far too small for readable text. Instead, manufacturers paint <b class="term">colour bands</b> that encode the value.<br><br>This one has four bands: <b>yellow, violet, red, gold</b>. By the end of this lesson you\'ll read it as <b>4.7 kΩ ±5%</b>.',
      state: { bands: ['yellow', 'violet', 'red', 'gold'], focus: null },
    },
    {
      short: 'Digits',
      title: 'Bands 1 & 2: the digits',
      tag: 'technique',
      body: 'The first two bands are <b>digits</b>. Each colour stands for a number from 0 to 9:<br><br>Black 0 · Brown 1 · Red 2 · Orange 3 · Yellow 4 · Green 5 · Blue 6 · Violet 7 · Grey 8 · White 9<br><br>Yellow = 4, violet = 7, so the digits are <b>47</b>.',
      tip: { kind: 'know', text: 'Classic mnemonic: "Big Boys Race Our Young Girls But Violet Generally Wins" (black, brown, red, orange, yellow, green, blue, violet, grey, white).' },
      changes: ['Band 1: yellow = 4', 'Band 2: violet = 7'],
      state: { bands: ['yellow', 'violet', 'red', 'gold'], focus: [0, 1], legend: true },
    },
    {
      short: 'Multiplier',
      title: 'Band 3: the multiplier',
      tag: 'technique',
      body: 'The third band says how many <b>zeros</b> to add, i.e. multiply by 10ⁿ. Red = 2, so ×100.<br><br>47 × 100 = <b>4 700 Ω = 4.7 kΩ</b>. Gold (×0.1) and silver (×0.01) appear here for values under 10 Ω.',
      changes: ['Band 3: red = ×100', 'Value: 4.7 kΩ'],
      state: { bands: ['yellow', 'violet', 'red', 'gold'], focus: [2], legend: true },
    },
    {
      short: 'Tolerance',
      title: 'Band 4: tolerance',
      tag: 'concept',
      body: 'No resistor is perfect. The last band gives the <b class="term">tolerance</b>: gold = ±5%, silver = ±10%, brown = ±1%.<br><br>So a 4.7 kΩ ±5% resistor really measures somewhere between <b>4.465 kΩ</b> and <b>4.935 kΩ</b>.',
      changes: ['Band 4: gold = ±5%', '+ Real range shown'],
      state: { bands: ['yellow', 'violet', 'red', 'gold'], focus: [3], legend: true, range: true },
    },
    {
      short: 'Direction',
      title: 'Which end do I start from?',
      tag: 'pitfall',
      body: 'Hold the resistor so the <b>gold or silver band is on the right</b>. That band usually sits a little apart from the others. Read left to right.<br><br>Read it backwards and "gold-red-violet-yellow" makes no sense: gold isn\'t a digit. That\'s your clue.',
      state: { bands: ['yellow', 'violet', 'red', 'gold'], focus: null, flipHint: true, range: true },
    },
    {
      short: 'Try it',
      title: 'Build your own',
      tag: 'try it',
      body: 'Click any band to cycle its colour, or use the colour pickers. The value updates live.<br><br>Try making the classic LED resistor: <b>220 Ω</b> (red, red, brown).',
      changes: ['+ Clickable bands', '+ Colour pickers'],
      state: { bands: ['brown', 'black', 'orange', 'gold'], picker: true, legend: true, range: true },
    },
    {
      short: 'Challenge',
      title: 'Challenge: find 10 kΩ',
      tag: 'try it',
      body: 'Set the bands to make a <b>10 kΩ</b> resistor, the most common value in electronics. The scene tells you when you\'ve got it.',
      tip: { kind: 'know', text: 'Resistors come in standard series. E12 has 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 (× powers of 10).' },
      state: { bands: ['red', 'red', 'brown', 'gold'], picker: true, legend: true, challenge: 10000 },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>Bands 1–2: <b>digits</b> (0–9).</li><li>Band 3: <b>multiplier</b> (×10ⁿ).</li><li>Band 4: <b>tolerance</b> (gold ±5%).</li><li>Tolerance band goes on the right.</li></ul>',
      state: { bands: ['brown', 'black', 'orange', 'gold'], picker: true, legend: true, range: true },
      quiz: {
        q: 'What value is brown, black, red, gold?',
        options: ['102 Ω', '1 kΩ ±5%', '10 kΩ ±5%', '100 Ω ±5%'],
        answer: 1,
        why: 'Brown = 1, black = 0 → "10", red = ×100, so 10 × 100 = 1000 Ω = 1 kΩ, and gold = ±5%.',
      },
    },
  ],
}

/* ═══════════════════════════════ 02 · CIRCUITS ═══════════════════════════════ */

const seriesParallel: Lesson = {
  slug: 'series-parallel',
  title: 'Series & Parallel',
  summary: 'Two bulbs, two ways to wire them, very different results. See current split and voltage share.',
  minutes: 12,
  level: 'Beginner',
  scene: 'SceneSeriesParallel',
  learn: [
    { text: 'Series: same current, voltages add up', at: 2 },
    { text: 'Why one dead bulb kills a series string', at: 3 },
    { text: 'Parallel: same voltage, currents add up', at: 4 },
    { text: 'Why your house is wired in parallel', at: 5 },
  ],
  steps: [
    {
      short: 'One bulb',
      title: 'Start with one bulb',
      tag: 'concept',
      body: 'A 6 V battery and one bulb (about 20 Ω). Current = 6 ÷ 20 = <b>300 mA</b>, and the bulb gets the full 6 V.<br><br>This is our reference brightness.',
      changes: ['1 bulb · 6 V · 300 mA'],
      state: { mode: 'single' },
    },
    {
      short: 'Series',
      title: 'Add a bulb in series',
      tag: 'concept',
      body: 'Put a second bulb <b>in the same loop</b>, one after the other. That\'s <b class="term">series</b>.<br><br>Resistances add: 20 + 20 = 40 Ω, so the current halves to <b>150 mA</b>. Both bulbs glow <b>dimmer</b>, and the current is identical through both.',
      tip: { kind: 'know', text: 'Series resistance: R = R₁ + R₂ + … It always goes up.' },
      changes: ['+ Bulb 2 in series', 'Current 300 → 150 mA', 'Both bulbs dimmer'],
      state: { mode: 'series' },
    },
    {
      short: 'Voltage split',
      title: 'The voltage is shared',
      tag: 'technique',
      body: 'Wire colour now shows voltage: <b style="color:var(--v-high)">green = high</b>, <b style="color:var(--v-zero)">grey = 0 V</b>. It drops in two equal steps, <b>3 V across each bulb</b>.<br><br>Add up the drops around the loop and you get back the battery voltage. This is <b class="term">Kirchhoff\'s voltage law</b>.',
      changes: ['+ Voltage-coloured wires', '+ 3 V across each bulb'],
      state: { mode: 'series', voltDrops: true },
    },
    {
      short: 'Break it',
      title: 'Break one bulb',
      tag: 'pitfall',
      body: 'Click a bulb to blow it. In series there is only <b>one path</b>, so a single break stops current everywhere and <b>both</b> bulbs go dark.<br><br>Old Christmas lights did exactly this: one dead bulb and you\'d test them all.',
      changes: ['Bulb 1 broken', 'Current: 0 everywhere'],
      state: { mode: 'series', voltDrops: true, broken: 0, clickToBreak: true },
    },
    {
      short: 'Parallel',
      title: 'Now wire them in parallel',
      tag: 'concept',
      body: 'Give each bulb <b>its own branch</b> straight across the battery. That\'s <b class="term">parallel</b>.<br><br>Each bulb sees the full 6 V, so each draws 300 mA and glows at <b>full brightness</b>. Current splits at the junction and rejoins after: 300 + 300 = <b>600 mA</b> from the battery.',
      tip: { kind: 'myth', text: 'Myth: "adding a bulb in parallel makes the others dimmer." With a good supply each branch is independent. The battery just works harder (and drains faster).' },
      changes: ['Layout: parallel', 'Each bulb: 6 V · 300 mA', 'Battery: 600 mA'],
      state: { mode: 'parallel', voltDrops: true },
    },
    {
      short: 'Break branch',
      title: 'Break a branch',
      tag: 'concept',
      body: 'Click a bulb again. Its branch stops, but the other branch is untouched and keeps glowing.<br><br>That\'s why buildings are wired in <b>parallel</b>: switching off the kettle doesn\'t black out the fridge.',
      changes: ['Bulb 1 broken', 'Bulb 2 still lit', 'Battery 600 → 300 mA'],
      state: { mode: 'parallel', voltDrops: true, broken: 0, clickToBreak: true },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Switch between series and parallel, and click bulbs to break or fix them. Watch the meters: series shares <b>voltage</b>; parallel shares <b>current</b>.',
      state: { mode: 'parallel', voltDrops: true, clickToBreak: true, controls: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li><b>Series</b>: one path · same current · voltages add · R = R₁ + R₂.</li><li><b>Parallel</b>: many paths · same voltage · currents add · 1/R = 1/R₁ + 1/R₂.</li><li>A break in series stops everything; a break in parallel stops only that branch.</li></ul>',
      state: { mode: 'series', voltDrops: true, clickToBreak: true, controls: true },
      quiz: {
        q: 'Two 100 Ω resistors in parallel. What is the total resistance?',
        options: ['200 Ω', '100 Ω', '50 Ω', '0 Ω'],
        answer: 2,
        why: '1/R = 1/100 + 1/100 = 2/100, so R = 50 Ω. Parallel paths always lower the total resistance.',
      },
    },
  ],
}

const divider: Lesson = {
  slug: 'voltage-divider',
  title: 'Voltage Dividers',
  summary: 'Two resistors can turn 9 V into any lower voltage you like. It\'s the trick behind every sensor and knob.',
  minutes: 10,
  level: 'Beginner',
  scene: 'SceneDivider',
  learn: [
    { text: 'The divider formula', at: 1 },
    { text: 'Only the ratio sets the output', at: 3 },
    { text: 'Potentiometers are adjustable dividers', at: 4 },
    { text: 'Why loads pull the output down', at: 5 },
  ],
  steps: [
    {
      short: 'Two in series',
      title: 'Two resistors in series',
      tag: 'concept',
      body: 'Stack two resistors, R₁ on top and R₂ below, across a 9 V battery. As you saw in series circuits, the voltage <b>drops in steps</b> across them.<br><br>The wires show it: bright green at the top (9 V), grey at the bottom (0 V).',
      state: { R1: 1000, R2: 1000 },
    },
    {
      short: 'The tap',
      title: 'Tap the middle',
      tag: 'technique',
      body: 'Connect a voltmeter to the junction between them: that\'s <b class="term">V<sub>out</sub></b>. With equal resistors it sits exactly halfway: <b>4.5 V</b>.<br><br><span class="formula">V<sub>out</sub> = V<sub>in</sub> × R₂ / (R₁ + R₂)</span>',
      changes: ['+ Output tap', '+ Voltmeter: 4.5 V'],
      state: { R1: 1000, R2: 1000, tap: true },
    },
    {
      short: 'Ratio',
      title: 'Change the ratio',
      tag: 'concept',
      body: 'Make R₂ twice as big as R₁. Now R₂ takes <b>two-thirds</b> of the voltage: 9 × 2000/3000 = <b>6 V</b>.<br><br>The bigger resistor always gets the bigger share.',
      changes: ['R₂ 1 kΩ → 2 kΩ', 'V<sub>out</sub> 4.5 → 6 V'],
      state: { R1: 1000, R2: 2000, tap: true },
    },
    {
      short: 'Scale',
      title: 'Only the ratio matters',
      tag: 'concept',
      body: 'Multiply both resistors by 10 (10 kΩ and 20 kΩ). V<sub>out</sub> is still <b>6 V</b>, but the current through the divider drops tenfold, saving battery.<br><br>Watch the electron flow slow down while the voltmeter stays put.',
      changes: ['R₁ 10 kΩ · R₂ 20 kΩ', 'V<sub>out</sub> still 6 V', 'Current 3 mA → 0.3 mA'],
      state: { R1: 10000, R2: 20000, tap: true },
    },
    {
      short: 'Knob',
      title: 'A potentiometer is a divider',
      tag: 'try it',
      body: 'A <b class="term">potentiometer</b> (volume knob) is one resistor with a sliding contact, the <b>wiper</b>. Moving it changes R₁ and R₂ together, so V<sub>out</sub> sweeps smoothly from 0 to 9 V.<br><br>Drag the slider to turn the knob. Light sensors (LDRs) and thermistors work the same way: one half of the divider changes with the world.',
      changes: ['R₁ + R₂ replaced by a 10 kΩ pot', '+ Wiper slider'],
      state: { pot: true, potPos: 0.5, tap: true, controls: ['pot'] },
    },
    {
      short: 'Loading',
      title: 'The loading trap',
      tag: 'pitfall',
      body: 'Connect a load (another resistor, R<sub>L</sub> = 10 kΩ) to V<sub>out</sub>. It sits <b>in parallel with R₂</b>, lowering the bottom resistance, so V<sub>out</sub> sags from 6 V to <b>3.6 V</b>.<br><br>Dividers are great for <em>signals</em> (tiny currents) and terrible as power supplies.',
      tip: { kind: 'warn', text: 'Rule of thumb: keep the load at least 10× bigger than R₂, or use a voltage regulator instead.' },
      changes: ['+ Load R<sub>L</sub> = 10 kΩ', 'V<sub>out</sub> 6 → 3.6 V'],
      state: { R1: 10000, R2: 20000, tap: true, load: true, RL: 10000 },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Adjust R₁, R₂ and the load. Can you get exactly <b>3.3 V</b> (a common logic level) from 9 V?<br><br>Hint: R₁ ≈ 1.7 × R₂.',
      state: { R1: 4700, R2: 2700, tap: true, load: false, RL: 100000, controls: ['R1', 'R2', 'load'] },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li><span class="formula">V<sub>out</sub> = V<sub>in</sub> × R₂/(R₁+R₂)</span></li><li>The <b>ratio</b> sets the voltage; the <b>size</b> sets the current wasted.</li><li>Potentiometers and many sensors are dividers.</li><li>A load in parallel with R₂ drags V<sub>out</sub> down.</li></ul>',
      state: { R1: 4700, R2: 2700, tap: true, controls: ['R1', 'R2', 'load'] },
      quiz: {
        q: 'Vin = 12 V, R₁ = 3 kΩ, R₂ = 1 kΩ. What is Vout?',
        options: ['9 V', '4 V', '3 V', '6 V'],
        answer: 2,
        why: '12 × 1k/(3k + 1k) = 12 × 0.25 = 3 V.',
      },
    },
  ],
}

const acdc: Lesson = {
  slug: 'ac-dc',
  title: 'AC vs DC',
  summary: 'Batteries push one way; wall sockets push back and forth fifty times a second. Watch the difference.',
  minutes: 10,
  level: 'Beginner',
  scene: 'SceneAcDc',
  learn: [
    { text: 'DC flows one way', at: 0 },
    { text: 'AC reverses direction', at: 1 },
    { text: 'Reading a waveform', at: 2 },
    { text: 'Frequency, peak and RMS', at: 4 },
    { text: 'Why the grid uses AC', at: 5 },
  ],
  steps: [
    {
      short: 'DC',
      title: 'DC: direct current',
      tag: 'concept',
      body: 'A battery gives <b class="term">direct current</b> (DC): the voltage has a fixed polarity, so current flows <b>one way</b> around the loop, steadily.<br><br>Everything in your phone, laptop and microcontroller runs on DC.',
      state: { source: 'dc' },
    },
    {
      short: 'AC',
      title: 'AC: alternating current',
      tag: 'concept',
      body: 'Now swap the battery for a generator. Its voltage keeps <b>reversing</b>: + becomes −, then back again. The electrons don\'t travel round the loop; they <b>wiggle back and forth</b> in place.<br><br>The bulb still lights, because energy is delivered whichever way the charges move.',
      tip: { kind: 'know', text: 'The animation is slowed about 100×. Real mains reverses 100 or 120 times a second, too fast to see a bulb flicker.' },
      changes: ['Source: battery → AC generator', 'Electrons oscillate'],
      state: { source: 'ac', freq: 0.5 },
    },
    {
      short: 'Waveform',
      title: 'Plot it over time',
      tag: 'technique',
      body: 'An <b class="term">oscilloscope</b> draws voltage against time. DC is a flat line. AC is a smooth <b>sine wave</b> rising to a positive peak, falling through zero, down to a negative peak, and back.',
      changes: ['+ Oscilloscope trace'],
      state: { source: 'ac', freq: 0.5, scope: true },
    },
    {
      short: 'Frequency',
      title: 'Frequency',
      tag: 'concept',
      body: 'One full up-and-down is a <b>cycle</b>. Cycles per second is the <b class="term">frequency</b>, in hertz (Hz).<br><br>Europe, Africa and most of Asia use <b>50 Hz</b>; the Americas mostly use <b>60 Hz</b>. Drag the slider to change it and watch the waves bunch up.',
      changes: ['+ Frequency slider'],
      state: { source: 'ac', freq: 0.5, scope: true, controls: ['freq'] },
    },
    {
      short: 'RMS',
      title: 'Peak vs RMS',
      tag: 'technique',
      body: 'Mains labelled "230 V" actually peaks at about <b>325 V</b>. The label is the <b class="term">RMS</b> value: the DC voltage that would heat a bulb by the same amount.<br><br><span class="formula">V<sub>rms</sub> = V<sub>peak</sub> / √2 ≈ 0.707 × V<sub>peak</sub></span>',
      tip: { kind: 'warn', text: 'Mains voltage can kill. Learn on batteries and low-voltage supplies; never open devices that plug into the wall.' },
      changes: ['+ RMS band on the scope'],
      state: { source: 'ac', freq: 0.5, scope: true, rms: true },
    },
    {
      short: 'Why AC',
      title: 'Why the grid uses AC',
      tag: 'concept',
      body: 'AC can be stepped up or down easily with a <b class="term">transformer</b>. Power stations step it up to hundreds of kilovolts for long cables (lower current = less heat lost), and substations step it back down for your home.<br><br>Your phone charger then converts AC back to low-voltage <b>DC</b>.',
      state: { source: 'ac', freq: 0.5, scope: true, rms: true, grid: true },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Switch between DC and AC and change the frequency. Notice the DC trace never crosses zero, while the AC trace spends half its time negative.',
      state: { source: 'ac', freq: 0.5, scope: true, rms: true, controls: ['freq', 'source'] },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li><b>DC</b>: one direction (batteries, electronics).</li><li><b>AC</b>: reverses periodically (mains, generators).</li><li>Frequency = cycles per second (50/60 Hz).</li><li>V<sub>rms</sub> = V<sub>peak</sub>/√2.</li></ul>',
      state: { source: 'ac', freq: 0.5, scope: true, rms: true, controls: ['freq', 'source'] },
      quiz: {
        q: 'In an AC wire, what do the electrons do?',
        options: ['Race from the power station to your house', 'Wiggle back and forth around the same spot', 'Flow one way during the day and the other way at night', 'Stay perfectly still'],
        answer: 1,
        why: 'With AC the push keeps reversing, so electrons just jiggle back and forth. Energy is transferred without the charges travelling far.',
      },
    },
  ],
}

/* ═══════════════════════════════ 03 · COMPONENTS ═══════════════════════════════ */

const leds: Lesson = {
  slug: 'leds',
  title: 'Diodes & LEDs',
  summary: 'A one-way valve for current that glows. Learn why every LED needs a resistor, and how to pick it.',
  minutes: 12,
  level: 'Beginner',
  scene: 'SceneLed',
  learn: [
    { text: 'Diodes only conduct one way', at: 1 },
    { text: 'Forward voltage depends on colour', at: 2 },
    { text: 'Why an LED needs a resistor', at: 3 },
    { text: 'R = (Vs − Vf) / I', at: 4 },
  ],
  steps: [
    {
      short: 'One way',
      title: 'A one-way valve',
      tag: 'concept',
      body: 'A <b class="term">diode</b> lets current through in one direction only, like a check valve in a pipe. An <b class="term">LED</b> (light-emitting diode) is a diode that turns some of that current into light.<br><br>The long leg is the <b>anode (+)</b>; the short leg, next to the flat edge, is the <b>cathode (−)</b>.',
      changes: ['5 V supply', '220 Ω resistor', 'Red LED: on'],
      state: { Vs: 5, R: 220, color: 'red' },
    },
    {
      short: 'Backwards',
      title: 'Flip it around',
      tag: 'pitfall',
      body: 'Turn the LED backwards and it\'s <b>reverse-biased</b>: the valve slams shut. No current, no light. Nothing is damaged at these low voltages; it just won\'t work.<br><br>If an LED in your project doesn\'t light, this is the first thing to check.',
      changes: ['LED reversed', 'Current: 0'],
      state: { Vs: 5, R: 220, color: 'red', flipped: true },
    },
    {
      short: 'Vf',
      title: 'Forward voltage',
      tag: 'concept',
      body: 'An LED doesn\'t behave like a resistor. Below its <b class="term">forward voltage</b> (V<sub>f</sub>) almost nothing flows; above it, current shoots up steeply. See the curve\'s sharp "knee".<br><br>V<sub>f</sub> depends on colour: red ≈ 2.0 V, yellow ≈ 2.1 V, green ≈ 2.2–3 V, blue/white ≈ 3.2 V.',
      changes: ['+ I–V curve', 'Red: Vf ≈ 2.0 V'],
      state: { Vs: 5, R: 220, color: 'red', curve: true },
    },
    {
      short: 'No resistor',
      title: 'No resistor? Poof.',
      tag: 'pitfall',
      body: 'Remove the resistor. Nothing limits the current now, because the LED\'s curve is so steep that 5 V tries to push <b>amps</b> through it. A standard 5 mm LED is rated for about <b>20 mA</b>.<br><br>The result: a bright flash, a pop, and a dead LED.',
      tip: { kind: 'warn', text: 'Never connect an LED straight to a battery or power supply. Always add a current-limiting resistor.' },
      changes: ['Resistor: 0 Ω', 'Current: way over 20 mA', 'LED destroyed'],
      state: { Vs: 5, R: 0, color: 'red', curve: true },
    },
    {
      short: 'Pick R',
      title: 'Pick the right resistor',
      tag: 'technique',
      body: 'The resistor takes whatever voltage the LED doesn\'t: V<sub>s</sub> − V<sub>f</sub>. Choose the current you want (say 15 mA) and use Ohm\'s law:<br><br><span class="formula">R = (V<sub>s</sub> − V<sub>f</sub>) / I</span><br><br>(5 − 2) / 0.015 = 200 Ω, so pick the next standard value up: <b>220 Ω</b>.',
      changes: ['Resistor: 220 Ω', 'Current ≈ 14 mA', 'LED: healthy'],
      state: { Vs: 5, R: 220, color: 'red', curve: true, calc: true },
    },
    {
      short: 'Colours',
      title: 'Colours change the maths',
      tag: 'concept',
      body: 'Swap in a <b>blue</b> LED (V<sub>f</sub> ≈ 3.2 V). With the same 220 Ω, only 1.8 V is left for the resistor, so the current drops to about 8 mA and it\'s dimmer.<br><br>For 15 mA you\'d need (5 − 3.2)/0.015 = 120 Ω.',
      changes: ['LED: red → blue', 'Current 14 → 8 mA'],
      state: { Vs: 5, R: 220, color: 'blue', curve: true, calc: true },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Change the supply, resistor and LED colour, and flip the LED. Can you keep every colour between 10 and 20 mA? Try not to burn anything… or do, it\'s free here.',
      state: { Vs: 5, R: 220, color: 'green', curve: true, calc: true, controls: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>Diodes conduct one way: anode (+, long leg) → cathode (−, flat side).</li><li>LEDs need about V<sub>f</sub> to turn on: red ~2 V, blue/white ~3.2 V.</li><li><b>Always</b> use a series resistor: <span class="formula">R = (V<sub>s</sub> − V<sub>f</sub>)/I</span></li></ul>',
      state: { Vs: 5, R: 220, color: 'green', curve: true, calc: true, controls: true },
      quiz: {
        q: '9 V supply, white LED (Vf = 3 V), target 20 mA. Which resistor?',
        options: ['150 Ω', '300 Ω', '450 Ω', '600 Ω'],
        answer: 1,
        why: 'R = (9 − 3) / 0.02 = 300 Ω. The nearest standard value at or above is 330 Ω.',
      },
    },
  ],
}

const capacitors: Lesson = {
  slug: 'capacitors',
  title: 'Capacitors & RC Timing',
  summary: 'A capacitor stores charge like a tiny rechargeable tank. Watch it fill, and learn the magic number τ = RC.',
  minutes: 12,
  level: 'Intermediate',
  scene: 'SceneCapacitor',
  learn: [
    { text: 'What a capacitor physically is', at: 0 },
    { text: 'Charging slows down as it fills', at: 2 },
    { text: 'The time constant τ = RC', at: 3 },
    { text: 'Capacitors block steady DC', at: 4 },
  ],
  steps: [
    {
      short: 'Plates',
      title: 'Two plates and a gap',
      tag: 'concept',
      body: 'A <b class="term">capacitor</b> is two conductive plates separated by an insulator. No current can cross the gap, but charge can <b>pile up</b> on each side: + on one plate, − on the other.<br><br>Its <b class="term">capacitance</b> (farads, F) says how much charge it stores per volt. Here: 100 µF, charged through 10 kΩ.',
      changes: ['Battery 9 V', 'R = 10 kΩ', 'C = 100 µF (empty)'],
      state: { mode: 'idle', R: 10000, C: 0.0001 },
    },
    {
      short: 'Charge',
      title: 'Start charging',
      tag: 'try it',
      body: 'Flip the switch to <b>charge</b>. Electrons are pulled off one plate and pushed onto the other. Current flows <em>around</em> the circuit even though nothing crosses the gap.<br><br>At first current rushes in. Then, as the capacitor\'s own voltage builds and pushes back, it <b>slows down</b>.',
      changes: ['Switch → charge', 'Current starts high, then falls'],
      state: { mode: 'charge', R: 10000, C: 0.0001, curve: true },
    },
    {
      short: 'Curve',
      title: 'It\'s not a straight line',
      tag: 'myth',
      body: 'The voltage curve shoots up then <b>flattens out</b>. The fuller the capacitor, the less push is left to fill it, so it slows down. This is an <b>exponential</b> curve.<br><br><span class="formula">V(t) = V<sub>s</sub> × (1 − e<sup>−t/RC</sup>)</span>',
      tip: { kind: 'myth', text: 'Myth: "a capacitor charges at a steady rate." Only a constant current source would do that. Through a resistor it always slows down.' },
      changes: ['+ Voltage curve drawn live'],
      state: { mode: 'charge', R: 10000, C: 0.0001, curve: true, restart: true },
    },
    {
      short: 'τ = RC',
      title: 'The time constant',
      tag: 'technique',
      body: 'Multiply R by C and you get a time: <span class="formula">τ = R × C</span> 10 kΩ × 100 µF = <b>1 second</b>.<br><br>After 1τ the capacitor is <b>63%</b> full; after 5τ it\'s over 99%, effectively full. Double R or C and everything takes twice as long.',
      changes: ['+ τ markers: 63% · 86% · 95%'],
      state: { mode: 'charge', R: 10000, C: 0.0001, curve: true, tau: true, restart: true },
    },
    {
      short: 'Blocks DC',
      title: 'Full = no current',
      tag: 'concept',
      body: 'Once the capacitor reaches the battery voltage, there\'s no difference left to push charge, and current <b>stops</b>.<br><br>That\'s why capacitors <b>block steady DC</b> but let changing signals through. It\'s used everywhere, from audio coupling to filtering power supplies.',
      changes: ['Vc ≈ 9 V', 'Current → 0'],
      state: { mode: 'charge', R: 10000, C: 0.0001, curve: true, tau: true },
    },
    {
      short: 'Discharge',
      title: 'Let it go',
      tag: 'try it',
      body: 'Flip the switch to <b>discharge</b>. The capacitor becomes the battery, pushing current backwards through the resistor and lighting the LED until it runs out, again following an exponential curve.<br><br>A camera flash works the same way, dumping its charge in a few milliseconds.',
      changes: ['Switch → discharge', 'Current flows the other way', 'LED glows, then fades'],
      state: { mode: 'discharge', R: 10000, C: 0.0001, curve: true, tau: true },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Change R and C, then charge and discharge. Predict how long 5τ will take before you press the switch.',
      state: { mode: 'idle', R: 10000, C: 0.0001, curve: true, tau: true, controls: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>A capacitor stores charge on two plates separated by an insulator.</li><li>Charging/discharging through R is <b>exponential</b>, not linear.</li><li><span class="formula">τ = RC</span>: 63% at 1τ, ~full at 5τ.</li><li>Steady DC stops flowing once it\'s full.</li></ul>',
      state: { mode: 'idle', R: 10000, C: 0.0001, curve: true, tau: true, controls: true },
      quiz: {
        q: 'R = 100 kΩ and C = 10 µF. About how long until it is effectively full?',
        options: ['1 s', '5 s', '0.1 s', '50 s'],
        answer: 1,
        why: 'τ = 100 000 × 0.00001 = 1 s. "Full" is about 5τ = 5 seconds.',
      },
    },
  ],
}

const transistors: Lesson = {
  slug: 'transistors',
  title: 'The Transistor Switch',
  summary: 'A tiny current controls a big one. Here\'s how a 5 mA signal can run a motor.',
  minutes: 12,
  level: 'Intermediate',
  scene: 'SceneTransistor',
  learn: [
    { text: 'Collector, base and emitter', at: 0 },
    { text: 'Base current controls collector current', at: 2 },
    { text: 'Gain: Ic = β × Ib', at: 3 },
    { text: 'Saturation turns it into a switch', at: 4 },
  ],
  steps: [
    {
      short: 'Three legs',
      title: 'Meet the NPN transistor',
      tag: 'concept',
      body: 'A <b class="term">bipolar transistor</b> has three legs: <b>collector (C)</b>, <b>base (B)</b> and <b>emitter (E)</b>.<br><br>Two circuits share it. The <b>load circuit</b> (9 V → motor → C → E → ground) carries the big current. The <b>control circuit</b> (button → resistor → B → E) carries a tiny one.',
      changes: ['Load: 9 V motor via C–E', 'Control: button → 1 kΩ → B'],
      state: { pressed: false, labels: true },
    },
    {
      short: 'Off',
      title: 'No base current, no load current',
      tag: 'concept',
      body: 'With the button released, no current flows into the base. The collector–emitter path is <b>closed off</b>, like a valve with no-one turning it.<br><br>The motor has 9 V available, but the transistor blocks the path to ground.',
      changes: ['Ib = 0', 'Ic = 0', 'Motor: stopped'],
      state: { pressed: false },
    },
    {
      short: 'Press',
      title: 'Press the button',
      tag: 'try it',
      body: 'Click the button (or press Next). A trickle of current, about <b>4 mA</b>, flows into the base, and suddenly a much bigger current flows from collector to emitter. <b>The motor spins.</b><br><br>Notice the two streams of electrons: thin into the base, thick through the load.',
      tip: { kind: 'know', text: 'The base–emitter junction behaves like a diode, needing about 0.7 V before current flows.' },
      changes: ['Button pressed', 'Ib ≈ 4.3 mA', 'Ic ≈ 300 mA', 'Motor: spinning'],
      state: { pressed: true },
    },
    {
      short: 'Gain',
      title: 'Current gain (β)',
      tag: 'technique',
      body: 'In its active region the transistor <b>amplifies</b>: <span class="formula">I<sub>c</sub> = β × I<sub>b</sub></span><br><br>β (or h<sub>FE</sub>) is typically 100–300. Use the slider to vary the base current: the collector current follows, 100× bigger, until it hits the load\'s limit.',
      changes: ['+ Base current slider', '+ Ic vs Ib graph'],
      state: { pressed: true, gain: true, baseLevel: 0.3, controls: true },
    },
    {
      short: 'Saturate',
      title: 'Saturation: fully on',
      tag: 'concept',
      body: 'Push enough base current and I<sub>c</sub> can\'t rise any more, because the motor and supply set the maximum (V/R). The transistor is <b class="term">saturated</b>: fully on, like a closed switch, with only ~0.2 V across C–E.<br><br>For switching, always drive the base hard enough to saturate. A half-on transistor gets hot.',
      changes: ['Ib high → Ic capped at 300 mA', 'Vce ≈ 0.2 V'],
      state: { pressed: true, gain: true, baseLevel: 1, controls: true },
    },
    {
      short: 'Why',
      title: 'Why not just a wire?',
      tag: 'concept',
      body: 'A microcontroller pin can safely supply about <b>20 mA</b> at 3.3–5 V. A motor wants hundreds of mA, maybe at 12 V. Connect them directly and the chip dies.<br><br>The transistor lets that weak pin <b>switch</b> a powerful load, safely and up to millions of times per second.',
      tip: { kind: 'warn', text: 'Motors and relays are inductive: add a "flyback" diode across them, or the voltage spike when switching off can kill the transistor.' },
      state: { pressed: true, labels: true, mcu: true },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Press the button and drag the base current. Find the point where the collector current stops rising: that\'s saturation.',
      state: { pressed: true, gain: true, baseLevel: 0.5, controls: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>NPN: small current <b>B→E</b> controls large current <b>C→E</b>.</li><li><span class="formula">I<sub>c</sub> = β × I<sub>b</sub></span> until saturation.</li><li>Saturated = fully-on switch (V<sub>ce</sub> ≈ 0.2 V).</li><li>Use transistors to let logic pins drive motors, relays, LED strips.</li></ul>',
      state: { pressed: true, gain: true, baseLevel: 0.5, controls: true },
      quiz: {
        q: 'β = 100 and the base current is 2 mA. If the load allows it, what is Ic?',
        options: ['2 mA', '20 mA', '200 mA', '102 mA'],
        answer: 2,
        why: 'Ic = β × Ib = 100 × 2 mA = 200 mA.',
      },
    },
  ],
}

/* ═══════════════════════════════ 04 · DIGITAL ═══════════════════════════════ */

const logic: Lesson = {
  slug: 'logic-gates',
  title: 'Logic Gates',
  summary: 'Voltages become 1s and 0s. Toggle inputs, light the truth table, and meet the gates every computer is built from.',
  minutes: 10,
  level: 'Beginner',
  scene: 'SceneLogic',
  learn: [
    { text: 'High/low voltages as 1/0', at: 0 },
    { text: 'NOT, AND, OR', at: 3 },
    { text: 'Why NAND is "universal"', at: 4 },
    { text: 'XOR and adding binary', at: 5 },
  ],
  steps: [
    {
      short: 'Levels',
      title: 'High and low',
      tag: 'concept',
      body: 'Digital circuits only care whether a wire is <b>high</b> (near 5 V or 3.3 V) or <b>low</b> (near 0 V). We call those <b>1</b> and <b>0</b>.<br><br>Toggle the input switch: the wire turns green (1) or grey (0). Anything in between is a forbidden zone that gates try hard to avoid.',
      state: { gate: 'BUF', a: 1, b: 0, levels: true },
    },
    {
      short: 'NOT',
      title: 'NOT: the inverter',
      tag: 'concept',
      body: 'The simplest gate flips its input: 1 → 0, 0 → 1. The little circle (the "bubble") on the output means <b>invert</b>.<br><br>Click input A and watch the truth table highlight the matching row.',
      changes: ['Gate: NOT', '+ Truth table'],
      state: { gate: 'NOT', a: 0, b: 0, table: true },
    },
    {
      short: 'AND',
      title: 'AND: both must be 1',
      tag: 'concept',
      body: 'An <b>AND</b> gate outputs 1 only when A <b>and</b> B are both 1. It\'s like two switches in <b>series</b>: both must close for the lamp to light.<br><br>Try all four combinations.',
      changes: ['Gate: AND', 'Inputs: A, B'],
      state: { gate: 'AND', a: 1, b: 0, table: true },
    },
    {
      short: 'OR',
      title: 'OR: either will do',
      tag: 'concept',
      body: 'An <b>OR</b> gate outputs 1 when A <b>or</b> B (or both) is 1, like two switches in <b>parallel</b>.<br><br>Only 0 + 0 gives 0.',
      changes: ['Gate: OR'],
      state: { gate: 'OR', a: 0, b: 1, table: true },
    },
    {
      short: 'NAND',
      title: 'NAND: the universal gate',
      tag: 'concept',
      body: '<b>NAND</b> = AND followed by NOT. It\'s 0 only when both inputs are 1.<br><br>Here\'s the remarkable part: you can build <b>every</b> other gate, and therefore a whole computer, out of NAND gates alone. They\'re also the easiest to make from transistors.',
      tip: { kind: 'know', text: 'Inside a NAND gate: two transistors in series pulling the output low. Logic really is just the transistor switches from the previous lesson.' },
      changes: ['Gate: NAND'],
      state: { gate: 'NAND', a: 1, b: 1, table: true },
    },
    {
      short: 'XOR',
      title: 'XOR: one or the other',
      tag: 'concept',
      body: '<b>XOR</b> (exclusive or) outputs 1 when the inputs are <b>different</b>.<br><br>That\'s exactly the "sum" digit when adding two binary bits: 0+0=0, 0+1=1, 1+0=1, 1+1=<b>10</b> (sum 0, carry 1). One XOR plus one AND is a <b class="term">half adder</b>, the first brick of a calculator.',
      changes: ['Gate: XOR'],
      state: { gate: 'XOR', a: 1, b: 0, table: true },
    },
    {
      short: 'Playground',
      title: 'Playground',
      tag: 'try it',
      body: 'Pick any gate and toggle the inputs. Before clicking, predict the output and check yourself against the truth table.',
      state: { gate: 'AND', a: 0, b: 0, table: true, picker: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>High ≈ 1, low ≈ 0.</li><li><b>NOT</b> flips · <b>AND</b> needs both · <b>OR</b> needs either · <b>XOR</b> needs different.</li><li>NAND alone can build any logic circuit.</li></ul>',
      state: { gate: 'NAND', a: 0, b: 0, table: true, picker: true },
      quiz: {
        q: 'Which gate outputs 1 only when its two inputs differ?',
        options: ['AND', 'OR', 'XOR', 'NAND'],
        answer: 2,
        why: 'XOR (exclusive OR) is 1 for 01 and 10, and 0 for 00 and 11.',
      },
    },
  ],
}

export const chapters: Chapter[] = [
  {
    id: '01',
    title: 'Foundations',
    blurb: 'What electricity is, and the one law that rules it.',
    lessons: [electricity, ohm, colorCode, { slug: 'multimeter', title: 'Using a Multimeter', soon: true }],
  },
  {
    id: '02',
    title: 'Circuits',
    blurb: 'Combining parts: sharing voltage, splitting current.',
    lessons: [seriesParallel, divider, acdc, { slug: 'kirchhoff', title: 'Kirchhoff\'s Laws', soon: true }],
  },
  {
    id: '03',
    title: 'Components',
    blurb: 'The parts in every kit, and how to use them safely.',
    lessons: [
      leds,
      capacitors,
      transistors,
      { slug: 'inductors', title: 'Inductors & Relays', soon: true },
      { slug: 'mosfets', title: 'MOSFETs', soon: true },
    ],
  },
  {
    id: '04',
    title: 'Digital',
    blurb: 'From voltages to ones and zeros, and on to computers.',
    lessons: [
      logic,
      { slug: '555', title: 'The 555 Timer', soon: true },
      { slug: 'pwm', title: 'PWM & Dimming', soon: true },
      { slug: 'microcontrollers', title: 'Your First Microcontroller', soon: true },
    ],
  },
]

export const allLessons: Lesson[] = chapters.flatMap((c) => c.lessons.filter(isLesson))

export function findLesson(slug: string) {
  for (const chapter of chapters) {
    const lessons = chapter.lessons.filter(isLesson)
    const index = lessons.findIndex((l) => l.slug === slug)
    if (index >= 0) return { lesson: lessons[index]!, chapter, index, count: lessons.length }
  }
  return null
}

export function nextLesson(slug: string) {
  const i = allLessons.findIndex((l) => l.slug === slug)
  return i >= 0 ? allLessons[i + 1] ?? null : null
}

export const tagStyles: Record<Tag, { label: string; bg: string; fg: string }> = {
  concept: { label: 'Concept', bg: 'var(--sky)', fg: 'var(--sky-ink)' },
  technique: { label: 'Technique', bg: 'var(--lilac)', fg: 'var(--lilac-ink)' },
  'try it': { label: 'Try it', bg: 'var(--pcb)', fg: 'var(--pcb-ink)' },
  pitfall: { label: 'Pitfall', bg: 'var(--rose)', fg: 'var(--rose-ink)' },
  recap: { label: 'Recap', bg: 'var(--amber-soft)', fg: 'var(--ink)' },
  analogy: { label: 'Analogy', bg: 'var(--copper-soft)', fg: 'var(--ink)' },
  myth: { label: 'Myth buster', bg: 'var(--rose)', fg: 'var(--rose-ink)' },
}
