/**
 * Representa un nodo individual dentro de una cola enlazada simple.
 * Cada nodo almacena los datos del turno y una referencia al siguiente nodo.
 */
export class Node {
  /**
   * @param {{ id: number, name: string, timestamp: string }} value
   */
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}
