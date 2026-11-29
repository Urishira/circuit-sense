import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'MOSFETs',
  summary: 'Un transistor que controlas con voltaje en vez de corriente. Abre un canal con un campo eléctrico y conmuta amperios casi sin calor.',
  learn: [
    'Compuerta, drenador y fuente',
    'Un voltaje en la compuerta (no una corriente) abre un canal',
    'El voltaje umbral no es "totalmente encendido"',
    'R(DS)on y por qué los MOSFET se mantienen fríos',
    'MOSFET de nivel lógico vs. estándar',
    'La compuerta flotante y la resistencia pull-down',
    'Diodos flyback para motores',
  ],
  steps: [
    {
      short: 'Tres patas',
      title: 'Conoce al MOSFET',
      body: 'Un <b class="term">MOSFET</b> es otro tipo de transistor que funciona como interruptor. Sus tres patas son la <b>compuerta (G)</b>, el <b>drenador (D)</b> y la <b>fuente (S)</b>.<br><br>Esta es la forma más común de usarlo, llamada conmutación <b class="term">low-side</b> (del lado bajo): 12 V → motor → drenador, y fuente → tierra. La compuerta decide si el camino drenador–fuente conduce. Ahora mismo la compuerta está a 0 V, así que el motor está apagado.',
      tip: 'El BJT de la lección anterior necesitaba una <em>corriente</em> de base. Un MOSFET solo necesita un <em>voltaje</em> en la compuerta. Esa única diferencia cambia cómo diseñas con él.',
      changes: ['Carga: 12 V → motor → D–S → tierra', 'Compuerta a 0 V', 'Motor: detenido'],
    },
    {
      short: 'Canal',
      title: 'Sube la compuerta: aparece un canal',
      body: 'Mira adentro. La compuerta es una placa de metal apoyada sobre una capa de <b>vidrio</b> (óxido de silicio) mucho más delgada que una pompa de jabón. Debajo hay silicio <b>tipo p</b>, que normalmente bloquea el camino entre las dos islas <b>tipo n</b> bajo la fuente y el drenador.<br><br>Observa cómo el voltaje de compuerta sube a 5 V y luego mueve tú el deslizador. La compuerta positiva <b>atrae electrones</b> contra el vidrio hasta que forman un <b class="term">canal</b> delgado que une fuente y drenador. Fluye corriente y el motor gira.<br><br>Ahora revisa el medidor de corriente de compuerta: <b>≈ 0</b>. Nada atraviesa el vidrio. La compuerta funciona solo con su <em>campo eléctrico</em>.',
      tip: 'Mito: "la compuerta de un MOSFET no consume nada de corriente". La compuerta es un pequeño capacitor (aquí de unos 1.7 nF). Cada vez que conmutas, toma un breve trago de corriente para cargarse o descargarse. Después se queda en nanoamperios.',
      changes: ['+ Corte del canal', '+ Deslizador del voltaje de compuerta', 'Corriente de compuerta ≈ 0'],
    },
    {
      short: 'Umbral',
      title: 'Umbral no es "encendido"',
      body: 'El <b class="term">voltaje umbral</b> V<sub>GS(th)</sub> es donde el canal <em>empieza</em> a formarse. Las hojas de datos lo miden con una corriente de drenador diminuta, normalmente <b>250 µA</b>. No es el voltaje que enciende el MOSFET por completo.<br><br>La curva lo muestra. Justo encima del umbral el MOSFET está <b>a medias</b>: a 2 V el motor recibe 0.75 A mientras el MOSFET cae 6 V. Eso es <span class="formula">P = 6 V × 0.75 A = 4.5 W</span> de calor. En un encapsulado TO-220 sin disipador (unos 62 °C por watt), eso lo cocinaría.',
      tip: 'Un interruptor debe estar totalmente apagado o totalmente encendido. Pasar despacio por el medio está bien; quedarse ahí es como mueren los MOSFET.',
      changes: ['+ Curva Id vs Vgs', 'Vgs = 2 V: encendido a medias', 'Calor ≈ 4.5 W'],
    },
    {
      short: 'R(on)',
      title: 'Totalmente encendido: un resistor diminuto',
      body: 'Lleva la compuerta muy por encima del umbral y el canal se vuelve una resistencia muy pequeña, la <b class="term">resistencia de encendido R<sub>DS(on)</sub></b>. Para esta pieza es de unos <b>0.025 Ω</b> a 5 V. El calor entonces es<br><br><span class="formula">P = I² × R<sub>DS(on)</sub></span> 1.5² × 0.025 ≈ <b>0.06 W</b>, apenas tibio.<br><br>Un BJT saturado siempre cae al menos ~0.2–0.3 V (unos 0.45 W aquí) <em>y</em> necesita de 15 a 150 mA de corriente de base para llevar 1.5 A. Por eso los MOSFET mueven la mayoría de los motores, tiras de LED y fuentes de alimentación.',
      tip: '¿Necesitas más corriente? Los MOSFET se reparten bien la carga cuando los pones en paralelo, y las piezas con R(DS)on de unos pocos miliohmios son baratas.',
      changes: ['Vgs = 5 V: totalmente encendido', 'R(DS) ≈ 25 mΩ', '+ Tabla MOSFET vs BJT'],
    },
    {
      short: 'Nivel lógico',
      title: 'Nivel lógico vs. estándar',
      body: 'Muchos MOSFET de potencia populares son piezas <b>estándar</b>: umbral de 2–4 V, y R<sub>DS(on)</sub> garantizada solo a <b>V<sub>GS</sub> = 10 V</b>. Desde un pin de microcontrolador de 3.3 V, este apenas conduce (unos 30 mA). Incluso a 5 V solo está encendido a medias, cae 2.4 V y genera ~3 W de calor.<br><br>Un <b class="term">MOSFET de nivel lógico</b> tiene un umbral de alrededor de 1–2 V y está totalmente encendido a 3.3–5 V. Cambia la pieza y compara las dos curvas.<br><br>Cómo distinguirlos: busca en la hoja de datos una <b>R<sub>DS(on)</sub> especificada a V<sub>GS</sub> = 4.5 V</b> (o 2.5 V para placas de 3.3 V). Los nombres también dan pistas: el IRL<b>Z44N</b> es de nivel lógico, el IRF<b>Z44N</b> no.',
      tip: 'Los umbrales varían de una pieza a otra. Un MOSFET estándar puede "funcionar" con 5 V en tu mesa de trabajo y calentarse en el siguiente lote.',
      changes: ['Pieza: estándar', 'Señal de compuerta 3.3 V', '+ Selector de pieza, la otra curva punteada'],
    },
    {
      short: 'Flotante',
      title: 'Nunca dejes la compuerta flotando',
      body: 'Mientras un microcontrolador arranca, sus pines son <b>entradas</b>, no salidas. No están conectados a nada (<b class="term">Hi-Z</b>). Una compuerta sin conectar es un pequeño capacitor que guarda carga suelta y capta ruido de tu mano o de cables cercanos. El motor da tirones, gira a medias o <b>arranca solo</b>.<br><br>Mira cómo parpadea la compuerta. Luego activa la <b>pull-down</b>: una <b>resistencia de 10 kΩ</b> de compuerta a fuente lleva la compuerta a 0 V cuando nada la controla, así que el MOSFET queda <b>apagado</b> por defecto.',
      tip: 'Muchos también ponen un resistor pequeño (unos 100 Ω) en serie con la compuerta. Limita ese trago de corriente al cargarla y calma las oscilaciones en cables largos.',
      changes: ['Pin del driver: Hi-Z', 'Pull-down: quitada', 'Compuerta flotante → parpadeo'],
    },
    {
      short: 'Flyback',
      title: 'Los motores patean de vuelta: agrega un diodo',
      body: 'Un motor es una bobina, y la corriente de una bobina no puede detenerse al instante. Córtala de golpe y el motor sube el voltaje del drenador, a menudo a <b>decenas o cientos de voltios</b>, hasta que algo se rompe. Normalmente, tu MOSFET.<br><br>Pulsa <b>Apagar</b> y mira la advertencia. Luego activa el <b class="term">diodo flyback</b> (cátodo a +12 V) y vuelve a encender y apagar: ahora la corriente da vueltas por el diodo y se extingue sin hacer daño.',
      tip: 'Un 1N4007 basta para un simple encendido/apagado. Para controlar la velocidad con PWM rápido, usa un diodo Schottky rápido como el 1N5819.',
      changes: ['+ Patada inductiva al apagar', '+ Botón del diodo flyback'],
    },
    {
      short: 'Repaso',
      title: 'Repaso',
      body: '<ul><li>MOSFET de canal N: un <b>voltaje</b> en la compuerta abre un canal drenador–fuente. La compuerta está aislada, así que casi no consume corriente.</li><li>V<sub>GS(th)</sub> es donde <em>empieza</em> a conducir. Pásate bastante de él, o se queda a medias y se calienta.</li><li>Totalmente encendido, es un resistor diminuto: <span class="formula">P = I² × R<sub>DS(on)</sub></span></li><li>Con pines de 3.3–5 V, usa una pieza de <b>nivel lógico</b>.</li><li>Pon siempre una <b>pull-down</b> en la compuerta, y un <b>diodo flyback</b> en paralelo con motores y relés.</li></ul>',
      quiz: {
        q: 'Un MOSFET con R(DS)on = 0.02 Ω lleva 3 A. ¿Cuánto calor genera?',
        options: ['0.06 W', '0.18 W', '0.6 W', '3 W'],
        why: 'P = I² × R = 3² × 0.02 = 9 × 0.02 = 0.18 W. No hace falta disipador.',
      },
    },
  ],
}

export default lesson
