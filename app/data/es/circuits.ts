import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Qué forma un circuito',
  summary: 'Fuente, camino, carga y control: arma un circuito, rómpelo y provoca un cortocircuito sin peligro.',
  learn: [
    'Las cuatro partes de todo circuito',
    'Circuitos abiertos vs cerrados',
    'A dónde va la energía',
    'Qué es un cortocircuito',
    'Cómo te protege un fusible',
  ],
  steps: [
    {
      short: 'Partes',
      title: 'Cuatro ingredientes',
      body: 'Todo circuito, desde una linterna hasta una computadora, tiene los mismos cuatro ingredientes:<ul><li>una <b class="term">fuente</b> que da el empuje (una batería)</li><li>un <b class="term">camino</b> por donde circula la corriente (cables)</li><li>una <b class="term">carga</b> o consumidor que hace algo útil con la energía (un foco)</li><li>normalmente un <b class="term">control</b> para encenderlo y apagarlo (un interruptor)</li></ul>',
      changes: ['Batería, cables, foco, interruptor', '+ Etiquetas de cada función'],
    },
    {
      short: 'Cerrado',
      title: 'Un circuito cerrado',
      body: 'Cierra el interruptor y el camino forma un lazo sin interrupciones desde el polo + de la batería, a través del foco, y de vuelta a su polo −. La corriente fluye y el foco se enciende.<br><br>Esto es un <b class="term">circuito cerrado</b>.',
      changes: ['Interruptor: cerrado', 'La corriente fluye', 'Foco: encendido'],
    },
    {
      short: 'Abierto',
      title: 'Rómpelo en cualquier parte',
      body: 'Ahora el cable de abajo está cortado. El interruptor sigue cerrado, pero el foco se apaga: un hueco en <b>cualquier parte</b> del lazo detiene la corriente en <b>todas partes</b>.<br><br>Eso es un <b class="term">circuito abierto</b>. Un interruptor no es más que una forma controlada de hacer un hueco. Haz clic en el cable de abajo para repararlo o cortarlo otra vez.',
      tip: 'La mayoría de los problemas de "no funciona" en la electrónica de aficionado son circuitos abiertos: un cable puente flojo, una soldadura fría o un contacto de batería en mal estado.',
      changes: ['Cable de abajo: cortado', 'Corriente: 0', '+ Haz clic en el cable para cortarlo o repararlo'],
    },
    {
      short: 'Energía',
      title: 'El consumidor hace el trabajo',
      body: 'La batería convierte <b>energía química</b> en energía eléctrica. Las cargas llevan esa energía alrededor del lazo, y el foco la convierte en <b>luz</b> y <b>calor</b>.<br><br>Los electrones no se gastan: vuelven a la batería para ser empujados otra vuelta. Solo se entrega la energía.',
      tip: 'Un foco de filamento a la antigua es mejor calefactor que lámpara: alrededor del 90% de su energía sale como calor. Los LED convierten mucha más en luz.',
      changes: ['Cable reparado', '+ Etiquetas de energía: química → eléctrica → luz + calor'],
    },
    {
      short: 'Corto',
      title: 'Un cortocircuito',
      body: 'Aquí se conectó un cable desnudo directamente entre los extremos del foco. La carga siempre toma todos los caminos disponibles, y este atajo casi <b>no tiene resistencia</b>, así que casi toda la corriente se va por él en lugar de pasar por el foco.<br><br>El foco se apaga y la corriente salta a unos <b>6 A</b>, veinte veces lo normal. Los cables se calientan y la batería se calienta rápido. Esto es un <b class="term">cortocircuito</b>.',
      tip: 'Una batería de litio en cortocircuito puede sobrecalentarse, hincharse e incendiarse. Nunca dejes que un cable desnudo, una moneda o unas llaves unan los polos de una batería.',
      changes: ['+ Cable atajo entre los extremos del foco', 'Corriente: unos 6 A', 'Foco: apagado, cables: calientes'],
    },
    {
      short: 'Fusible',
      title: 'Cómo un fusible salva el día',
      body: 'Agrega un <b class="term">fusible</b> al lazo: un alambre delgado diseñado para fundirse si la corriente sube demasiado. Este es de 1 A.<br><br>Los 0.3 A normales pasan sin problema. Cuando el corto exige 6 A, el alambre del fusible se funde en un instante, abre el circuito y el peligro se detiene. Haz clic en el cable atajo para quitarlo y volver a ponerlo, o haz clic en el fusible fundido para poner uno nuevo.',
      tip: 'Los interruptores automáticos (breakers) de casa hacen el mismo trabajo, pero se pueden restablecer en vez de reemplazarse. Muchas baterías traen un chip de protección que lo hace electrónicamente.',
      changes: ['+ Fusible de 1 A', 'Cortocircuito → el fusible se funde → corriente 0'],
    },
    {
      short: 'Pruébalo',
      title: 'Tu turno',
      body: 'Usa los controles para armar cualquier combinación: abre o cierra el interruptor, corta el cable, agrega el corto y decide si pones un fusible. Predice qué harán el foco y el medidor antes de hacer clic.',
      changes: ['+ Controles para interruptor, corte, corto y fusible'],
    },
    {
      short: 'Repaso',
      title: 'Repaso',
      body: '<ul><li>Un circuito necesita una <b>fuente</b>, un <b>camino</b>, una <b>carga</b> (consumidor) y normalmente un <b>control</b>.</li><li>Un hueco en cualquier parte crea un <b>circuito abierto</b>: no hay corriente en ningún lado.</li><li>El consumidor convierte la <b>energía</b>; la carga eléctrica solo da la vuelta.</li><li>Un <b>cortocircuito</b> se salta el consumidor, así que fluye una corriente peligrosa.</li><li>Un <b>fusible</b> se funde y abre el circuito cuando la corriente es demasiado alta.</li></ul>',
      quiz: {
        q: 'Un cable conecta por accidente los dos extremos de un foco. ¿Qué pasa?',
        options: [
          'El foco brilla más',
          'No cambia nada',
          'El foco se apaga y una corriente grande fluye por el cable',
          'La batería deja de empujar',
        ],
        why: 'El cable ofrece un camino casi sin resistencia, así que la corriente se salta el foco. Sin el foco que la limite, la corriente se vuelve muy grande: un cortocircuito.',
      },
    },
  ],
}

export default lesson
