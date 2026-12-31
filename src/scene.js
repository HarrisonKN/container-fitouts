import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { contactShadowMap } from "./textures.js";

const CONTACT = contactShadowMap();
CONTACT.colorSpace = THREE.NoColorSpace;
const PAD_TOP = 0.08;

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function prepareModel(source) {
  const root = source.clone(true);
  root.userData.yaw = Math.PI;
  root.rotation.y = root.userData.yaw;
  root.userData.recovery = Boolean(root.getObjectByName("FoldWall"));
  if (root.userData.recovery) {
    root.userData.yaw = Math.PI;
    root.rotation.y = Math.PI;
  }
  const fold = root.getObjectByName("FoldWall");
  if (fold) {
    fold.userData.fold = true;
    fold.userData.closedZ = fold.rotation.z;
  }
  const slides = [];
  root.traverse((node) => {
    if (/^SlideDoor_\d+$/.test(node.name)) slides.push(node);
  });
  slides.forEach((door) => {
    door.userData.closed = door.position.clone();
  });
  if (slides.length > 1) {
    slides.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const axis = slideAxis(slides);
    slides.sort((a, b) => a.userData.closed[axis] - b.userData.closed[axis]);
    const pane = Math.abs(slides[1].userData.closed[axis] - slides[0].userData.closed[axis]);
    slides.forEach((door, index) => {
      door.userData.slideAxis = axis;
      door.userData.slideDelta = 0;
      if (slides.length === 2 && index === 1) door.userData.slideDelta = -pane * 0.92;
      else if (slides.length > 2 && index === 1) door.userData.slideDelta = -pane * 0.92;
      else if (slides.length > 2 && index === slides.length - 2) door.userData.slideDelta = pane * 0.92;
    });
  }
  root.userData.fold = fold || null;
  root.userData.slides = slides;
  return root;
}

function slideAxis(doors) {
  const a = doors[0].userData.closed;
  const b = doors[doors.length - 1].userData.closed;
  const dx = Math.abs(b.x - a.x);
  const dy = Math.abs(b.y - a.y);
  const dz = Math.abs(b.z - a.z);
  if (dx >= dy && dx >= dz) return "x";
  if (dz >= dx && dz >= dy) return "z";
  return "y";
}

function setFold(root, amount) {
  const fold = root && root.userData.fold;
  if (!fold) return;
  fold.rotation.z = (fold.userData.closedZ || 0) + amount * Math.PI * 0.5;
}

function setSlide(root, amount) {
  const slides = root && root.userData.slides;
  if (!slides) return;
  slides.forEach((door) => {
    const closed = door.userData.closed;
    if (!closed) return;
    door.position.copy(closed);
    const axis = door.userData.slideAxis;
    if (!axis) return;
    door.position[axis] = closed[axis] + (door.userData.slideDelta || 0) * amount;
  });
}

function applyOpen(root, amount) {
  if (!root) return;
  if (root.userData.slides && root.userData.slides.length) {
    setFold(root, 0);
    setSlide(root, amount);
    return;
  }
  setFold(root, amount);
  setSlide(root, 0);
}

