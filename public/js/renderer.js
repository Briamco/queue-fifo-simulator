/**
 * Funciones puras de renderizado DOM. Todas las cadenas dinámicas se insertan
 * exclusivamente mediante `.textContent` para prevenir inyección HTML.
 */

function createConnectorElement() {
  const connector = document.createElement("div");
  connector.className = "node-connector";
  connector.setAttribute("aria-hidden", "true");

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 32 14");
  svg.setAttribute("fill", "none");

  const line = document.createElementNS(svgNS, "line");
  line.setAttribute("x1", "0");
  line.setAttribute("y1", "7");
  line.setAttribute("x2", "25");
  line.setAttribute("y2", "7");
  line.setAttribute("stroke", "#30363d");
  line.setAttribute("stroke-width", "1.75");

  const head = document.createElementNS(svgNS, "polygon");
  head.setAttribute("points", "24,3 31,7 24,11");
  head.setAttribute("fill", "currentColor");

  svg.appendChild(line);
  svg.appendChild(head);
  connector.appendChild(svg);
  return connector;
}

export function renderMetrics(elements, state) {
  elements.size.textContent = String(state.size);

  if (state.isEmpty) {
    elements.front.textContent = "null";
    elements.front.className = "metric-value metric-value--muted";
    elements.rear.textContent = "null";
    elements.rear.className = "metric-value metric-value--muted";
    elements.empty.textContent = "true (Vacía)";
    elements.empty.className = "status-pill status-pill--empty";
  } else {
    elements.front.textContent = `${state.front.name} (#${state.front.id})`;
    elements.front.className = "metric-value metric-value--front";
    elements.rear.textContent = `${state.rear.name} (#${state.rear.id})`;
    elements.rear.className = "metric-value metric-value--rear";
    elements.empty.textContent = "false (Activa)";
    elements.empty.className = "status-pill status-pill--active";
  }
}

export function renderQueue(trackEl, state, enteringIds = new Set()) {
  trackEl.replaceChildren();
  const nodes = state.nodes;

  if (nodes.length === 0) {
    const empty = document.createElement("div");
    empty.id = "empty-state";
    empty.className = "empty-state";

    const pointers = document.createElement("div");
    pointers.className = "empty-pointers";
    pointers.textContent = "front = null | rear = null";

    const hint = document.createElement("p");
    hint.className = "empty-hint";
    hint.textContent = "La cola está vacía. Encola un cliente o usa Demo para iniciar la simulación.";

    empty.appendChild(pointers);
    empty.appendChild(hint);
    trackEl.appendChild(empty);
    return;
  }

  let enterDelayIndex = 0;

  for (let i = 0; i < nodes.length; i++) {
    const item = nodes[i];
    const isFront = i === 0;
    const isRear = i === nodes.length - 1;
    const nextItem = i + 1 < nodes.length ? nodes[i + 1] : null;

    const wrapper = document.createElement("div");
    wrapper.className = "queue-node-wrapper";
    wrapper.dataset.nodeId = String(item.id);

    if (enteringIds.has(item.id)) {
      wrapper.classList.add("is-entering");
      if (enterDelayIndex > 0) {
        wrapper.style.animationDelay = `${enterDelayIndex * 65}ms`;
      }
      enterDelayIndex++;
    }

    const tags = document.createElement("div");
    tags.className = "pointer-tags";

    if (isFront) {
      const frontBadge = document.createElement("span");
      frontBadge.className = "pointer-badge pointer-badge--front";
      frontBadge.textContent = "FRONT";
      tags.appendChild(frontBadge);
    }

    if (isRear) {
      const rearBadge = document.createElement("span");
      rearBadge.className = "pointer-badge pointer-badge--rear";
      rearBadge.textContent = "REAR";
      tags.appendChild(rearBadge);
    }

    const card = document.createElement("article");
    card.className = "queue-node-card";
    if (isFront && isRear) {
      card.classList.add("queue-node-card--both");
    } else if (isFront) {
      card.classList.add("queue-node-card--front");
    } else if (isRear) {
      card.classList.add("queue-node-card--rear");
    }

    const body = document.createElement("div");
    body.className = "node-body";

    const meta = document.createElement("div");
    meta.className = "node-meta";

    const idBadge = document.createElement("span");
    idBadge.className = "node-id";
    idBadge.textContent = `#${item.id}`;

    const timeLabel = document.createElement("span");
    timeLabel.className = "node-time";
    timeLabel.textContent = item.timestamp;

    meta.appendChild(idBadge);
    meta.appendChild(timeLabel);

    const nameHeading = document.createElement("div");
    nameHeading.className = "node-name";
    nameHeading.title = item.name;
    nameHeading.textContent = item.name;

    body.appendChild(meta);
    body.appendChild(nameHeading);

    const nextPointer = document.createElement("div");
    nextPointer.className = "node-next-pointer";
    const nextLabel = document.createElement("span");
    nextLabel.textContent = "next";
    const nextTarget = document.createElement("strong");
    nextTarget.textContent = nextItem ? `#${nextItem.id}` : "null";
    nextPointer.appendChild(nextLabel);
    nextPointer.appendChild(nextTarget);

    card.appendChild(body);
    card.appendChild(nextPointer);

    wrapper.appendChild(tags);
    wrapper.appendChild(card);
    trackEl.appendChild(wrapper);
    trackEl.appendChild(createConnectorElement());
  }

  const nullPill = document.createElement("div");
  nullPill.className = "null-terminator";
  nullPill.textContent = "null";
  trackEl.appendChild(nullPill);
}

