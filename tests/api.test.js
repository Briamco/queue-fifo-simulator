import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { QueueService } from "../src/services/queueService.js";

function rawRequest(baseUrl, method, pathName, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(pathName, baseUrl);
    const req = http.request(
      url,
      { method, headers },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: Buffer.concat(chunks).toString("utf8")
          });
        });
      }
    );
    req.on("error", reject);
    if (body !== null) {
      req.write(body);
    }
    req.end();
  });
}

describe("API REST y servidor HTTP del Simulador de Cola", () => {
  let server;
  let baseUrl;

  before(async () => {
    server = createApp(new QueueService());
    await new Promise((resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("ejecuta el flujo completo FIFO, Underflow y Clear vía endpoints REST", async () => {
    // 1. Estado inicial vacío
    let res = await fetch(`${baseUrl}/api/queue`);
    assert.equal(res.status, 200);
    let data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.state.size, 0);
    assert.equal(data.state.isEmpty, true);
    assert.equal(data.state.front, null);
    assert.equal(data.state.rear, null);

    // 2. Underflow en dequeue cuando está vacía
    res = await fetch(`${baseUrl}/api/queue/dequeue`, { method: "POST" });
    assert.equal(res.status, 200);
    data = await res.json();
    assert.equal(data.ok, false);
    assert.equal(data.underflow, true);
    assert.equal(data.error, "Underflow: La cola está vacía");
    assert.equal(data.state.logs[0].operation, "UNDERFLOW");

    // 3. Underflow en peek cuando está vacía
    res = await fetch(`${baseUrl}/api/queue/peek`);
    assert.equal(res.status, 200);
    data = await res.json();
    assert.equal(data.ok, false);
    assert.equal(data.underflow, true);
    assert.equal(data.state.logs[0].operation, "UNDERFLOW");

    // 4. Cargar Demo (Ana, Luis, María)
    res = await fetch(`${baseUrl}/api/queue/demo`, { method: "POST" });
    assert.equal(res.status, 201);
    data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.state.size, 3);
    assert.equal(data.state.front.name, "Ana");
    assert.equal(data.state.rear.name, "María");

    // 5. Peek sin eliminar
    res = await fetch(`${baseUrl}/api/queue/peek`);
    assert.equal(res.status, 200);
    data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.front.name, "Ana");
    assert.equal(data.state.size, 3);
    assert.equal(data.state.logs[0].operation, "PEEK");

    // 6. Dequeue de Ana -> Luis pasa a front
    res = await fetch(`${baseUrl}/api/queue/dequeue`, { method: "POST" });
    assert.equal(res.status, 200);
    data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.removed.name, "Ana");
    assert.equal(data.state.size, 2);
    assert.equal(data.state.front.name, "Luis");
    assert.equal(data.state.rear.name, "María");

    // 7. Enqueue con espacios autogenera Cliente #4
    res = await fetch(`${baseUrl}/api/queue/enqueue`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "   " })
    });
    assert.equal(res.status, 201);
    data = await res.json();
    assert.equal(data.node.name, "Cliente #4");
    assert.equal(data.state.size, 3);
    assert.equal(data.state.rear.name, "Cliente #4");

    // 8. Clear vacía la cola y segunda llamada reporta alreadyEmpty
    res = await fetch(`${baseUrl}/api/queue`, { method: "DELETE" });
    assert.equal(res.status, 200);
    data = await res.json();
    assert.equal(data.clearedCount, 3);
    assert.equal(data.state.isEmpty, true);
    assert.equal(data.state.size, 0);

    res = await fetch(`${baseUrl}/api/queue`, { method: "DELETE" });
    assert.equal(res.status, 200);
    data = await res.json();
    assert.equal(data.alreadyEmpty, true);
  });

  it("maneja JSON inválido (400), rutas desconocidas (404) y métodos inválidos (405)", async () => {
    const badJson = await rawRequest(
      baseUrl,
      "POST",
      "/api/queue/enqueue",
      "{invalid-json",
      { "Content-Type": "application/json" }
    );
    assert.equal(badJson.status, 400);

    const notFound = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(notFound.status, 404);

    const wrongMethod = await fetch(`${baseUrl}/api/queue`, { method: "PUT" });
    assert.equal(wrongMethod.status, 405);
  });

  it("sirve archivos estáticos, favicon 204 y bloquea path traversal", async () => {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers.get("content-type"), /text\/html/);
    const html = await htmlRes.text();
    assert.ok(html.includes("Simulador de Cola (FIFO) — Sistema de Turnos"));
    assert.ok(html.includes("<nav"));
    assert.ok(html.includes("https://github.com/Briamco/queue-fifo-simulator"));

    const cssRes = await fetch(`${baseUrl}/styles.css`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get("content-type"), /text\/css/);

    const jsRes = await fetch(`${baseUrl}/js/main.js`);
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers.get("content-type"), /text\/javascript/);

    const favRes = await fetch(`${baseUrl}/favicon.ico`);
    assert.equal(favRes.status, 204);

    const traversal = await rawRequest(baseUrl, "GET", "/../package.json");
    assert.ok(traversal.status === 403 || traversal.status === 404);
  });
});
