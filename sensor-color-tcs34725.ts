//ALICANTE MAKER LAB BY CREA TU MUNDO
// Extensión para el sensor de color TCS34725 (I2C) con LED controlable.
// Pensada para clase: pocos bloques, nombres claros y código sencillo.
//
// Conexión del sensor a la micro:bit:
//   VIN -> 3V    GND -> GND    SDA -> SDA (P20)    SCL -> SCL (P19)
//   LED -> un pin digital de la micro:bit (por ejemplo P0)

//% weight=100 color=#E65100 icon="\uf043" block="Sensor de color"
//% groups='["Básicos","Colores básicos","Detectar objetos","Más"]'
namespace sensorcolor {

    // ---------- Datos del sensor ----------
    const DIRECCION = 0x29        // dirección I2C del TCS34725
    const COMANDO = 0x80          // todos los registros se piden con este bit a 1
    const REG_ENABLE = 0x00       // encendido del sensor
    const REG_ATIME = 0x01        // tiempo de integración (cuánto "mira" cada lectura)
    const REG_CONTROL = 0x0F      // ganancia (sensibilidad)
    const REG_DATOS = 0x14        // aquí empiezan los datos: C, R, G, B (2 bytes cada uno)

    // ---------- Umbrales para los colores básicos ----------
    // Son porcentajes (0 a 100). Si un color no se detecta bien, se pueden cambiar aquí.
    const ROJO_MINIMO = 50        // el rojo debe pasar de este porcentaje...
    const ROJO_VERDE_MAXIMO = 30  // ...y el verde quedarse por debajo de este
    const VERDE_MINIMO = 40
    const AZUL_MINIMO = 40
    const AMARILLO_MINIMO = 30    // en el amarillo, rojo y verde son altos...
    const AMARILLO_AZUL_MAXIMO = 22   // ...y el azul es bajo

    // ---------- Opciones de los bloques ----------
    export enum Canal {
        //% block="rojo"
        Rojo = 2,
        //% block="verde"
        Verde = 4,
        //% block="azul"
        Azul = 6,
        //% block="claridad"
        Claridad = 0
    }

    export enum ColorRGB {
        //% block="rojo"
        Rojo = 2,
        //% block="verde"
        Verde = 4,
        //% block="azul"
        Azul = 6
    }

    export enum ColorBasico {
        //% block="rojo"
        Rojo,
        //% block="verde"
        Verde,
        //% block="azul"
        Azul,
        //% block="amarillo"
        Amarillo
    }

    export enum EstadoLED {
        //% block="encendido"
        Encendido,
        //% block="apagado"
        Apagado
    }

    export enum Ganancia {
        //% block="x1 (mucha luz)"
        X1 = 0,
        //% block="x4"
        X4 = 1,
        //% block="x16"
        X16 = 2,
        //% block="x60 (poca luz)"
        X60 = 3
    }

    export enum Tiempo {
        //% block="24 ms (rápido)"
        T24 = 0xF6,
        //% block="50 ms"
        T50 = 0xEB,
        //% block="103 ms"
        T103 = 0xD5,
        //% block="154 ms"
        T154 = 0xC0,
        //% block="614 ms (lento)"
        T614 = 0x00
    }

    // ---------- Variables ----------
    let pinLED: DigitalPin = DigitalPin.P0
    let ledEncendido = false
    let tiempoMs = 50             // tiempo de integración actual, en milisegundos
    let fondo = -1                // luz de fondo medida al calibrar (-1 = sin calibrar)
    let sensibilidad = 5          // de 1 (poco sensible) a 10 (muy sensible)

    // ---------- Funciones internas ----------

    // Escribe un valor en un registro del sensor
    function escribir(registro: number, valor: number) {
        let buf = pins.createBuffer(2)
        buf.setUint8(0, COMANDO | registro)
        buf.setUint8(1, valor)
        pins.i2cWriteBuffer(DIRECCION, buf)
    }

    // Lee los 8 bytes de datos: C, R, G, B (cada uno ocupa 2 bytes)
    function leerDatos(): Buffer {
        // 0xA0 = comando + lectura de varios registros seguidos
        pins.i2cWriteNumber(DIRECCION, 0xA0 | REG_DATOS, NumberFormat.UInt8BE, true)
        return pins.i2cReadBuffer(DIRECCION, 8)
    }

    // Enciende o apaga el LED y recuerda cómo está
    function ponerLED(encendido: boolean) {
        ledEncendido = encendido
        if (encendido) {
            pins.digitalWritePin(pinLED, 1)
        } else {
            pins.digitalWritePin(pinLED, 0)
        }
    }

    // Mide la claridad con el LED encendido y deja el LED como estaba
    function medirConLED(): number {
        let estabaEncendido = ledEncendido
        ponerLED(true)
        basic.pause(tiempoMs * 2)     // esperamos a que el sensor termine una lectura completa
        let datos = leerDatos()
        let claridad = datos.getNumber(NumberFormat.UInt16LE, 0)
        ponerLED(estabaEncendido)
        return claridad
    }

