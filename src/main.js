import "@fontsource/inter-tight/400.css";
import "@fontsource/inter-tight/600.css";
import "@fontsource/newsreader/500.css";
import "./styles.css";
import { ARCHIVE_BUILDS } from "./fitouts.js";
import { createFilm } from "./film.js";
import { createArchive } from "./archive.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.querySelector("#yard-canvas");
const fallback = document.querySelector("#yard-fallback");
const fallbackStill = document.querySelector("#fallback-still");
const plate = document.querySelector("#story-plate");
const select = document.querySelector("#fitout-select");
const form = document.querySelector("#interest-form");
const status = document.querySelector("#form-status");
const story = document.querySelector("#yard");
const stills = document.querySelector("#hero-stills");

let heroId = "gym-20";
let film = null;

function currentFitout() {
  return ARCHIVE_BUILDS.find((item) => item.id === heroId) || ARCHIVE_BUILDS[2];
}

function stillFor(item) {
  return item.shots[0].src;
}

function syncStills() {
  stills?.querySelectorAll("[data-hero]").forEach((button) => {
    const active = button.dataset.hero === heroId;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function renderFitout() {
  const item = currentFitout();
  const copy = document.querySelector(".story-copy");
  copy?.classList.add("is-switching");
  document.querySelector("#yard-name").textContent = item.name;
  document.querySelector("#yard-line").textContent = item.heroLine;
  document.querySelector("#yard-rate").textContent = item.price;
  const note = document.querySelector("#yard-price-note");
  if (note) note.textContent = item.priceNote;
  window.setTimeout(() => copy?.classList.remove("is-switching"), reducedMotion ? 0 : 280);
  const still = stillFor(item);
  if (plate) plate.src = still;
  if (fallbackStill) {
    fallbackStill.src = still;
    fallbackStill.alt = item.name;
  }
  if (select) select.value = item.id;
  syncStills();
  if (film) film.show(item);
}

function showFitout(id) {
  if (!ARCHIVE_BUILDS.some((item) => item.id === id) || id === heroId) return;
  heroId = id;
  renderFitout();
}

function setupControls() {
  if (stills) {
    ARCHIVE_BUILDS.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "hero-still";
      button.dataset.hero = item.id;
      button.setAttribute("aria-pressed", item.id === heroId ? "true" : "false");
      button.setAttribute("aria-label", item.name);
      const img = document.createElement("img");
      img.src = stillFor(item);
      img.alt = "";
      const label = document.createElement("span");
      label.textContent = item.shortName;
      button.append(img, label);
      stills.append(button);
    });

    let dragStart = 0;
    let dragged = false;
    stills.addEventListener("pointerdown", (event) => {
      dragStart = event.clientX;
      dragged = false;
    });
    stills.addEventListener("pointermove", (event) => {
      if (Math.abs(event.clientX - dragStart) > 8) dragged = true;
    });
    stills.addEventListener("click", (event) => {
      const button = event.target.closest("[data-hero]");
      if (!button || dragged) return;
      showFitout(button.dataset.hero);
    });
    stills.addEventListener("pointerup", (event) => {
      const dx = event.clientX - dragStart;
      if (Math.abs(dx) < 36) return;
      const index = ARCHIVE_BUILDS.findIndex((item) => item.id === heroId);
      const next = ARCHIVE_BUILDS[(index + (dx < 0 ? 1 : -1) + ARCHIVE_BUILDS.length) % ARCHIVE_BUILDS.length];
      showFitout(next.id);
    });
  }

  if (select) {
    ARCHIVE_BUILDS.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      select.append(option);
    });
    select.addEventListener("change", () => showFitout(select.value));
  }
}

function setupStory() {
  const sync = () => {
    if (!film || !story) return;
    const extra = story.offsetHeight - window.innerHeight;
    const progress = extra <= 0 ? 0 : Math.min(1, Math.max(0, -story.getBoundingClientRect().top / extra));
    film.setProgress(reducedMotion ? 1 : progress);
  };
  sync();
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
}

function setError(name, message) {
  const slot = form.querySelector(`[data-error-for="${name}"]`);
  if (slot) slot.textContent = message;
}

function setupForm() {
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.querySelectorAll(".field-error").forEach((slot) => {
      slot.textContent = "";
    });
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
    localStorage.setItem(
      "container-fitout-interest",
      JSON.stringify({ name, email, fitout, intent, place, notes, savedAt: new Date().toISOString() }),
    );
    status.hidden = false;
    status.textContent = "Saved on this device. Nothing was sent.";
  });
}

async function setupFilm() {
  if (!canvas) return;
  try {
    film = createFilm(canvas, { reducedMotion });
    document.documentElement.classList.add("is-film");
    await film.show(currentFitout());
    setupStory();
  } catch (error) {
    console.error(error);
    canvas.hidden = true;
    if (fallback) fallback.hidden = false;
  }
}

setupControls();
setupForm();
renderFitout();
createArchive(document.querySelector("#archive"), {
  reducedMotion,
  onPick: (id) => showFitout(id),
});
setupFilm();
