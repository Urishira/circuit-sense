import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Cómo usar un multímetro',
  summary: 'La herramienta que usarás en todos tus proyectos. Aprende dónde van las puntas para voltios, amperios y ohms, y el error que le quema el fusible.',
  learn: [
    'Las partes de un multímetro: pantalla, selector y bornes',
    'Medir voltaje sobre una pieza, en paralelo',
    'Medir corriente en serie, con el cable rojo cambiado de borne',
    'Por qué el modo amperios sobre una batería quema el fusible',
    'Medir resistencia con el circuito apagado',
    'Comprobar conexiones con el pitido de continuidad',
    'Rango automático, rango manual y "OL"',
  ],
  steps: [
    {
      short: 'El medidor',
      title: 'Conoce el multímetro',
      body: 'Un <b class="term">multímetro</b> son tres medidores en una caja: un <b>voltímetro</b>, un <b>amperímetro</b> y un <b>óhmetro</b>. Es la herramienta más útil de tu mesa de trabajo.<br><br>Tiene una <b>pantalla</b>, un <b>selector</b> que elige qué medir y tres <b class="term">bornes</b> para los cables. El cable <b>negro</b> siempre va en <b>COM</b>. El cable <b>rojo</b> va en <b>VΩ</b> para casi todo, y solo se cambia a <b>A</b> para medir corriente.',
      tip: 'Muchos medidores baratos marcan el borne rojo como "VΩmA" y añaden otro aparte de "10A". La idea es la misma: un borne para voltios y ohms, otro para amperios.',
      changes: ['Multímetro digital, selector en OFF', 'Cable negro en COM, cable rojo en VΩ', 'Circuito: batería de 9 V, interruptor, resistor de 470 Ω, LED rojo'],
    },
    {
      short: 'Voltaje',
      title: 'Voltaje: puntas sobre la pieza',
      body: 'Gira el selector a <b>V⎓</b> (voltios DC). El voltaje siempre se mide <b>entre dos puntos</b>, así que toca con las puntas <b>los dos extremos</b> de la pieza, a su lado. Esto es medir <b class="term">en paralelo</b>: no hay que desconectar nada.<br><br>Sobre el resistor el medidor marca <b>7.00 V</b>. El LED se queda con los otros 2 V de los 9 V de la batería.',
      tip: 'Mito: "invertir las puntas daña el medidor". En voltios DC solo aparece un signo menos. Pon la roja en el lado de mayor voltaje para obtener una lectura positiva.',
      changes: ['Selector: V⎓', 'Puntas sobre el resistor (en paralelo)', 'Lectura: 7.00 V'],
    },
    {
      short: 'Corriente',
      title: 'Corriente: abre el lazo',
      body: 'La corriente es el flujo <em>a través</em> de un cable, así que el medidor tiene que volverse <b>parte del lazo</b>. <b>Abre el circuito</b> y cierra el hueco con el medidor para que cada electrón tenga que pasar por él. Esto es medir <b class="term">en serie</b>.<br><br>Cambia el <b>cable rojo al borne A</b> y gira el selector a <b>A⎓</b>. El medidor marca <b>14.9 mA</b>, y la ley de Ohm está de acuerdo: 7 V ÷ 470 Ω.',
      tip: 'En la posición A el medidor es casi un simple cable por dentro, con muy poca resistencia, así que apenas altera el circuito. Un pequeño fusible protege el borne de corriente.',
      changes: ['Cable inferior desconectado', 'Cable rojo cambiado al borne A', 'Selector: A⎓', 'Lectura: 14.9 mA'],
    },
    {
      short: 'Fusible',
      title: 'Error: amperios sobre la batería',
      body: 'Este es el error clásico. Acabas de medir corriente y luego "revisas rápido la batería" sin regresar el cable rojo. En modo amperios el medidor es <b>casi un cortocircuito</b>, así que al ponerlo sobre la batería pasan varios amperios de golpe.<br><br>El <b class="term">fusible</b> interno del medidor se quema en una fracción de segundo. La pantalla cae a cero y el medidor no puede volver a medir corriente hasta que cambies el fusible.',
      tip: 'Nunca pongas un amperímetro sobre una batería o una fuente. Después de cada medición de corriente, regresa el cable rojo a VΩ de inmediato. Cambia un fusible quemado solo por otro exactamente del mismo valor.',
      changes: ['Selector aún en A⎓, cable rojo aún en A', 'Puntas sobre la batería: unos 3.6 A', 'Fusible del medidor quemado'],
    },
    {
      short: 'Resistencia',
      title: 'Resistencia: primero apaga',
      body: 'Gira el selector a <b>Ω</b> y regresa el cable rojo a <b>VΩ</b>. El medidor mide la resistencia enviando su <b>propia corriente diminuta</b> a través de la pieza, así que el circuito debe estar <b>apagado</b>. Con la alimentación encendida, la lectura no significa nada.<br><br>Con el interruptor abierto no hay nada más conectado sobre el resistor, y el medidor marca <b>470 Ω</b>: amarillo, violeta, marrón, tal como decía el código de colores.',
      tip: 'En un circuito más grande, otras piezas en paralelo le dan al medidor un segundo camino, y la lectura sale demasiado baja. Para un valor exacto, saca primero una pata de la pieza del circuito.',
      changes: ['Interruptor de alimentación: apagado', 'Selector: Ω, cable rojo de vuelta en VΩ', 'Lectura: 470 Ω'],
    },
    {
      short: 'Continuidad',
      title: 'Continuidad: escucha el pitido',
      body: 'La posición de <b class="term">continuidad</b> (el símbolo de onda de sonido) responde una sola pregunta: <b>¿están bien conectados estos dos puntos?</b> Si la resistencia entre ellos es mínima, el medidor da un <b>pitido</b>, así puedes mantener la vista en las puntas.<br><br>Toca los dos extremos de un cable: ¡pip! Úsalo para encontrar cables rotos, soldaduras malas y cortocircuitos accidentales. Igual que en modo Ω, úsalo con la alimentación <b>apagada</b>.',
      tip: 'El umbral del pitido depende del medidor, normalmente entre unos 10 Ω y 70 Ω. Junta primero las dos puntas para comprobar que el pitido funciona.',
      changes: ['Selector: continuidad •)))', 'Puntas en los dos extremos de un cable', 'Pitido: unos 0.2 Ω'],
    },
    {
      short: 'Pruébalo',
      title: 'Tu turno: toma algunas lecturas',
      body: 'Gira el selector (haz clic en sus etiquetas o usa los botones) y elige dónde van las puntas. Predice la lectura antes de mirar.<ul><li>Voltios sobre el LED, luego sobre la batería.</li><li>Elige un <b>rango manual</b>. En 2 V la batería muestra <b>OL</b> (fuera de límite), así que elige el rango justo por encima de lo que esperas.</li><li>Amperios sobre el LED: se apaga, porque el medidor lo pone en corto.</li><li>Ω con la alimentación encendida, o sobre la batería.</li></ul>',
      tip: 'Un medidor de rango automático elige el rango por ti. En uno manual, empieza por el rango más alto y ve bajando. Los medidores antiguos muestran un "1" solitario en lugar de "OL" cuando el rango es demasiado bajo.',
      changes: ['+ Controles de selector y puntas', '+ Control de rango (en V⎓)', '+ Interruptor de alimentación y cambio de fusible'],
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Cable negro en <b>COM</b>. Cable rojo en <b>VΩ</b> para voltios, ohms y continuidad.</li><li><b>Voltaje</b>: puntas <b>sobre</b> la pieza, en paralelo. No hay nada que desconectar.</li><li><b>Corriente</b>: <b>abre el lazo</b> y pon el medidor en serie, con el cable rojo en el borne <b>A</b>.</li><li>Nunca pongas el modo amperios sobre una batería o fuente: el fusible se quema.</li><li><b>Resistencia</b> y <b>continuidad</b>: alimentación <b>apagada</b>, idealmente con la pieza fuera del circuito.</li><li><b>OL</b> significa fuera de rango: elige uno más alto.</li></ul>',
      quiz: {
        q: 'Quieres medir la corriente que pasa por un LED. ¿Cómo conectas el medidor?',
        options: [
          'Puntas sobre el LED, cable rojo en VΩ',
          'Abre el circuito y pon el medidor en serie, con el cable rojo en el borne A',
          'Puntas sobre la batería, cable rojo en el borne A',
          'Saca el LED y usa la posición Ω',
        ],
        why: 'La corriente tiene que pasar por el medidor, así que va en serie, en un hueco del lazo, con el cable rojo en el borne A (o mA). El modo amperios sobre la batería solo quemaría el fusible.',
      },
    },
  ],
}

export default lesson
