import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildFitout, buildSetting, WIDTH } from "./container.js";
import { concreteMap, contactShadowMap } from "./textures.js";

const GROUND = concreteMap();
const CONTACT = contactShadowMap();
CONTACT.colorSpace = THREE.NoColorSpace;

function box(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function distantContainer(paint, x, y, z, length = 6.06, height = 2.59) {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({
    color: paint,
    roughness: 0.55,
    metalness: 0.45,
  });
  group.add(box(length, height, 2.44, steel, 0, height / 2, 0));
  group.position.set(x, y, z);
  return group;
}

function addYard(scene) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: GROUND,
      roughness: 0.94,
      metalness: 0.04,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const yardProps = new THREE.Group();
  yardProps.name = "yard-props";
  scene.add(yardProps);

  const apron = new THREE.Mesh(
    new THREE.CircleGeometry(9.5, 48),
    new THREE.MeshStandardMaterial({
      color: 0xb7b3aa,
      map: GROUND,
      roughness: 0.9,
      metalness: 0.03,
    }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = 0.008;
  apron.receiveShadow = true;
  scene.add(apron);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(48, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x1c2024, side: THREE.BackSide, fog: true }),
  );
  scene.add(sky);

  const haze = new THREE.Mesh(
    new THREE.CylinderGeometry(42, 42, 10, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x2a2e32,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  haze.position.y = 4;
  scene.add(haze);

  yardProps.add(distantContainer(0x3a3330, -11, 0, -16, 6.06, 2.59));
  yardProps.add(distantContainer(0x2c3338, -4.6, 0, -17.2, 6.06, 2.59));
  yardProps.add(distantContainer(0x3d4036, -4.6, 2.59, -17.2, 6.06, 2.59));
  yardProps.add(distantContainer(0x33383c, 8.5, 0, -15.5, 2.99, 2.59));

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.5, metalness: 0.6 });
  for (const x of [-9, 10]) {
    yardProps.add(box(0.12, 6.2, 0.12, poleMat, x, 3.1, -8));
    const lamp = new THREE.PointLight(0xffe2c0, 1.1, 16, 2);
    lamp.position.set(x, 6.1, -8);
    yardProps.add(lamp);
    yardProps.add(box(0.4, 0.08, 0.22, poleMat, x, 6.15, -8));
  }

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.18, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x4a4844, roughness: 0.86, metalness: 0.04 }),
  );
  curb.position.set(1.4, 0.09, 6.4);
  curb.castShadow = true;
  curb.receiveShadow = true;
  yardProps.add(curb);

  const timber = new THREE.MeshStandardMaterial({ color: 0x4a3828, roughness: 0.82, metalness: 0.02 });
  yardProps.add(box(0.22, 0.12, 2.6, timber, -1.3, 0.06, 0));
  yardProps.add(box(0.22, 0.12, 2.6, timber, 1.3, 0.06, 0));
  yardProps.visible = false;
  apron.visible = false;
}

