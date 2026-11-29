import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Serie y paralelo',
  summary: 'Dos focos, dos formas de conectarlos y resultados muy distintos. Mira cómo se divide la corriente y cómo se reparte el voltaje.',
  learn: [
    'Serie: misma corriente, los voltajes se suman',
    'Por qué un foco fundido apaga toda una serie',
    'Paralelo: mismo voltaje, las corrientes se suman',
    'Por qué tu casa está conectada en paralelo',
  ],
  steps: [
    {
      short: 'Un foco',
      title: 'Empieza con un foco',
      body: 'Una batería de 6 V y un foco (unos 20 Ω). Corriente = 6 ÷ 20 = <b>300 mA</b>, y el foco recibe los 6 V completos.<br><br>Este es nuestro brillo de referencia.',
      changes: ['1 foco · 6 V · 300 mA'],
    },
    {
      short: 'Serie',
      title: 'Agrega un foco en serie',
      body: 'Pon un segundo foco <b>en el mismo circuito</b>, uno después del otro. Eso es <b class="term">serie</b>.<br><br>Las resistencias se suman: 20 + 20 = 40 Ω, así que la corriente baja a la mitad: <b>150 mA</b>. Los dos focos brillan <b>menos</b>, y la corriente es idéntica en ambos.',
      tip: 'Resistencia en serie: R = R₁ + R₂ + … Siempre sube.',
      changes: ['+ Foco 2 en serie', 'Corriente 300 → 150 mA', 'Ambos focos más tenues'],
    },
    {
      short: 'Reparto de V',
      title: 'El voltaje se reparte',
      body: 'Ahora el color del cable muestra el voltaje: <b style="color:var(--v-high)">naranja = alto</b>, <b style="color:var(--v-zero)">gris = 0 V</b>. Baja en dos escalones iguales, <b>3 V en cada foco</b>.<br><br>Suma las caídas alrededor del circuito y obtienes de nuevo el voltaje de la batería. Esta es la <b class="term">ley de voltajes de Kirchhoff</b>.',
      changes: ['+ Cables coloreados por voltaje', '+ 3 V en cada foco'],
    },
    {
      short: 'Rómpelo',
      title: 'Rompe un foco',
      body: 'Haz clic en un foco para fundirlo. En serie hay <b>un solo camino</b>, así que una sola interrupción detiene la corriente en todas partes y <b>los dos</b> focos se apagan.<br><br>Las viejas luces de Navidad hacían justo esto: se fundía un foco y tenías que probarlos todos.',
      changes: ['Foco 1 roto', 'Corriente: 0 en todas partes'],
    },
    {
      short: 'Paralelo',
      title: 'Ahora conéctalos en paralelo',
      body: 'Dale a cada foco <b>su propia rama</b>, directo a la batería. Eso es <b class="term">paralelo</b>.<br><br>Cada foco recibe los 6 V completos, así que cada uno toma 300 mA y brilla a <b>máxima intensidad</b>. La corriente se divide en el nodo y se vuelve a juntar después: 300 + 300 = <b>600 mA</b> desde la batería.',
      tip: 'Mito: "agregar un foco en paralelo hace que los demás brillen menos". Con una buena fuente, cada rama es independiente. La batería solo trabaja más (y se descarga más rápido).',
      changes: ['Conexión: paralelo', 'Cada foco: 6 V · 300 mA', 'Batería: 600 mA'],
    },
    {
      short: 'Rompe rama',
      title: 'Rompe una rama',
      body: 'Haz clic otra vez en un foco. Su rama se detiene, pero la otra rama no se entera y sigue encendida.<br><br>Por eso los edificios se conectan en <b>paralelo</b>: apagar la tetera no deja sin luz al refrigerador.',
      changes: ['Foco 1 roto', 'Foco 2 sigue encendido', 'Batería 600 → 300 mA'],
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio',
      body: 'Cambia entre serie y paralelo, y haz clic en los focos para romperlos o repararlos. Fíjate en los medidores: la serie reparte el <b>voltaje</b>; el paralelo reparte la <b>corriente</b>.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li><b>Serie</b>: un camino · misma corriente · los voltajes se suman · R = R₁ + R₂.</li><li><b>Paralelo</b>: varios caminos · mismo voltaje · las corrientes se suman · 1/R = 1/R₁ + 1/R₂.</li><li>Una interrupción en serie lo detiene todo; en paralelo solo detiene esa rama.</li></ul>',
      quiz: {
        q: 'Dos resistores de 100 Ω en paralelo. ¿Cuál es la resistencia total?',
        options: ['200 Ω', '100 Ω', '50 Ω', '0 Ω'],
        why: '1/R = 1/100 + 1/100 = 2/100, así que R = 50 Ω. Los caminos en paralelo siempre bajan la resistencia total.',
      },
    },
  ],
}

export default lesson
