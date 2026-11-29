import type { LessonText } from '../i18n'

const lesson: LessonText = {
  title: 'Tu primer microcontrolador',
  summary: 'Una computadora entera en un solo chip. Haz parpadear un LED, lee un pulsador y una perilla, y mira tu código ejecutarse línea por línea.',
  learn: [
    'Qué es un microcontrolador: CPU, memoria y pines en un solo chip',
    'setup(), loop(), digitalWrite() y delay()',
    'Por qué una entrada sin conectar "flota"',
    'Resistencias pull-up e INPUT_PULLUP',
    'Leer un potenciómetro con analogRead (0–1023)',
    'Combinar entrada y salida: un atenuador',
    'Límites de corriente de los pines, y 5 V vs 3.3 V',
  ],
  steps: [
    {
      short: 'Un chip',
      title: 'Una computadora en un solo chip',
      body: 'Un <b class="term">microcontrolador</b> (MCU) es una computadora diminuta y completa en un solo chip: una <b>CPU</b> que ejecuta instrucciones, <b>memoria flash</b> que guarda tu programa (sobrevive al apagado), <b>RAM</b> para las variables y <b class="term">pines de E/S</b> que lo conectan con el mundo exterior.<br><br>Todo su trabajo: <b>leer entradas</b> (pulsadores, perillas, sensores), <b>decidir</b> qué hacer según tu programa y <b>controlar salidas</b> (LEDs, motores, zumbadores), una y otra vez, para siempre.<br><br>Una <b>placa de desarrollo</b> añade lo que lo hace fácil de usar: USB para alimentación y para subir código, un regulador de voltaje y pines de conexión etiquetados.',
      tip: 'Dos placas populares para empezar: el Arduino Uno (ATmega328P, 16 MHz, 32 KB de flash, 2 KB de RAM, pines de 5 V) y la Raspberry Pi Pico (RP2040, dos núcleos a 133 MHz, 264 KB de RAM, pines de 3.3 V). Diminutas comparadas con una PC, pero de sobra para parpadear, medir y conmutar.',
      changes: ['Placa de desarrollo con USB, chip y pines', 'Conectada a: LED + 220 Ω, pulsador, potenciómetro'],
    },
    {
      short: 'Blink',
      title: 'Blink: setup() y loop()',
      body: 'Todo sketch (programa) de Arduino tiene dos partes. <code>setup()</code> se ejecuta <b>una vez</b> al encender. Después, <code>loop()</code> se ejecuta <b>para siempre</b>; cuando llega al final, vuelve a empezar desde arriba (la flecha punteada).<br><br><ul><li><code>pinMode(9, OUTPUT)</code>: el pin 9 va a controlar algo.</li><li><code>digitalWrite(9, HIGH)</code>: pin 9 → 5 V, el LED se enciende.</li><li><code>delay(1000)</code>: espera 1000 ms sin hacer nada más.</li></ul>Mira la línea resaltada, el cable del pin 9 y el LED. El resistor de 220 Ω sigue siendo imprescindible: el pin es solo una fuente de 5 V.',
      tip: 'El resaltado va más lento para que puedas seguirlo. Un Uno real ejecuta unos 16 millones de instrucciones por segundo; solo las líneas delay() tardan un tiempo visible. Cambia a Rápido para verlo.',
      changes: ['Programa: Blink', 'Ejecución línea por línea', '+ Velocidad de ejecución'],
    },
    {
      short: 'Flotante',
      title: 'Un pulsador… y un pin flotante',
      body: 'Ahora el pin 2 es una <b>entrada</b> conectada a un pulsador, y el otro lado del pulsador va a <b>GND</b>. El programa lo lee con <code>digitalRead(2)</code> y enciende el LED si está en LOW.<br><br>Presiona el pulsador: el pin queda conectado a 0 V y lee LOW. Suéltalo y el pin queda conectado a… <b>nada</b>. Está <b class="term">flotando</b>. Una entrada flotante capta ruido eléctrico de tu mano, de cables cercanos o del zumbido de la red, y lee HIGH o LOW al azar. El LED parpadea solo.',
      tip: 'Si un pulsador "se presiona solo" o un proyecto reacciona cuando acercas la mano, revisa primero si hay una entrada flotante.',
      changes: ['Programa: Pulsador', 'pinMode(2, INPUT) sin resistencia', 'Suelto = lecturas al azar'],
    },
    {
      short: 'Pull-up',
      title: 'Arréglalo con una pull-up',
      body: 'La solución es una <b class="term">resistencia pull-up</b>: un resistor débil del pin a la alimentación. Con el pulsador suelto, lleva el pin suavemente a <b>HIGH</b>. Al presionar el pulsador, el pin se conecta directo a GND, que gana sin esfuerzo: <b>LOW</b>.<br><br>Ni siquiera necesitas una pieza: <code>pinMode(2, INPUT_PULLUP)</code> activa una resistencia integrada en el chip (20–50 kΩ en un Uno). Ojo: la lógica está <b>invertida</b>: presionado = LOW, suelto = HIGH. Por eso el código comprueba <code>b == LOW</code>.',
      tip: 'Una pull-down hace lo contrario: un resistor (a menudo de 10 kΩ) del pin a GND, con el pulsador yendo a 5 V. Entonces presionado = HIGH. Las dos funcionan; el Uno solo tiene pull-ups integradas.',
      changes: ['pinMode(2, INPUT_PULLUP)', '+ Pull-up interna dibujada en la placa', 'Suelto = HIGH, presionado = LOW'],
    },
    {
      short: 'Analógica',
      title: 'Leer una perilla: analogRead',
      body: 'Un <b class="term">potenciómetro</b> es un divisor de voltaje con un cursor móvil: su pin central da cualquier valor de 0 V a 5 V. Un pin digital solo puede decir HIGH o LOW, pero los <b>pines analógicos</b> (A0–A5 en un Uno) alimentan un <b class="term">ADC</b> (convertidor analógico-digital) que convierte el voltaje en un número.<br><br>El ADC del Uno es de <b>10 bits</b>: 0 V → 0, 5 V → 1023.<br><br><span class="formula">V = lectura × 5 ÷ 1023</span><br><br>Arrastra la perilla. <code>Serial.println()</code> envía cada lectura por USB al monitor serie de tu computadora: la forma más fácil de ver lo que ve tu programa.',
      tip: 'El ADC de la Pico es de 12 bits en hardware (0–4095) y mide 0–3.3 V. En el núcleo Arduino-Pico, analogRead() sigue devolviendo 0–1023 por defecto, por compatibilidad.',
      changes: ['Programa: Leer pot.', 'Cursor del pot → A0', '+ Monitor serie'],
    },
    {
      short: 'Atenuador',
      title: 'Júntalo todo: un atenuador',
      body: 'Entrada + decisión + salida. Lee la perilla y usa el número para fijar el brillo del LED con el PWM de la lección anterior:<br><br><code>analogWrite(9, val / 4);</code><br><br>¿Por qué ÷ 4? <code>analogRead</code> da 0–1023, pero <code>analogWrite</code> quiere 0–255. Dividir entre 4 mete un rango en el otro (la función integrada <code>map()</code> hace lo mismo para cualquier rango).<br><br>Gira la perilla y mira cómo el número viaja desde A0, pasa por el código y llega al pin 9.',
      changes: ['Programa: Atenuador', 'Lectura de A0 → analogWrite en el pin 9'],
    },
    {
      short: 'Límites',
      title: 'Conoce los límites de tu pin',
      body: 'Un pin es una señal, no una fuente de alimentación. En un Uno, mantén cada pin en unos <b>20 mA</b> (40 mA es el máximo absoluto, y el chip entero tiene un límite total de unos 200 mA). Un LED con 220 Ω está bien. Un motor, un relé o una tira de LEDs necesitan un <b>transistor o MOSFET</b> que haga el trabajo pesado.<br><br>Ahora cambia la placa a <b>3.3 V</b>, como una Pico. HIGH es solo 3.3 V, el LED recibe menos corriente y los pines <b>no toleran 5 V</b>: la salida de un sensor de 5 V puede dañarlos.',
      tip: '¿Mezclas piezas de 5 V y de 3.3 V? Usa un divisor de voltaje o un adaptador de nivel en las señales que entran al lado de 3.3 V. Y un HIGH de 3.3 V no siempre es lo bastante alto para chips de 5 V.',
      changes: ['Placa: lógica de 3.3 V', '+ Corriente del LED vs límite del pin', '+ Recordatorio de "usa un MOSFET"'],
    },
    {
      short: 'Repaso',
      title: 'Resumen',
      body: '<ul><li>Un microcontrolador = CPU + memoria + pines de E/S en un solo chip, ejecutando tu programa para siempre.</li><li><code>setup()</code> se ejecuta una vez; <code>loop()</code> se repite. <code>digitalWrite</code> pone un pin en HIGH/LOW; <code>delay</code> espera.</li><li>Las entradas nunca deben flotar: usa una pull-up/pull-down o <code>INPUT_PULLUP</code> (presionado = LOW).</li><li><code>analogRead</code>: 0–1023 para 0–5 V en un Uno. <code>analogWrite</code>: PWM 0–255.</li><li>~20 mA por pin; usa un transistor para cargas grandes. Revisa 5 V vs 3.3 V antes de cablear.</li></ul>Elige cualquier programa y juega.',
      quiz: {
        q: 'El pin 2 usa INPUT_PULLUP y un pulsador lo conecta a GND. ¿Qué devuelve digitalRead(2) mientras mantienes presionado el pulsador?',
        options: ['HIGH', 'LOW', 'Un valor al azar', '1023'],
        why: 'La pull-up interna mantiene el pin en HIGH solo mientras nada más lo controle. Al presionar el pulsador, se conecta directo a GND, así que lee LOW: la lógica está invertida.',
      },
    },
  ],
}

export default lesson
