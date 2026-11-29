import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Leyes de Kirchhoff',
  summary: 'Dos reglas sencillas (lo que entra tiene que salir, y toda malla suma cero) que te permiten resolver cualquier circuito.',
  learn: [
    'Qué son los nodos y las mallas',
    'LCK: corriente que entra = corriente que sale',
    'LVK: toda malla suma cero',
    'Resolver un circuito de dos mallas con ambas leyes',
    'Convención de signos y respuestas negativas',
  ],
  steps: [
    {
      short: 'Nodos y mallas',
      title: 'Nodos y mallas',
      body: 'Este circuito no es puramente en serie ni puramente en paralelo: una batería de 9 V, <b>R₁ = 200 Ω</b> en serie, y luego <b>R₂ = 150 Ω</b> y <b>R₃ = 300 Ω</b> en paralelo.<br><br>Dos palabras lo desbloquean. Un <b class="term">nodo</b> es cualquier punto donde se unen cables (aquí, A y B). Una <b class="term">malla</b> es cualquier camino cerrado que puedas recorrer y que termine donde empezó. En 1845 Gustav Kirchhoff escribió dos reglas sobre nodos y mallas, y juntas pueden resolver <em>cualquier</em> circuito.',
      tip: 'Un nodo es todo el tramo de cable conectado, no solo el punto. Todo lo que está unido por cable simple es un solo nodo, a un solo voltaje.',
      changes: ['9 V · R₁ 200 Ω · R₂ 150 Ω ∥ R₃ 300 Ω', 'Nodos A y B marcados', 'Mallas 1 y 2 marcadas'],
    },
    {
      short: 'LCK',
      title: 'Ley de corrientes: lo que entra tiene que salir',
      body: 'Mira el nodo A. La corriente <b>I₁</b> llega por R₁ y luego se divide en <b>I₂</b> (hacia abajo por R₂) e <b>I₃</b> (hacia R₃).<br><br><b class="term">Ley de corrientes de Kirchhoff (LCK)</b>: la corriente total que entra a un nodo es igual a la total que sale. <span class="formula">I₁ = I₂ + I₃</span><br><br>Aquí: 30 mA = 20 mA + 10 mA. La carga no se puede acumular en un cable ni desaparecer de él, así que cada electrón que llega tiene que salir.',
      tip: 'R₂ tiene la mitad de resistencia que R₃, así que lleva el doble de corriente. La corriente prefiere el camino fácil, pero cada camino recibe su parte.',
      changes: ['+ Flechas de corriente en el nodo A', '+ Comprobación LCK: 30 mA = 20 mA + 10 mA'],
    },
    {
      short: 'Tuberías',
      title: 'Como agua en una unión en T',
      body: 'Imagina tuberías de agua. Si entran 3 litros por segundo a una unión en T, tienen que salir 3 litros por segundo entre sus dos ramas: digamos 2 por un lado y 1 por el otro. Las tuberías no guardan agua ni la fabrican.<br><br>La corriente se comporta igual. El nodo B hace lo contrario: los chorros de 20 mA y 10 mA se <b>juntan</b> otra vez en 30 mA que regresan a la batería.',
      tip: 'Mito: "los resistores gastan corriente". No es así. La misma corriente que sale de la batería regresa a ella. Lo que se gasta es energía, y eso aparece como caídas de voltaje.',
      changes: ['Electrones mostrados como agua', '3 L/s entran = 2 L/s + 1 L/s salen'],
    },
    {
      short: 'LVK',
      title: 'Ley de voltajes: toda malla regresa a cero',
      body: 'Sigue al marcador por la malla 1. Al subir por la batería gana <b>+9 V</b>. Al cruzar R₁ en el sentido de la corriente pierde <b>6 V</b>, luego al cruzar R₂ pierde <b>3 V</b>, y está de vuelta donde empezó.<br><br><b class="term">Ley de voltajes de Kirchhoff (LVK)</b>: alrededor de cualquier malla cerrada, las subidas y caídas de voltaje suman cero. <span class="formula">+9 V − 6 V − 3 V = 0</span>',
      tip: 'Piensa en una caminata. Subes 9 m, bajas 6 m, luego otros 3 m, y estás de vuelta en el coche. Por muy enredado que sea el sendero, un viaje de ida y vuelta tiene subida total cero. El voltaje es altitud eléctrica.',
      changes: ['+ Cables coloreados por voltaje', '+ Marcador recorriendo la malla 1', '+9 V − 6 V − 3 V = 0'],
    },
    {
      short: 'Resuélvelo',
      title: 'Dos leyes, dos mallas, una respuesta',
      body: 'Haz como si no conocieras las corrientes. Llámalas I₁, I₂ e I₃, y escribe una ecuación por regla:<ul><li>LCK en A: <b>I₁ = I₂ + I₃</b></li><li>Malla 1: <b>9 − 200·I₁ − 150·I₂ = 0</b></li><li>Malla 2: <b>−300·I₃ + 150·I₂ = 0</b></li></ul>Tres ecuaciones, tres incógnitas. La malla 2 da I₂ = 2·I₃, así que I₁ = 3·I₃. La malla 1 queda entonces 9 = 600·I₃ + 300·I₃, así que <b>I₃ = 10 mA</b>, I₂ = 20 mA e I₁ = 30 mA.',
      tip: 'En la malla 2 el marcador baja por R₃ con la corriente (−3 V) y sube por R₂ en contra de ella (+3 V). La malla externa también funciona, pero no da información nueva: es solo la malla 1 más la malla 2.',
      changes: ['Recorriendo la malla 2', '+ Elige qué malla recorrer'],
    },
    {
      short: 'Signos',
      title: '¿Adivinaste mal el sentido? Sigue adelante',
      body: 'En circuitos más grandes no sabrás hacia dónde fluye cada corriente. No pasa nada: <b>supón</b> un sentido para cada una, dibuja la flecha y no la cambies.<br><br>Supongamos que adivinamos que I₃ fluye <em>hacia</em> el nodo A desde R₃. Entonces la LCK dice I₁ + I₃ = I₂, así que 30 mA + I₃ = 20 mA, e <b>I₃ = −10 mA</b>. El signo menos no es un error. Solo significa que la corriente en realidad fluye al revés: 10 mA saliendo de A.',
      tip: 'Sé consistente. Cruzar un resistor en el sentido de tu corriente supuesta es una caída (−IR), en contra es una subida (+IR), y cruzar una batería de − a + es una subida. Si cambias de reglas a mitad de la malla, el resultado no sirve para nada.',
      changes: ['Flecha de I₃ supuesta al revés', 'Resultado: I₃ = −10 mA', 'Los electrones siguen fluyendo por donde de verdad van'],
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio',
      body: 'Cambia la batería y los tres resistores. Las dos leyes se cumplen con cualquier combinación: el nodo siempre cuadra y toda malla siempre regresa a 0 V.<br><br>Prueba a hacer R₃ diminuto y mira cómo se lleva casi toda I₁. Luego haz R₁ enorme y observa dónde cae la mayor parte del voltaje.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Un <b>nodo</b> es una unión; una <b>malla</b> es cualquier camino cerrado.</li><li><b>LCK</b>: corriente que entra = corriente que sale, porque la carga se conserva.</li><li><b>LVK</b>: las subidas y caídas alrededor de cualquier malla suman cero, porque la energía se conserva.</li><li>Supón el sentido de las corrientes, aplica las reglas de signos de forma consistente y lee una respuesta negativa como "va al revés".</li></ul>',
      quiz: {
        q: 'Tres cables se unen en un nodo. Por el primero entran 50 mA y por el segundo salen 20 mA. ¿Qué lleva el tercer cable?',
        options: ['30 mA saliendo del nodo', '70 mA saliendo del nodo', '30 mA entrando al nodo', 'Nada'],
        why: 'LCK: lo que entra tiene que salir, así que 50 mA = 20 mA + I. El tercer cable lleva 30 mA saliendo del nodo.',
      },
    },
  ],
}

export default lesson
