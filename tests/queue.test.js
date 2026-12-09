import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Node } from "../src/structures/Node.js";
import { Queue } from "../src/structures/Queue.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe("Estructura de datos Queue (FIFO con nodos enlazados)", () => {
  it("inicia vacía con size=0, front=null, rear=null e isEmpty()=true", () => {
    const queue = new Queue();

    assert.equal(queue.size, 0);
    assert.equal(queue.isEmpty(), true);
    assert.equal(queue.front, null);
    assert.equal(queue.rear, null);
    assert.equal(queue.peek(), null);
    assert.deepEqual(queue.toArray(), []);
  });

  it("retorna null sin romper la estructura en dequeue() y peek() con cola vacía (Underflow)", () => {
    const queue = new Queue();

    assert.equal(queue.dequeue(), null);
    assert.equal(queue.peek(), null);
    assert.equal(queue.size, 0);
    assert.equal(queue.isEmpty(), true);
    assert.equal(queue.front, null);
    assert.equal(queue.rear, null);
  });

  it("mantiene front === rear cuando hay exactamente 1 elemento", () => {
    const queue = new Queue();
    const added = queue.enqueue("Ana");

    assert.ok(added instanceof Node);
    assert.equal(queue.size, 1);
    assert.equal(queue.isEmpty(), false);
    assert.equal(queue.front, added);
    assert.equal(queue.rear, added);
    assert.equal(queue.front, queue.rear);
    assert.equal(queue.front.value.name, "Ana");
    assert.equal(queue.front.value.id, 1);
    assert.match(queue.front.value.timestamp, /^\d{2}:\d{2}:\d{2}$/);
    assert.equal(queue.front.next, null);
  });

  it("respeta el orden FIFO en enqueue, peek y dequeue hasta vaciar la cola", () => {
    const queue = new Queue();
    queue.enqueue("Ana");
    queue.enqueue("Luis");
    queue.enqueue("María");

    assert.equal(queue.size, 3);
    assert.equal(queue.front.value.name, "Ana");
    assert.equal(queue.front.next.value.name, "Luis");
    assert.equal(queue.rear.value.name, "María");
    assert.equal(queue.rear.next, null);
    assert.deepEqual(
      queue.toArray().map((item) => item.name),
      ["Ana", "Luis", "María"]
    );

    const peeked = queue.peek();
    assert.equal(peeked.id, 1);
    assert.equal(peeked.name, "Ana");
    assert.equal(queue.size, 3);

    const firstOut = queue.dequeue();
    assert.equal(firstOut.value.name, "Ana");
    assert.equal(firstOut.next, null);
    assert.equal(queue.size, 2);
    assert.equal(queue.front.value.name, "Luis");
    assert.equal(queue.rear.value.name, "María");

    const secondOut = queue.dequeue();
    assert.equal(secondOut.value.name, "Luis");
    assert.equal(queue.size, 1);
    assert.equal(queue.front, queue.rear);
    assert.equal(queue.front.value.name, "María");

    const thirdOut = queue.dequeue();
    assert.equal(thirdOut.value.name, "María");
    assert.equal(queue.size, 0);
    assert.equal(queue.isEmpty(), true);
    assert.equal(queue.front, null);
    assert.equal(queue.rear, null);
  });

  it("autogenera 'Cliente #N' para entradas vacías y clear() reinicia punteros e ID", () => {
    const queue = new Queue();
    const first = queue.enqueue("");
    const second = queue.enqueue("   ");

    assert.equal(first.value.name, "Cliente #1");
    assert.equal(second.value.name, "Cliente #2");

    queue.clear();
    assert.equal(queue.front, null);
    assert.equal(queue.rear, null);
    assert.equal(queue.size, 0);
    assert.equal(queue.isEmpty(), true);

    const afterClear = queue.enqueue("");
    assert.equal(afterClear.value.id, 1);
    assert.equal(afterClear.value.name, "Cliente #1");
  });

  it("no utiliza Array.push() ni Array.shift() dentro de Queue.js", async () => {
    const queueFile = path.resolve(__dirname, "..", "src", "structures", "Queue.js");
    const source = await fs.readFile(queueFile, "utf8");

    assert.equal(/\.push\(/.test(source), false);
    assert.equal(/\.shift\(/.test(source), false);
  });
});