    // Devuelve el porcentaje de rojo, verde y azul: [rojo, verde, azul]
    function leerPorcentajes(): number[] {
        let datos = leerDatos()
        let rojo = datos.getNumber(NumberFormat.UInt16LE, 2)
        let verde = datos.getNumber(NumberFormat.UInt16LE, 4)
        let azul = datos.getNumber(NumberFormat.UInt16LE, 6)
        let total = rojo + verde + azul
        if (total == 0) {
            return [0, 0, 0]
        }
        return [
            Math.round(rojo * 100 / total),
            Math.round(verde * 100 / total),
            Math.round(azul * 100 / total)
        ]
    }

    // ---------- Bloques básicos ----------

    //% block="iniciar sensor de color con LED en el pin %pin"
    //% pin.defl=DigitalPin.P0
    //% group="Básicos" weight=100
    export function iniciar(pin: DigitalPin) {
        pinLED = pin
        ponerLED(false)                   // el LED empieza apagado para ahorrar energía
        escribir(REG_ENABLE, 0x01)        // encender el sensor
        basic.pause(3)
        escribir(REG_ENABLE, 0x03)        // encender también la lectura de color
        escribir(REG_ATIME, 0xEB)         // 50 ms por lectura
        escribir(REG_CONTROL, 0x00)       // ganancia x1
        basic.pause(60)                   // esperamos a la primera lectura
    }

    //% block="LED del sensor %estado"
    //% group="Básicos" weight=90
    export function led(estado: EstadoLED) {
        ponerLED(estado == EstadoLED.Encendido)
    }

    //% block="valor de %canal"
    //% group="Básicos" weight=80
    export function valor(canal: Canal): number {
        let datos = leerDatos()
        // El número del canal indica en qué byte empieza su dato
        return datos.getNumber(NumberFormat.UInt16LE, canal)
    }

    //% block="porcentaje de %color (0 a 100)"
    //% group="Básicos" weight=70
    export function porcentaje(color: ColorRGB): number {
        let p = leerPorcentajes()
        if (color == ColorRGB.Rojo) {
            return p[0]
        }
        if (color == ColorRGB.Verde) {
            return p[1]
        }
        return p[2]
    }

    // ---------- Colores básicos ----------

    //% block="¿el color es %color?"
    //% group="Colores básicos" weight=60
    export function esColor(color: ColorBasico): boolean {
        let p = leerPorcentajes()
        let rojo = p[0]
        let verde = p[1]
        let azul = p[2]

        if (color == ColorBasico.Rojo) {
            return rojo > ROJO_MINIMO && verde < ROJO_VERDE_MAXIMO
        }
        if (color == ColorBasico.Verde) {
            return verde > VERDE_MINIMO
        }
        if (color == ColorBasico.Azul) {
            return azul > AZUL_MINIMO
        }
        // Amarillo: rojo y verde altos, azul bajo
        return rojo >= AMARILLO_MINIMO && verde >= AMARILLO_MINIMO && azul <= AMARILLO_AZUL_MAXIMO
    }

    // ---------- Detectar objetos ----------

    //% block="calibrar sin objeto delante"
    //% group="Detectar objetos" weight=50
    export function calibrar() {
        fondo = medirConLED()
    }

    //% block="¿hay un objeto delante?"
    //% group="Detectar objetos" weight=40
    export function hayObjeto(): boolean {
        if (fondo < 0) {
            return false              // todavía no se ha calibrado
        }
        let luz = medirConLED()
        // Con sensibilidad 10 basta un 10 % más de luz; con 1, hace falta el doble
        let umbral = fondo * (21 - sensibilidad) / 10 + 10
        return luz > umbral
    }

    //% block="sensibilidad de detección %nivel (1 a 10)"
    //% nivel.min=1 nivel.max=10 nivel.defl=5
    //% group="Detectar objetos" weight=30
    export function ajustarSensibilidad(nivel: number) {
        sensibilidad = nivel
    }

    // ---------- Más ----------

    //% block="ganancia del sensor %ganancia"
    //% group="Más" weight=20
    export function ajustarGanancia(ganancia: Ganancia) {
        escribir(REG_CONTROL, ganancia)
    }

    //% block="tiempo de lectura %tiempo"
    //% group="Más" weight=10
    export function ajustarTiempo(tiempo: Tiempo) {
        escribir(REG_ATIME, tiempo)
        // Cada paso son 2,4 ms; los pasos son (256 - valor)
        tiempoMs = Math.round((256 - tiempo) * 24 / 10)
    }

    //% block="apagar sensor"
    //% group="Más" weight=5
    export function apagar() {
        ponerLED(false)
        escribir(REG_ENABLE, 0x00)
    }
}