export function createYard(canvas, { reducedMotion = false, assets }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ea0b4);
  scene.fog = new THREE.FogExp2(0x93a07c, 0.016);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);

  new HDRLoader().load("/env/suburban_garden_4k.hdr", (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.92;
    scene.background = hdr;
    scene.backgroundIntensity = 0.88;
    scene.backgroundRotation.y = 0.22;
  });

  const hemi = new THREE.HemisphereLight(0xd7e4f2, 0x5d6a45, 0.55);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1d6, 2.4);
  key.position.set(6.5, 9.2, 4.8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 28;
  key.shadow.camera.left = -10;
  key.shadow.camera.right = 10;
  key.shadow.camera.top = 10;
  key.shadow.camera.bottom = -10;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xc5d4e8, 0.45);
  fill.position.set(-6, 3.2, -2);
  scene.add(fill);
  const interior = new THREE.PointLight(0xffc48a, 14, 9, 2);
  interior.position.set(0, 1.7, 0.15);
  scene.add(interior);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({
      map: assets.lawnMap,
      normalMap: assets.lawnNormal,
      color: 0x5a6840,
      roughness: 0.94,
      metalness: 0,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({
      map: assets.deckMap,
      normalMap: assets.deckNormal,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );
  pad.receiveShadow = true;
  pad.castShadow = true;
  scene.add(pad);

  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(8.4, 5.2),
    new THREE.MeshBasicMaterial({
      map: CONTACT,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.02;
  scene.add(contact);

  const prepared = {};
  Object.entries(assets.models).forEach(([name, source]) => {
    const root = prepareModel(source);
    root.visible = false;
    scene.add(root);
    prepared[name] = root;
  });

  let current = null;
  let spec = { length: 6.06, kind: "gym", model: "gym-20" };
  let progress = 0;
  let progressTarget = 0;
  let pointerX = 0;
  let pointerY = 0;
  let lookX = 0;
  let lookY = 0;
  let openT = 0;
  let openStarted = performance.now();
  let running = true;
  let lastFrame = performance.now();

  function applyPad(next) {
    const long = next.length > 4;
    const recovery = next.kind === "recovery";
    const width = long ? 7.4 : 4.4;
    const back = long ? 1.8 : 1.6;
    const front = recovery ? (long ? 4.6 : 3.8) : long ? 2.2 : 2.0;
    pad.scale.set(width, PAD_TOP, back + front);
    pad.position.set(0, PAD_TOP / 2, (front - back) / 2);
    contact.scale.set(long ? 1.35 : 0.95, recovery ? 1.45 : 1.05, 1);
    contact.position.z = pad.position.z;
  }

  function resize() {
    const parent = canvas.parentElement;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  function show(next) {
    spec = next;
    const root = prepared[next.model];
    if (!root) return;
    Object.values(prepared).forEach((item) => {
      item.visible = item === root;
    });
    current = root;
    current.position.set(0, PAD_TOP, 0);
    current.rotation.y = current.userData.yaw;
    applyPad(next);
    openT = reducedMotion ? 1 : 0;
    openStarted = performance.now();
    applyOpen(current, openT);
  }

  function setProgress(value) {
    progressTarget = THREE.MathUtils.clamp(value, 0, 1);
  }

  function setPointer(nx, ny) {
    pointerX = nx;
    pointerY = ny;
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.5);
    progress += (progressTarget - progress) * ease;
    lookX += (pointerX - lookX) * (1 - Math.exp(-dt * 3.2));
    lookY += (pointerY - lookY) * (1 - Math.exp(-dt * 3.2));

    const introOpen = reducedMotion ? 1 : THREE.MathUtils.clamp((now - openStarted - 280) / 1400, 0, 1);
    const scrollOpen = reducedMotion ? 1 : THREE.MathUtils.clamp((progress - 0.05) / 0.3, 0, 1);
    const openGoal = Math.max(introOpen, scrollOpen);
    openT += (openGoal - openT) * (1 - Math.exp(-dt * 4));
    if (current) applyOpen(current, openT);

    const long = spec.length > 4;
    const recovery = spec.kind === "recovery";
    const narrow = canvas.clientWidth < 800;
    const startZ = narrow ? (long ? 13.8 : 11.2) : recovery ? (long ? 13.6 : 11.4) : long ? 12.4 : 10.2;
    const endZ = narrow ? (long ? 8.6 : 7.2) : recovery ? (long ? 9.2 : 7.8) : long ? 7.4 : 6.2;
    const z = THREE.MathUtils.lerp(startZ, endZ, easeOut(progress));
    const y = THREE.MathUtils.lerp(recovery ? 1.72 : 1.62, 1.48, progress);
    const x = (narrow ? 0.35 : 1.15) + lookX * 0.35;
    camera.position.set(x, y + lookY * 0.12, z);
    camera.lookAt(lookX * 0.12, recovery ? 1.22 : 1.38, 0.15);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);

  return {
    show,
    setProgress,
    setPointer,
    resize,
    dispose() {
      running = false;
      window.removeEventListener("resize", resize);
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