export function createYard(canvas, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x131209, 1);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  scene.fog = new THREE.Fog(0x1c2024, 28, 72);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 90);
  camera.position.set(7.6, 3.3, 9.2);

  scene.add(new THREE.HemisphereLight(0xe8eef2, 0x3a342c, 0.55));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.35);
  key.position.set(8, 12, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 36;
  key.shadow.camera.left = -16;
  key.shadow.camera.right = 16;
  key.shadow.camera.top = 16;
  key.shadow.camera.bottom = -16;
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.03;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xb9c8d6, 0.45);
  fill.position.set(-5, 4, 7);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xf0d2b0, 0.55);
  rim.position.set(-8, 5, -7);
  scene.add(rim);

  addYard(scene);

  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 5.2),
    new THREE.MeshBasicMaterial({
      map: CONTACT,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.02;
  scene.add(contact);

  const stage = new THREE.Group();
  scene.add(stage);

  new HDRLoader().load("/env/suburban_field_01_1k.hdr", (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.72;
    hdr.dispose();
  });

  let current = null;
  let setting = null;
  let outgoing = null;
  let outgoingSetting = null;
  let switchT = 1;
  let switchStarted = 0;
  let switchDir = 1;
  let pointerX = 0;
  let pointerY = 0;
  let scrollNudge = 0;
  let running = true;

  function placeCamera(length, kind) {
    const dist = length > 4 ? 1.18 : 1;
    const extra = kind === "golf" || kind === "recovery" || kind === "bar" ? 0.35 : 0;
    camera.userData.base = new THREE.Vector3(5.4 * dist, 2.85, 9.4 * dist + extra);
    camera.userData.length = length;
    camera.userData.kind = kind;
  }

  function specLength() {
    return camera.userData.length || 3;
  }

  function disposeGroup(group) {
    group.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
    });
    stage.remove(group);
  }

  function show(spec, direction = 1) {
    if (outgoing) {
      disposeGroup(outgoing);
      outgoing = null;
    }
    if (outgoingSetting) {
      disposeGroup(outgoingSetting);
      outgoingSetting = null;
    }
    if (current && !reducedMotion) {
      outgoing = current;
      outgoingSetting = setting;
      switchDir = direction;
      switchT = 0;
      switchStarted = performance.now();
    } else {
      if (current) disposeGroup(current);
      if (setting) disposeGroup(setting);
    }
    const next = buildFitout(spec);
    const nextSetting = buildSetting(spec.kind);
    if (outgoing) {
      next.position.x = direction * 5.4;
      next.rotation.y = direction * 0.42;
      nextSetting.position.x = direction * 5.4;
      unfold(next, 0);
    } else {
      unfold(next, 1);
    }
    stage.add(nextSetting);
    stage.add(next);
    current = next;
    setting = nextSetting;
    placeCamera(spec.length, spec.kind);
    contact.scale.set(spec.length > 4 ? 1.25 : 0.85, spec.kind === "golf" ? 1.2 : 1, 1);
  }

  function unfold(group, amount) {
    for (const mover of group.userData.movers || []) {
      if (mover.userData.fold) mover.rotation.x = (1 - amount) * -1.25;
      if (mover.userData.hatch) mover.rotation.x = -amount * 1.15;
      if (mover.userData.bay) {
        mover.scale.z = 0.08 + amount * 0.92;
        mover.position.z = WIDTH / 2;
      }
    }
    group.traverse((node) => {
      if (node.userData.slide) node.position.x = 0.1 + amount * 0.55;
    });
  }

  function resize() {
    const parent = canvas.parentElement;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  function setPointer(nx, ny) {
    pointerX = nx;
    pointerY = ny;
  }

  function setScroll(n) {
    scrollNudge = n;
  }

  function frame() {
    if (!running) return;
    const ease = 0.07;
    const now = performance.now();

    if (switchT < 1) {
      const duration = reducedMotion ? 10 : 1500;
      switchT = Math.min(1, (now - switchStarted) / duration);
      const t = 1 - Math.pow(1 - switchT, 3);
      const leave = Math.min(1, t / 0.52);
      const arrive = Math.max(0, (t - 0.3) / 0.7);
      if (outgoing) {
        unfold(outgoing, 1 - leave);
        outgoing.position.x = -switchDir * leave * 5.6;
        outgoing.rotation.y = -switchDir * leave * 0.55;
        outgoing.position.y = Math.sin(leave * Math.PI) * 0.16;
      }
      if (outgoingSetting) {
        outgoingSetting.position.x = -switchDir * leave * 5.6;
      }
      if (current) {
        current.position.x = switchDir * (1 - arrive) * 5.4;
        current.rotation.y = switchDir * (1 - arrive) * 0.42;
        unfold(current, arrive);
      }
      if (setting) setting.position.x = switchDir * (1 - arrive) * 5.4;
      if (switchT >= 1) {
        if (outgoing) disposeGroup(outgoing);
        if (outgoingSetting) disposeGroup(outgoingSetting);
        outgoing = null;
        outgoingSetting = null;
        if (current) {
          current.position.set(0, 0, 0);
          current.rotation.y = 0;
          unfold(current, 1);
        }
        if (setting) setting.position.set(0, 0, 0);
      }
    } else if (current && !reducedMotion) {
      current.rotation.y = Math.sin(now * 0.00022) * 0.028;
      unfold(current, 1);
      current.traverse((node) => {
        if (node.userData.water) node.position.y = node.position.y;
      });
    }

    const narrow = canvas.clientWidth <= 800;
    const base = camera.userData.base || new THREE.Vector3(7.6, 3.3, 9.2);
    const long = specLength() > 4;
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const fitZ = ((specLength() + (long ? 8.4 : 5.2)) / 2) / Math.max(halfW, 0.08);
    const targetX = (narrow ? base.x * (long ? 0.08 : 0.16) : base.x) + pointerX * 0.28;
    const targetY = (narrow ? base.y + (long ? 0.55 : 0.25) : base.y) + pointerY * 0.1 + scrollNudge * 0.55;
    const targetZ = (narrow ? Math.max(base.z * (long ? 1.95 : 1.02), fitZ) : base.z * (long ? 1.22 : 1.05)) + scrollNudge * 1.05;
    camera.position.x += (targetX - camera.position.x) * ease;
    camera.position.y += (targetY - camera.position.y) * ease;
    camera.position.z += (targetZ - camera.position.z) * ease;
    if (narrow) camera.lookAt(0, long ? 1.35 : 1.15, 0.15);
    else camera.lookAt(0.15, 1.15, 0.35);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);

  return {
    show,
    setPointer,
    setScroll,
    resize,
    dispose() {
      running = false;
      window.removeEventListener("resize", resize);
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
