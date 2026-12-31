import * as THREE from "three";

function canvasTexture(draw, width = 512, height = 512, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function paintWearMap(base) {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i += 1) {
      const shade = 18 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${0.04 + Math.random() * 0.08})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 1 + Math.random() * 3);
    }
    for (let i = 0; i < 18; i += 1) {
      ctx.strokeStyle = `rgba(20,16,12,${0.05 + Math.random() * 0.08})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const x = Math.random() * w;
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (Math.random() - 0.5) * 20, h);
      ctx.stroke();
    }
  }, 512, 512, 2, 1);
}

export function woodMap(tone = "cedar") {
  const colors =
    tone === "oak"
      ? ["#c4a06a", "#a78452", "#8d6a3e", "#d2b48a"]
      : tone === "deck"
        ? ["#d8c4a0", "#c2aa84", "#b39670", "#e6d4b4"]
        : ["#8a5634", "#a56a42", "#6e4328", "#c48452"];
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, w, h);
    const boards = 10;
    const bh = h / boards;
    for (let b = 0; b < boards; b += 1) {
      ctx.fillStyle = colors[b % colors.length];
      ctx.fillRect(0, b * bh, w, bh - 1);
      ctx.fillStyle = "rgba(40,22,12,0.28)";
      ctx.fillRect(0, b * bh + bh - 2, w, 2);
      for (let x = 0; x < w; x += 5) {
        ctx.strokeStyle = `rgba(255,220,180,${0.04 + (x % 17) * 0.004})`;
        ctx.beginPath();
        ctx.moveTo(x, b * bh);
        ctx.bezierCurveTo(x + 8, b * bh + bh * 0.35, x - 6, b * bh + bh * 0.7, x + 3, b * bh + bh);
        ctx.stroke();
      }
    }
  }, 512, 512, 1, 2);
}

export function concreteMap() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#3a3a38";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i += 1) {
      const shade = 42 + Math.floor(Math.random() * 36);
      ctx.fillStyle = `rgba(${shade},${shade - 1},${shade - 4},0.55)`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    ctx.strokeStyle = "rgba(20,20,18,0.18)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, (h / 6) * i + 8);
      ctx.lineTo(w, (h / 6) * i + 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((w / 6) * i + 6, 0);
      ctx.lineTo((w / 6) * i + 12, h);
      ctx.stroke();
    }
  }, 512, 512, 10, 10);
}

export function lawnMap() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#3d5a32";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i += 1) {
      const g = 70 + Math.floor(Math.random() * 50);
      ctx.fillStyle = `rgba(${40 + Math.random() * 20},${g},${36},0.45)`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1, 2 + Math.random() * 3);
    }
  }, 512, 512, 6, 6);
}

export function turfMap() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#2f6a38";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(0, y, w, 1);
    }
  }, 256, 256, 4, 2);
}

export function rubberMap() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#1c1c1c";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = (x + y) % 32 === 0 ? "#242424" : "#181818";
        ctx.fillRect(x + 1, y + 1, 14, 14);
      }
    }
  }, 256, 256, 4, 3);
}

export function plyMap() {
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#cbb892";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i += 1) {
      ctx.strokeStyle = `rgba(120,90,50,${0.08 + Math.random() * 0.1})`;
      ctx.beginPath();
      const y = Math.random() * h;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + 8, w * 0.6, y - 8, w, y + 2);
      ctx.stroke();
    }
  }, 512, 512, 2, 2);
}

export function waterMap() {
  return canvasTexture((ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#1a5f78");
    g.addColorStop(0.5, "#2a86a0");
    g.addColorStop(1, "#164e64");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i += 1) {
      ctx.strokeStyle = "rgba(210,240,255,0.12)";
      ctx.beginPath();
      const y = Math.random() * h;
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(w * 0.5, y + 10, w, y - 4);
      ctx.stroke();
    }
  }, 256, 256, 1, 1);
}

export function fairwayMap() {
  return canvasTexture((ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    sky.addColorStop(0, "#8eb6d4");
    sky.addColorStop(1, "#d7e6c8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.45);
    ctx.fillStyle = "#3f7a3a";
    ctx.fillRect(0, h * 0.42, w, h * 0.58);
    ctx.fillStyle = "#d9d2b0";
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h);
    ctx.quadraticCurveTo(w * 0.5, h * 0.55, w * 0.82, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#cfc6a0";
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.62, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(w * 0.5, h * 0.48, 2, 28);
    ctx.fillStyle = "#d23b3b";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.48);
    ctx.lineTo(w * 0.58, h * 0.52);
    ctx.lineTo(w * 0.5, h * 0.56);
    ctx.fill();
  }, 512, 512, 1, 1);
}

export function contactShadowMap() {
  return canvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.48);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(0.55, "rgba(0,0,0,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, 256, 256, 1, 1);
}

export function steelNormalish() {
  const texture = canvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i += 1) {
      const v = 110 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  });
  texture.colorSpace = THREE.NoColorSpace;
  return texture;
}
