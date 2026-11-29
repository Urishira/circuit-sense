import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'El temporizador 555',
  summary: 'El chip más famoso de la historia. Dos resistores y un capacitor lo convierten en un parpadeador, un generador de tonos o un temporizador de un solo disparo.',
  learn: [
    'Qué es el 555 y por qué está en todas partes',
    'Los ocho pines',
    'Astable: carga a través de R1 + R2, descarga a través de R2',
    'Los umbrales de ⅓ y ⅔ Vcc',
    'f ≈ 1.44 / ((R1 + 2·R2)·C) y el ciclo de trabajo',
    'Monoestable de un disparo: t = 1.1·R·C',
    'Desacoplo, pin 5 y los 555 CMOS',
  ],
  steps: [
    {
      short: 'El chip',
      title: 'Un chip que lleva el tiempo',
      body: 'El <b class="term">temporizador 555</b> es un chip de 8 pines diseñado por Hans Camenzind en <b>1971</b> y vendido por Signetics desde 1972. Probablemente sea el chip más popular de la historia: se han fabricado miles de millones, según algunas estimaciones mil millones al año en su mejor momento.<br><br>Por dentro tiene dos comparadores de voltaje, una celda de memoria (un <b>biestable o flip-flop</b>) y un transistor que hace de interruptor. Con solo dos resistores y un capacitor se convierte en un <b>reloj</b>. Aquí hace parpadear un LED por sí solo, sin microcontrolador y sin código.',
      changes: ['NE555 con 9 V', 'R1 = 10 kΩ, R2 = 47 kΩ, C = 10 µF', 'LED parpadeando'],
    },
    {
      short: 'Pines',
      title: 'Ocho pines',
      body: 'El esquema agrupa los pines por función. El chip real los numera en sentido antihorario desde el punto:<ul><li><b>1 GND</b> y <b>8 VCC</b>: alimentación (4.5–16 V para el NE555).</li><li><b>2 DISPARO (TRIG)</b>: por debajo de ⅓ Vcc, la salida se pone en alto.</li><li><b>6 UMBRAL (THR)</b>: por encima de ⅔ Vcc, la salida se pone en bajo.</li><li><b>3 SALIDA (OUT)</b>: puede absorber o entregar hasta 200 mA.</li><li><b>7 DESCARGA (DIS)</b>: se pone en corto a tierra mientras la salida está en bajo.</li><li><b>4 RESET</b>: llévalo a bajo para detener todo. Conéctalo a Vcc.</li><li><b>5 CONTROL</b>: la referencia interna de ⅔ Vcc.</li></ul>',
      tip: 'Nunca dejes el pin 4 flotando. Un reset flotante puede detener el temporizador al azar.',
      changes: ['+ Distribución de pines (vista superior)'],
    },
    {
      short: 'Carga',
      title: 'Llenar y vaciar un capacitor',
      body: 'Sigue el voltaje del capacitor. Mientras la salida está en <b>alto</b>, C se <b>carga</b> desde 9 V a través de <b>R1 + R2</b>. Cuando llega al umbral superior, la salida pasa a <b>bajo</b> y el pin 7 pone en corto a tierra la unión entre R1 y R2. Ahora C se <b>descarga</b> a través de <b>R2 solamente</b>.<br><br>Cuando ha bajado lo suficiente, la salida vuelve a alto, el pin 7 se suelta y el ciclo se repite para siempre. Ya conociste estas curvas exponenciales antes, en la temporización RC.',
      changes: ['+ Voltaje del capacitor en vivo', 'Carga: R1 + R2', 'Descarga: R2 → pin 7'],
    },
    {
      short: '⅓ – ⅔',
      title: 'Rebotando entre ⅓ y ⅔',
      body: 'Los dos umbrales salen de una cadena de tres resistores iguales de 5 kΩ dentro del chip. Muchos libros dicen que de ahí viene el nombre, aunque Camenzind contó que "555" lo eligió el departamento de marketing. A <b>⅔ Vcc (6 V)</b> el comparador de umbral pone la salida en bajo. A <b>⅓ Vcc (3 V)</b> el comparador de disparo la pone en alto.<br><br>Así que el capacitor nunca se vacía ni se llena por completo. Rebota entre 3 V y 6 V, y cada rebote invierte el pin 3: una <b class="term">onda cuadrada</b> limpia, con el LED parpadeando al mismo ritmo.',
      tip: 'El primer alto es más largo: el capacitor arranca desde 0 V, no desde 3 V. Después, todos los ciclos son iguales.',
      changes: ['+ Líneas de ⅓ y ⅔ Vcc', '+ Onda cuadrada de salida'],
    },
    {
      short: 'Fórmula',
      title: 'Ajusta la velocidad',
      body: 'Cargar toma 0.693·(R1 + R2)·C y descargar toma 0.693·R2·C. Súmalos e invierte el resultado:<br><br><span class="formula">f ≈ 1.44 / ((R1 + 2·R2) × C)</span><br><br>10 kΩ, 47 kΩ y 10 µF dan 1.44 / (104 kΩ × 10 µF) ≈ <b>1.4 Hz</b>. El <b class="term">ciclo de trabajo</b>, la fracción del tiempo en que la salida está en alto, es<br><br><span class="formula">D = (R1 + R2) / (R1 + 2·R2)</span> aquí 57 / 104 ≈ <b>55%</b>.<br><br>Mueve los deslizadores. Más R o más C significa más lento. Los ajustes rápidos se muestran en cámara lenta, con su etiqueta.',
      tip: 'Mito: "puedes poner cualquier ciclo de trabajo". En este circuito el tiempo en alto siempre incluye R1, así que D siempre queda por encima del 50%. Usa una R1 pequeña para acercarte al 50%, o pon un diodo en paralelo con R2 para bajar de ahí.',
      changes: ['+ Deslizadores de R1, R2 y C', 'f ≈ 1.4 Hz · ciclo ≈ 55%'],
    },
    {
      short: 'Un disparo',
      title: 'Monoestable: un pulso por pulsación',
      body: 'Recablea: quita R2, une los pines 6 y 7 al capacitor y pon un <b>pulsador</b> en el pin 2 (mantenido en alto por una pull-up de 10 kΩ). Este es el modo <b class="term">monoestable</b>, de un solo disparo.<br><br>Pulsa <b>Disparar</b>. El pin 2 baja de ⅓ Vcc, la salida se pone en alto y C empieza a cargarse a través de R. A ⅔ Vcc la salida cae y el pin 7 vacía C, listo para la siguiente pulsación:<br><br><span class="formula">t = 1.1 × R × C</span> 1.1 × 100 kΩ × 10 µF = <b>1.1 s</b>.',
      tip: 'Las pulsaciones durante un pulso se ignoran. Eso hace al monoestable ideal para eliminar rebotes de botones, luces temporizadas y "estirar" un pulso corto hasta convertirlo en uno limpio.',
      changes: ['Modo: monoestable', 'R = 100 kΩ, C = 10 µF', '+ Botón de disparo'],
    },
    {
      short: 'Consejos',
      title: 'Hazlo confiable',
      body: 'El NE555 clásico consume un breve pico de corriente de alimentación cada vez que su salida cambia. Esa ráfaga puede reiniciar al propio chip o molestar a sus vecinos.<ul><li>Pon un capacitor de <b>100 nF</b> justo entre los pines 8 y 1, más 10–100 µF si vas a mover cargas.</li><li>Pon un capacitor de <b>10 nF</b> del pin 5 a tierra, para que el ruido no mueva el umbral de ⅔.</li><li>Espera una precisión de ±10% o peor. Los capacitores electrolíticos tienen tolerancias amplias y fugas.</li></ul>Para proyectos con batería y de 3.3 V usa un <b class="term">555 CMOS</b> como el <b>TLC555</b> (2–15 V) o el LMC555. Mismos pines, mucha menos corriente y picos de conmutación mucho más pequeños.',
      tip: 'Las versiones CMOS no pueden entregar 200 mA. Usa un transistor o un MOSFET para cualquier cosa más grande que un LED.',
      changes: ['+ Desacoplo de 100 nF (pines 8–1)', '+ 10 nF en el pin 5'],
    },
    {
      short: 'Repaso',
      title: 'Repaso',
      body: '<ul><li>El 555 compara el voltaje de su capacitor con <b>⅓</b> y <b>⅔ Vcc</b> e invierte su salida.</li><li>Astable: carga a través de R1 + R2, descarga a través de R2. <span class="formula">f ≈ 1.44 / ((R1 + 2·R2)·C)</span></li><li>Ciclo de trabajo = (R1 + R2) / (R1 + 2·R2), siempre por encima del 50%.</li><li>Monoestable: un pulso por cada disparo, <span class="formula">t = 1.1·R·C</span></li><li>Desacopla los pines 8–1, pon un capacitor en el pin 5 y lleva el pin 4 a alto. Elige un 555 CMOS para voltajes bajos.</li></ul>',
      quiz: {
        q: 'Un 555 astable tiene R1 = 1 kΩ, R2 = 10 kΩ y C = 10 µF. ¿A qué frecuencia parpadea, aproximadamente?',
        options: ['0.7 Hz', '7 Hz', '14 Hz', '70 Hz'],
        why: 'f ≈ 1.44 / ((1 k + 2 × 10 k) × 10 µF) = 1.44 / 0.21 ≈ 6.9 Hz.',
      },
    },
  ],
}

export default lesson
