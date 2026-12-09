import {
  getQueue,
  enqueueClient,
  dequeueClient,
  peekQueue,
  loadDemo,
  clearQueue
} from "./api.js";
import {
  renderMetrics,
  renderQueue,
  renderLog,
  animatePeek,
  markFrontExiting,
  createToastController
} from "./renderer.js";

const EXIT_ANIMATION_MS = 250;

const metricEls = {
  size: document.getElementById("metric-size"),
  front: document.getElementById("metric-front"),
  rear: document.getElementById("metric-rear"),
  empty: document.getElementById("metric-empty")
};

const elInput = document.getElementById("client-name-input");
const elBtnEnqueue = document.getElementById("btn-enqueue");
const elBtnDequeue = document.getElementById("btn-dequeue");
const elBtnPeek = document.getElementById("btn-peek");
const elBtnDemo = document.getElementById("btn-demo");
const elBtnClear = document.getElementById("btn-clear");
const elQueueTrack = document.getElementById("queue-track");
const elLogList = document.getElementById("log-list");

const toast = createToastController(
  document.getElementById("toast"),
  document.getElementById("toast-title"),
  document.getElementById("toast-detail")
);

let pendingDequeueFlush = null;
let actionChain = Promise.resolve();

function flushPendingDequeue() {
  if (pendingDequeueFlush !== null) {
    const flush = pendingDequeueFlush;
    pendingDequeueFlush = null;
    flush();
  }
}

function renderAll(state, enteringIds = new Set()) {
  renderMetrics(metricEls, state);
  renderQueue(elQueueTrack, state, enteringIds);
  renderLog(elLogList, state.logs);
}

/**
 * Serializa acciones asíncronas para evitar condiciones de carrera si el usuario
 * pulsa varios botones rápidamente durante la presentación.
 */
function runSerialized(action) {
  actionChain = actionChain.then(async () => {
    flushPendingDequeue();
    try {
      await action();
    } catch (error) {
      toast.show(
        "Error de conexión",
        error?.message || "No se pudo comunicar con el servidor Node.js.",
        "error"
      );
    }
  });
  return actionChain;
}

async function handleEnqueue() {
  const name = elInput.value;
  elInput.value = "";
  elInput.focus();

  const res = await enqueueClient(name);
  renderAll(res.state, new Set([res.node.id]));
  elQueueTrack.scrollTo({ left: elQueueTrack.scrollWidth, behavior: "smooth" });
}

async function handleDequeue() {
  const res = await dequeueClient();

  if (res.underflow) {
    toast.show(res.error, res.detail, "error");
    renderAll(res.state);
    return;
  }

  markFrontExiting(elQueueTrack);
  renderLog(elLogList, res.state.logs);

  const timerId = setTimeout(() => {
    if (pendingDequeueFlush !== null) {
      pendingDequeueFlush = null;
      renderMetrics(metricEls, res.state);
      renderQueue(elQueueTrack, res.state);
    }
  }, EXIT_ANIMATION_MS);

  pendingDequeueFlush = () => {
    clearTimeout(timerId);
    renderMetrics(metricEls, res.state);
    renderQueue(elQueueTrack, res.state);
  };
}

async function handlePeek() {
  const res = await peekQueue();

  if (res.underflow) {
    toast.show(res.error, res.detail, "error");
    renderAll(res.state);
    return;
  }

  renderLog(elLogList, res.state.logs);
  animatePeek(elQueueTrack, res.front.id);
}

async function handleDemo() {
  const res = await loadDemo();
  const enteringIds = new Set(res.added.map((node) => node.id));
  renderAll(res.state, enteringIds);
  elQueueTrack.scrollTo({ left: elQueueTrack.scrollWidth, behavior: "smooth" });
}

async function handleClear() {
  const res = await clearQueue();

  if (res.alreadyEmpty) {
    toast.show("La cola ya está vacía", "No hay turnos registrados para eliminar.", "info");
    return;
  }

  renderAll(res.state);
}

elBtnEnqueue.addEventListener("click", () => runSerialized(handleEnqueue));
elBtnDequeue.addEventListener("click", () => runSerialized(handleDequeue));
elBtnPeek.addEventListener("click", () => runSerialized(handlePeek));
elBtnDemo.addEventListener("click", () => runSerialized(handleDemo));
elBtnClear.addEventListener("click", () => runSerialized(handleClear));

elInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    runSerialized(handleEnqueue);
  }
});

runSerialized(async () => {
  const res = await getQueue();
  renderAll(res.state);
});
