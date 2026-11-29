import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Unidades, prefijos y símbolos',
  summary: 'Aprende el idioma de la electrónica: voltios, amperios, ohmios y vatios, mili y kilo, y los símbolos de los esquemas.',
  learn: [
    'Las cuatro magnitudes básicas y sus unidades',
    'Prefijos: µ, m, k y M',
    'Abreviaturas como 4k7 y 100n',
    'Símbolos esquemáticos de las piezas comunes',
    'Cómo leer un esquema sencillo',
  ],
  steps: [
    {
      short: 'Unidades',
      title: 'Cuatro magnitudes que usarás a diario',
      body: 'Casi todo en la electrónica para principiantes se reduce a cuatro magnitudes:<ul><li><b>Voltaje</b>, el empuje, en <b>voltios (V)</b></li><li><b>Corriente</b>, el flujo, en <b>amperios (A)</b>, también llamados "amperes"</li><li><b>Resistencia</b>, cuánto cuesta empujar a través, en <b>ohmios (Ω)</b></li><li><b>Potencia</b>, qué tan rápido se usa la energía, en <b>vatios (W)</b></li></ul>',
      tip: 'En las fórmulas, la corriente se escribe I (del francés "intensité", intensidad), no C. Por eso la ley de Ohm es V = I × R.',
      changes: ['Cuatro tarjetas de magnitudes'],
    },
    {
      short: 'Prefijos',
      title: 'Prefijos: mili, kilo y compañía',
      body: 'Los valores en electrónica abarcan un rango enorme, así que usamos <b class="term">prefijos</b> en vez de largas filas de ceros. Cada paso es un factor de 1000:<ul><li><b>µ</b> micro = una millonésima</li><li><b>m</b> mili = una milésima</li><li><b>k</b> kilo = mil</li><li><b>M</b> mega = un millón</li></ul>Arrastra el control y mira el mismo valor escrito de distintas formas.',
      tip: 'Las mayúsculas importan: m (mili) es mil millones de veces más pequeño que M (mega).',
      changes: ['Regla de prefijos', '+ Control de valor y selector de unidad'],
    },
    {
      short: 'Abreviaturas',
      title: 'Valores que verás en las piezas',
      body: 'Haz clic en los ejemplos para ponerlos en la regla. Te los vas a encontrar a diario: un LED de <b>20 mA</b>, un resistor de <b>4.7 kΩ</b>, un capacitor de <b>100 µF</b>.<br><br>En los esquemas, el prefijo suele reemplazar al punto decimal, porque un punto puede desaparecer al copiar un dibujo: <b>4k7</b> significa 4.7 kΩ, <b>2R2</b> significa 2.2 Ω y <b>1M</b> significa 1 MΩ.',
      changes: ['+ Ejemplos reales para hacer clic'],
    },
    {
      short: 'Piezas',
      title: 'Piezas reales…',
      body: 'Estas son las piezas que has visto hasta ahora, dibujadas como se ven en realidad: una batería, un resistor, un foco, un interruptor y un LED.<br><br>Dibujarlas así cada vez sería lento y engorroso, sobre todo en circuitos con cientos de piezas.',
      changes: ['Cinco componentes dibujados de forma realista'],
    },
    {
      short: 'Símbolos',
      title: '…y sus símbolos',
      body: 'Por eso los ingenieros dibujan cada pieza como un sencillo <b class="term">símbolo esquemático</b>. Fíjate en la batería: su línea <b>larga</b> es el terminal + y su línea <b>corta</b> es el terminal −. El símbolo del LED es una flecha que indica hacia dónde puede fluir la corriente, con flechitas para la luz.<br><br>Pasa el cursor sobre un símbolo para resaltar su pieza real.',
      tip: 'Los símbolos varían un poco según el país. Un resistor es un zigzag en el estilo de EE. UU. y un simple rectángulo en el estilo europeo (IEC). Los dos significan lo mismo.',
      changes: ['+ Símbolo esquemático bajo cada pieza'],
    },
    {
      short: 'Esquema',
      title: 'Cómo leer un esquema',
      body: 'Un <b class="term">diagrama esquemático</b> es un mapa de conexiones, no una foto de cómo están colocadas las piezas. A la izquierda hay un circuito real con un LED; a la derecha, su esquema, dibujado a propósito con otra forma pero con exactamente las mismas conexiones.<br><br>Las líneas son cables. Su largo y su forma no importan, solo lo que conectan. Pasa el cursor sobre cualquier pieza para encontrar su pareja del otro lado.',
      tip: 'Dos dibujos con formas muy distintas pueden describir exactamente el mismo circuito, siempre que conecten los mismos terminales.',
      changes: ['Circuito real a la izquierda', 'Esquema a la derecha', '+ Pasa el cursor para emparejar piezas'],
    },
    {
      short: 'Puntos',
      title: 'Uniones, cruces y tierra',
      body: 'Tres convenciones más:<ul><li>Un <b>punto</b> donde se juntan cables significa que <b>están conectados</b>.</li><li>Los cables que <b>se cruzan sin punto</b> <b>no</b> están conectados.</li><li>El símbolo de <b class="term">tierra</b> marca el punto de referencia de 0 V desde el que se miden los demás voltajes. En un circuito con batería, suele ser el terminal −.</li></ul>',
      changes: ['+ Símbolos de unión, cruce y tierra'],
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Voltaje <b>V</b> (voltios), corriente <b>I</b> (amperios), resistencia <b>R</b> (ohmios, Ω), potencia <b>P</b> (vatios).</li><li>Los prefijos avanzan de ×1000 en ×1000: <b>µ</b> → <b>m</b> → unidad base → <b>k</b> → <b>M</b>.</li><li>4k7 = 4.7 kΩ, 100n = 100 nF.</li><li>Un esquema muestra <b>conexiones</b>, no la disposición física. Punto = unidos, sin punto = solo se cruzan.</li></ul>',
      quiz: {
        q: '¿Cuántos miliamperios hay en 0.25 A?',
        options: ['2.5 mA', '25 mA', '250 mA', '2500 mA'],
        why: '1 A = 1000 mA, así que 0.25 A × 1000 = 250 mA.',
      },
    },
  ],
}

export default lesson
