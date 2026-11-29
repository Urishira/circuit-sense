import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'CA vs CD',
  summary: 'Las baterías empujan en un solo sentido; los enchufes empujan de ida y vuelta cincuenta veces por segundo. Mira la diferencia.',
  learn: [
    'La CD fluye en un solo sentido',
    'La CA cambia de sentido',
    'Cómo leer una forma de onda',
    'Frecuencia, pico y RMS',
    'Por qué la red eléctrica usa CA',
  ],
  steps: [
    {
      short: 'CD',
      title: 'CD: corriente directa',
      body: 'Una batería da <b class="term">corriente directa</b> (CD): el voltaje tiene una polaridad fija, así que la corriente fluye en <b>un solo sentido</b> por el circuito, de forma constante.<br><br>Todo lo que hay en tu celular, tu laptop y tu microcontrolador funciona con CD.',
    },
    {
      short: 'CA',
      title: 'CA: corriente alterna',
      body: 'Ahora cambia la batería por un generador. Su voltaje se <b>invierte</b> una y otra vez: + se vuelve −, y luego regresa. Los electrones no dan la vuelta al circuito; <b>se mecen de ida y vuelta</b> en su lugar.<br><br>El foco sigue encendido, porque la energía llega sin importar hacia dónde se muevan las cargas.',
      tip: 'La animación va unas 100× más lenta. La red real se invierte 100 o 120 veces por segundo, demasiado rápido para ver parpadear un foco.',
      changes: ['Fuente: batería → generador de CA', 'Los electrones oscilan'],
    },
    {
      short: 'Onda',
      title: 'Grafícalo en el tiempo',
      body: 'Un <b class="term">osciloscopio</b> dibuja el voltaje contra el tiempo. La CD es una línea plana. La CA es una suave <b>onda senoidal</b> que sube a un pico positivo, baja pasando por cero hasta un pico negativo, y regresa.',
      changes: ['+ Traza del osciloscopio'],
    },
    {
      short: 'Frecuencia',
      title: 'Frecuencia',
      body: 'Una subida y bajada completa es un <b>ciclo</b>. Los ciclos por segundo son la <b class="term">frecuencia</b>, en hertz (Hz).<br><br>Europa, África y casi toda Asia usan <b>50 Hz</b>; la mayor parte de América usa <b>60 Hz</b>. Arrastra el control para cambiarla y mira cómo las ondas se amontonan.',
      changes: ['+ Control de frecuencia'],
    },
    {
      short: 'RMS',
      title: 'Pico vs RMS',
      body: 'La red etiquetada como "230 V" en realidad llega a un pico de unos <b>325 V</b>. La etiqueta es el valor <b class="term">RMS</b> (valor eficaz): el voltaje de CD que calentaría un foco lo mismo.<br><br><span class="formula">V<sub>rms</sub> = V<sub>peak</sub> / √2 ≈ 0.707 × V<sub>peak</sub></span>',
      tip: 'El voltaje de la red puede matar. Aprende con baterías y fuentes de bajo voltaje; nunca abras aparatos que se conectan al enchufe.',
      changes: ['+ Banda RMS en el osciloscopio'],
    },
    {
      short: 'Por qué CA',
      title: 'Por qué la red eléctrica usa CA',
      body: 'La CA se puede subir o bajar fácilmente con un <b class="term">transformador</b>. Las centrales eléctricas la elevan a cientos de kilovolts para los cables largos (menos corriente = menos calor perdido), y las subestaciones la vuelven a bajar para tu casa.<br><br>Luego el cargador de tu celular convierte la CA otra vez en <b>CD</b> de bajo voltaje.',
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio',
      body: 'Cambia entre CD y CA y ajusta la frecuencia. Fíjate en que la traza de CD nunca cruza el cero, mientras que la de CA pasa la mitad del tiempo en negativo.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li><b>CD</b>: un solo sentido (baterías, electrónica).</li><li><b>CA</b>: se invierte periódicamente (red eléctrica, generadores).</li><li>Frecuencia = ciclos por segundo (50/60 Hz).</li><li>V<sub>rms</sub> = V<sub>peak</sub>/√2.</li></ul>',
      quiz: {
        q: 'En un cable de CA, ¿qué hacen los electrones?',
        options: ['Corren desde la central eléctrica hasta tu casa', 'Se mecen de ida y vuelta alrededor del mismo punto', 'Fluyen en un sentido de día y en el otro de noche', 'Se quedan totalmente quietos'],
        why: 'Con CA el empuje se invierte una y otra vez, así que los electrones solo se sacuden de ida y vuelta. La energía se transmite sin que las cargas viajen lejos.',
      },
    },
  ],
}

export default lesson
