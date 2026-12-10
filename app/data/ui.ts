/** Every string on the landing page, in English and Spanish. `t('key')` from useLocale(). */
const en = {
  'meta.title': 'Circuit Sense — electronics, interactively',
  'meta.homeTitle': 'Circuit Sense — learn electronics interactively',
  'meta.description':
    "Circuit Sense is an interactive electronics course on its way: live circuits for voltage, current, Ohm's law, LEDs, capacitors, transistors and logic. Join the waitlist.",

  'header.home': 'Circuit Sense home',
  'header.light': 'Switch to light mode',
  'header.dark': 'Switch to dark mode',
  'header.lang': 'Language',
  'header.join': 'Join',

  'home.badge': 'Coming soon',
  'home.headline': 'See the|electrons',
  'home.lede':
    'An interactive electronics course where you learn by poking at live circuits. Close switches, drag resistances, burn out LEDs (for free) and watch charge actually move.',
  'home.power': 'Power',
  'home.on': 'On',
  'home.off': 'Off',
  'home.featuresLabel': 'What you get',
  'home.footer': 'Built with Nuxt, GSAP and hand-drawn SVG. Electron speeds are exaggerated so you can actually see them.',

  'feature.live.title': 'Live circuits',
  'feature.live.body': 'Every idea comes with a circuit you can touch. Change one thing and see the current, the voltage and the parts react right away.',
  'feature.steps.title': 'Small steps',
  'feature.steps.body': 'Short lessons split into bite-sized steps, each with one new idea, a myth buster or a quick check, so nothing piles up.',
  'feature.bilingual.title': 'English & Spanish',
  'feature.bilingual.body': 'The whole course in both languages, switchable at any moment without losing your place.',

  'outline.eyebrow': 'The course',
  'outline.title': 'From atoms to microcontrollers',

  'chapter.01.title': 'The Basics',
  'chapter.01.blurb': 'What electricity actually is, before you build anything.',
  'chapter.02.title': 'Foundations',
  'chapter.02.blurb': 'Voltage, current and the one law that rules them.',
  'chapter.03.title': 'Circuits',
  'chapter.03.blurb': 'Combining parts: sharing voltage, splitting current.',
  'chapter.04.title': 'Components',
  'chapter.04.blurb': 'The parts in every kit, and how to use them safely.',
  'chapter.05.title': 'Digital',
  'chapter.05.blurb': 'From voltages to ones and zeros, and on to computers.',

  'join.title': 'Be the first to flip the switch',
  'join.body': "Leave your email and we'll write once, when Circuit Sense opens. No newsletter, no spam.",
  'join.label': 'Email address',
  'join.placeholder': 'you@example.com',
  'join.cta': 'Join the waitlist',
  'join.sending': 'Joining…',
  'join.note': 'One email when we launch. Unsubscribe any time.',
  'join.done': "You're on the list. We'll be in touch.",
  'join.error': 'Something went wrong. Please try again in a moment.',
  'join.closed': "Sign-ups aren't open yet. Please check back soon.",
}

export type UiKey = keyof typeof en

const es: Record<UiKey, string> = {
  'meta.title': 'Circuit Sense — electrónica interactiva',
  'meta.homeTitle': 'Circuit Sense — aprende electrónica de forma interactiva',
  'meta.description':
    'Circuit Sense es un curso interactivo de electrónica que está por llegar: circuitos en vivo para voltaje, corriente, ley de Ohm, LEDs, capacitores, transistores y lógica. Únete a la lista de espera.',

  'header.home': 'Inicio de Circuit Sense',
  'header.light': 'Cambiar a modo claro',
  'header.dark': 'Cambiar a modo oscuro',
  'header.lang': 'Idioma',
  'header.join': 'Unirme',

  'home.badge': 'Próximamente',
  'home.headline': 'Mira los|electrones',
  'home.lede':
    'Un curso interactivo de electrónica donde aprendes jugando con circuitos en vivo. Cierra interruptores, ajusta resistencias, quema LEDs (gratis) y mira cómo se mueve la carga de verdad.',
  'home.power': 'Energía',
  'home.on': 'On',
  'home.off': 'Off',
  'home.featuresLabel': 'Lo que obtienes',
  'home.footer': 'Hecho con Nuxt, GSAP y SVG dibujado a mano. La velocidad de los electrones está exagerada para que puedas verlos.',

  'feature.live.title': 'Circuitos en vivo',
  'feature.live.body': 'Cada idea viene con un circuito que puedes tocar. Cambia una cosa y mira cómo reaccionan la corriente, el voltaje y las piezas al instante.',
  'feature.steps.title': 'Pasos cortos',
  'feature.steps.body': 'Lecciones breves divididas en pasos pequeños, cada uno con una idea nueva, un mito desmentido o una pregunta rápida, para que nada se acumule.',
  'feature.bilingual.title': 'Inglés y español',
  'feature.bilingual.body': 'Todo el curso en los dos idiomas, y puedes cambiar en cualquier momento sin perder tu lugar.',

  'outline.eyebrow': 'El curso',
  'outline.title': 'De los átomos a los microcontroladores',

  'chapter.01.title': 'Lo básico',
  'chapter.01.blurb': 'Qué es realmente la electricidad, antes de construir nada.',
  'chapter.02.title': 'Fundamentos',
  'chapter.02.blurb': 'Voltaje, corriente y la ley que los gobierna.',
  'chapter.03.title': 'Circuitos',
  'chapter.03.blurb': 'Combinar piezas: repartir voltaje, dividir corriente.',
  'chapter.04.title': 'Componentes',
  'chapter.04.blurb': 'Las piezas de cualquier kit y cómo usarlas con seguridad.',
  'chapter.05.title': 'Digital',
  'chapter.05.blurb': 'De voltajes a unos y ceros, y de ahí a las computadoras.',

  'join.title': 'Sé de los primeros en encenderlo',
  'join.body': 'Déjanos tu correo y te escribiremos una sola vez, cuando abra Circuit Sense. Sin boletines ni spam.',
  'join.label': 'Correo electrónico',
  'join.placeholder': 'tu@correo.com',
  'join.cta': 'Unirme a la lista',
  'join.sending': 'Enviando…',
  'join.note': 'Un solo correo cuando lancemos. Puedes darte de baja cuando quieras.',
  'join.done': 'Ya estás en la lista. Te escribiremos pronto.',
  'join.error': 'Algo salió mal. Inténtalo de nuevo en un momento.',
  'join.closed': 'Las inscripciones aún no están abiertas. Vuelve pronto.',
}

export const ui = { en, es }
