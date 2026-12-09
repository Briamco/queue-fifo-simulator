import os from "node:os";
import { createApp } from "./app.js";

const PORT = process.env.PORT !== undefined ? Number(process.env.PORT) : 3002;
const HOST = process.env.HOST || "0.0.0.0";

const server = createApp();

server.listen(PORT, HOST, () => {
  const address = server.address();
  const actualPort = typeof address === "object" && address !== null ? address.port : PORT;

  if (HOST === "0.0.0.0" || HOST === "::") {
    console.log("Simulador de Cola (FIFO) listo en:");
    console.log(`  - Local: http://localhost:${actualPort}`);
    const interfaces = os.networkInterfaces();
    for (const [ifaceName, entries] of Object.entries(interfaces)) {
      for (const entry of entries || []) {
        if (entry.family === "IPv4" && !entry.internal) {
          console.log(`  - Red (${ifaceName}): http://${entry.address}:${actualPort}`);
        }
      }
    }
  } else {
    console.log(`Simulador de Cola (FIFO) listo en http://${HOST}:${actualPort}`);
  }
});

function shutdown() {
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
