import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'El transistor como interruptor',
  summary: 'Una corriente pequeñita controla una grande. Así es como una señal de 5 mA puede mover un motor.',
  learn: [
    'Colector, base y emisor',
    'La corriente de base controla la del colector',
    'Ganancia: Ic = β × Ib',
    'La saturación lo convierte en un interruptor',
  ],
  steps: [
    {
      short: 'Tres patas',
      title: 'Te presento al transistor NPN',
      body: 'Un <b class="term">transistor bipolar</b> tiene tres patas: <b>colector (C)</b>, <b>base (B)</b> y <b>emisor (E)</b>.<br><br>Dos circuitos lo comparten. El <b>circuito de carga</b> (9 V → motor → C → E → tierra) lleva la corriente grande. El <b>circuito de control</b> (botón → resistor → B → E) lleva una diminuta.',
      changes: ['Carga: motor de 9 V vía C–E', 'Control: botón → 1 kΩ → B'],
    },
    {
      short: 'Apagado',
      title: 'Sin corriente de base, no hay corriente de carga',
      body: 'Con el botón suelto, no entra corriente a la base. El camino colector–emisor queda <b>bloqueado</b>, como una válvula que nadie gira.<br><br>El motor tiene 9 V disponibles, pero el transistor le bloquea el camino a tierra.',
      changes: ['Ib = 0', 'Ic = 0', 'Motor: detenido'],
    },
    {
      short: 'Presiona',
      title: 'Presiona el botón',
      body: 'Haz clic en el botón (o presiona Siguiente). Un hilito de corriente, unos <b>4 mA</b>, entra a la base y, de repente, una corriente mucho mayor va del colector al emisor. <b>El motor gira.</b><br><br>Fíjate en las dos corrientes de electrones: delgada hacia la base, gruesa por la carga.',
      tip: 'La unión base–emisor se comporta como un diodo: necesita unos 0.7 V antes de que pase corriente.',
      changes: ['Botón presionado', 'Ib ≈ 4.3 mA', 'Ic ≈ 300 mA', 'Motor: girando'],
    },
    {
      short: 'Ganancia',
      title: 'Ganancia de corriente (β)',
      body: 'En su región activa el transistor <b>amplifica</b>: <span class="formula">I<sub>c</sub> = β × I<sub>b</sub></span><br><br>β (o h<sub>FE</sub>) suele estar entre 100 y 300. Usa el deslizador para variar la corriente de base: la del colector la sigue, 100× más grande, hasta topar con el límite de la carga.',
      changes: ['+ Deslizador de corriente de base', '+ Gráfica Ic vs Ib'],
    },
    {
      short: 'Saturación',
      title: 'Saturación: a tope',
      body: 'Mete suficiente corriente de base e I<sub>c</sub> ya no puede subir más, porque el motor y la fuente fijan el máximo (V/R). El transistor está <b class="term">saturado</b>: totalmente encendido, como un interruptor cerrado, con solo ~0.2 V entre C–E.<br><br>Para conmutar, siempre excita la base lo suficiente para saturarlo. Un transistor a medias se calienta.',
      changes: ['Ib alta → Ic topada en 300 mA', 'Vce ≈ 0.2 V'],
    },
    {
      short: 'Por qué',
      title: '¿Por qué no un simple cable?',
      body: 'Un pin de microcontrolador puede dar con seguridad unos <b>20 mA</b> a 3.3–5 V. Un motor quiere cientos de mA, quizá a 12 V. Conéctalos directo y el chip se muere.<br><br>El transistor permite que ese pin débil <b>conmute</b> una carga potente, de forma segura y hasta millones de veces por segundo.',
      tip: 'Los motores y relés son inductivos: pon un diodo de protección (flyback) en paralelo, o el pico de voltaje al apagarlos puede matar el transistor.',
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio',
      body: 'Presiona el botón y arrastra la corriente de base. Encuentra el punto donde la corriente de colector deja de subir: eso es la saturación.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>NPN: una corriente pequeña <b>B→E</b> controla una corriente grande <b>C→E</b>.</li><li><span class="formula">I<sub>c</sub> = β × I<sub>b</sub></span> hasta la saturación.</li><li>Saturado = interruptor totalmente cerrado (V<sub>ce</sub> ≈ 0.2 V).</li><li>Usa transistores para que los pines lógicos muevan motores, relés y tiras LED.</li></ul>',
      quiz: {
        q: 'β = 100 y la corriente de base es 2 mA. Si la carga lo permite, ¿cuánto vale Ic?',
        options: ['2 mA', '20 mA', '200 mA', '102 mA'],
        why: 'Ic = β × Ib = 100 × 2 mA = 200 mA.',
      },
    },
  ],
}

export default lesson
