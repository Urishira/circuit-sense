import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Cómo leer resistores',
  summary: 'Los resistores son demasiado pequeños para llevar números impresos, así que llevan bandas de colores. Aprende a leerlos de un vistazo.',
  learn: [
    'Los 10 colores y sus dígitos',
    'La banda multiplicadora',
    'La tolerancia y los rangos reales',
    'Descifrar cualquier resistor de 4 bandas',
  ],
  steps: [
    {
      short: 'Bandas',
      title: '¿Por qué bandas de colores?',
      body: 'Un resistor de ¼ de vatio mide unos 6 mm, demasiado poco para un texto legible. En su lugar, los fabricantes pintan <b class="term">bandas de colores</b> que codifican el valor.<br><br>Este tiene cuatro bandas: <b>amarillo, violeta, rojo, dorado</b>. Al final de esta lección lo leerás como <b>4.7 kΩ ±5%</b>.',
    },
    {
      short: 'Dígitos',
      title: 'Bandas 1 y 2: los dígitos',
      body: 'Las dos primeras bandas son <b>dígitos</b>. Cada color representa un número del 0 al 9:<br><br>Negro 0 · Marrón 1 · Rojo 2 · Naranja 3 · Amarillo 4 · Verde 5 · Azul 6 · Violeta 7 · Gris 8 · Blanco 9<br><br>Amarillo = 4, violeta = 7, así que los dígitos son <b>47</b>.',
      tip: 'Truco para recordarlo: "Ni Me Rompas Ni Ataques Viejos Amigos Voy Gritando Bien" (negro, marrón, rojo, naranja, amarillo, verde, azul, violeta, gris, blanco).',
      changes: ['Banda 1: amarillo = 4', 'Banda 2: violeta = 7'],
    },
    {
      short: 'Multiplicador',
      title: 'Banda 3: el multiplicador',
      body: 'La tercera banda dice cuántos <b>ceros</b> añadir, es decir, multiplicar por 10ⁿ. Rojo = 2, así que ×100.<br><br>47 × 100 = <b>4 700 Ω = 4.7 kΩ</b>. El dorado (×0.1) y el plateado (×0.01) aparecen aquí en valores menores de 10 Ω.',
      changes: ['Banda 3: rojo = ×100', 'Valor: 4.7 kΩ'],
    },
    {
      short: 'Tolerancia',
      title: 'Banda 4: tolerancia',
      body: 'Ningún resistor es perfecto. La última banda da la <b class="term">tolerancia</b>: dorado = ±5%, plateado = ±10%, marrón = ±1%.<br><br>Así que un resistor de 4.7 kΩ ±5% en realidad mide algo entre <b>4.465 kΩ</b> y <b>4.935 kΩ</b>.',
      changes: ['Banda 4: dorado = ±5%', '+ Se muestra el rango real'],
    },
    {
      short: 'Sentido',
      title: '¿Por qué extremo empiezo?',
      body: 'Sostén el resistor con la <b>banda dorada o plateada a la derecha</b>. Esa banda suele estar un poco separada de las demás. Lee de izquierda a derecha.<br><br>Si lo lees al revés, "dorado-rojo-violeta-amarillo" no tiene sentido: el dorado no es un dígito. Esa es tu pista.',
    },
    {
      short: 'Pruébalo',
      title: 'Arma el tuyo',
      body: 'Haz clic en cualquier banda para cambiar su color, o usa los selectores de color. El valor se actualiza al momento.<br><br>Prueba a armar el clásico resistor para LED: <b>220 Ω</b> (rojo, rojo, marrón).',
      changes: ['+ Bandas clicables', '+ Selectores de color'],
    },
    {
      short: 'Reto',
      title: 'Reto: encuentra 10 kΩ',
      body: 'Ajusta las bandas para formar un resistor de <b>10 kΩ</b>, el valor más común en electrónica. La escena te avisa cuando lo consigas.',
      tip: 'Los resistores vienen en series estándar. La E12 tiene 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 (× potencias de 10).',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Bandas 1–2: <b>dígitos</b> (0–9).</li><li>Banda 3: <b>multiplicador</b> (×10ⁿ).</li><li>Banda 4: <b>tolerancia</b> (dorado ±5%).</li><li>La banda de tolerancia va a la derecha.</li></ul>',
      quiz: {
        q: '¿Qué valor tiene marrón, negro, rojo, dorado?',
        options: ['102 Ω', '1 kΩ ±5%', '10 kΩ ±5%', '100 Ω ±5%'],
        why: 'Marrón = 1, negro = 0 → "10", rojo = ×100, así que 10 × 100 = 1000 Ω = 1 kΩ, y dorado = ±5%.',
      },
    },
  ],
}

export default lesson
