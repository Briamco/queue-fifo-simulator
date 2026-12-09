import { Node } from "./Node.js";

/**
 * Cola FIFO (First In, First Out) implementada desde cero mediante
 * nodos enlazados y punteros (`front`, `rear`, `next`).
 * Todas las operaciones principales se ejecutan en tiempo constante O(1).
 */
export class Queue {
  constructor() {
    this.front = null;
    this.rear = null;
    this.size = 0;
    this._nextId = 1;
  }

  /**
   * Formatea una marca de tiempo HH:MM:SS independiente de la configuración regional.
   * @param {Date} [date=new Date()]
   * @returns {string}
   */
  _formatTime(date = new Date()) {
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    const ss = String(date.getSeconds()).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  /**
   * Inserta un nuevo cliente al final (`rear`) de la cola en tiempo O(1).
   * Si el nombre está vacío o solo tiene espacios, autogenera "Cliente #N".
   * @param {string} [name=""]
   * @returns {Node}
   */
  enqueue(name = "") {
    const cleanName = String(name ?? "").trim().slice(0, 32);
    const ticketId = this._nextId++;
    const finalName = cleanName.length > 0 ? cleanName : `Cliente #${ticketId}`;

    const newNode = new Node({
      id: ticketId,
      name: finalName,
      timestamp: this._formatTime()
    });

    if (this.isEmpty()) {
      // Primer elemento: tanto `front` como `rear` apuntan al nuevo nodo.
      this.front = newNode;
      this.rear = newNode;
    } else {
      // Enlazamos el último nodo actual al nuevo nodo y actualizamos `rear`.
      this.rear.next = newNode;
      this.rear = newNode;
    }

    this.size++;
    return newNode;
  }

  /**
   * Extrae y retorna el nodo ubicado en el frente (`front`) en tiempo O(1).
   * Retorna `null` si la cola está vacía (Underflow).
   * @returns {Node | null}
   */
  dequeue() {
    if (this.isEmpty()) {
      return null;
    }

    const removedNode = this.front;
    this.front = this.front.next;
    removedNode.next = null; // Desacopla el nodo extraído para evitar fugas de referencia.
    this.size--;

    if (this.front === null) {
      // Si la cola quedó vacía, `rear` también debe quedar en `null`.
      this.rear = null;
    }

    return removedNode;
  }

  /**
   * Consulta el valor en el frente sin extraerlo, en tiempo O(1).
   * @returns {{ id: number, name: string, timestamp: string } | null}
   */
  peek() {
    return this.front ? this.front.value : null;
  }

  /**
   * Indica si la cola no contiene elementos en tiempo O(1).
   * @returns {boolean}
   */
  isEmpty() {
    return this.size === 0;
  }

  /**
   * Reinicia todos los punteros y el contador de turnos en tiempo O(1).
   */
  clear() {
    this.front = null;
    this.rear = null;
    this.size = 0;
    this._nextId = 1;
  }

  /**
   * Método auxiliar para serializar los nodos actuales recorriendo desde
   * `front` hasta `null` sin usar métodos de arreglos para manipular la cola.
   * @returns {Array<{ id: number, name: string, timestamp: string }>}
   */
  toArray() {
    const result = new Array(this.size);
    let current = this.front;
    let index = 0;

    while (current !== null) {
      result[index++] = current.value;
      current = current.next;
    }

    return result;
  }
}
