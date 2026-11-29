import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Inductores y relés',
  summary: 'Una bobina de cable convierte la corriente en magnetismo, no se deja apurar y muerde cuando la cortas. Ponla a trabajar en un relé.',
  learn: [
    'La corriente en una bobina crea un campo magnético',
    'Los inductores se oponen a los cambios de corriente',
    'Inductor vs capacitor',
    'El pico de voltaje al apagar',
    'Por qué toda bobina necesita un diodo flyback',
    'Cómo funciona un relé',
    'Contactos COM, NA y NC',
  ],
  steps: [
    {
      short: 'Electroimán',
      title: 'La corriente crea un campo magnético',
      body: 'Enrolla un cable en una <b class="term">bobina</b>, hazle pasar corriente y se convierte en imán: un <b class="term">electroimán</b>. Cada vuelta suma su campo al de las demás, y un núcleo de hierro lo concentra todavía más.<br><br>Más corriente da un campo más fuerte, y sin corriente no hay campo. Haz clic en el interruptor y mira las líneas de campo.',
      tip: 'Motores, bocinas, relés y transformadores se basan en esto: entra electricidad, sale magnetismo (y viceversa).',
      changes: ['Batería 9 V → interruptor → bobina', 'Las líneas de campo crecen con la corriente'],
    },
    {
      short: 'Arranque lento',
      title: 'No se deja apurar',
      body: 'Mira la gráfica al cerrar el interruptor. La corriente no salta de golpe a sus 100 mA finales: <b>sube poco a poco</b>.<br><br>Mientras el campo crece, induce en la bobina un voltaje que empuja <em>en contra</em> del cambio: la <b class="term">fuerza contraelectromotriz</b>. Empieza en los 9 V completos y se desvanece cuando la corriente se estabiliza. Esta propiedad es la <b class="term">inductancia</b> (L), y se mide en henrios (H).<br><br><span class="formula">V = L × ΔI/Δt</span>',
      tip: 'Es la misma forma de curva que un capacitor cargándose. La constante de tiempo es τ = L/R: 0.9 H ÷ 90 Ω = 10 ms. La escena va 100× más lenta para que puedas verlo.',
      changes: ['+ Gráficas de corriente y fuerza contraelectromotriz', 'Corriente: 0 → 100 mA en unos 5τ'],
    },
    {
      short: 'Volante',
      title: 'Corriente con inercia',
      body: 'Un inductor actúa como un <b>volante de inercia</b> pesado dentro de una tubería de agua. Cuesta ponerlo a girar, así que el flujo arranca despacio. Una vez que gira, quiere seguir girando, así que el flujo tampoco puede detenerse al instante.<br><br>Enciende y apaga el interruptor varias veces. La corriente siempre cambia suavemente: la bobina pelea contra cada cambio, en ambos sentidos. (La pieza bajo la bobina deja que la corriente se apague con seguridad. Más sobre eso en dos pasos.)',
      tip: 'Un capacitor se opone a los cambios bruscos de voltaje; un inductor, a los cambios bruscos de corriente. Con DC constante, un capacitor lleno es un circuito abierto, mientras que un inductor es solo un pedazo de cable.',
      changes: ['+ Control del interruptor', 'La corriente sube y baja suavemente'],
    },
    {
      short: 'El pico',
      title: 'Apágalo y te muerde',
      body: 'Quitamos el diodo y el interruptor acaba de abrirse a plena corriente. Ahora la corriente no tiene a dónde ir, pero la bobina insiste en mantenerla, así que su voltaje sube lo que haga falta (<b>cientos de voltios</b>) hasta que una chispa salta el hueco del interruptor.<br><br>Ese es el <b class="term">pico de voltaje</b> (fuerza contraelectromotriz). Un apagado más rápido significa un ΔI/Δt mayor y un pico más grande. Picotea los contactos del interruptor y puede matar un transistor diseñado para solo unas decenas de voltios.',
      tip: 'Motores, solenoides, bobinas de relé y zumbadores son inductores. Apaga uno con un transistor sin protección y el transistor puede morir a la primera.',
      changes: ['Diodo flyback retirado', 'Interruptor abierto a plena corriente', 'Pico ≈ 150 V · chispa en el hueco'],
    },
    {
      short: 'Diodo flyback',
      title: 'Dale a la corriente a dónde ir',
      body: 'Pon un <b class="term">diodo de protección (flyback)</b> en paralelo con la bobina, apuntando "al revés": cátodo hacia el lado +. Mientras el interruptor está cerrado, el diodo está en polarización inversa y no hace nada.<br><br>Al apagar, la corriente de la bobina da la vuelta por el diodo y se extingue suavemente. El voltaje de la bobina queda limitado a una caída de diodo (unos 0.7 V) en sentido contrario, así que el interruptor solo ve unos <b>9.7 V</b> en lugar de cientos.',
      tip: 'Cualquier diodo común, como un 1N4007 o un 1N4148, sirve para bobinas de relé pequeñas. La contra: la corriente baja más despacio, así que el relé se suelta unos milisegundos más tarde.',
      changes: ['+ Diodo flyback', 'Al apagar: la corriente circula por el diodo', 'Pico limitado: el interruptor ve ≈ 9.7 V'],
    },
    {
      short: 'Relé',
      title: 'Un interruptor accionado por un imán',
      body: 'Un <b class="term">relé</b> pone a trabajar al electroimán. Cuando la bobina recibe corriente, atrae una <b class="term">armadura</b> de hierro con un <em>clic</em> audible, que mueve el contacto común de <b>NC</b> a <b>NA</b>. Cuando la bobina se apaga, un resorte la regresa.<br><br>El circuito de la bobina (5 V, unos 70 mA) y el de la lámpara (12 V, 0.5 A) no comparten <b>ningún cable</b>. Solo los une un campo magnético.',
      tip: 'Mito: "el voltaje de la bobina llega a la carga". Los dos circuitos están aislados eléctricamente. Así un microcontrolador de 5 V puede conmutar con seguridad una carga grande mediante un relé adecuado.',
      changes: ['Vista del relé', 'Bobina encendida → la armadura baja → lámpara encendida'],
    },
    {
      short: 'NA / NC',
      title: 'Normalmente abierto o normalmente cerrado',
      body: 'Un relé conmutado tiene tres terminales de carga: <b class="term">COM</b> (común), <b class="term">NA</b> (normalmente abierto: unido a COM solo mientras la bobina está encendida) y <b class="term">NC</b> (normalmente cerrado: unido mientras la bobina está apagada). "Normalmente" significa "con la bobina sin alimentar".<br><br>Aquí un <b>transistor</b> NPN maneja la bobina desde un pin lógico, igual que el motor de la lección de transistores, con el diodo flyback en paralelo con la bobina. Cambia la lámpara entre NA y NC y alterna el pin.',
      tip: 'Prueba a quitar el diodo y luego apagar: el pico le cae al transistor. Los módulos de relé ya hechos siempre traen uno.',
      changes: ['Control: transistor NPN', '+ Cableado NA / NC', '+ Botones de diodo y de control'],
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>La corriente en una bobina crea un campo magnético.</li><li>Un inductor se opone a los cambios de corriente, como un volante de inercia: <span class="formula">τ = L/R</span></li><li>Cortar su corriente de golpe causa un gran pico de voltaje; un <b>diodo flyback</b> en paralelo con la bobina lo limita.</li><li>Un relé es un interruptor movido por una bobina: COM pasa de NC a NA, y los dos circuitos siguen aislados.</li></ul>',
      quiz: {
        q: '¿En qué sentido va un diodo flyback en paralelo con la bobina de un relé?',
        options: [
          'Cátodo hacia el lado + de la fuente, para que bloquee mientras la bobina tiene corriente',
          'Ánodo hacia el lado + de la fuente, para que conduzca todo el tiempo',
          'En serie con la bobina',
          'Da igual en qué sentido',
        ],
        why: 'Debe estar en polarización inversa mientras la bobina tiene corriente; al revés pondría la fuente en corto. Al apagar, el voltaje de la bobina se invierte, el diodo conduce y la corriente circula con seguridad.',
      },
    },
  ],
}

export default lesson
