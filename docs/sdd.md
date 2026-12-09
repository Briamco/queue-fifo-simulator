# SDD: Demo Visual Interactiva de Cola (Queue - FIFO)

## 1. Objetivo y Contexto

Desarrollar una aplicación web interactiva Full-Stack en **Node.js (ES Modules)** que simule un **Sistema de Turnos** utilizando una estructura de datos **Cola (Queue)** implementada desde cero en el servidor y expuesta mediante una API REST hacia una interfaz web visual. El propósito es servir como demostración práctica en vivo (3 minutos) para una exposición universitaria sobre Estructuras de Datos.

## 2. Restricciones Técnicas

- **Cero dependencias externas:** Proyecto modular en Node.js (`>= 20.0.0`, ES Modules) usando únicamente APIs nativas (`node:http`, `node:fs/promises`, `node:path`, `node:url`, `node:test`) y frontend en HTML, CSS y JavaScript modular nativo (sin frameworks, sin paso de compilación y completamente funcional sin conexión a internet).
- **Implementación pura:** La estructura de datos **DEBE** implementarse desde cero en `src/structures/` usando nodos y punteros (`front`, `rear`, `next`), **NO** usando `Array.push()` / `Array.shift()` para la lógica interna. El código de `Node` y `Queue` debe estar limpio y bien comentado para mostrarlo en el proyector.
- **Diseño para proyector:** Interfaz de alto contraste (tema oscuro moderno), tipografía grande y legible a distancia (`1280x720`), sin sobrecarga visual y sin errores en consola.

## 3. Arquitectura de Software

### 3.1 Estructura del Proyecto

```text
├── package.json
├── docs/
│   └── sdd.md
├── src/
│   ├── structures/
│   │   ├── Node.js          # Clase Node ({ value, next })
│   │   └── Queue.js         # Clase Queue pura con punteros front/rear O(1)
│   ├── services/
│   │   └── queueService.js  # Orquestación de estado y bitácora (últimas 6 acciones)
│   ├── routes/
│   │   └── queueRoutes.js   # Enrutador REST /api/queue*
│   ├── app.js               # Servidor HTTP (API + archivos estáticos de public/)
│   └── server.js            # Punto de entrada (npm start / npm run dev)
├── public/
│   ├── index.html           # Estructura de las 4 zonas visuales
│   ├── styles.css           # Tema oscuro de alto contraste y animaciones CSS
│   └── js/
│       ├── api.js           # Cliente fetch para consumir la API REST
│       ├── renderer.js      # Renderizado DOM seguro (textContent) y animaciones
│       └── main.js          # Controlador de eventos y sincronización UI
└── tests/
    ├── queue.test.js        # Pruebas unitarias de Node y Queue
    └── api.test.js          # Pruebas de integración HTTP y archivos estáticos
```

### 3.2 Capa de Datos (`src/structures/`)

- **`class Node`** (`src/structures/Node.js`):
  - `value`: Objeto `{ id: number, name: string, timestamp: string }`
  - `next`: Referencia al siguiente nodo (`null` por defecto).
- **`class Queue`** (`src/structures/Queue.js`):
  - Propiedades: `front` (`Node | null`), `rear` (`Node | null`), `size` (`number`).
  - Métodos obligatorios (todos $O(1)$):
    - `enqueue(name)`: Crea un nuevo nodo y lo enlaza al `rear`. Si está vacía, `front` y `rear` apuntan al nuevo nodo. Autogenera `"Cliente #N"` si el nombre está vacío.
    - `dequeue()`: Extrae y retorna el nodo en `front`, actualizando `front = front.next` y desacoplando `removedNode.next = null`. Si queda vacía, `rear = null`. Retorna `null` si hay _Underflow_.
    - `peek()`: Retorna el valor en `front` sin eliminarlo (o `null` si está vacía).
    - `isEmpty()`: Retorna booleano (`this.size === 0`).
    - `clear()`: Reinicia `front`, `rear`, `size` y el contador de turnos.
    - `toArray()`: Método auxiliar solo para serializar los nodos actuales recorriendo desde `front` hasta `null` sin utilizar `.push()` ni `.shift()`.

