/**
 * Cliente HTTP ligero que comunica la interfaz con la API REST de Node.js.
 */

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Respuesta inválida del servidor (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data?.error || `Error del servidor (HTTP ${response.status}).`);
  }

  return data;
}

export function getQueue() {
  return requestJson("/api/queue", { method: "GET" });
}

export function enqueueClient(name = "") {
  return requestJson("/api/queue/enqueue", {
    method: "POST",
    body: JSON.stringify({ name })
  });
}

export function dequeueClient() {
  return requestJson("/api/queue/dequeue", {
    method: "POST"
  });
}

export function peekQueue() {
  return requestJson("/api/queue/peek", {
    method: "GET"
  });
}

export function loadDemo() {
  return requestJson("/api/queue/demo", {
    method: "POST"
  });
}

export function clearQueue() {
  return requestJson("/api/queue", {
    method: "DELETE"
  });
}
