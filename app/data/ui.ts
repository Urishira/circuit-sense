/** Strings for the app chrome (header, pager, cards…). Lesson content lives in lessons.ts and es/*.ts. */
const en = {
  'meta.title': 'Circuit Sense — electronics, interactively',
  'meta.homeTitle': 'Circuit Sense — learn electronics interactively',
  'meta.description': "Learn electronics step by step with interactive circuits: voltage, current, Ohm's law, LEDs, capacitors, transistors and logic.",

  'header.menu': 'Open lessons menu',
  'header.home': 'Circuit Sense home',
  'header.search': 'Search lessons…',
  'header.light': 'Switch to light mode',
  'header.dark': 'Switch to dark mode',
  'header.lang': 'Language',

  'home.eyebrow': 'An interactive electronics course',
  'home.headline': 'See what the *electrons* are doing.',
  'home.lede':
    'Learn electronics by poking at live circuits. Close switches, drag resistances, burn out LEDs (for free) and watch charge actually move, one small step at a time.',
  'home.continue': 'Continue: {title} →',
  'home.start': 'Start with lesson 1 →',
  'home.stats': '{lessons} lessons · {steps} interactive steps',
  'home.meta': '{minutes} min · {steps} steps · {level}',
  'home.soon': 'Coming soon',
  'home.footer': 'Built with Nuxt, GSAP and hand-drawn SVG. Electron speeds are exaggerated so you can actually see them.',

  'level.Beginner': 'Beginner',
  'level.Intermediate': 'Intermediate',

  'lesson.notFound': 'Lesson not found',
  'lesson.crumb': 'Lesson {n} of {count}',
  'lesson.minutes': '{n} min',
  'lesson.steps': '{n} steps',
  'lesson.loading': 'Loading circuit…',
  'lesson.nav': 'Step navigation',
  'lesson.back': '← Back',
  'lesson.next': 'Next: {short}',
  'lesson.nextLesson': 'Next lesson: {title}',
  'lesson.finish': 'Finish course 🎉',

  'step.count': 'Step {n} / {total}',
  'step.changed': 'What changed',
  'tip.know': 'Good to know',
  'tip.warn': 'Careful',
  'tip.myth': 'Myth buster',

  'tag.concept': 'Concept',
  'tag.technique': 'Technique',
  'tag.try it': 'Try it',
  'tag.pitfall': 'Pitfall',
  'tag.recap': 'Recap',
  'tag.analogy': 'Analogy',
  'tag.myth': 'Myth buster',

  'quiz.title': 'Check yourself',
  'quiz.right': 'Correct!',
  'quiz.wrong': 'Not quite, try again.',

  'learn.title': "You'll learn",
  'stepper.aria': 'Lesson steps',
  'stepper.title': 'In this lesson',
  'stepper.count': 'Step {n} of {total}',

  'drawer.aria': 'All lessons',
  'drawer.title': 'Course map',
  'drawer.close': 'Close menu',
  'drawer.soon': 'soon',

  'search.aria': 'Search lessons',
  'search.input': 'Search',
  'search.placeholder': 'Search: ohm, LED resistor, capacitor…',
  'search.lesson': 'lesson',
  'search.step': 'step {n}',
  'search.empty': 'No lessons match "{q}"',

  'scene.aria': 'Interactive circuit',
  'scene.electron': 'electron (−)',
  'scene.conventional': 'conventional current (+)',
  'scene.restart': 'Restart scene',
  'scene.pause': 'Pause',
  'scene.resume': 'Resume',
  'scene.pauseAria': 'Pause animation',
  'scene.resumeAria': 'Resume animation',
  'scene.fullscreen': 'Fullscreen',
  'scene.exitFullscreen': 'Exit fullscreen',
  'scene.toggleFullscreen': 'Toggle fullscreen',
}

export type UiKey = keyof typeof en