export function renderLog(listEl, logs) {
  listEl.replaceChildren();

  if (logs.length === 0) {
    const emptyRow = document.createElement("li");
    emptyRow.className = "log-entry log-entry--empty";
    emptyRow.textContent = "Sin operaciones registradas todavía.";
    listEl.appendChild(emptyRow);
    return;
  }

  for (let i = 0; i < logs.length; i++) {
    const entry = logs[i];
    const li = document.createElement("li");
    li.className = "log-entry";

    const topRow = document.createElement("div");
    topRow.className = "log-entry-top";

    const opSpan = document.createElement("span");
    opSpan.className = `log-op log-op--${entry.operation}`;
    opSpan.textContent = entry.operation;

    const metaSpan = document.createElement("span");
    metaSpan.className = "log-meta";
    metaSpan.textContent = `${entry.time} · ${entry.complexity}`;

    topRow.appendChild(opSpan);
    topRow.appendChild(metaSpan);

    const msgSpan = document.createElement("span");
    msgSpan.className = "log-message";
    msgSpan.title = entry.message;
    msgSpan.textContent = entry.message;

    li.appendChild(topRow);
    li.appendChild(msgSpan);
    listEl.appendChild(li);
  }
}

export function animatePeek(trackEl, nodeId) {
  trackEl.scrollTo({ left: 0, behavior: "smooth" });
  const frontCard = trackEl.querySelector(`[data-node-id="${nodeId}"] .queue-node-card`);
  if (!frontCard) {
    return;
  }

  frontCard.classList.remove("is-peeking");
  void frontCard.offsetWidth;
  frontCard.classList.add("is-peeking");
  frontCard.addEventListener(
    "animationend",
    () => frontCard.classList.remove("is-peeking"),
    { once: true }
  );
}

export function markFrontExiting(trackEl) {
  trackEl.scrollTo({ left: 0, behavior: "smooth" });
  const firstWrapper = trackEl.querySelector(".queue-node-wrapper");
  const firstConnector = firstWrapper ? firstWrapper.nextElementSibling : null;

  if (firstWrapper) {
    firstWrapper.classList.add("is-exiting");
  }
  if (firstConnector && firstConnector.classList.contains("node-connector")) {
    firstConnector.classList.add("is-exiting");
  }
}

export function createToastController(toastEl, titleEl, detailEl) {
  let toastTimer = null;

  function hide() {
    if (toastTimer !== null) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastEl.classList.remove("is-visible");
  }

  function show(title, detail, variant = "error") {
    hide();
    titleEl.textContent = title;
    detailEl.textContent = detail;
    toastEl.classList.toggle("toast--info", variant === "info");
    toastEl.classList.add("is-visible");

    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastTimer = null;
    }, 3200);
  }

  toastEl.addEventListener("click", hide);
  return { show, hide };
}
