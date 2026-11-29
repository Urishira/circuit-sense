import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Energía, potencia y seguridad',
  summary: 'Vatios, vatios-hora y mAh, y por qué 9 V es inofensivo mientras que el enchufe de la pared no lo es.',
  learn: [
    'Potencia = voltaje × corriente',
    'Energía = potencia × tiempo (Wh, kWh)',
    'Cuánto dura una batería (mAh)',
    'Lo que hace daño es la corriente que pasa por el cuerpo',
    'Hábitos seguros para tu mesa de trabajo',
  ],
  steps: [
    {
      short: 'Potencia',
      title: 'Potencia: qué tan rápido se usa la energía',
      body: 'La <b class="term">potencia</b> es la rapidez con la que se convierte la energía, y se mide en <b>vatios (W)</b>. En un circuito es simplemente:<div class="formula">P = V × I</div>Un foco de 12 V que consume 2 A usa 24 W: cada segundo convierte 24 julios de energía eléctrica en luz y calor.',
      changes: ['Fuente de 12 V, un foco como carga', 'Lectura de potencia'],
    },
    {
      short: 'Empuje o flujo',
      title: 'Más empuje o más flujo',
      body: 'Arrastra los controles. Si duplicas el voltaje en el mismo foco, la corriente también se duplica, así que la potencia sube <b>cuatro veces</b>.<br><br>Por eso el voltaje importa tanto: pequeños cambios en el empuje producen grandes cambios en la potencia.',
      tip: 'El cargador de tu laptop y un hervidor eléctrico se conectan al mismo voltaje del enchufe. El hervidor simplemente consume mucha más corriente: unos 10 A frente a menos de 1 A.',
      changes: ['+ Controles de voltaje y resistencia'],
    },
    {
      short: 'Energía',
      title: 'La energía se acumula con el tiempo',
      body: 'La potencia es una <em>tasa</em>. La <b class="term">energía</b> es el total: la potencia multiplicada por el tiempo que funciona. La compañía de luz te cobra en <b>kilovatios-hora</b> (kWh): 1000 W funcionando durante una hora.<br><br>El medidor corre con el tiempo acelerado (1 segundo real = 1 minuto). Mira cómo se acumula la energía.',
      tip: '1 Wh = 3600 J. La batería de un celular guarda unos 15 Wh, y la de un auto, unos 600 Wh.',
      changes: ['+ Medidor de energía (tiempo acelerado 60×)'],
    },
    {
      short: 'Baterías',
      title: '¿Cuánto durará una batería?',
      body: 'La capacidad de una batería suele venir impresa en <b class="term">miliamperios-hora</b> (mAh): cuánta corriente puede dar y durante cuánto tiempo. Una pila de 2000 mAh puede entregar 200 mA durante unas:<div class="formula">2000 mAh ÷ 200 mA = 10 h</div>Cambia la capacidad y el consumo, y mira cómo se descarga la batería.',
      tip: 'Las baterías reales entregan menos de lo indicado con corrientes altas, y su voltaje baja a medida que se vacían. Toma el resultado como el mejor de los casos.',
      changes: ['Indicador de batería', '+ Controles de capacidad y consumo'],
    },
    {
      short: 'Tu cuerpo',
      title: 'Qué hace peligrosa a la electricidad',
      body: 'El daño viene de la <b>corriente que pasa por tu cuerpo</b>. Alrededor de 1 mA es un cosquilleo, unos 10 mA hacen que tus músculos se contraigan y no puedas soltarte, y unos 50 mA a través del pecho pueden detener el corazón.<br><br>El voltaje importa porque decide cuánta corriente deja pasar la resistencia de tu cuerpo. Arrastra el voltaje desde una batería de 9 V hasta el de la red eléctrica.',
      tip: 'Mito: "lo que mata son los voltios, no los amperios" (o al revés). Ambos importan: el voltaje impulsa la corriente, y la corriente hace el daño.',
      changes: ['Circuito del cuerpo, piel seca ≈ 100 kΩ', '+ Control de voltaje', '+ Escala de efectos'],
    },
    {
      short: 'Piel mojada',
      title: 'Cuidado: piel mojada',
      body: 'El agua y el sudor pueden bajar la resistencia de la piel a unos <b>1 kΩ</b>. Ahora hasta voltajes modestos empujan corrientes peligrosas.<br><br>Con el voltaje de la red (230 V en Europa, 120 V en Norteamérica), la piel mojada significa cientos de miliamperios: muy por encima de la línea de peligro.',
      tip: 'Por eso los baños tienen reglas especiales para los enchufes, y por eso nunca debes manipular aparatos conectados a la red con las manos mojadas.',
      changes: ['Piel: mojada ≈ 1 kΩ', 'Voltaje: 230 V'],
    },
    {
      short: 'Reglas',
      title: 'Hábitos seguros en la mesa de trabajo',
      body: '<ul><li>Quédate con <b>baterías y alimentación USB (≤ 12 V)</b> mientras aprendes. Nunca abras aparatos conectados a la red.</li><li><b>Desconecta la alimentación</b> antes de modificar un circuito.</li><li>Nunca hagas un <b>cortocircuito</b> en una batería, sobre todo en las de litio.</li><li>Si algo se <b>calienta, huele raro o echa humo</b>, desconéctalo de inmediato.</li><li>Usa <b>lentes de protección</b> al soldar o al cortar patitas de componentes.</li></ul>',
      changes: ['Piel seca, 9 V: seguro'],
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li><b>P = V × I</b>, medida en vatios.</li><li>Energía = potencia × tiempo, en julios, Wh o kWh.</li><li>Duración de la batería ≈ capacidad (mAh) ÷ corriente de consumo (mA).</li><li>Lo que hace daño es la corriente que pasa por el cuerpo; el voltaje y la resistencia de la piel deciden cuánta fluye.</li><li>Bajo voltaje + manos secas = seguro. Red eléctrica o piel mojada = peligro.</li></ul>',
      quiz: {
        q: 'Un dispositivo USB consume 0.5 A a 5 V. ¿Cuál es su potencia?',
        options: ['0.1 W', '2.5 W', '5.5 W', '10 W'],
        why: 'P = V × I = 5 V × 0.5 A = 2.5 W.',
      },
    },
  ],
}

export default lesson