const es: Record<UiKey, string> = {
  'meta.title': 'Circuit Sense — electrónica interactiva',
  'meta.homeTitle': 'Circuit Sense — aprende electrónica de forma interactiva',
  'meta.description':
    'Aprende electrónica paso a paso con circuitos interactivos: voltaje, corriente, ley de Ohm, LEDs, capacitores, transistores y lógica.',

  'header.menu': 'Abrir el menú de lecciones',
  'header.home': 'Inicio de Circuit Sense',
  'header.search': 'Buscar lecciones…',
  'header.light': 'Cambiar a modo claro',
  'header.dark': 'Cambiar a modo oscuro',
  'header.lang': 'Idioma',

  'home.eyebrow': 'Un curso interactivo de electrónica',
  'home.headline': 'Mira qué hacen los *electrones*.',
  'home.lede':
    'Aprende electrónica jugando con circuitos vivos. Cierra interruptores, arrastra resistencias, quema LEDs (gratis) y mira cómo se mueve la carga de verdad, un pasito a la vez.',
  'home.continue': 'Continuar: {title} →',
  'home.start': 'Empieza por la lección 1 →',
  'home.stats': '{lessons} lecciones · {steps} pasos interactivos',
  'home.meta': '{minutes} min · {steps} pasos · {level}',
  'home.soon': 'Próximamente',
  'home.footer': 'Hecho con Nuxt, GSAP y SVG dibujado a mano. La velocidad de los electrones está exagerada para que puedas verlos.',

  'level.Beginner': 'Principiante',
  'level.Intermediate': 'Intermedio',

  'lesson.notFound': 'Lección no encontrada',
  'lesson.crumb': 'Lección {n} de {count}',
  'lesson.minutes': '{n} min',
  'lesson.steps': '{n} pasos',
  'lesson.loading': 'Cargando circuito…',
  'lesson.nav': 'Navegación entre pasos',
  'lesson.back': '← Atrás',
  'lesson.next': 'Siguiente: {short}',
  'lesson.nextLesson': 'Siguiente lección: {title}',
  'lesson.finish': 'Terminar el curso 🎉',

  'step.count': 'Paso {n} / {total}',
  'step.changed': 'Qué cambió',
  'tip.know': 'Bueno saberlo',
  'tip.warn': 'Cuidado',
  'tip.myth': 'Rompemitos',

  'tag.concept': 'Concepto',
  'tag.technique': 'Técnica',
  'tag.try it': 'Pruébalo',
  'tag.pitfall': 'Error común',
  'tag.recap': 'Repaso',
  'tag.analogy': 'Analogía',
  'tag.myth': 'Rompemitos',

  'quiz.title': 'Ponte a prueba',
  'quiz.right': '¡Correcto!',
  'quiz.wrong': 'Casi, inténtalo de nuevo.',

  'learn.title': 'Aprenderás',
  'stepper.aria': 'Pasos de la lección',
  'stepper.title': 'En esta lección',
  'stepper.count': 'Paso {n} de {total}',

  'drawer.aria': 'Todas las lecciones',
  'drawer.title': 'Mapa del curso',
  'drawer.close': 'Cerrar el menú',
  'drawer.soon': 'pronto',

  'search.aria': 'Buscar lecciones',
  'search.input': 'Buscar',
  'search.placeholder': 'Busca: ohm, resistencia para LED, capacitor…',
  'search.lesson': 'lección',
  'search.step': 'paso {n}',
  'search.empty': 'Ninguna lección coincide con "{q}"',

  'scene.aria': 'Circuito interactivo',
  'scene.electron': 'electrón (−)',
  'scene.conventional': 'corriente convencional (+)',
  'scene.restart': 'Reiniciar la escena',
  'scene.pause': 'Pausar',
  'scene.resume': 'Reanudar',
  'scene.pauseAria': 'Pausar la animación',
  'scene.resumeAria': 'Reanudar la animación',
  'scene.fullscreen': 'Pantalla completa',
  'scene.exitFullscreen': 'Salir de pantalla completa',
  'scene.toggleFullscreen': 'Alternar pantalla completa',
}

export const ui: Record<'en' | 'es', Record<UiKey, string>> = { en, es }
