/**
 * Envía una respuesta JSON sin caché HTTP para reflejar el estado en tiempo real.
 * @param {import("node:http").ServerResponse} res
 * @param {number} statusCode
 * @param {unknown} payload
 * @param {Record<string, string>} [extraHeaders={}]
 */
function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(body);
}

/**
 * Lee y valida el cuerpo JSON de una petición HTTP con límite de tamaño.
 * @param {import("node:http").IncomingMessage} req
 * @param {number} [maxBytes=16384]
 * @returns {Promise<Record<string, unknown>>}
 */
async function readJsonBody(req, maxBytes = 16384) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > maxBytes) {
      const err = new Error("El cuerpo de la petición excede el tamaño máximo permitido.");
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (raw.length === 0) {
    return {};
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const err = new Error("JSON inválido en el cuerpo de la petición.");
    err.statusCode = 400;
    throw err;
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    const err = new Error("El cuerpo JSON debe ser un objeto.");
    err.statusCode = 400;
    throw err;
  }

  return parsed;
}

const ALLOWED_METHODS = {
  "/api/queue": ["GET", "DELETE"],
  "/api/queue/enqueue": ["POST"],
  "/api/queue/dequeue": ["POST"],
  "/api/queue/peek": ["GET"],
  "/api/queue/demo": ["POST"]
};

/**
 * Enrutador REST para `/api/queue*`.
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {string} pathname
 * @param {import("../services/queueService.js").QueueService} queueService
 * @returns {Promise<boolean>}
 */
export async function handleQueueApi(req, res, pathname, queueService) {
  if (pathname !== "/api" && !pathname.startsWith("/api/")) {
    return false;
  }

  const allowed = ALLOWED_METHODS[pathname];
  if (!allowed) {
    sendJson(res, 404, { ok: false, error: "Ruta de API no encontrada" });
    return true;
  }

  const method = (req.method || "GET").toUpperCase();
  if (!allowed.includes(method)) {
    sendJson(
      res,
      405,
      { ok: false, error: "Método HTTP no permitido" },
      { Allow: allowed.join(", ") }
    );
    return true;
  }

  try {
    if (pathname === "/api/queue" && method === "GET") {
      sendJson(res, 200, { ok: true, state: queueService.getSnapshot() });
      return true;
    }

    if (pathname === "/api/queue" && method === "DELETE") {
      sendJson(res, 200, queueService.clear());
      return true;
    }

    if (pathname === "/api/queue/enqueue" && method === "POST") {
      const body = await readJsonBody(req);
      if (body.name !== undefined && typeof body.name !== "string") {
        sendJson(res, 400, { ok: false, error: "El campo 'name' debe ser una cadena de texto." });
        return true;
      }
      sendJson(res, 201, queueService.enqueue(body.name ?? ""));
      return true;
    }

    if (pathname === "/api/queue/dequeue" && method === "POST") {
      sendJson(res, 200, queueService.dequeue());
      return true;
    }

    if (pathname === "/api/queue/peek" && method === "GET") {
      sendJson(res, 200, queueService.peek());
      return true;
    }

    if (pathname === "/api/queue/demo" && method === "POST") {
      sendJson(res, 201, queueService.loadDemo());
      return true;
    }

    sendJson(res, 404, { ok: false, error: "Ruta de API no encontrada" });
    return true;
  } catch (error) {
    if (error && typeof error.statusCode === "number") {
      sendJson(res, error.statusCode, { ok: false, error: error.message });
      return true;
    }
    throw error;
  }
}