### 3.3 Capa de Servicio y API REST (`src/services/`, `src/routes/`, `src/app.js`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/queue` | Retorna el estado actual completo de la cola y la bitácora |
| `POST` | `/api/queue/enqueue` | Encola un cliente (`{ name?: string }`) en `REAR` |
| `POST` | `/api/queue/dequeue` | Atiende el nodo `FRONT` o reporta `underflow: true` si está vacía |
| `GET` | `/api/queue/peek` | Consulta el nodo `FRONT` sin extraerlo o reporta `underflow: true` |
| `POST` | `/api/queue/demo` | Inserta los 3 turnos de demostración (`"Ana"`, `"Luis"`, `"María"`) |
| `DELETE` | `/api/queue` | Vacía la cola por completo |

### 3.4 Capa de Interfaz (`public/`)

Dividir la pantalla en 4 zonas claras:

1. **Header + Métricas en vivo:**
   - Título: _"Simulador de Cola (FIFO) — Sistema de Turnos"_.
   - Tarjetas mostrando en tiempo real: **Tamaño (`size`)**, **Frente (`front`)**, **Final (`rear`)** y **Estado (`isEmpty`)**.
2. **Panel de Controles:**
   - Input de texto para nombre del cliente (si se deja vacío al encolar, autogenera `"Cliente #N"`).
   - Botón **Encolar (`Enqueue`)**.
   - Botón **Atender / Desencolar (`Dequeue`)**.
   - Botón **Ver Frente (`Peek`)** — resalta el primer nodo con una animación de pulso brillante.
   - Botón **Cargar Demo (3 turnos)** — inserta `"Ana"`, `"Luis"`, `"María"` de golpe.
   - Botón **Vaciar (`Clear`)**.
3. **Área de Visualización de la Cola (Elemento Central):**
   - Contenedor horizontal con flechas SVG conectando cada nodo y terminador `null`.
   - Etiquetas claras señalando **`FRONT (Salida)`** y **`REAR (Entrada)`**.
   - Estado vacío explícito (`front = null | rear = null`).
   - Animaciones CSS suaves de entrada por la derecha, salida por la izquierda y pulso en `Peek`.
4. **Consola de Operaciones (Log):**
   - Registro breve (últimas 6 acciones) con marca de tiempo, operación, elemento afectado y complejidad `O(1)`.
   - Manejo visual de **Underflow**: alerta/toast _"Underflow: La cola está vacía"_ al ejecutar `Dequeue` o `Peek` con la cola vacía.

## 4. Flujo de Interacción Esperado (Casos de Prueba)

1. Al iniciar, la cola está vacía (`size: 0`, `isEmpty: true`).
2. Al presionar `Dequeue` estando vacía, dispara aviso de _Underflow_ sin romper la app.
3. Al encolar `"Ana"`, `"Luis"`, `"María"`, aparecen en orden de izquierda a derecha con `FRONT` en Ana y `REAR` en María.
4. Al presionar `Peek`, se resalta la tarjeta de `"Ana"` sin eliminarla.
5. Al presionar `Dequeue`, `"Ana"` sale con animación, `"Luis"` pasa a ser `FRONT`, y se muestra en el log quién fue atendido.

## 5. Criterios de Aceptación y Comandos

- [x] El proyecto inicia offline con `npm start` (y modo desarrollo `npm run dev`) y sirve la interfaz sin errores de consola.
- [x] La clase `Queue` en `src/structures/Queue.js` usa nodos enlazados (`front`, `rear`, `next`) sin métodos de arreglos para encolar/desencolar.
- [x] Los indicadores `FRONT` y `REAR` se actualizan correctamente incluso cuando solo hay 1 elemento (ambos apuntan al mismo nodo) o 0 elementos.
- [x] La interfaz es responsiva y completamente legible en resolución de proyector (1280x720).
- [x] La suite automatizada (`npm test`) valida tanto la estructura de datos como los endpoints REST y el servidor HTTP.
