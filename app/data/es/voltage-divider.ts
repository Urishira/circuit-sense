import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Divisores de voltaje',
  summary: 'Dos resistores pueden convertir 9 V en cualquier voltaje menor que quieras. Es el truco detrás de cada sensor y cada perilla.',
  learn: [
    'La fórmula del divisor',
    'Solo la proporción fija la salida',
    'Los potenciómetros son divisores ajustables',
    'Por qué las cargas bajan la salida',
  ],
  steps: [
    {
      short: 'Dos en serie',
      title: 'Dos resistores en serie',
      body: 'Apila dos resistores, R₁ arriba y R₂ abajo, conectados a una batería de 9 V. Como viste en los circuitos en serie, el voltaje <b>baja por escalones</b> a través de ellos.<br><br>Los cables lo muestran: naranja brillante arriba (9 V), gris abajo (0 V).',
    },
    {
      short: 'La toma',
      title: 'Toma el punto medio',
      body: 'Conecta un voltímetro al nodo entre ambos: ese es <b class="term">V<sub>out</sub></b>. Con resistores iguales queda justo a la mitad: <b>4.5 V</b>.<br><br><span class="formula">V<sub>out</sub> = V<sub>in</sub> × R₂ / (R₁ + R₂)</span>',
      changes: ['+ Toma de salida', '+ Voltímetro: 4.5 V'],
    },
    {
      short: 'Proporción',
      title: 'Cambia la proporción',
      body: 'Haz R₂ el doble de grande que R₁. Ahora R₂ se queda con <b>dos tercios</b> del voltaje: 9 × 2000/3000 = <b>6 V</b>.<br><br>El resistor más grande siempre se lleva la mayor parte.',
      changes: ['R₂ 1 kΩ → 2 kΩ', 'V<sub>out</sub> 4.5 → 6 V'],
    },
    {
      short: 'Escala',
      title: 'Solo importa la proporción',
      body: 'Multiplica ambos resistores por 10 (10 kΩ y 20 kΩ). V<sub>out</sub> sigue en <b>6 V</b>, pero la corriente por el divisor baja diez veces, y eso ahorra batería.<br><br>Mira cómo el flujo de electrones se frena mientras el voltímetro no se mueve.',
      changes: ['R₁ 10 kΩ · R₂ 20 kΩ', 'V<sub>out</sub> sigue en 6 V', 'Corriente 3 mA → 0.3 mA'],
    },
    {
      short: 'Perilla',
      title: 'Un potenciómetro es un divisor',
      body: 'Un <b class="term">potenciómetro</b> (la perilla del volumen) es un solo resistor con un contacto deslizante, el <b>cursor</b>. Al moverlo cambian R₁ y R₂ a la vez, así que V<sub>out</sub> recorre suavemente de 0 a 9 V.<br><br>Arrastra el control deslizante para girar la perilla. Los sensores de luz (LDR) y los termistores funcionan igual: una mitad del divisor cambia según el mundo.',
      changes: ['R₁ + R₂ reemplazados por un pot. de 10 kΩ', '+ Control del cursor'],
    },
    {
      short: 'Carga',
      title: 'La trampa de la carga',
      body: 'Conecta una carga (otro resistor, R<sub>L</sub> = 10 kΩ) a V<sub>out</sub>. Queda <b>en paralelo con R₂</b> y baja la resistencia de abajo, así que V<sub>out</sub> cae de 6 V a <b>3.6 V</b>.<br><br>Los divisores son geniales para <em>señales</em> (corrientes diminutas) y pésimos como fuentes de alimentación.',
      tip: 'Regla práctica: mantén la carga al menos 10× más grande que R₂, o usa un regulador de voltaje.',
      changes: ['+ Carga R<sub>L</sub> = 10 kΩ', 'V<sub>out</sub> 6 → 3.6 V'],
    },
    {
      short: 'Laboratorio',
      title: 'Laboratorio',
      body: 'Ajusta R₁, R₂ y la carga. ¿Puedes sacar exactamente <b>3.3 V</b> (un nivel lógico común) de 9 V?<br><br>Pista: R₁ ≈ 1.7 × R₂.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li><span class="formula">V<sub>out</sub> = V<sub>in</sub> × R₂/(R₁+R₂)</span></li><li>La <b>proporción</b> fija el voltaje; el <b>tamaño</b> fija la corriente que se desperdicia.</li><li>Los potenciómetros y muchos sensores son divisores.</li><li>Una carga en paralelo con R₂ jala V<sub>out</sub> hacia abajo.</li></ul>',
      quiz: {
        q: 'Vin = 12 V, R₁ = 3 kΩ, R₂ = 1 kΩ. ¿Cuánto vale Vout?',
        options: ['9 V', '4 V', '3 V', '6 V'],
        why: '12 × 1k/(3k + 1k) = 12 × 0.25 = 3 V.',
      },
    },
  ],
}

export default lesson
