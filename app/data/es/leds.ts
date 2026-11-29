import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Diodos y LEDs',
  summary: 'Una válvula de un solo sentido para la corriente, que además brilla. Aprende por qué todo LED necesita un resistor y cómo elegirlo.',
  learn: [
    'Los diodos solo conducen en un sentido',
    'El voltaje directo depende del color',
    'Por qué un LED necesita un resistor',
    'R = (Vs − Vf) / I',
  ],
  steps: [
    {
      short: 'Un sentido',
      title: 'Una válvula de un solo sentido',
      body: 'Un <b class="term">diodo</b> deja pasar la corriente en un solo sentido, como una válvula antirretorno en una tubería. Un <b class="term">LED</b> (diodo emisor de luz) es un diodo que convierte parte de esa corriente en luz.<br><br>La pata larga es el <b>ánodo (+)</b>; la pata corta, junto al borde plano, es el <b>cátodo (−)</b>.',
      changes: ['Fuente de 5 V', 'Resistor de 220 Ω', 'LED rojo: encendido'],
    },
    {
      short: 'Al revés',
      title: 'Dale la vuelta',
      body: 'Pon el LED al revés y queda en <b>polarización inversa</b>: la válvula se cierra de golpe. Sin corriente, sin luz. A estos voltajes bajos no se daña nada; simplemente no funciona.<br><br>Si un LED de tu proyecto no enciende, esto es lo primero que debes revisar.',
      changes: ['LED invertido', 'Corriente: 0'],
    },
    {
      short: 'Vf',
      title: 'Voltaje directo',
      body: 'Un LED no se comporta como un resistor. Por debajo de su <b class="term">voltaje directo</b> (V<sub>f</sub>) casi no pasa nada; por encima, la corriente se dispara. Mira el "codo" tan marcado de la curva.<br><br>V<sub>f</sub> depende del color: rojo ≈ 2.0 V, amarillo ≈ 2.1 V, verde ≈ 2.2–3 V, azul/blanco ≈ 3.2 V.',
      changes: ['+ Curva I–V', 'Rojo: Vf ≈ 2.0 V'],
    },
    {
      short: 'Sin resistor',
      title: '¿Sin resistor? Puf.',
      body: 'Quita el resistor. Ahora nada limita la corriente: la curva del LED es tan empinada que 5 V intentan empujar <b>amperes</b> a través de él. Un LED estándar de 5 mm aguanta unos <b>20 mA</b>.<br><br>El resultado: un destello, un chasquido y un LED muerto.',
      tip: 'Nunca conectes un LED directo a una batería o fuente de alimentación. Siempre agrega una resistencia limitadora.',
      changes: ['Resistor: 0 Ω', 'Corriente: muy por encima de 20 mA', 'LED destruido'],
    },
    {
      short: 'Elige R',
      title: 'Elige el resistor correcto',
      body: 'El resistor se queda con el voltaje que el LED no usa: V<sub>s</sub> − V<sub>f</sub>. Elige la corriente que quieres (digamos 15 mA) y usa la ley de Ohm:<br><br><span class="formula">R = (V<sub>s</sub> − V<sub>f</sub>) / I</span><br><br>(5 − 2) / 0.015 = 200 Ω, así que toma el siguiente valor estándar hacia arriba: <b>220 Ω</b>.',
      changes: ['Resistor: 220 Ω', 'Corriente ≈ 14 mA', 'LED: sano'],
    },
    {
      short: 'Colores',
      title: 'El color cambia las cuentas',
      body: 'Cambia a un LED <b>azul</b> (V<sub>f</sub> ≈ 3.2 V). Con los mismos 220 Ω solo quedan 1.8 V para el resistor, así que la corriente baja a unos 8 mA y brilla menos.<br><br>Para 15 mA necesitarías (5 − 3.2)/0.015 = 120 Ω.',
      changes: ['LED: rojo → azul', 'Corriente 14 → 8 mA'],
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio',
      body: 'Cambia la fuente, el resistor y el color del LED, y dale la vuelta al LED. ¿Puedes mantener cada color entre 10 y 20 mA? Intenta no quemar nada… o hazlo, aquí es gratis.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Los diodos conducen en un sentido: ánodo (+, pata larga) → cátodo (−, lado plano).</li><li>Los LEDs necesitan cerca de V<sub>f</sub> para encender: rojo ~2 V, azul/blanco ~3.2 V.</li><li><b>Siempre</b> usa un resistor en serie: <span class="formula">R = (V<sub>s</sub> − V<sub>f</sub>)/I</span></li></ul>',
      quiz: {
        q: 'Fuente de 9 V, LED blanco (Vf = 3 V), objetivo 20 mA. ¿Qué resistor usas?',
        options: ['150 Ω', '300 Ω', '450 Ω', '600 Ω'],
        why: 'R = (9 − 3) / 0.02 = 300 Ω. El valor estándar más cercano igual o mayor es 330 Ω.',
      },
    },
  ],
}

export default lesson
