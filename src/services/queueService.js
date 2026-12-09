import { Queue } from "../structures/Queue.js";

/**
 * Servicio de aplicación que coordina la instancia de `Queue` y el historial
 * reciente de operaciones ejecutadas sobre la estructura.
 */
export class QueueService {
  constructor() {
    this.queue = new Queue();
    this.maxLogEntries = 6;
    this.logs = [];
  }

  /**
   * Registra una operación al inicio de la bitácora manteniendo máximo `maxLogEntries`.
   * @param {"ENQUEUE" | "DEQUEUE" | "PEEK" | "CLEAR" | "UNDERFLOW"} operation
   * @param {string} message
   * @param {string} [complexity="O(1)"]
   */
  _addLog(operation, message, complexity = "O(1)") {
    const entry = {
      time: this.queue._formatTime(),
      operation,
      message,
      complexity
    };
    this.logs = [entry, ...this.logs].slice(0, this.maxLogEntries);
  }

  /**
   * Retorna una instantánea serializable del estado actual de la cola.
   */
  getSnapshot() {
    return {
      size: this.queue.size,
      isEmpty: this.queue.isEmpty(),
      front: this.queue.front ? this.queue.front.value : null,
      rear: this.queue.rear ? this.queue.rear.value : null,
      nodes: this.queue.toArray(),
      logs: [...this.logs]
    };
  }

  /**
   * Encola un cliente en el extremo `rear`.
   * @param {string} [name=""]
   */
  enqueue(name = "") {
    const node = this.queue.enqueue(name);
    this._addLog("ENQUEUE", `"${node.value.name}" (#${node.value.id}) ingresó en REAR`, "O(1)");
    return {
      ok: true,
      node: node.value,
      state: this.getSnapshot()
    };
  }

  /**
   * Desencola el cliente ubicado en `front`, o reporta Underflow si está vacía.
   */
  dequeue() {
    if (this.queue.isEmpty()) {
      this._addLog("UNDERFLOW", "Dequeue bloqueado — la cola está vacía", "O(1)");
      return {
        ok: false,
        underflow: true,
        error: "Underflow: La cola está vacía",
        detail: "No hay turnos en espera para atender.",
        state: this.getSnapshot()
      };
    }

    const removed = this.queue.dequeue();
    this._addLog("DEQUEUE", `Atendido "${removed.value.name}" (#${removed.value.id}) desde FRONT`, "O(1)");
    return {
      ok: true,
      underflow: false,
      removed: removed.value,
      state: this.getSnapshot()
    };
  }

  /**
   * Consulta el elemento en `front` sin retirarlo, o reporta Underflow si está vacía.
   */
  peek() {
    const frontVal = this.queue.peek();
    if (frontVal === null) {
      this._addLog("UNDERFLOW", "Peek bloqueado — la cola está vacía", "O(1)");
      return {
        ok: false,
        underflow: true,
        error: "Underflow: La cola está vacía",
        detail: "No hay ningún turno en el frente.",
        state: this.getSnapshot()
      };
    }

    this._addLog("PEEK", `Frente actual: "${frontVal.name}" (#${frontVal.id})`, "O(1)");
    return {
      ok: true,
      underflow: false,
      front: frontVal,
      state: this.getSnapshot()
    };
  }

  /**
   * Inserta 3 turnos predefinidos para agilizar demostraciones en vivo.
   */
  loadDemo() {
    const demoNames = ["Ana", "Luis", "María"];
    const added = [];

    for (let i = 0; i < demoNames.length; i++) {
      const node = this.queue.enqueue(demoNames[i]);
      this._addLog("ENQUEUE", `"${node.value.name}" (#${node.value.id}) ingresó en REAR`, "O(1)");
      added.push(node.value);
    }

    return {
      ok: true,
      added,
      state: this.getSnapshot()
    };
  }

  /**
   * Vacía todos los nodos de la cola.
   */
  clear() {
    if (this.queue.isEmpty()) {
      return {
        ok: true,
        alreadyEmpty: true,
        clearedCount: 0,
        state: this.getSnapshot()
      };
    }

    const prevSize = this.queue.size;
    this.queue.clear();
    this._addLog(
      "CLEAR",
      `Cola vaciada (${prevSize} ${prevSize === 1 ? "turno eliminado" : "turnos eliminados"})`,
      "O(1)"
    );

    return {
      ok: true,
      alreadyEmpty: false,
      clearedCount: prevSize,
      state: this.getSnapshot()
    };
  }
}
