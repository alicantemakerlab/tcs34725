# Sensor de color TCS34725 para micro:bit (MakeCode)

Extensión de MakeCode para leer el sensor de color **TCS34725** con la micro:bit, pensada para clase: pocos bloques, nombres en español y un LED que se controla desde el programa para ahorrar energía.

Con ella puedes:

- Leer los valores de **rojo, verde, azul y claridad** del sensor.
- Convertirlos en **porcentajes**, que no dependen tanto de la luz que haya.
- Comprobar si una pieza es de uno de los **cuatro colores puros** (rojo, verde, azul y amarillo).
- **Encender y apagar el LED** del módulo cuando quieras.
- Detectar si **hay un objeto delante** del sensor, sea del color que sea.

## Cómo añadirla en MakeCode

1. Abre [makecode.microbit.org](https://makecode.microbit.org) y crea un proyecto nuevo.
2. Pulsa el engranaje y elige **Extensiones**.
3. Pega esta dirección y pulsa Enter:

   `https://github.com/alicantemakerlab/tcs34725`

4. Aparece una categoría nueva llamada **Sensor de color**.

## Cableado

| Sensor | micro:bit |
|---|---|
| VIN | 3V |
| GND | GND |
| SDA | SDA (P20) |
| SCL | SCL (P19) |
| LED | Un pin digital libre, por ejemplo P0 |

El pin LED del módulo enciende el LED cuando recibe un nivel alto. Si tu módulo no tiene ese pin accesible, el LED estará siempre encendido y los bloques del LED no tendrán efecto.

## Tutorial paso a paso

### 1. Comprobar que el sensor funciona

```
al iniciar:
    iniciar sensor de color con LED en el pin P0

para siempre:
    mostrar número (valor de claridad)
    pausa 500 ms
```

Tapa el sensor con la mano y destápalo. Si el número cambia, el sensor está bien conectado.

### 2. Leer los tres colores

```
para siempre:
    mostrar número (valor de rojo)
    pausa 500 ms
    mostrar número (valor de verde)
    pausa 500 ms
    mostrar número (valor de azul)
    pausa 500 ms
```

Acerca piezas de colores distintos y mira cómo cambian los tres números. Los valores son directos del sensor, así que dependen de la luz y de la distancia al objeto.

### 3. Usar porcentajes

El bloque `porcentaje de [color]` dice cuánto pesa cada color sobre el total, de 0 a 100. Si acercas o alejas la pieza, los valores directos cambian mucho, pero los porcentajes cambian poco. Por eso son los mejores para comparar colores.

Pruébalo con una pieza roja, una verde, una azul y una amarilla. Apunta los tres porcentajes de cada una. ¿Qué diferencia hay entre el amarillo y el rojo? ¿Y entre el amarillo y el verde?

### 4. Los cuatro colores básicos

```
para siempre:
    si ¿el color es amarillo? entonces
        mostrar icono corazón
    si no
        borrar pantalla
```

El bloque `¿el color es [rojo / verde / azul / amarillo]?` funciona con objetos de colores puros y bien saturados, con el LED encendido y a uno o dos centímetros. Para otros colores, usa los porcentajes y averigua tú la relación entre ellos.

### 5. Controlar el LED

El LED empieza apagado. Para encenderlo:

```
al iniciar:
    iniciar sensor de color con LED en el pin P0
    LED del sensor encendido
```

Mide siempre con el LED en el mismo estado. Si calibras con él encendido y mides con él apagado, los valores no son comparables.

**Cuándo encenderlo:** para objetos que no emiten luz, como piezas o tarjetas, con el sensor a uno o dos centímetros.
**Cuándo apagarlo:** para medir la luz de una pantalla o un LED, para medir la luz ambiente, con objetos muy brillantes o cuando quieras ahorrar energía.

### 6. Detectar un objeto y encender el LED

```
al iniciar:
    iniciar sensor de color con LED en el pin P0
    calibrar sin objeto delante

para siempre:
    si ¿hay un objeto delante? entonces
        LED del sensor encendido
    si no
        LED del sensor apagado
```

Calibra con el sensor **despejado**. El bloque enciende el LED durante unos milisegundos cada vez que mide, y lo deja como estaba. Si no detecta bien, sube la `sensibilidad de detección` de 1 a 10.

## Bloques

| Bloque | Qué hace |
|---|---|
| iniciar sensor de color con LED en el pin | Enciende el sensor. Va una sola vez, al principio. El LED empieza apagado. |
| LED del sensor encendido / apagado | Enciende o apaga el LED del módulo. |
| valor de rojo / verde / azul / claridad | Lectura directa del sensor. |
| porcentaje de rojo / verde / azul | Cuánto pesa cada color sobre el total, de 0 a 100. |
| ¿el color es rojo / verde / azul / amarillo? | Verdadero o falso, para los cuatro colores puros. |
| calibrar sin objeto delante | Guarda la luz de fondo, con el sensor despejado. |
| ¿hay un objeto delante? | Verdadero si el sensor recibe más luz de la calibrada. |
| sensibilidad de detección | De 1 (poco sensible) a 10 (muy sensible). |
| ganancia del sensor | Sensibilidad del sensor: x1 con mucha luz, x60 con poca. |
| tiempo de lectura | Cuánto "mira" el sensor cada lectura. Menos tiempo es más rápido, pero menos preciso. |
| apagar sensor | Apaga el sensor y el LED. |

## Limitaciones

- El sensor mide la **luz**, no el color. La luz ambiente, la distancia y el brillo de la pieza cambian los valores.
- Funciona bien a **uno o dos centímetros** del objeto, con el LED encendido y luz estable.
- Los umbrales de los cuatro colores puros son estimaciones. Si un color no se detecta bien con tus piezas, se pueden ajustar en las constantes del principio del código.
- La detección de objetos funciona peor con piezas **negras o muy oscuras**, porque reflejan poca luz. El TCS34725 no es un sensor de proximidad.
- Solo se puede usar **un sensor por micro:bit**, porque tiene una dirección I2C fija.
