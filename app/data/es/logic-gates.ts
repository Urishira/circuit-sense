import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Compuertas lógicas',
  summary: 'Los voltajes se vuelven unos y ceros. Cambia entradas, ilumina la tabla de verdad y conoce las compuertas con las que se construye cualquier computadora.',
  learn: [
    'Voltajes alto/bajo como 1/0',
    'NOT, AND, OR',
    'Por qué NAND es "universal"',
    'XOR y la suma en binario',
  ],
  steps: [
    {
      short: 'Niveles',
      title: 'Alto y bajo',
      body: 'A los circuitos digitales solo les importa si un cable está en <b>alto</b> (cerca de 5 V o 3.3 V) o en <b>bajo</b> (cerca de 0 V). A eso le llamamos <b>1</b> y <b>0</b>.<br><br>Cambia el interruptor de entrada: el cable se pone naranja (1) o gris (0). Todo lo que queda en medio es una zona prohibida que las compuertas intentan evitar a toda costa.',
    },
    {
      short: 'NOT',
      title: 'NOT: el inversor',
      body: 'La compuerta más simple invierte su entrada: 1 → 0, 0 → 1. El circulito (la "burbuja") en la salida significa <b>invertir</b>.<br><br>Haz clic en la entrada A y mira cómo la tabla de verdad resalta la fila correspondiente.',
      changes: ['Compuerta: NOT', '+ Tabla de verdad'],
    },
    {
      short: 'AND',
      title: 'AND: las dos deben ser 1',
      body: 'Una compuerta <b>AND</b> da 1 solo cuando A <b>y</b> B son 1. Es como dos interruptores en <b>serie</b>: los dos tienen que cerrarse para que la lámpara encienda.<br><br>Prueba las cuatro combinaciones.',
      changes: ['Compuerta: AND', 'Entradas: A, B'],
    },
    {
      short: 'OR',
      title: 'OR: con una basta',
      body: 'Una compuerta <b>OR</b> da 1 cuando A <b>o</b> B (o las dos) son 1, como dos interruptores en <b>paralelo</b>.<br><br>Solo 0 + 0 da 0.',
      changes: ['Compuerta: OR'],
    },
    {
      short: 'NAND',
      title: 'NAND: la compuerta universal',
      body: '<b>NAND</b> = AND seguida de NOT. Da 0 solo cuando las dos entradas son 1.<br><br>Lo sorprendente: puedes construir <b>todas</b> las demás compuertas, y por lo tanto una computadora entera, solo con compuertas NAND. Además, son las más fáciles de fabricar con transistores.',
      tip: 'Dentro de una compuerta NAND: dos transistores en serie que llevan la salida a bajo. La lógica no es más que los interruptores de transistor de la lección anterior.',
      changes: ['Compuerta: NAND'],
    },
    {
      short: 'XOR',
      title: 'XOR: una o la otra',
      body: '<b>XOR</b> (o exclusiva) da 1 cuando las entradas son <b>distintas</b>.<br><br>Eso es justo el dígito de la "suma" al sumar dos bits en binario: 0+0=0, 0+1=1, 1+0=1, 1+1=<b>10</b> (suma 0, acarreo 1). Una XOR más una AND forman un <b class="term">semisumador</b>, el primer ladrillo de una calculadora.',
      changes: ['Compuerta: XOR'],
    },
    {
      short: 'Laboratorio',
      title: 'Zona de pruebas',
      body: 'Elige cualquier compuerta y cambia las entradas. Antes de hacer clic, predice la salida y compruébala con la tabla de verdad.',
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Alto ≈ 1, bajo ≈ 0.</li><li><b>NOT</b> invierte · <b>AND</b> necesita las dos · <b>OR</b> necesita una · <b>XOR</b> necesita que sean distintas.</li><li>Solo con NAND puedes construir cualquier circuito lógico.</li></ul>',
      quiz: {
        q: '¿Qué compuerta da 1 solo cuando sus dos entradas son distintas?',
        options: ['AND', 'OR', 'XOR', 'NAND'],
        why: 'XOR (o exclusiva) da 1 para 01 y 10, y 0 para 00 y 11.',
      },
    },
  ],
}

export default lesson
