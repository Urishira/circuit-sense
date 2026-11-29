import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Átomos, electrones y carga',
  summary: 'Haz zoom en la materia para encontrar las diminutas partículas con carga de las que realmente trata todo circuito.',
  learn: [
    'De qué están hechos los átomos',
    'Carga positiva y negativa',
    'Cargas opuestas se atraen, cargas iguales se repelen',
    'Por qué los metales tienen electrones libres',
    'Electricidad estática vs corriente eléctrica',
    'Qué son un culombio y un amperio',
  ],
  steps: [
    {
      short: 'Átomos',
      title: 'Todo está hecho de átomos',
      body: 'Tu escritorio, el aire, un cable de cobre: todo está hecho de <b class="term">átomos</b>, demasiado pequeños para verlos. Un grano de arena tiene más átomos que estrellas hay en la Vía Láctea.<br><br>Cada átomo tiene un centro pesado, el <b class="term">núcleo</b>, con <b class="term">electrones</b> aún más diminutos zumbando a su alrededor. La electricidad es la historia de esos electrones.',
      tip: 'Esta imagen de "planetas alrededor de un sol" está simplificada. Los electrones reales se comportan más como nubes difusas, pero la imagen simple es todo lo que necesitas para los circuitos.',
      changes: ['Zoom a un solo átomo'],
    },
    {
      short: 'Carga',
      title: 'Protones, neutrones, electrones',
      body: 'El núcleo contiene <b class="term">protones</b>, que tienen carga <b>positiva</b> (+), y <b class="term">neutrones</b>, que no tienen carga. Cada electrón tiene una carga <b>negativa</b> (−) exactamente del mismo tamaño.<br><br>Normalmente un átomo tiene tantos electrones como protones, así que las cargas se cancelan y el átomo es <b class="term">neutro</b>. Usa los botones para agregar o quitar un electrón y observa la carga total.',
      tip: 'Un átomo al que le falta o le sobra un electrón se llama ion. La carga nunca se crea ni se destruye; solo cambia de lugar.',
      changes: ['+ Etiquetas de las partículas', '+ Botones para agregar / quitar un electrón', '+ Contador de carga'],
    },
    {
      short: 'Fuerzas',
      title: 'Los opuestos se atraen',
      body: 'Las cargas se empujan y tiran unas de otras sin tocarse. Las cargas <b>opuestas</b> (+ y −) se <b>atraen</b>. Las cargas <b>iguales</b> (+ y +, o − y −) se <b>repelen</b>.<br><br>Cambia la carga de cada bola y mira cómo se mueven. Esta fuerza invisible es la que empuja a los electrones por cada cable.',
      tip: 'Un objeto con carga también atrae débilmente a uno neutro: empuja los electrones del objeto neutro hacia un lado. Por eso un globo frotado se pega a la pared.',
      changes: ['Dos bolas con carga', '+ Selectores de carga para cada bola'],
    },
    {
      short: 'Metales',
      title: 'Los metales tienen electrones libres',
      body: 'En la mayoría de los materiales, cada electrón se queda atado a su propio átomo. Los metales son diferentes. Cada átomo de cobre tiene <b>un electrón exterior</b> que apenas está sujeto, y en el cobre sólido esos electrones se sueltan y vagan entre los átomos.<br><br>Estos <b class="term">electrones libres</b> forman una especie de "mar de electrones" dentro del metal. Se mueven al azar a toda velocidad, pero en todas las direcciones a la vez, así que en promedio no van a ninguna parte.',
      tip: 'El movimiento aleatorio es rápido, de unos mil kilómetros por segundo. Como apunta en todas direcciones, no transporta corriente.',
      changes: ['Dentro de un trozo de cable de cobre', 'Átomos de cobre fijos (+) y electrones libres que vagan (−)'],
    },
    {
      short: 'Estática',
      title: 'Mover carga: electricidad estática',
      body: 'Frota un globo contra un suéter de lana y los electrones saltan de la lana al globo. Ahora el globo tiene electrones <b>de más</b> (negativo) y a la lana le <b>faltan</b> algunos (positiva).<br><br>Presiona <b>Frotar</b> unas cuantas veces. Las cargas quedan desequilibradas, así que los dos se atraen. Eso es la <b class="term">electricidad estática</b>: carga que se acumuló y se queda quieta.',
      tip: 'La pequeña descarga al tocar la manija de una puerta es la carga extra escapando en una chispita. Por una fracción de segundo, eso es una corriente eléctrica.',
      changes: ['Lana y un globo, ambos neutros', '+ El botón Frotar mueve electrones'],
    },
    {
      short: 'Corriente',
      title: 'Empújalos a todos hacia un lado: corriente',
      body: 'De vuelta dentro del cobre. Ahora conecta una batería: su extremo <b>−</b> repele a los electrones y su extremo <b>+</b> los atrae. Además del vaivén aleatorio, cada electrón libre empieza a <b>derivar</b> hacia el extremo +.<br><br>Esa deriva constante de carga es una <b class="term">corriente eléctrica</b>. Usa el deslizador para cambiar el empuje y mira cómo la deriva se acelera.',
      tip: 'Mito: "la electricidad son electrones corriendo por el cable a la velocidad de la luz". La deriva es lenta, a menudo menos de un milímetro por segundo. Lo que viaja rápido es el empujón, como en un tubo largo que ya está lleno de canicas.',
      changes: ['+ Batería conectada: − a la izquierda, + a la derecha', '+ Deslizador de empuje', 'Los electrones derivan a la derecha'],
    },
    {
      short: 'Contar',
      title: 'Contar carga: culombios y amperios',
      body: 'Un electrón es demasiado pequeño para contar con él, así que los agrupamos. Un <b class="term">culombio</b> (C) son unos <b>6 240 000 000 000 000 000</b> electrones.<br><br>La corriente es cuántos culombios pasan por un punto cada segundo. Un culombio por segundo es un <b class="term">amperio</b> (A). La puerta de la escena cuenta los electrones que la cruzan, aunque en realidad cada punto representa un paquete enorme de ellos.',
      tip: 'El cable de un cargador de celular lleva de 1 a 3 A. Son miles de millones de miles de millones de electrones cruzando cada segundo, cada uno avanzando apenas.',
      changes: ['+ Puerta de conteo', '+ Cruces netos por segundo'],
    },
    {
      short: 'Repaso',
      title: 'Repaso',
      body: '<ul><li>La materia está hecha de <b>átomos</b>: protones (+), neutrones (0) y electrones (−).</li><li>Las cargas <b>opuestas</b> se atraen, las cargas <b>iguales</b> se repelen.</li><li>Los metales tienen <b>electrones libres</b> que pueden moverse entre los átomos.</li><li>La electricidad <b>estática</b> es carga acumulada; la <b>corriente</b> es carga que se mueve de forma constante en un sentido.</li><li>1 amperio = 1 culombio de carga que pasa por segundo.</li></ul>',
      quiz: {
        q: '¿Por qué el cobre conduce tan bien la electricidad?',
        options: [
          'Contiene protones extra',
          'Sus electrones exteriores pueden moverse libremente entre los átomos',
          'Almacena electricidad dentro de sus átomos',
          'Los propios átomos de cobre fluyen por el cable',
        ],
        why: 'Cada átomo de cobre suelta un electrón exterior. Esos electrones libres pueden derivar por el metal, así que un pequeño empujón produce una corriente. Los átomos se quedan en su lugar.',
      },
    },
  ],
}

export default lesson
