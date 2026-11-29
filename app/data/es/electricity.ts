import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Carga, voltaje y corriente',
  summary: 'Cierra un interruptor y mira qué se mueve de verdad (y qué no) cuando se enciende un foco.',
  learn: [
    'Por qué un circuito debe ser un lazo cerrado',
    'Los cables ya están llenos de electrones',
    'Voltaje = empuje, corriente = flujo',
    'El foco no "gasta" la corriente',
    'Flujo de electrones vs corriente convencional',
  ],
  steps: [
    {
      short: 'El lazo',
      title: 'Una batería, un interruptor, un foco',
      body: 'Este es el circuito útil más pequeño. Una <b class="term">batería</b> aporta energía, un <b class="term">foco</b> la convierte en luz y los <b class="term">cables</b> de cobre conectan todo en un lazo.<br><br>El interruptor está <em>abierto</em>, así que hay un hueco en el lazo. No pasa nada.',
      tip: 'Un circuito solo funciona como un lazo completo, sin cortes. "Circuito" viene de "círculo".',
      changes: ['Batería 9 V', 'Interruptor: abierto', 'Foco: apagado'],
    },
    {
      short: 'Electrones',
      title: 'Los cables ya están llenos',
      body: 'Metales como el cobre tienen <b class="term">electrones libres</b>, pequeñas cargas negativas que pueden moverse entre átomos. Están repartidos por <em>todas</em> las partes del lazo, incluido el filamento del foco.<br><br>La batería <b>no</b> aporta electrones. Solo empuja los que ya están ahí.',
      tip: 'Mito: "la batería está llena de electricidad que se derrama por el cable". Los portadores de carga ya están en el cable; la batería pone el empuje.',
      changes: ['+ Se muestran los electrones libres', 'Aún no se mueven: el lazo está abierto'],
    },
    {
      short: 'Ciérralo',
      title: 'Cierra el interruptor',
      body: 'Haz clic en el interruptor (o pulsa Siguiente) para cerrar el hueco. Fíjate bien: <b>todos los electrones empiezan a moverse a la vez</b>, en todo el lazo, y el foco se enciende al instante.<br><br>El foco no espera a que los electrones viajen desde la batería. El empuje recorre el cable casi a la velocidad de la luz.',
      tip: 'En realidad cada electrón avanza muy despacio, a menudo menos de un milímetro por segundo. La animación está muy acelerada.',
      changes: ['Interruptor: cerrado', 'Corriente: 300 mA', 'Foco: encendido'],
    },
    {
      short: 'Voltaje',
      title: 'El voltaje es el empuje',
      body: 'Piensa en agua. La batería es una bomba que sube el agua a un tanque más alto. La <b class="term">diferencia de altura</b> es el <b class="term">voltaje</b> (voltios, V). Cuanta más altura, más fuerte empuja el agua por la tubería.<br><br>El voltaje siempre se mide <em>entre dos puntos</em>. Una batería de "9 V" tiene 9 V entre sus terminales + y −.',
      tip: 'Toda analogía falla en algún punto. En un cable real nada "se derrama" al abrir el lazo; las cargas simplemente dejan de moverse.',
      changes: ['+ Analogía del agua', '+ Terminales marcados: + y −'],
    },
    {
      short: 'Corriente',
      title: 'La corriente es el flujo',
      body: 'La <b class="term">corriente</b> es cuánta carga pasa por un punto cada segundo, y se mide en <b>amperios</b> (A). En términos de agua, son litros por segundo en la tubería.<br><br>Mira los dos medidores: la corriente que <em>entra</em> al foco es igual a la que <em>sale</em>. El foco toma <b>energía</b> del flujo, no el flujo en sí.',
      tip: 'Mito: "el foco gasta la corriente". En un solo lazo la corriente es la misma en todas partes. Lo que se gasta es energía, que sale como luz y calor.',
      changes: ['+ Amperímetro antes del foco: 300 mA', '+ Amperímetro después del foco: 300 mA'],
    },
    {
      short: 'Sentido',
      title: '¿Hacia dónde fluye?',
      body: 'Los electrones son negativos, así que van del terminal <b>−</b> dando la vuelta hasta el <b>+</b>. Los primeros científicos supusieron lo contrario antes de descubrir el electrón, y todavía dibujamos la <b class="term">corriente convencional</b> yendo de + a −.<br><br>Usa el selector de la escena para cambiar de vista. Las dos describen el mismo circuito; los esquemas y las fórmulas usan la corriente convencional.',
      changes: ['+ Selector de flujo: electrones ↔ convencional'],
    },
    {
      short: 'Pruébalo',
      title: 'Tu turno: cambia el voltaje',
      body: 'Cambia de batería con el deslizador y activa el interruptor. Un voltaje más alto empuja más fuerte, así que fluye <b>más corriente</b> y el foco brilla más.<br><br>Mira los medidores: siempre coinciden entre sí.',
      changes: ['+ Deslizador de voltaje de la batería', '+ Interruptor clicable'],
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Un circuito necesita un <b>lazo cerrado</b>.</li><li>Los cables ya están llenos de electrones libres; la batería los <b>empuja</b>.</li><li>El <b>voltaje</b> (V) es el empuje entre dos puntos; la <b>corriente</b> (A) es el caudal.</li><li>La corriente es la misma en todo un lazo simple. Los focos convierten <b>energía</b>, no corriente.</li></ul>',
      quiz: {
        q: 'La corriente que entra a un foco es 0.3 A. ¿Cuál es la corriente que sale?',
        options: ['Menos de 0.3 A, porque el foco gastó algo', 'Exactamente 0.3 A', '0 A, porque todo se volvió luz', 'Depende del color del foco'],
        why: 'La carga no se destruye. Lo que entra tiene que salir, así que la corriente es igual a ambos lados. El foco toma energía, no carga.',
      },
    },
  ],
}

export default lesson
