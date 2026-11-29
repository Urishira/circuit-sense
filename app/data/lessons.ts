/**
 * The whole course lives here. Each lesson is a sequence of steps; every step
 * carries a `state` object that its scene component animates to with GSAP.
 * Newer lessons live in ./more/*.ts; they only import types from here, so there's no runtime cycle.
 */
import { multimeter } from './more/multimeter'
import { kirchhoff } from './more/kirchhoff'
import { inductors } from './more/inductors'
import { mosfets } from './more/mosfets'
import { timer555 } from './more/timer555'
import { pwm } from './more/pwm'
import { microcontrollers } from './more/microcontrollers'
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

/* ═══════════════════════════════ 01 · THE BASICS ═══════════════════════════════ */

const atoms: Lesson = {
  slug: 'atoms',
  title: 'Atoms, Electrons & Charge',
  summary: 'Zoom into matter to find the tiny charged particles that every circuit is really about.',
  minutes: 10,
  level: 'Beginner',
  scene: 'SceneAtoms',
  learn: [
    { text: 'What atoms are made of', at: 1 },
    { text: 'Positive and negative charge', at: 2 },
    { text: 'Opposite charges attract, like charges repel', at: 3 },
    { text: 'Why metals have free electrons', at: 4 },
    { text: 'Static electricity vs electric current', at: 6 },
    { text: 'What a coulomb and an ampere are', at: 7 },
  ],
  steps: [
    {
      short: 'Atoms',
      title: 'Everything is made of atoms',
      tag: 'concept',
      body: 'Your desk, the air, a copper wire: all of it is made of <b class="term">atoms</b>, far too small to see. A grain of sand holds more atoms than there are stars in the Milky Way.<br><br>Every atom has a heavy centre, the <b class="term">nucleus</b>, with even tinier <b class="term">electrons</b> whizzing around it. Electricity is the story of those electrons.',
      tip: { kind: 'know', text: 'This "planets around a sun" picture is simplified. Real electrons behave more like fuzzy clouds, but the simple picture is all you need for circuits.' },
      changes: ['Zoomed into a single atom'],
      state: { view: 'atom' },
    },
    {
      short: 'Charge',
      title: 'Protons, neutrons, electrons',
      tag: 'concept',
      body: 'The nucleus holds <b class="term">protons</b>, which carry a <b>positive</b> charge (+), and <b class="term">neutrons</b>, which carry none. Each electron carries a <b>negative</b> charge (−) of exactly the same size.<br><br>Normally an atom has as many electrons as protons, so the charges cancel and the atom is <b class="term">neutral</b>. Use the buttons to add or remove an electron and watch the total charge.',
      tip: { kind: 'know', text: 'An atom with a missing or extra electron is called an ion. Charge is never created or destroyed; it only moves around.' },
      changes: ['+ Particle labels', '+ Add / remove electron buttons', '+ Charge counter'],
      state: { view: 'atom', labels: true, controls: true },
    },
    {
      short: 'Forces',
      title: 'Opposites attract',
      tag: 'concept',
      body: 'Charges push and pull on each other without touching. <b>Opposite</b> charges (+ and −) <b>attract</b>. <b>Like</b> charges (+ and +, or − and −) <b>repel</b>.<br><br>Change the charge on each ball and see how they move. This invisible pull is what pushes electrons through every wire.',
      tip: { kind: 'know', text: 'A charged object also weakly attracts a neutral one: it nudges the neutral object\'s electrons to one side. That is why a rubbed balloon sticks to a wall.' },
      changes: ['Two charged balls', '+ Charge pickers for each ball'],
      state: { view: 'forces', a: 1, b: -1 },
    },
    {
      short: 'Metals',
      title: 'Metals have free electrons',
      tag: 'concept',
      body: 'In most materials every electron stays tied to its own atom. Metals are different. Each copper atom has <b>one outer electron</b> that is barely held, and in solid copper those electrons break loose and wander between the atoms.<br><br>These <b class="term">free electrons</b> form a kind of "electron sea" inside the metal. They zip around randomly, but in every direction at once, so on average they go nowhere.',
      tip: { kind: 'know', text: 'The random motion is fast, around a thousand kilometres per second. Because it points every which way, it carries no current.' },
      changes: ['Inside a piece of copper wire', 'Fixed copper atoms (+) and wandering free electrons (−)'],
      state: { view: 'metal', push: 0 },
    },
    {
      short: 'Static',
      title: 'Moving charge: static electricity',
      tag: 'try it',
      body: 'Rub a balloon on a wool jumper and electrons hop from the wool onto the balloon. Now the balloon has <b>extra</b> electrons (negative) and the wool is <b>missing</b> some (positive).<br><br>Press <b>Rub</b> a few times. The charges are out of balance, so the two attract. That is <b class="term">static electricity</b>: charge that has piled up and sits still.',
      tip: { kind: 'know', text: 'The small shock from a doorknob is the extra charge rushing away in a tiny spark. For a split second, that is an electric current.' },
      changes: ['Wool and a balloon, both neutral', '+ Rub button moves electrons'],
      state: { view: 'static' },
    },
    {
      short: 'Current',
      title: 'Push them all one way: current',
      tag: 'concept',
      body: 'Back inside the copper. Now connect a battery: its <b>−</b> end repels electrons and its <b>+</b> end attracts them. On top of the random jiggling, every free electron starts to <b>drift</b> towards the + end.<br><br>That steady drift of charge is an <b class="term">electric current</b>. Use the slider to change the push and watch the drift speed up.',
      tip: { kind: 'myth', text: 'Myth: "electricity is electrons racing through the wire at light speed." The drift is slow, often under a millimetre per second. What travels fast is the push, like a long tube already full of marbles.' },
      changes: ['+ Battery connected: − on the left, + on the right', '+ Push slider', 'Electrons drift right'],
      state: { view: 'metal', push: 0.55, controls: true },
    },
    {
      short: 'Counting',
      title: 'Counting charge: coulombs and amps',
      tag: 'concept',
      body: 'One electron is far too small to count with, so we bundle them. One <b class="term">coulomb</b> (C) is about <b>6 240 000 000 000 000 000</b> electrons.<br><br>Current is how many coulombs pass a point each second. One coulomb per second is one <b class="term">ampere</b> (A). The gate in the scene counts electrons as they cross it, though each dot really stands for an enormous bundle of them.',
      tip: { kind: 'know', text: 'A phone charger cable carries 1 to 3 A. That is billions of billions of electrons crossing every second, each one barely creeping along.' },
      changes: ['+ Counting gate', '+ Net crossings per second'],
      state: { view: 'metal', push: 0.55, counter: true, controls: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>Matter is made of <b>atoms</b>: protons (+), neutrons (0) and electrons (−).</li><li><b>Opposite</b> charges attract, <b>like</b> charges repel.</li><li>Metals have <b>free electrons</b> that can move between atoms.</li><li><b>Static</b> electricity is charge piled up; <b>current</b> is charge moving steadily one way.</li><li>1 ampere = 1 coulomb of charge passing per second.</li></ul>',
      state: { view: 'metal', push: 0.55, counter: true, controls: true },
      quiz: {
        q: 'Why does copper conduct electricity so well?',
        options: ['It contains extra protons', 'Its outer electrons are free to move between atoms', 'It stores electricity inside its atoms', 'Copper atoms themselves flow along the wire'],
        answer: 1,
        why: 'Each copper atom lets go of one outer electron. Those free electrons can drift through the metal, so a small push makes a current. The atoms themselves stay put.',
      },
    },
  ],
}

const conductors: Lesson = {
  slug: 'conductors',
  title: 'Conductors & Insulators',
  summary: 'Drop different materials into a circuit and find out which ones let charge through, and why.',
  minutes: 8,
  level: 'Beginner',
  scene: 'SceneMaterials',
  learn: [
    { text: 'What makes a conductor', at: 2 },
    { text: 'What makes an insulator', at: 3 },
    { text: 'Materials in between', at: 4 },
    { text: 'Why wires are copper wrapped in plastic', at: 5 },
    { text: 'Your body conducts too', at: 7 },
  ],
  steps: [
    {
      short: 'Test rig',
      title: 'A circuit with a gap',
      tag: 'concept',
      body: 'Here is a 9 V battery and a bulb, but the bottom wire has a <b>gap</b> with a slot in it. Whatever we put in the slot becomes part of the loop.<br><br>Right now the slot holds only air, and the bulb stays dark. The magnifier shows what is happening inside the slot at atom scale.',
      changes: ['Battery 9 V', 'Test slot: air', 'Magnifier on the slot'],
      state: { material: 'air' },
    },
    {
      short: 'Copper',
      title: 'Copper: a conductor',
      tag: 'concept',
      body: 'Slide in a copper bar. The bulb lights at full brightness, exactly as if the wire had no gap.<br><br>Look in the magnifier: copper is full of <b>free electrons</b>, so the battery\'s push moves them easily. A material that lets charge flow easily is a <b class="term">conductor</b>.',
      tip: { kind: 'know', text: 'Silver conducts slightly better than copper, but copper is far cheaper. Gold is used on connectors because it never corrodes.' },
      changes: ['Test slot: copper', 'Bulb: full brightness'],
      state: { material: 'copper' },
    },
    {
      short: 'Plastic',
      title: 'Plastic: an insulator',
      tag: 'concept',
      body: 'Swap in plastic. The bulb goes dark.<br><br>In plastic every electron is tightly bound to its own atom. They can jiggle in place, but they cannot travel, so no charge gets through. A material like this is an <b class="term">insulator</b>. Rubber, glass, dry wood and air are insulators too.',
      tip: { kind: 'know', text: 'Copper conducts roughly 100 000 000 000 000 000 000 times better than plastic. Few physical properties span such an enormous range.' },
      changes: ['Test slot: plastic', 'Bulb: off', 'Magnifier: electrons stuck to their atoms'],
      state: { material: 'plastic' },
    },
    {
      short: 'In between',
      title: 'Somewhere in between',
      tag: 'concept',
      body: 'Not everything is a perfect conductor or a perfect insulator. The graphite in a pencil has <em>some</em> free electrons: the bulb glows, but only dimly.<br><br>Salt water conducts in a different way: dissolved salt splits into charged <b class="term">ions</b> that can swim through the water. How much a material resists the flow is called its <b class="term">resistance</b>, which you will meet properly in the Ohm\'s law lesson.',
      tip: { kind: 'know', text: 'Pure water is actually a poor conductor. Tap water, sea water and sweat conduct well because of the salts and minerals dissolved in them.' },
      changes: ['Test slot: pencil graphite', 'Bulb: dim'],
      state: { material: 'graphite' },
    },
    {
      short: 'Wires',
      title: 'Why wires look like this',
      tag: 'technique',
      body: 'Now look at a real wire in cross-section. It uses <b>both</b> kinds of material: a <b>copper core</b> to carry the current, wrapped in a <b>plastic jacket</b> so the current can\'t escape into your fingers or into the wire next to it.<br><br>Every cable you own, from a USB lead to a kettle cord, is built like this.',
      tip: { kind: 'know', text: 'Flexible wire uses many thin copper strands instead of one thick one, so it can bend without breaking.' },
      changes: ['Magnifier: cable cross-section', 'Copper core + plastic insulation'],
      state: { material: 'copper', cable: true },
    },
    {
      short: 'Try it',
      title: 'Your turn: test everything',
      tag: 'try it',
      body: 'Pick any material and watch the bulb, the current and the magnifier. Try to sort them into three groups: <b>conductors</b>, <b>poor conductors</b> and <b>insulators</b>.',
      changes: ['+ Material picker'],
      state: { material: 'aluminium', picker: true },
    },
    {
      short: 'You',
      title: 'Pitfall: you are a conductor too',
      tag: 'pitfall',
      body: 'Your body is mostly salty water, so it conducts. Dry skin resists strongly (around 100 kΩ from hand to hand), so 9 V pushes only about <b>90 µA</b> through you. You won\'t even feel it.<br><br>Wet skin can drop that resistance a hundredfold, and mains voltage is 25 times higher than 9 V. That combination can be deadly. The Energy & Safety lesson covers this in detail.',
      tip: { kind: 'warn', text: 'Never experiment with mains electricity (the wall socket). Everything in this course is meant for batteries of 12 V or less.' },
      changes: ['Test slot: human hand (dry)', 'Current: about 90 µA'],
      state: { material: 'body', picker: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li><b>Conductors</b> (metals) have free electrons, so charge flows easily.</li><li><b>Insulators</b> (plastic, rubber, glass, air) hold their electrons tightly, so almost nothing flows.</li><li>Some materials sit in between (graphite, salt water).</li><li>Wires combine both: a copper core inside plastic insulation.</li></ul>',
      state: { material: 'copper', picker: true },
      quiz: {
        q: 'Why is the copper in a cable wrapped in plastic?',
        options: ['To make the copper conduct better', 'To keep the current inside the copper and away from people and other wires', 'To store charge for later', 'Plastic is cheaper than copper'],
        answer: 1,
        why: 'Plastic is an insulator. It keeps the current flowing along the copper core instead of leaking into your hand or into a neighbouring wire.',
      },
    },
  ],
}

const circuits: Lesson = {
  slug: 'circuits',
  title: 'What Makes a Circuit',
  summary: 'Source, path, load and control: build a circuit, break it, and short it out safely.',
  minutes: 9,
  level: 'Beginner',
  scene: 'SceneCircuit',
  learn: [
    { text: 'The four parts of every circuit', at: 1 },
    { text: 'Open vs closed circuits', at: 3 },
    { text: 'Where the energy goes', at: 4 },
    { text: 'What a short circuit is', at: 5 },
    { text: 'How a fuse protects you', at: 6 },
  ],
  steps: [
    {
      short: 'Parts',
      title: 'Four ingredients',
      tag: 'concept',
      body: 'Every circuit, from a torch to a computer, has the same four ingredients:<ul><li>a <b class="term">source</b> that provides the push (a battery)</li><li>a <b class="term">path</b> for the charge (wires)</li><li>a <b class="term">load</b> that does something useful with the energy (a bulb)</li><li>usually a <b class="term">control</b> to turn it on and off (a switch)</li></ul>',
      changes: ['Battery, wires, bulb, switch', '+ Role labels'],
      state: { roles: true, closed: false },
    },
    {
      short: 'Closed',
      title: 'A closed circuit',
      tag: 'concept',
      body: 'Close the switch and the path forms an unbroken loop from the battery\'s + terminal, through the bulb, and back to its − terminal. Current flows and the bulb lights.<br><br>This is a <b class="term">closed circuit</b>.',
      changes: ['Switch: closed', 'Current flows', 'Bulb: on'],
      state: { roles: true, closed: true },
    },
    {
      short: 'Open',
      title: 'Break it anywhere',
      tag: 'try it',
      body: 'Now the bottom wire has been cut. The switch is still closed, but the bulb goes out: a gap <b>anywhere</b> in the loop stops the current <b>everywhere</b>.<br><br>That is an <b class="term">open circuit</b>. A switch is just a controlled way of making a gap. Click the bottom wire to repair it or cut it again.',
      tip: { kind: 'know', text: 'Most "it doesn\'t work" problems in hobby electronics are open circuits: a loose jumper wire, a cold solder joint, or a dead battery contact.' },
      changes: ['Bottom wire: cut', 'Current: 0', '+ Click the wire to cut or repair it'],
      state: { closed: true, cut: true },
    },
    {
      short: 'Energy',
      title: 'The load does the work',
      tag: 'concept',
      body: 'The battery turns <b>chemical energy</b> into electrical energy. The charges carry that energy round the loop, and the bulb turns it into <b>light</b> and <b>heat</b>.<br><br>The electrons are not used up: they come back to the battery to be pushed round again. Only the energy is handed over.',
      tip: { kind: 'know', text: 'An old-style filament bulb is a better heater than a lamp: around 90% of its energy comes out as heat. LEDs turn far more of it into light.' },
      changes: ['Wire repaired', '+ Energy labels: chemical → electrical → light + heat'],
      state: { closed: true, energy: true },
    },
    {
      short: 'Short',
      title: 'A short circuit',
      tag: 'pitfall',
      body: 'Here a bare wire has been connected straight across the bulb. Charge always takes every available path, and this shortcut has almost <b>no resistance</b>, so nearly all the current rushes through it instead of the bulb.<br><br>The bulb goes dark, and the current jumps to around <b>6 A</b>, twenty times normal. The wires get hot and the battery heats up fast. This is a <b class="term">short circuit</b>.',
      tip: { kind: 'warn', text: 'A shorted lithium battery can overheat, swell and catch fire. Never let a bare wire, a coin or keys bridge a battery\'s terminals.' },
      changes: ['+ Shortcut wire across the bulb', 'Current: about 6 A', 'Bulb: off, wires: hot'],
      state: { closed: true, short: true },
    },
    {
      short: 'Fuse',
      title: 'How a fuse saves the day',
      tag: 'technique',
      body: 'Add a <b class="term">fuse</b> to the loop: a thin wire designed to melt if the current gets too high. This one is rated at 1 A.<br><br>The normal 0.3 A passes happily. When the short pulls 6 A, the fuse wire melts in a flash, opens the circuit, and the danger stops. Click the shortcut wire to remove it and add it again, or click the blown fuse to fit a new one.',
      tip: { kind: 'know', text: 'Circuit breakers at home do the same job, but they can be reset instead of replaced. Many battery packs have a protection chip that does it electronically.' },
      changes: ['+ Fuse rated 1 A', 'Short circuit → fuse blows → current 0'],
      state: { closed: true, short: true, fuse: true },
    },
    {
      short: 'Try it',
      title: 'Your turn',
      tag: 'try it',
      body: 'Use the controls to build any combination: open or close the switch, cut the wire, add the short, and decide whether to fit a fuse. Predict what the bulb and meter will do before you click.',
      changes: ['+ Controls for switch, cut, short and fuse'],
      state: { closed: true, fuse: true, controls: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>A circuit needs a <b>source</b>, a <b>path</b>, a <b>load</b> and usually a <b>control</b>.</li><li>A gap anywhere makes an <b>open circuit</b>: no current anywhere.</li><li>The load converts the <b>energy</b>; the charge just goes round.</li><li>A <b>short circuit</b> bypasses the load, so a dangerous current flows.</li><li>A <b>fuse</b> melts and opens the circuit when the current is too high.</li></ul>',
      state: { closed: true, fuse: true, controls: true },
      quiz: {
        q: 'A wire accidentally connects the two ends of a bulb. What happens?',
        options: ['The bulb gets brighter', 'Nothing changes', 'The bulb goes dark and a large current flows through the wire', 'The battery stops pushing'],
        answer: 2,
        why: 'The wire offers a path with almost no resistance, so the current bypasses the bulb. Without the bulb limiting it, the current becomes very large: a short circuit.',
      },
    },
  ],
}

const units: Lesson = {
  slug: 'units',
  title: 'Units, Prefixes & Symbols',
  summary: 'Learn the language of electronics: volts, amps, ohms and watts, milli and kilo, and schematic symbols.',
  minutes: 10,
  level: 'Beginner',
  scene: 'SceneSymbols',
  learn: [
    { text: 'The four core quantities and their units', at: 1 },
    { text: 'Prefixes: µ, m, k and M', at: 2 },
    { text: 'Shorthand like 4k7 and 100n', at: 3 },
    { text: 'Schematic symbols for common parts', at: 5 },
    { text: 'Reading a simple schematic', at: 6 },
  ],
  steps: [
    {
      short: 'Units',
      title: 'Four quantities you will use daily',
      tag: 'concept',
      body: 'Almost everything in beginner electronics comes down to four quantities:<ul><li><b>Voltage</b>, the push, in <b>volts (V)</b></li><li><b>Current</b>, the flow, in <b>amperes (A)</b>, usually just "amps"</li><li><b>Resistance</b>, how hard it is to push through, in <b>ohms (Ω)</b></li><li><b>Power</b>, how fast energy is used, in <b>watts (W)</b></li></ul>',
      tip: { kind: 'know', text: 'In formulas, current is written I (from the French "intensité"), not C. So Ohm\'s law is V = I × R.' },
      changes: ['Four quantity cards'],
      state: { view: 'units' },
    },
    {
      short: 'Prefixes',
      title: 'Prefixes: milli, kilo and friends',
      tag: 'concept',
      body: 'Electronic values span a huge range, so we use <b class="term">prefixes</b> instead of long rows of zeros. Each step is a factor of 1000:<ul><li><b>µ</b> micro = one millionth</li><li><b>m</b> milli = one thousandth</li><li><b>k</b> kilo = one thousand</li><li><b>M</b> mega = one million</li></ul>Drag the slider and watch the same value written different ways.',
      tip: { kind: 'warn', text: 'Capitalisation matters: m (milli) is a billion times smaller than M (mega).' },
      changes: ['Prefix ruler', '+ Value slider and unit picker'],
      state: { view: 'prefix', value: 0.02, unit: 'A' },
    },
    {
      short: 'Shorthand',
      title: 'Values you will see on parts',
      tag: 'technique',
      body: 'Click the examples to put them on the ruler. You will meet these every day: a <b>20 mA</b> LED, a <b>4.7 kΩ</b> resistor, a <b>100 µF</b> capacitor.<br><br>On schematics the prefix often replaces the decimal point, because a dot can vanish when a drawing is copied: <b>4k7</b> means 4.7 kΩ, <b>2R2</b> means 2.2 Ω and <b>1M</b> means 1 MΩ.',
      changes: ['+ Clickable real-world examples'],
      state: { view: 'prefix', value: 4700, unit: 'Ω', examples: true },
    },
    {
      short: 'Parts',
      title: 'Real parts…',
      tag: 'concept',
      body: 'These are the parts you have met so far, drawn the way they actually look: a battery, a resistor, a bulb, a switch and an LED.<br><br>Drawing them like this every time would be slow and messy, especially for circuits with hundreds of parts.',
      changes: ['Five components drawn realistically'],
      state: { view: 'symbols', morph: false },
    },
    {
      short: 'Symbols',
      title: '…and their symbols',
      tag: 'concept',
      body: 'So engineers draw each part as a simple <b class="term">schematic symbol</b>. Notice the battery: its <b>long</b> line is the + terminal and its <b>short</b> line is the − terminal. The LED symbol is an arrow showing which way current can flow, with little arrows for the light.<br><br>Hover a symbol to highlight its real part.',
      tip: { kind: 'know', text: 'Symbols vary a little by country. A resistor is a zigzag in the US style and a plain rectangle in the European (IEC) style. Both mean the same thing.' },
      changes: ['+ Schematic symbol under each part'],
      state: { view: 'symbols', morph: true },
    },
    {
      short: 'Schematic',
      title: 'Reading a schematic',
      tag: 'technique',
      body: 'A <b class="term">schematic</b> is a map of connections, not a picture of the layout. On the left is a real LED circuit; on the right is its schematic, deliberately drawn in a different shape but with exactly the same connections.<br><br>Lines are wires. Their length and shape don\'t matter, only what they connect. Hover any part to find its partner on the other side.',
      tip: { kind: 'know', text: 'Two very differently shaped drawings can describe exactly the same circuit, as long as the same terminals are connected.' },
      changes: ['Real circuit on the left', 'Schematic on the right', '+ Hover to match parts'],
      state: { view: 'schematic' },
    },
    {
      short: 'Dots',
      title: 'Junctions, crossings and ground',
      tag: 'technique',
      body: 'Three more conventions:<ul><li>A <b>dot</b> where wires meet means they <b>are connected</b>.</li><li>Wires that <b>cross without a dot</b> are <b>not</b> connected.</li><li>The <b class="term">ground</b> symbol marks the 0 V reference point that other voltages are measured from. In a battery circuit, it is usually the − terminal.</li></ul>',
      changes: ['+ Junction, crossing and ground symbols'],
      state: { view: 'schematic', extras: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li>Voltage <b>V</b> (volts), current <b>I</b> (amps), resistance <b>R</b> (ohms, Ω), power <b>P</b> (watts).</li><li>Prefixes step by ×1000: <b>µ</b> → <b>m</b> → base → <b>k</b> → <b>M</b>.</li><li>4k7 = 4.7 kΩ, 100n = 100 nF.</li><li>A schematic shows <b>connections</b>, not physical layout. Dot = joined, no dot = crossing.</li></ul>',
      state: { view: 'schematic', extras: true },
      quiz: {
        q: 'How many milliamps are in 0.25 A?',
        options: ['2.5 mA', '25 mA', '250 mA', '2500 mA'],
        answer: 2,
        why: '1 A = 1000 mA, so 0.25 A × 1000 = 250 mA.',
      },
    },
  ],
}

const power: Lesson = {
  slug: 'power',
  title: 'Energy, Power & Safety',
  summary: 'Watts, watt-hours and mAh, and why 9 V is harmless while the wall socket is not.',
  minutes: 10,
  level: 'Beginner',
  scene: 'ScenePower',
  learn: [
    { text: 'Power = voltage × current', at: 1 },
    { text: 'Energy = power × time (Wh, kWh)', at: 3 },
    { text: 'How long a battery lasts (mAh)', at: 4 },
    { text: 'It is current through the body that harms', at: 5 },
    { text: 'Safe habits for your workbench', at: 7 },
  ],
  steps: [
    {
      short: 'Power',
      title: 'Power: how fast energy is used',
      tag: 'concept',
      body: '<b class="term">Power</b> is how quickly energy is converted, measured in <b>watts (W)</b>. In a circuit it is simply:<div class="formula">P = V × I</div>A 12 V lamp drawing 2 A uses 24 W: every second it turns 24 joules of electrical energy into light and heat.',
      changes: ['12 V source, lamp load', 'Power readout'],
      state: { view: 'power', volts: 12, ohms: 6 },
    },
    {
      short: 'Push or flow',
      title: 'More push or more flow',
      tag: 'try it',
      body: 'Drag the sliders. Doubling the voltage on the same lamp doubles the current too, so the power goes up <b>four times</b>.<br><br>That is why voltage matters so much: small changes in push make big changes in power.',
      tip: { kind: 'know', text: 'Your laptop charger and a kettle both plug into the same socket voltage. The kettle simply draws far more current: around 10 A versus less than 1 A.' },
      changes: ['+ Voltage and resistance sliders'],
      state: { view: 'power', volts: 12, ohms: 6, controls: true },
    },
    {
      short: 'Energy',
      title: 'Energy adds up over time',
      tag: 'concept',
      body: 'Power is a <em>rate</em>. <b class="term">Energy</b> is the total: power multiplied by how long it runs. Energy companies bill you in <b>kilowatt-hours</b> (kWh): 1000 W running for one hour.<br><br>The meter is running with time sped up (1 real second = 1 minute). Watch the energy pile up.',
      tip: { kind: 'know', text: '1 Wh = 3600 J. A phone battery holds about 15 Wh, and a car battery about 600 Wh.' },
      changes: ['+ Energy meter (time sped up 60×)'],
      state: { view: 'power', volts: 12, ohms: 6, controls: true, energy: true },
    },
    {
      short: 'Batteries',
      title: 'How long will a battery last?',
      tag: 'technique',
      body: 'Battery capacity is usually printed in <b class="term">milliamp-hours</b> (mAh): how much current it can supply for how long. A 2000 mAh cell can deliver 200 mA for about:<div class="formula">2000 mAh ÷ 200 mA = 10 h</div>Change the capacity and the load and watch the battery drain.',
      tip: { kind: 'warn', text: 'Real batteries deliver less than their rating at high currents, and the voltage sags as they empty. Treat the result as a best case.' },
      changes: ['Battery gauge', '+ Capacity and load sliders'],
      state: { view: 'battery', mah: 2000, ma: 200 },
    },
    {
      short: 'Your body',
      title: 'What makes electricity dangerous',
      tag: 'concept',
      body: 'Harm comes from <b>current flowing through your body</b>. Around 1 mA is a tingle, around 10 mA makes your muscles clamp so you can\'t let go, and around 50 mA through the chest can stop the heart.<br><br>Voltage matters because it decides how much current your body\'s resistance lets through. Drag the voltage from a 9 V battery up to mains.',
      tip: { kind: 'myth', text: 'Myth: "it\'s the volts that kill, not the amps" (or the reverse). Both matter: voltage drives the current, and the current does the damage.' },
      changes: ['Body circuit, dry skin ≈ 100 kΩ', '+ Voltage slider', '+ Effect scale'],
      state: { view: 'body', volts: 9, wet: false, controls: true },
    },
    {
      short: 'Wet skin',
      title: 'Pitfall: wet skin',
      tag: 'pitfall',
      body: 'Water and sweat can cut skin resistance to around <b>1 kΩ</b>. Now even modest voltages push dangerous currents.<br><br>At mains voltage (230 V in Europe, 120 V in North America), wet skin means hundreds of milliamps: far beyond the danger line.',
      tip: { kind: 'warn', text: 'This is why bathrooms have special rules for sockets and why you should never handle mains appliances with wet hands.' },
      changes: ['Skin: wet ≈ 1 kΩ', 'Voltage: 230 V'],
      state: { view: 'body', volts: 230, wet: true, controls: true },
    },
    {
      short: 'Rules',
      title: 'Safe habits for the bench',
      tag: 'pitfall',
      body: '<ul><li>Stick to <b>batteries and USB power (≤ 12 V)</b> while you learn. Never open mains devices.</li><li><b>Disconnect power</b> before changing a circuit.</li><li>Never <b>short</b> a battery, especially lithium cells.</li><li>If something gets <b>hot, smells or smokes</b>, disconnect it straight away.</li><li>Wear <b>eye protection</b> when soldering or cutting leads.</li></ul>',
      changes: ['Dry skin, 9 V: safe'],
      state: { view: 'body', volts: 9, wet: false, controls: true, rules: true },
    },
    {
      short: 'Recap',
      title: 'Recap',
      tag: 'recap',
      body: '<ul><li><b>P = V × I</b>, measured in watts.</li><li>Energy = power × time, in joules, Wh or kWh.</li><li>Battery life ≈ capacity (mAh) ÷ load current (mA).</li><li>Current through the body does the harm; voltage and skin resistance decide how much flows.</li><li>Low voltage + dry hands = safe. Mains or wet skin = danger.</li></ul>',
      state: { view: 'body', volts: 9, wet: false, controls: true, rules: true },
      quiz: {
        q: 'A USB device draws 0.5 A at 5 V. What is its power?',
        options: ['0.1 W', '2.5 W', '5.5 W', '10 W'],
        answer: 1,
        why: 'P = V × I = 5 V × 0.5 A = 2.5 W.',
      },
    },
  ],
}

/* ═══════════════════════════════ 02 · FOUNDATIONS ═══════════════════════════════ */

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

/* ═══════════════════════════════ 03 · CIRCUITS ═══════════════════════════════ */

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
      body: 'Wire colour now shows voltage: <b style="color:var(--v-high)">orange = high</b>, <b style="color:var(--v-zero)">grey = 0 V</b>. It drops in two equal steps, <b>3 V across each bulb</b>.<br><br>Add up the drops around the loop and you get back the battery voltage. This is <b class="term">Kirchhoff\'s voltage law</b>.',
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
      body: 'Stack two resistors, R₁ on top and R₂ below, across a 9 V battery. As you saw in series circuits, the voltage <b>drops in steps</b> across them.<br><br>The wires show it: bright orange at the top (9 V), grey at the bottom (0 V).',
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

/* ═══════════════════════════════ 04 · COMPONENTS ═══════════════════════════════ */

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

/* ═══════════════════════════════ 05 · DIGITAL ═══════════════════════════════ */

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
      body: 'Digital circuits only care whether a wire is <b>high</b> (near 5 V or 3.3 V) or <b>low</b> (near 0 V). We call those <b>1</b> and <b>0</b>.<br><br>Toggle the input switch: the wire turns orange (1) or grey (0). Anything in between is a forbidden zone that gates try hard to avoid.',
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
    title: 'The Basics',
    blurb: 'What electricity actually is, before you build anything.',
    lessons: [atoms, conductors, circuits, units, power],
  },
  {
    id: '02',
    title: 'Foundations',
    blurb: 'Voltage, current and the one law that rules them.',
    lessons: [electricity, ohm, colorCode, multimeter],
  },
  {
    id: '03',
    title: 'Circuits',
    blurb: 'Combining parts: sharing voltage, splitting current.',
    lessons: [seriesParallel, divider, acdc, kirchhoff],
  },
  {
    id: '04',
    title: 'Components',
    blurb: 'The parts in every kit, and how to use them safely.',
    lessons: [
      leds,
      capacitors,
      transistors,
      inductors,
      mosfets,
    ],
  },
  {
    id: '05',
    title: 'Digital',
    blurb: 'From voltages to ones and zeros, and on to computers.',
    lessons: [
      logic,
      timer555,
      pwm,
      microcontrollers,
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
