import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Conductores y aislantes',
  summary: 'Pon distintos materiales en un circuito y descubre cuáles dejan pasar la carga, y por qué.',
  learn: [
    'Qué hace a un conductor',
    'Qué hace a un aislante',
    'Materiales intermedios',
    'Por qué los cables son de cobre envuelto en plástico',
    'Tu cuerpo también conduce',
  ],
  steps: [
    {
      short: 'Banco',
      title: 'Un circuito con un hueco',
      body: 'Aquí hay una batería de 9 V y un foco, pero el cable de abajo tiene un <b>hueco</b> con una ranura. Lo que pongamos en la ranura pasa a formar parte del circuito.<br><br>Ahora mismo la ranura solo tiene aire, y el foco sigue apagado. La lupa muestra lo que pasa dentro de la ranura a escala atómica.',
      changes: ['Batería de 9 V', 'Ranura de prueba: aire', 'Lupa sobre la ranura'],
    },
    {
      short: 'Cobre',
      title: 'Cobre: un conductor',
      body: 'Mete una barra de cobre. El foco se enciende a todo brillo, exactamente como si el cable no tuviera hueco.<br><br>Mira en la lupa: el cobre está lleno de <b>electrones libres</b>, así que el empuje de la batería los mueve con facilidad. Un material que deja fluir la carga fácilmente es un <b class="term">conductor</b>.',
      tip: 'La plata conduce un poco mejor que el cobre, pero el cobre es mucho más barato. El oro se usa en los conectores porque nunca se corroe.',
      changes: ['Ranura de prueba: cobre', 'Foco: brillo máximo'],
    },
    {
      short: 'Plástico',
      title: 'Plástico: un aislante',
      body: 'Cambia a plástico. El foco se apaga.<br><br>En el plástico cada electrón está fuertemente atado a su propio átomo. Pueden vibrar en su lugar, pero no pueden viajar, así que no pasa carga. Un material así es un <b class="term">aislante</b>. El caucho, el vidrio, la madera seca y el aire también son aislantes.',
      tip: 'El cobre conduce unas 100 000 000 000 000 000 000 veces mejor que el plástico. Pocas propiedades físicas abarcan un rango tan enorme.',
      changes: ['Ranura de prueba: plástico', 'Foco: apagado', 'Lupa: electrones pegados a sus átomos'],
    },
    {
      short: 'Intermedios',
      title: 'En algún punto intermedio',
      body: 'No todo es un conductor perfecto o un aislante perfecto. El grafito de un lápiz tiene <em>algunos</em> electrones libres: el foco brilla, pero solo débilmente.<br><br>El agua salada conduce de otra manera: la sal disuelta se separa en <b class="term">iones</b> con carga que pueden nadar por el agua. Cuánto se opone un material al flujo se llama su <b class="term">resistencia</b>, que conocerás a fondo en la lección de la ley de Ohm.',
      tip: 'El agua pura en realidad es mala conductora. El agua del grifo, el agua de mar y el sudor conducen bien gracias a las sales y minerales disueltos en ellos.',
      changes: ['Ranura de prueba: grafito de lápiz', 'Foco: tenue'],
    },
    {
      short: 'Cables',
      title: 'Por qué los cables son así',
      body: 'Ahora mira un cable real en corte transversal. Usa <b>los dos</b> tipos de material: un <b>núcleo de cobre</b> que lleva la corriente, envuelto en una <b>funda de plástico</b> para que la corriente no se escape hacia tus dedos ni al cable de al lado.<br><br>Todos los cables que tienes, desde uno USB hasta el de la tetera eléctrica, están hechos así.',
      tip: 'El cable flexible usa muchos hilos delgados de cobre en vez de uno grueso, para poder doblarse sin romperse.',
      changes: ['Lupa: corte del cable', 'Núcleo de cobre + aislamiento de plástico'],
    },
    {
      short: 'Pruébalo',
      title: 'Tu turno: pruébalo todo',
      body: 'Elige cualquier material y observa el foco, la corriente y la lupa. Intenta clasificarlos en tres grupos: <b>conductores</b>, <b>malos conductores</b> y <b>aislantes</b>.',
      changes: ['+ Selector de material'],
    },
    {
      short: 'Tú',
      title: 'Cuidado: tú también eres conductor',
      body: 'Tu cuerpo es sobre todo agua salada, así que conduce. La piel seca se opone mucho (unos 100 kΩ de mano a mano), así que 9 V solo hacen pasar unos <b>90 µA</b> por ti. Ni siquiera lo vas a sentir.<br><br>La piel mojada puede bajar esa resistencia cien veces, y el voltaje de la red eléctrica es 25 veces mayor que 9 V. Esa combinación puede ser mortal. La lección de Energía y seguridad lo explica en detalle.',
      tip: 'Nunca experimentes con la electricidad de la red (el enchufe de la pared). Todo en este curso está pensado para baterías de 12 V o menos.',
      changes: ['Ranura de prueba: mano humana (seca)', 'Corriente: unos 90 µA'],
    },
    {
      short: 'Repaso',
      title: 'Repaso',
      body: '<ul><li>Los <b>conductores</b> (metales) tienen electrones libres, así que la carga fluye con facilidad.</li><li>Los <b>aislantes</b> (plástico, caucho, vidrio, aire) sujetan con fuerza sus electrones, así que casi nada fluye.</li><li>Algunos materiales quedan en medio (grafito, agua salada).</li><li>Los cables combinan ambos: un núcleo de cobre dentro de un aislamiento de plástico.</li></ul>',
      quiz: {
        q: '¿Por qué el cobre de un cable está envuelto en plástico?',
        options: [
          'Para que el cobre conduzca mejor',
          'Para mantener la corriente dentro del cobre, lejos de las personas y de otros cables',
          'Para almacenar carga para después',
          'El plástico es más barato que el cobre',
        ],
        why: 'El plástico es un aislante. Mantiene la corriente fluyendo por el núcleo de cobre en vez de que se fugue hacia tu mano o a un cable vecino.',
      },
    },
  ],
}

export default lesson
