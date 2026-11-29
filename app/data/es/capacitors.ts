import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Capacitores y tiempos RC',
  summary: 'Un capacitor guarda carga como un pequeño tanque recargable. Míralo llenarse y aprende el número mágico τ = RC.',
  learn: [
    'Qué es físicamente un capacitor',
    'La carga se frena a medida que se llena',
    'La constante de tiempo τ = RC',
    'Los capacitores bloquean la DC constante',
  ],
  steps: [
    {
      short: 'Placas',
      title: 'Dos placas y un hueco',
      body: 'Un <b class="term">capacitor</b> son dos placas conductoras separadas por un aislante. Ninguna corriente puede cruzar el hueco, pero la carga sí puede <b>acumularse</b> a cada lado: + en una placa, − en la otra.<br><br>Su <b class="term">capacitancia</b> (faradios, F) indica cuánta carga guarda por cada voltio. Aquí: 100 µF, cargado a través de 10 kΩ.',
      changes: ['Batería 9 V', 'R = 10 kΩ', 'C = 100 µF (vacío)'],
    },
    {
      short: 'Carga',
      title: 'Empieza a cargar',
      body: 'Mueve el interruptor a <b>carga</b>. Se sacan electrones de una placa y se empujan hacia la otra. La corriente circula <em>alrededor</em> del circuito aunque nada cruce el hueco.<br><br>Al principio la corriente entra a toda prisa. Luego, a medida que el voltaje propio del capacitor crece y empuja en contra, <b>se frena</b>.',
      changes: ['Interruptor → carga', 'La corriente empieza alta y luego baja'],
    },
    {
      short: 'Curva',
      title: 'No es una línea recta',
      body: 'La curva de voltaje sube rápido y luego <b>se aplana</b>. Cuanto más lleno está el capacitor, menos empuje queda para llenarlo, así que va más lento. Es una curva <b>exponencial</b>.<br><br><span class="formula">V(t) = V<sub>s</sub> × (1 − e<sup>−t/RC</sup>)</span>',
      tip: 'Mito: "un capacitor se carga a ritmo constante". Eso solo pasaría con una fuente de corriente constante. A través de un resistor, siempre se va frenando.',
      changes: ['+ Curva de voltaje dibujada en vivo'],
    },
    {
      short: 'τ = RC',
      title: 'La constante de tiempo',
      body: 'Multiplica R por C y obtienes un tiempo: <span class="formula">τ = R × C</span> 10 kΩ × 100 µF = <b>1 segundo</b>.<br><br>Tras 1τ el capacitor está al <b>63%</b>; tras 5τ pasa del 99%, prácticamente lleno. Duplica R o C y todo tarda el doble.',
      changes: ['+ Marcas de τ: 63% · 86% · 95%'],
    },
    {
      short: 'Bloquea DC',
      title: 'Lleno = sin corriente',
      body: 'Cuando el capacitor alcanza el voltaje de la batería, ya no queda diferencia que empuje la carga, y la corriente <b>se detiene</b>.<br><br>Por eso los capacitores <b>bloquean la DC constante</b> pero dejan pasar las señales que cambian. Se usan en todas partes, desde el acoplamiento de audio hasta el filtrado de fuentes de alimentación.',
      changes: ['Vc ≈ 9 V', 'Corriente → 0'],
    },
    {
      short: 'Descarga',
      title: 'Déjalo ir',
      body: 'Mueve el interruptor a <b>descarga</b>. Ahora el capacitor hace de batería: empuja corriente en sentido contrario por el resistor y enciende el LED hasta agotarse, otra vez siguiendo una curva exponencial.<br><br>El flash de una cámara funciona igual: suelta toda su carga en unos pocos milisegundos.',
      changes: ['Interruptor → descarga', 'La corriente va en sentido contrario', 'El LED brilla y luego se apaga'],
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio',
      body: 'Cambia R y C, y luego carga y descarga. Predice cuánto tardarán 5τ antes de tocar el interruptor.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Un capacitor guarda carga en dos placas separadas por un aislante.</li><li>La carga/descarga a través de R es <b>exponencial</b>, no lineal.</li><li><span class="formula">τ = RC</span>: 63% en 1τ, ~lleno en 5τ.</li><li>La DC constante deja de circular cuando está lleno.</li></ul>',
      quiz: {
        q: 'R = 100 kΩ y C = 10 µF. ¿Cuánto tarda, más o menos, en quedar prácticamente lleno?',
        options: ['1 s', '5 s', '0.1 s', '50 s'],
        why: 'τ = 100 000 × 0.00001 = 1 s. "Lleno" son unos 5τ = 5 segundos.',
      },
    },
  ],
}

export default lesson
