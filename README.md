# Queue FIFO Simulator

Simulador visual interactivo de una **Cola (Queue — FIFO)** en Node.js full-stack **sin dependencias externas**. Cada operación (`enqueue`, `dequeue`, `peek`) se ejecuta en el servidor y se refleja en tiempo real en la interfaz del navegador.

## Requisitos

- Node.js >= 20

No hay `npm install`: el proyecto usa solo módulos nativos de Node (`node:http`, `node:test`).

## Uso

```bash
npm start        # servidor en http://localhost:3002
npm run dev      # con recarga automática (--watch)
npm test         # tests con node:test
```

La variable `PORT` (por defecto `3002`) y `HOST` (por defecto `0.0.0.0`) son opcionales.

## API

| Método | Ruta                     | Descripción                      |
| ------ | ------------------------ | -------------------------------- |
| GET    | `/api/queue`             | Estado actual de la cola         |
| POST   | `/api/queue/enqueue`     | Encola un elemento (`{ name }`)  |
| POST   | `/api/queue/dequeue`     | Desencola el primero             |
| GET    | `/api/queue/peek`        | Mira el primero sin quitarlo    |
| POST   | `/api/queue/demo`        | Carga una cola de demostración  |
| DELETE | `/api/queue`             | Limpia la cola                   |

Todas las respuestas son JSON sin caché (`Cache-Control: no-store`) y siguen el formato `{ ok, ... }`.

## Estructura

```
src/
├── server.js              # entrada, escucha en PORT/HOST
├── app.js                 # composición del servidor HTTP
├── routes/queueRoutes.js  # enrutador REST /api/queue*
├── services/queueService.js # lógica de negocio
└── structures/            # Queue y Node (implementación clásica con punteros)
public/                    # frontend (HTML/CSS/JS vanilla)
tests/                     # tests de la estructura y de la API
docs/                      # SDD (especificación de diseño)
```

## Licencia

MIT
