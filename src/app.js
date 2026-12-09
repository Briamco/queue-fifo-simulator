import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { QueueService } from "./services/queueService.js";
import { handleQueueApi } from "./routes/queueRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

/**
 * Resuelve de forma segura una ruta de petición dentro de `PUBLIC_DIR`,
 * previniendo ataques de path traversal (`../`).
 * @param {string} pathname
 * @returns {string | null}
 */
function resolveStaticFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const relativePath = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const resolved = path.resolve(PUBLIC_DIR, relativePath);

  if (resolved !== PUBLIC_DIR && !resolved.startsWith(PUBLIC_DIR + path.sep)) {
    return null;
  }

  return resolved;
}

/**
 * Crea la instancia del servidor HTTP combinando la API REST y archivos estáticos.
 * @param {QueueService} [queueService=new QueueService()]
 * @returns {http.Server}
 */
export function createApp(queueService = new QueueService()) {
  return http.createServer(async (req, res) => {
    let pathname = "/";
    try {
      const url = new URL(req.url || "/", "http://localhost");
      pathname = url.pathname;

      if (pathname === "/favicon.ico") {
        res.writeHead(204);
        res.end();
        return;
      }

      const handledByApi = await handleQueueApi(req, res, pathname, queueService);
      if (handledByApi) {
        return;
      }

      const method = (req.method || "GET").toUpperCase();
      if (method !== "GET" && method !== "HEAD") {
        res.writeHead(405, {
          "Content-Type": "text/plain; charset=utf-8",
          Allow: "GET, HEAD"
        });
        res.end("Método no permitido");
        return;
      }

      const filePath = resolveStaticFile(pathname);
      if (!filePath) {
        res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Acceso denegado");
        return;
      }

      let stat;
      try {
        stat = await fs.stat(filePath);
      } catch (err) {
        if (err && err.code === "ENOENT") {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Archivo no encontrado");
          return;
        }
        throw err;
      }

      if (!stat.isFile()) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Archivo no encontrado");
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";
      const content = await fs.readFile(filePath);

      res.writeHead(200, {
        "Content-Type": contentType,
        "Content-Length": String(content.length),
        "Cache-Control": "no-cache"
      });

      if (method === "HEAD") {
        res.end();
        return;
      }

      res.end(content);
    } catch {
      if (pathname === "/api" || pathname.startsWith("/api/")) {
        res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, error: "Error interno del servidor" }));
      } else {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Error interno del servidor");
      }
    }
  });
}
