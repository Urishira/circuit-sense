import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Resistencia y ley de Ohm',
  summary: 'Una sola ecuación gobierna casi todos los circuitos. Mueve el voltaje y la resistencia y mira cómo responde la corriente.',
  learn: [
    'Qué es la resistencia (y su unidad, el ohm)',
    'V = I × R y cómo despejarla',
    'Potencia: por qué se calientan los resistores',
    'Una batería fija el voltaje, no la corriente',
  ],
  steps: [
    {
      short: 'Resistencia',
      title: 'Conoce la resistencia',
      body: 'Un <b class="term">resistor</b> dificulta a propósito el paso de la corriente, como un tramo estrecho de tubería. Su <b class="term">resistencia</b> se mide en <b>ohms (Ω)</b>.<br><br>Aquí una fuente de 5 V empuja a través de un resistor de 100 Ω y fluyen <b>50 mA</b>.',
      changes: ['Fuente 5 V', 'Resistor 100 Ω', 'Corriente 50 mA'],
    },
    {
      short: 'Más empuje',
      title: 'Duplica el voltaje…',
      body: 'Sube la fuente a 10 V. Con el doble de empuje a través del mismo resistor, la corriente se <b>duplica</b> a 100 mA.<br><br>En la gráfica, el punto sube por una línea recta. La corriente es <b>proporcional</b> al voltaje.',
      changes: ['Fuente 5 V → 10 V', 'Corriente 50 → 100 mA', '+ Gráfica V–I'],
    },
    {
      short: 'Estréchalo',
      title: '…o duplica la resistencia',
      body: 'Ahora mantén 10 V pero usa un resistor de 200 Ω. El doble de oposición <b>reduce a la mitad</b> la corriente, de vuelta a 50 mA.<br><br>La línea de la gráfica queda <b>más plana</b>: su pendiente es 1/R.',
      changes: ['Resistor 100 → 200 Ω', 'Corriente 100 → 50 mA', 'La pendiente se reduce a la mitad'],
    },
    {
      short: 'V = I × R',
      title: 'La ley de Ohm',
      body: 'Ambos experimentos caben en una sola regla: <span class="formula">V = I × R</span><br><br>Haz clic en una letra del triángulo para taparla, y el triángulo te muestra cómo calcularla a partir de las otras dos. Por ejemplo, I = V ÷ R = 10 ÷ 200 = 0.05 A.',
      tip: 'Usa unidades coherentes: voltios, amperios, ohms. 50 mA son 0.05 A; 4.7 kΩ son 4700 Ω.',
      changes: ['+ Triángulo de Ohm (haz clic en una letra)'],
    },
    {
      short: 'Calor',
      title: 'Potencia: los resistores se calientan',
      body: 'Un resistor convierte energía eléctrica en <b>calor</b>. El ritmo al que lo hace es la <b class="term">potencia</b>, en vatios: <span class="formula">P = V × I</span><br><br>Con 12 V en 100 Ω: I = 0.12 A, así que P = 1.44 W. Un resistor pequeño estándar aguanta <b>0.25 W</b>, así que este se chamuscaría.',
      tip: 'Compara siempre P = V²/R con la potencia nominal del resistor. Un resistor caliente cambia de valor, huele mal y al final se quema.',
      changes: ['Fuente 12 V', 'Potencia 1.44 W > 0.25 W nominal', 'Resistor sobrecalentado'],
    },
    {
      short: 'V fijo',
      title: 'Una batería fija el voltaje',
      body: 'Una idea equivocada muy común es que una batería siempre entrega la misma corriente. No es así: mantiene el <b>voltaje</b> estable y la <b>resistencia decide la corriente</b>.<br><br>Mueve R y observa: V no cambia, I salta de un lado a otro.',
      tip: 'Mito: "una batería de 9 V da 9 V de corriente". Voltios y amperios son cosas distintas. La batería fija V; el circuito fija I.',
      changes: ['+ Deslizador de resistencia', 'Voltaje fijo en 9 V'],
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio libre',
      body: 'Ahora los dos deslizadores están libres. Intenta predecir la corriente <em>antes</em> de soltar y luego compruébala en el medidor.<br><br>Reto: encuentra una combinación que dé exactamente <b>20 mA</b> (pista: 5 V y 250 Ω, o 9 V y 450 Ω…).',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>La <b>resistencia</b> (Ω) se opone a la corriente.</li><li><span class="formula">V = I × R</span>: doble V → doble I; doble R → mitad de I.</li><li><span class="formula">P = V × I</span>: los resistores convierten potencia en calor; respeta su potencia nominal.</li><li>La batería fija el voltaje; la resistencia del circuito fija la corriente.</li></ul>',
      quiz: {
        q: 'Una batería de 9 V se conecta a un resistor de 1 kΩ. ¿Qué corriente fluye?',
        options: ['9 A', '9 mA', '0.9 mA', '1 A'],
        why: 'I = V ÷ R = 9 ÷ 1000 = 0.009 A, es decir, 9 mA.',
      },
    },
  ],
}

export default lesson
