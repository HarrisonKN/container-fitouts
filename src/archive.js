import { ARCHIVE_BUILDS } from "./fitouts.js";

const BUILDS = ARCHIVE_BUILDS.map((build) => ({
  ...build,
  title: build.name,
  aspects: build.aspects?.length
    ? build.aspects
    : build.shots.map((shot) => ({ title: shot.label, copy: build.insight, src: shot.src })),
}));

const SLOT_COUNT = Math.max(...BUILDS.map((build) => build.aspects.length), 0);
const START_INDEX = Math.max(
  0,
  BUILDS.findIndex((build) => build.id === "gym-20"),
);

export function createArchive(root, { reducedMotion = false, onPick } = {}) {
  const stage = root.querySelector(".archive-stage");
  const title = root.querySelector("#archive-title");
  const meta = root.querySelector("#archive-meta");
  const rate = root.querySelector("#archive-rate");
  const copy = root.querySelector("#archive-copy");
  const notes = root.querySelector("#archive-notes");
  const tiles = root.querySelector("#archive-tiles");

  const slots = Array.from({ length: SLOT_COUNT }, (_, slotIndex) => {
    const tile = document.createElement("article");
    tile.className = "archive-tile";
    const spin = document.createElement("div");
    spin.className = "archive-tile-spin";
    const faces = BUILDS.map((build) => {
      const aspect = build.aspects[slotIndex] || build.aspects[0];
      const face = document.createElement("div");
      face.className = "archive-tile-face";
      const img = document.createElement("img");
      img.src = aspect.src;
      img.alt = `${build.name}, ${aspect.title}`;
      if (aspect.focus) img.style.objectPosition = aspect.focus;
      const heading = document.createElement("h4");
      heading.textContent = aspect.title;
      const text = document.createElement("p");
      text.textContent = aspect.copy;
      face.append(img, heading, text);
      spin.append(face);
      return face;
    });
    tile.append(spin);
    tiles?.append(tile);
    return { tile, faces };
  });

  let current = 0;
  let lastPicked = "";

  function wrap(value) {
    const n = BUILDS.length;
    return ((value % n) + n) % n;
  }

  function wrapOffset(rel) {
    const n = BUILDS.length;
    return rel - n * Math.round(rel / n);
  }

  function activeIndex() {
    return wrap(START_INDEX + Math.round(current));
  }

  function fillList(list, items) {
    if (!list) return;
    list.replaceChildren(
      ...items.map((point) => {
        const item = document.createElement("li");
        item.textContent = point;
        return item;
      }),
    );
  }

  function paintCaption() {
    const build = BUILDS[activeIndex()];
    if (!build) return;
    if (title) title.textContent = build.title;
    if (meta) meta.textContent = `${build.size} · ${build.modelLabel}`;
    if (rate) rate.textContent = `${build.price} · ${build.priceNote}`;
    if (copy) copy.textContent = build.insight;
    fillList(notes, build.notes);
    if (build.id !== lastPicked) {
      lastPicked = build.id;
      onPick?.(build.id);
    }
  }

  function paintTiles() {
    const fromStep = Math.min(BUILDS.length - 1, Math.floor(current + 1e-6));
    const frac = current >= BUILDS.length - 1 ? 0 : Math.min(1, Math.max(0, current - fromStep));
    const fromBuild = wrap(START_INDEX + fromStep);
    const toBuild = wrap(START_INDEX + Math.min(BUILDS.length - 1, fromStep + 1));
    slots.forEach((slot) => {
      slot.faces.forEach((face, buildIndex) => {
        const isFrom = buildIndex === fromBuild;
        const isTo = frac > 0 && buildIndex === toBuild && toBuild !== fromBuild;
        if (reducedMotion) {
          const on = buildIndex === activeIndex();
          face.style.opacity = on ? "1" : "0";
          face.style.transform = "none";
          face.style.zIndex = on ? "2" : "0";
          face.toggleAttribute("aria-hidden", !on);
          return;
        }
        if (isFrom) {
          face.style.opacity = String(1 - frac);
          face.style.transform = `rotateY(${-frac * 68}deg)`;
          face.style.zIndex = frac < 0.5 ? "3" : "1";
          face.toggleAttribute("aria-hidden", frac >= 0.5);
          return;
        }
        if (isTo) {
          face.style.opacity = String(frac);
          face.style.transform = `rotateY(${(1 - frac) * 68}deg)`;
          face.style.zIndex = frac >= 0.5 ? "3" : "1";
          face.toggleAttribute("aria-hidden", frac < 0.5);
          return;
        }
        face.style.opacity = "0";
        face.style.transform = "none";
        face.style.zIndex = "0";
        face.toggleAttribute("aria-hidden", true);
      });
    });
    paintCaption();
  }

  function readProgress() {
    const stageHeight = stage?.offsetHeight || window.innerHeight;
    const extra = root.offsetHeight - stageHeight;
    if (extra <= 0) return 0;
    const progress = Math.min(1, Math.max(0, -root.getBoundingClientRect().top / extra));
    const steps = BUILDS.length - 1;
    if (steps <= 0) return 0;
    const raw = progress * steps;
    const step = Math.min(steps, Math.floor(raw));
    if (step >= steps) return steps;
    const local = raw - step;
    const hold = 0.68;
    if (local <= hold) return step;
    return step + (local - hold) / (1 - hold);
  }

  function scrollToPosition(position) {
    const stageHeight = stage?.offsetHeight || window.innerHeight;
    const extra = root.offsetHeight - stageHeight;
    const wrapped = wrap(position);
    const steps = BUILDS.length - 1;
    const progress = steps <= 0 ? 0 : wrapped / steps;
    const top = root.offsetTop + progress * extra;
    window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
  }

  function sync() {
    current = readProgress();
    paintTiles();
  }

  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  window.addEventListener("keydown", (event) => {
    if (root.getBoundingClientRect().top > window.innerHeight || root.getBoundingClientRect().bottom < 0) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToPosition(Math.round(current) + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToPosition(Math.round(current) - 1);
    }
  });

  sync();
  return { sync };
}
