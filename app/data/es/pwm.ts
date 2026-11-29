import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'PWM y atenuación',
  summary: 'Un pin digital solo puede estar encendido o apagado. Conmútalo lo bastante rápido y podrás atenuar LEDs, ajustar la velocidad de motores y mover servos.',
  learn: [
    'Un pin digital solo está encendido o apagado',
    'Ciclo de trabajo: la fracción del tiempo que está encendido',
    'Voltaje promedio = ciclo × V(alto)',
    'Por qué la conmutación rápida se ve estable, y cuándo hay parpadeo',
    'analogWrite(pin, 0–255) y por qué el brillo no es lineal',
    'Controlar la velocidad de un motor con un MOSFET',
    'Los servos leen el ancho de pulso, no el voltaje promedio',
  ],
  steps: [
    {
      short: 'Todo o nada',
      title: 'Un pin solo está encendido o apagado',
      body: 'Un <b class="term">pin digital</b> de un microcontrolador tiene exactamente dos opciones: <b>HIGH</b> (5 V en un Arduino Uno) o <b>LOW</b> (0 V). No existe un botón de "2.5 V, por favor".<br><br>Entonces, ¿cómo atenúas un LED? Aquí el pin se enciende medio segundo y se apaga otro medio segundo. El osciloscopio de la izquierda dibuja el voltaje del pin a lo largo del tiempo: una <b class="term">onda cuadrada</b>. Por ahora es solo un parpadeo lento.',
      changes: ['Pin 9 → 220 Ω → LED rojo', 'Conmuta una vez por segundo (1 Hz)', 'LED: parpadeando'],
    },
    {
      short: 'Ciclo',
      title: 'Ciclo de trabajo: cuánto tiempo está encendido',
      body: 'Ahora el pin conmuta <b>490 veces por segundo</b>, demasiado rápido para verlo, y el LED simplemente se ve más tenue. Lo que fija el brillo es el <b class="term">ciclo de trabajo</b>: la parte de cada ciclo que el pin pasa en HIGH.<br><br><span class="formula">ciclo = tiempo encendido ÷ periodo</span><br><br>Arrastra el control ⇔ del osciloscopio (o usa el deslizador). 0% es siempre apagado, 100% es siempre encendido, y todo lo de en medio es una mezcla. La velocidad de conmutación nunca cambia, solo el tiempo encendido.',
      tip: 'Este truco se llama PWM, modulación por ancho de pulso: modulas (cambias) el ancho de cada pulso.',
      changes: ['Frecuencia: 490 Hz', 'Ciclo: 25%', '+ Control del ciclo en el osciloscopio'],
    },
    {
      short: 'Promedio',
      title: 'El voltaje promedio',
      body: 'Todo lo que es lento, como tu ojo, un motor o un multímetro, no puede seguir 490 pulsos por segundo. Responde al <b>promedio</b>, la línea amarilla punteada:<br><br><span class="formula">V<sub>prom</sub> = ciclo × V<sub>alto</sub></span><br><br>25% de 5 V = <b>1.25 V</b>. 50% = 2.5 V. 80% = 4 V. Arrastra el control y mira cómo la línea lo sigue.',
      tip: 'Mito: "PWM da un voltaje más bajo". No es así. El pin siempre está a 5 V completos o a 0 V. Solo el promedio es más bajo; por eso un medidor rápido o un osciloscopio siguen mostrando pulsos de 5 V.',
      changes: ['+ Línea de voltaje promedio', 'Ciclo 25% → 1.25 V de promedio'],
    },
    {
      short: 'Parpadeo',
      title: 'Lo bastante rápido para engañar al ojo',
      body: '¿Por qué 490 Hz se ve estable? Tu ojo mezcla los destellos rápidos (<b class="term">persistencia de la visión</b>). Por encima de unos <b>100 Hz</b> casi nadie ve parpadeo. Por debajo de unos <b>60 Hz</b> la mayoría sí, sobre todo con el rabillo del ojo o cuando la luz se mueve.<br><br>La frecuencia empieza en 25 Hz: con parpadeo. Súbela hasta la zona verde. Luego presiona <b>Cámara lenta</b> para estirar el tiempo y ver lo que el LED hace <em>de verdad</em> a 490 Hz: encenderse y apagarse en cada ciclo.',
      tip: 'Por debajo de unos 12 Hz esta pantalla puede mostrar cada destello real. Entre eso y ~80 Hz la escena simula el titileo, porque una pantalla de 60 fps no puede mostrar el parpadeo real.',
      changes: ['Frecuencia: 25 Hz (¡parpadeo!)', '+ Escala de frecuencia', '+ Deslizador de frecuencia y cámara lenta'],
    },
    {
      short: 'analogWrite',
      title: 'analogWrite(pin, 0–255)',
      body: 'En un Arduino nunca mides los pulsos tú mismo. Basta una línea:<br><br><code>analogWrite(9, 128);</code><br><br>El valor es de <b>8 bits</b>: 0 = siempre apagado, 255 = siempre encendido, 128 ≈ 50%. En un Uno, solo los pines marcados con <b>~</b> pueden hacerlo (3, 5, 6, 9, 10, 11). La mayoría funcionan a unos <b>490 Hz</b>; los pines 5 y 6, a unos <b>980 Hz</b>. El hardware sigue generando pulsos por su cuenta mientras tu programa hace otras cosas.<br><br>Fíjate en las barras debajo del osciloscopio: 50% de potencia no <em>se ve</em> la mitad de brillante.',
      tip: 'Tu ojo es mucho más sensible a los cambios con poca luz que con mucha. Para que los fundidos se vean parejos, los programas usan una tabla de corrección gamma: "la mitad de brillo" necesita solo ~15% de ciclo (analogWrite ≈ 37), no 128.',
      changes: ['+ Código: analogWrite(9, valor)', '+ Potencia vs brillo percibido'],
    },
    {
      short: 'Motores',
      title: 'Control de velocidad de un motor',
      body: 'Un pin no puede alimentar un motor. Un pin del Uno debería entregar unos <b>20 mA</b> (40 mA es el máximo absoluto), y un motor pequeño pide cientos. Así que el pin controla la <b>compuerta</b> (gate) de un <b class="term">MOSFET</b>, que enciende y apaga la propia fuente de 9 V del motor.<br><br>La inercia del motor suaviza los pulsos, así que su <b>velocidad sigue al ciclo de trabajo</b>. Arrastra el ciclo y luego activa la cámara lenta: cada pulso le da un empujón al rotor, y entre pulsos sigue girando por inercia.',
      tip: 'Pon siempre un diodo de rueda libre (flyback) en paralelo con el motor. Y si zumba a 490 Hz, es normal: los controladores de motor suelen usar PWM de ~20 kHz para quedar por encima de lo que oímos.',
      changes: ['Carga: LED → motor', 'El pin 9 controla la compuerta de un MOSFET', 'El motor usa su propia fuente de 9 V'],
    },
    {
      short: 'Servos',
      title: 'Los servos leen el pulso, no el promedio',
      body: 'Un <b class="term">servomotor</b> (servo) de modelismo también recibe pulsos, pero juega otro juego. Espera un pulso cada <b>20 ms</b> más o menos (50 Hz), y el <b>ancho</b> de ese pulso fija su <em>posición</em>: unos <b>1 ms</b> en un extremo, <b>1.5 ms</b> en el centro y <b>2 ms</b> en el otro extremo.<br><br>Arrastra el ancho de pulso. El ciclo de trabajo apenas cambia (5–10%), pero el brazo recorre todo su rango. Así que no controles un servo con <code>analogWrite()</code>: a 490 Hz recibe una temporización incorrecta. Usa la biblioteca <b>Servo</b> (<code>myservo.write(90)</code>).',
      tip: 'El rango de 1–2 ms es una convención, no una ley: algunos servos van más allá, y unos cubren 90° y otros 180°. Y alimenta los servos con su propia fuente de 5 V. Sus picos de corriente pueden reiniciar tu placa.',
      changes: ['Carga: servo', 'Trama fija de 20 ms', '+ Deslizador de ancho de pulso'],
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Un pin digital solo está en HIGH o LOW. PWM lo conmuta rápido para simular niveles intermedios.</li><li><b>Ciclo de trabajo</b> = tiempo encendido ÷ periodo; <span class="formula">V<sub>prom</sub> = ciclo × V<sub>alto</sub></span></li><li>Por encima de ~100 Hz el ojo ve luz estable; por debajo de ~60 Hz hay parpadeo.</li><li><code>analogWrite(pin, 0–255)</code> en los pines ~ (≈490 Hz en un Uno, 980 Hz en los pines 5 y 6).</li><li>Motores: PWM a un MOSFET, nunca al motor directamente. Servos: pulsos de 1–2 ms cada 20 ms.</li></ul>Prueba todas las cargas y todos los deslizadores.',
      quiz: {
        q: 'Un Uno ejecuta analogWrite(9, 64). ¿Qué voltaje promedio da el pin 9, más o menos?',
        options: ['1.25 V', '2.5 V', '3.75 V', '0.64 V'],
        why: '64 ÷ 255 ≈ 25% de ciclo, y 25% × 5 V ≈ 1.25 V. El pin en sí sigue saltando entre 0 V y 5 V.',
      },
    },
  ],
}

export default lesson
