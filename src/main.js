import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "./styles.css";
import { FITOUTS } from "./fitouts.js";
import { createYard } from "./scene.js";
import { applyYardAssets } from "./container.js";
import { loadYardAssets } from "./assets.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.querySelector("#yard-canvas");
const fallback = document.querySelector("#yard-fallback");
const select = document.querySelector("#fitout-select");
const form = document.querySelector("#interest-form");
const status = document.querySelector("#form-status");

let index = 0;
let yard = null;

function fillPoints(list, points) {
  list.replaceChildren(
    ...points.map((point) => {
      const li = document.createElement("li");
      li.className = "body-6";
      li.textContent = point;
      return li;
    }),
  );
}

function renderFitout(direction = 1) {
  const item = FITOUTS[index];
  document.querySelector("#yard-name").textContent = item.name;
  document.querySelector("#yard-meta").textContent = `${item.size} · ${item.model}`;
  document.querySelector("#yard-rate").textContent = item.rate;
  document.querySelector("#yard-size").textContent = item.size;
  document.querySelector("#yard-model").textContent = item.model;
  document.querySelector("#yard-panel-rate").textContent = item.rate;
  document.querySelector("#yard-summary").textContent = item.summary;
  document.querySelector("#yard-detail").textContent = item.detail;
  fillPoints(document.querySelector("#yard-points"), item.points);
  if (select) select.value = item.id;
  if (yard) yard.show(item, direction);
}

function step(direction) {
  index = (index + direction + FITOUTS.length) % FITOUTS.length;
  renderFitout(direction);
}

async function setupYard() {
  if (!canvas) return;
  try {
    const assets = await loadYardAssets();
    applyYardAssets(assets);
    yard = createYard(canvas, { reducedMotion });
  } catch (error) {
    canvas.hidden = true;
    if (fallback) fallback.hidden = false;
    return;
  }

  const stage = document.querySelector(".yard-stage");
  stage.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    yard.setPointer(nx, -ny);
  });

  let touchX = null;
  stage.addEventListener(
    "touchstart",
    (event) => {
      touchX = event.changedTouches[0].clientX;
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchend",
    (event) => {
      if (touchX == null) return;
      const dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
      touchX = null;
    },
    { passive: true },
  );
}

function setupControls() {
  document.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });

  window.addEventListener("keydown", (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  });

  if (select) {
    FITOUTS.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      select.append(option);
    });
    select.addEventListener("change", () => {
      const next = FITOUTS.findIndex((item) => item.id === select.value);
      if (next < 0 || next === index) return;
      const direction = next > index ? 1 : -1;
      index = next;
      renderFitout(direction);
    });
  }
}

function setupReveals() {
  const nodes = document.querySelectorAll(".reveal");
  if (reducedMotion) {
    nodes.forEach((node) => node.classList.add("is-in"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.18 },
  );
  nodes.forEach((node) => observer.observe(node));
}

function setupNotesPanel() {
  const panel = document.querySelector("#yard-notes");
  const toggle = document.querySelector("#notes-toggle");
  const body = document.querySelector("#notes-body");
  const close = document.querySelector("#notes-close");
  if (!panel || !toggle || !body || !close) return;

  let pinned = false;
  let hovered = false;

  const sync = () => {
    const open = pinned || hovered;
    panel.classList.toggle("is-open", open);
    body.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (yard) yard.resize();
  };

  const collapse = () => {
    pinned = false;
    hovered = false;
    sync();
  };

  panel.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    hovered = true;
    sync();
  });
  panel.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") return;
    hovered = false;
    sync();
  });
  toggle.addEventListener("click", () => {
    pinned = true;
    sync();
  });
  close.addEventListener("click", (event) => {
    event.stopPropagation();
    collapse();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!pinned) return;
    if (panel.contains(event.target)) return;
    if (event.target.closest(".line-btn")) return;
    collapse();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && (pinned || hovered)) collapse();
  });
}

function setupScrollNudge() {
  if (!yard || reducedMotion) return;
  const yardSection = document.querySelector("#yard");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const visible = entry.intersectionRatio;
        yard.setScroll(1 - visible);
      });
    },
    { threshold: [0, 0.25, 0.5, 0.75, 1] },
  );
  observer.observe(yardSection);
}

function setError(name, message) {
  const slot = form.querySelector(`[data-error-for="${name}"]`);
  if (slot) slot.textContent = message;
}

function clearErrors() {
  form.querySelectorAll(".field-error").forEach((slot) => {
    slot.textContent = "";
  });
}

function setupForm() {
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();
    status.hidden = true;

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const fitout = String(data.get("fitout") || "");
    const intent = String(data.get("intent") || "");
    const place = String(data.get("place") || "").trim();
    const notes = String(data.get("notes") || "").trim();
    let valid = true;

    if (!name) {
      setError("name", "Enter your name.");
      valid = false;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("email", "Enter an email address in the form name@example.com.");
      valid = false;
    }
    if (!fitout) {
      setError("fitout", "Choose a fit-out.");
      valid = false;
    }
    if (!intent) {
      setError("intent", "Choose buy, hire, or not sure.");
      valid = false;
    }
    if (!place) {
      setError("place", "Enter a suburb or venue.");
      valid = false;
    }
    if (!valid) {
      status.hidden = false;
      status.textContent = "Check the fields marked above.";
      return;
    }

    const note = {
      name,
      email,
      fitout,
      intent,
      place,
      notes,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem("container-fitout-interest", JSON.stringify(note));
    status.hidden = false;
    status.textContent = "This note is not sent. It stays only in this browser.";
    status.focus?.();
  });
}

setupControls();
setupNotesPanel();
setupReveals();
setupForm();
setupYard().then(() => {
  renderFitout(1);
  setupScrollNudge();
});
