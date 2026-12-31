const FRAME_COUNT = 145;

function pad(index) {
  return String(index).padStart(4, "0");
}

function frameUrl(id, index) {
  return `/film/${id}/${pad(index)}.webp`;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

const FOCUS = {
  "gym-20": 0.64,
  "gym-10": 0.58,
  "recovery-10": 0.6,
  "recovery-20": 0.58,
  "wedding-10": 0.56,
  "wedding-20": 0.6,
};

function drawFrame(ctx, image, width, height, focusX = 0.5) {
  const scale = Math.max(width / image.width, height / image.height);
  const drawW = image.width * scale;
  const drawH = image.height * scale;
  const x = Math.min(0, Math.max(width - drawW, width / 2 - drawW * focusX));
  const y = (height - drawH) / 2;
  ctx.drawImage(image, x, y, drawW, drawH);
}

export function createFilm(canvas, { reducedMotion = false } = {}) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const cache = new Map();
  let currentId = "";
  let frames = [];
  let outgoing = null;
  let fade = 1;
  let progress = 0;
  let progressTarget = 0;
  let ready = false;
  let loadToken = 0;
  let last = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  function drawClip(clipFrames, clipId, alpha) {
    if (!clipFrames?.length || alpha <= 0.01) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const focusX = width < 800 ? FOCUS[clipId] || 0.58 : 0.5;
    const max = clipFrames.length - 1;
    const x = reducedMotion ? max : progress * max;
    const i = Math.min(max, Math.floor(x));
    const next = Math.min(max, i + 1);
    const mix = x - i;
    const a = clipFrames[i];
    const b = clipFrames[next];
    if (!a) return;
    ctx.globalAlpha = alpha;
    drawFrame(ctx, a, width, height, focusX);
    if (b && mix > 0.01) {
      ctx.globalAlpha = alpha * mix;
      drawFrame(ctx, b, width, height, focusX);
    }
    ctx.globalAlpha = 1;
  }

  function paint() {
    if (!ready || !frames.length) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    ctx.fillStyle = "#1a2116";
    ctx.fillRect(0, 0, width, height);
    if (outgoing && fade < 0.995) drawClip(outgoing.frames, outgoing.id, 1);
    drawClip(frames, currentId, outgoing ? fade : 1);
  }

  function beginFade(previousFrames, previousId) {
    if (!previousFrames?.length || reducedMotion) {
      outgoing = null;
      fade = 1;
      return;
    }
    outgoing = { frames: previousFrames, id: previousId };
    fade = 0;
  }

  async function load(id) {
    if (id === currentId && ready) return;
    const token = ++loadToken;
    const previousFrames = frames;
    const previousId = currentId;
    currentId = id;
    if (cache.has(id)) {
      beginFade(previousFrames, previousId);
      frames = cache.get(id);
      ready = true;
      paint();
      return;
    }
    const first = await loadImage(frameUrl(id, 1));
    if (token !== loadToken) return;
    beginFade(previousFrames, previousId);
    frames = [first];
    ready = true;
    paint();
    const rest = [];
    const pending = Array.from({ length: FRAME_COUNT - 1 }, (_, index) => index + 2);
    const workers = Array.from({ length: 8 }, async () => {
      while (pending.length) {
        const index = pending.shift();
        rest[index - 2] = await loadImage(frameUrl(id, index));
      }
    });
    await Promise.all(workers);
    if (token !== loadToken) return;
    frames = [first, ...rest];
    cache.set(id, frames);
    paint();
  }

  function setProgress(value) {
    progressTarget = Math.min(1, Math.max(0, value));
  }

  function show(item) {
    return load(item.id);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 7);
    progress += (progressTarget - progress) * ease;
    if (outgoing) {
      fade += (1 - fade) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 5.2));
      if (fade > 0.995) {
        fade = 1;
        outgoing = null;
      }
    }
    paint();
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);

  return { show, setProgress, resize };
}
