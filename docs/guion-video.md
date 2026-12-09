# Explicación y Guion Breve para Video: Simulador de Turnos (Cola FIFO)

Este proyecto es una **simulación visual e interactiva de una fila de turnos**, como la de un banco, una farmacia o una clínica, donde la primera persona que llega es la primera en ser atendida.

---

## 1. La idea principal (sin tecnicismos)

En la vida real, cuando haces fila no puedes colarte por el medio ni atender primero al último que llegó. Esa regla justa se llama **"primero en entrar, primero en salir"** (en inglés *FIFO*).

Para que el sistema sea súper rápido sin importar si hay 3 o 10.000 personas esperando, el programa no reordena toda la fila cada vez que alguien entra o sale. En lugar de eso, cada turno simplemente "sabe" quién viene detrás de él, y el sistema solo necesita recordar dos lugares clave:
- **El frente (`FRONT`)**: quién es el siguiente en pasar a la ventanilla.
- **El final (`REAR`)**: dónde se debe formar la próxima persona que llegue.

---

## 2. Las dos partes del proyecto

Aunque en pantalla todo se ve como una sola aplicación web, por dentro está dividida en dos partes claras:

1. **El motor de turnos (en el servidor):** Es el cerebro que guarda los turnos en orden, asigna el número y la hora de llegada, y controla las reglas para que nadie se salte su lugar. Incluso si recargas la página o abres la app desde otra computadora conectada a la misma red, la fila sigue exactamente igual.
2. **La pantalla visual (en el navegador):** Es lo que ve el público en el proyector. Muestra en vivo cuántas personas hay esperando, quién está al frente, quién está al final, flechas que conectan cada turno y una consola con las últimas 6 acciones realizadas.

---

## 3. Qué hace cada botón en pantalla

- **Encolar:** Agrega a un cliente al final de la fila. Si dejas el nombre vacío, el sistema crea automáticamente uno como `"Cliente #1"`.
- **Cargar Demo (3 turnos):** Inserta de golpe a **Ana**, **Luis** y **María** para ahorrar tiempo durante la demostración.
- **Ver Frente:** Ilumina con un pulso a la primera persona de la fila sin sacarla, solo para confirmar a quién le toca después.
- **Atender / Desencolar:** Atiende y retira a la persona que está al frente, haciendo que el siguiente pase automáticamente a ser el nuevo frente.
- **Vaciar:** Limpia toda la fila y reinicia el conteo de turnos desde cero.
- **Aviso de fila vacía:** Si intentas atender o revisar el frente cuando no hay nadie esperando, aparece una alerta visible (*"Underflow: La cola está vacía"*) para evitar errores silenciosos.

---

## 4. Guion breve listo para grabar (~2 minutos)

### 0:00 – 0:20 | Introducción
> *[En pantalla: aplicación abierta con la fila vacía]*
>
> "Hola. Hoy les presento este **Simulador Visual de Sistema de Turnos**, creado para demostrar cómo funciona una fila justa —lo que en programación llamamos una **Cola**— donde el primero en llegar siempre es el primero en salir."

### 0:20 – 0:45 | Cómo está construido
> *[En pantalla: señalar las tarjetas superiores y el área central]*
>
> "El proyecto tiene dos partes: por un lado, un servidor que guarda el orden real de los clientes sin depender de trucos ni atajos; y por otro, esta pantalla pensada para proyector, donde vemos en tiempo real el tamaño de la fila, quién está al frente, quién está al final y el registro de las últimas 6 operaciones."

### 0:45 – 1:40 | Demostración en vivo
> *[En pantalla: clic en "Atender / Desencolar" con la fila vacía]*
>
> "Si intento atender cuando no hay nadie, el sistema me protege con un aviso claro de que la fila está vacía. Ahora presionemos **Cargar Demo** para agregar rápido a Ana, Luis y María."
>
> *[En pantalla: clic en "Cargar Demo (3 turnos)", luego clic en "Ver Frente"]*
>
> "Como ven, Ana quedó al **frente** porque llegó primero, y María al **final**. Con **Ver Frente** podemos verificar quién sigue sin sacarla de la fila. Y al pulsar **Atender / Desencolar**, Ana sale por la izquierda y Luis pasa automáticamente a ser el próximo turno."
>
> *[En pantalla: clic en "Atender / Desencolar", luego escribir o dejar vacío y pulsar "Encolar", y finalmente "Vaciar"]*
>
> "Si llega alguien nuevo con **Encolar**, siempre entra por la derecha. Y si queremos reiniciar la demo, **Vaciar** deja la fila limpia otra vez."

### 1:40 – 2:00 | Cierre
> *[En pantalla: consola inferior mostrando tiempos constantes]*
>
> "Lo mejor de este diseño es que cada paso tarda exactamente lo mismo sin importar qué tan larga sea la fila. Así mantenemos los turnos ordenados, rápidos y fáciles de entender visualmente. ¡Gracias!"
