import * as THREE from "three";
import {
  fairwayMap,
  paintWearMap,
  plyMap,
  rubberMap,
  steelNormalish,
  turfMap,
  waterMap,
  woodMap,
} from "./textures.js";

export const WIDTH = 2.438;
const CAST = 0.178;

const WOOD_CEDAR = woodMap("cedar");
const WOOD_OAK = woodMap("oak");
const WOOD_DECK = woodMap("deck");
const PLY = plyMap();
const RUBBER = rubberMap();
const TURF = turfMap();
const WATER = waterMap();
const FAIRWAY = fairwayMap();
const BUMP = steelNormalish();

const loaded = {
  shower: null,
  chair: null,
  fence: null,
  tableSet: null,
  planter: null,
  planterTall: null,
};

export function applyYardAssets(assets) {
  const paint = (material, pack, repeatX, repeatY) => {
    material.map = pack.map;
    material.normalMap = pack.normalMap;
    material.map.repeat.set(repeatX, repeatY);
    material.normalMap.repeat.set(repeatX, repeatY);
    material.color.set(0xffffff);
    material.needsUpdate = true;
  };
  paint(mats.cedar, assets.maps.japanese_cedar_planks, 2.2, 1.4);
  paint(mats.ply, assets.maps.plywood, 2.4, 1.6);
  paint(mats.rubber, assets.maps.rubber_tiles, 3.2, 2.2);
  paint(mats.deck, assets.maps.wood_floor_deck, 2.6, 1.8);
  paint(mats.oak, assets.maps.wood_floor_deck, 2.2, 1.4);
  mats.grass = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: assets.maps.grass_ground.map,
    normalMap: assets.maps.grass_ground.normalMap,
    roughness: 0.94,
    metalness: 0,
  });
  mats.grass.map.repeat.set(4, 3);
  mats.grass.normalMap.repeat.set(4, 3);
  mats.pavers = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: assets.maps.concrete_pavers.map,
    normalMap: assets.maps.concrete_pavers.normalMap,
    roughness: 0.9,
    metalness: 0.02,
  });
  mats.pavers.map.repeat.set(2.2, 2.2);
  mats.pavers.normalMap.repeat.set(2.2, 2.2);
  mats.paling = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: assets.maps.wooden_gate.map,
    normalMap: assets.maps.wooden_gate.normalMap,
    roughness: 0.82,
    metalness: 0.02,
  });
  mats.paling.map.repeat.set(2.4, 1.2);
  mats.paling.normalMap.repeat.set(2.4, 1.2);
  loaded.shower = assets.shower;
  loaded.chair = assets.chair;
  loaded.fence = assets.fence;
  loaded.tableSet = assets.tableSet;
  loaded.planter = assets.planter;
  loaded.planterTall = assets.planterTall;
}

function cloneModel(source) {
  const clone = source.clone(true);
  clone.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  return clone;
}

function placeModel(source, x, z, rotY = 0) {
  const clone = cloneModel(source);
  const holder = new THREE.Group();
  holder.add(clone);
  const bounds = new THREE.Box3().setFromObject(holder);
  const center = bounds.getCenter(new THREE.Vector3());
  clone.position.x -= center.x;
  clone.position.z -= center.z;
  clone.position.y -= bounds.min.y;
  holder.position.set(x, 0, z);
  holder.rotation.y = rotY;
  return holder;
}

const mats = {
  iron: new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.38, metalness: 0.78 }),
  ironLight: new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 0.32, metalness: 0.82 }),
  steelDark: new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.48, metalness: 0.7 }),
  insulation: new THREE.MeshStandardMaterial({ color: 0xd8c48a, roughness: 0.9, metalness: 0 }),
  cedar: new THREE.MeshStandardMaterial({ color: 0xffffff, map: WOOD_CEDAR, roughness: 0.7, metalness: 0.02 }),
  oak: new THREE.MeshStandardMaterial({ color: 0xffffff, map: WOOD_OAK, roughness: 0.62, metalness: 0.02 }),
  deck: new THREE.MeshStandardMaterial({ color: 0xffffff, map: WOOD_DECK, roughness: 0.66, metalness: 0.02 }),
  ply: new THREE.MeshStandardMaterial({ color: 0xffffff, map: PLY, roughness: 0.78, metalness: 0 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0xffffff, map: RUBBER, roughness: 0.92, metalness: 0.02 }),
  turf: new THREE.MeshStandardMaterial({ color: 0xffffff, map: TURF, roughness: 0.88, metalness: 0 }),
  linen: new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.86, metalness: 0 }),
  blush: new THREE.MeshStandardMaterial({ color: 0xc9a0a6, roughness: 0.7, metalness: 0 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x4d6b45, roughness: 0.8, metalness: 0 }),
  cream: new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.55, metalness: 0.05 }),
  glassCup: new THREE.MeshPhysicalMaterial({
    color: 0xe8f2f4,
    roughness: 0.12,
    metalness: 0,
    transparent: true,
    opacity: 0.45,
  }),
  steelBench: new THREE.MeshStandardMaterial({ color: 0xc5c8cc, roughness: 0.28, metalness: 0.88 }),
  heater: new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.42, metalness: 0.55 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x6a6258, roughness: 0.8, metalness: 0.05 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.5, metalness: 0.04 }),
  black: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.6, metalness: 0.2 }),
  led: new THREE.MeshStandardMaterial({
    color: 0xfff4dc,
    emissive: 0xffe2b0,
    emissiveIntensity: 1.4,
    roughness: 0.4,
  }),
  festoon: new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xffc878,
    emissiveIntensity: 2.2,
    roughness: 0.35,
  }),
  screen: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: FAIRWAY,
    emissive: 0xffffff,
    emissiveMap: FAIRWAY,
    emissiveIntensity: 0.55,
    roughness: 0.55,
  }),
};

function paintedSteel(color, base) {
  return new THREE.MeshPhysicalMaterial({
    color,
    map: paintWearMap(base),
    bumpMap: BUMP,
    bumpScale: 0.012,
    roughness: 0.4,
    metalness: 0.58,
    clearcoat: 0.32,
    clearcoatRoughness: 0.38,
    side: THREE.DoubleSide,
  });
}

function box(w, h, d, material, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return mesh;
}

function cyl(rt, rb, h, material, x, y, z, segs = 16) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function corrugation(u) {
  const t = ((u % 1) + 1) % 1;
  if (t < 0.16) return 0;
  if (t < 0.32) return (t - 0.16) / 0.16;
  if (t < 0.68) return 1;
  if (t < 0.84) return 1 - (t - 0.68) / 0.16;
  return 0;
}

export function corrugatedPanel(width, height, material, pitch = 0.278, depth = 0.036) {
  const ribs = Math.max(2, Math.round(width / pitch));
  const cols = ribs * 6;
  const rows = 6;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let y = 0; y <= rows; y += 1) {
    for (let x = 0; x <= cols; x += 1) {
      const u = x / cols;
      const v = y / rows;
      const px = -width / 2 + u * width;
      const py = -height / 2 + v * height;
      const pz = corrugation(u * ribs) * depth;
      positions.push(px, py, pz);
      uvs.push(u, v);
    }
  }
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const a = y * (cols + 1) + x;
      const b = a + 1;
      const c = a + (cols + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function placePanel(panel, x, y, z, rotY) {
  panel.position.set(x, y, z);
  panel.rotation.y = rotY;
  return panel;
}

function cornerCasting(x, y, z) {
  const group = new THREE.Group();
  group.add(box(CAST, 0.118, 0.162, mats.iron, 0, 0, 0));
  const hole = cyl(0.03, 0.03, 0.05, mats.steelDark, 0, 0.04, 0, 12);
  hole.rotation.x = Math.PI / 2;
  group.add(hole);
  const side = cyl(0.024, 0.024, 0.04, mats.steelDark, 0.07, 0, 0, 10);
  side.rotation.z = Math.PI / 2;
  group.add(side);
  group.position.set(x, y, z);
  return group;
}

function addFrame(group, length, height) {
  const t = 0.08;
  group.add(box(length + 0.04, t, WIDTH + 0.04, mats.iron, 0, height - t / 2, 0));
  group.add(box(length + 0.04, t, WIDTH + 0.04, mats.iron, 0, t / 2, 0));
  const posts = [
    [-length / 2, WIDTH / 2],
    [-length / 2, -WIDTH / 2],
    [length / 2, WIDTH / 2],
    [length / 2, -WIDTH / 2],
  ];
  for (const [x, z] of posts) {
    group.add(box(0.1, height, 0.1, mats.iron, x, height / 2, z));
    group.add(cornerCasting(x, height - 0.06, z));
    group.add(cornerCasting(x, 0.06, z));
  }
}

function addDoors(group, length, height, steel) {
  const x = length / 2 + 0.03;
  const doorW = WIDTH / 2 - 0.06;
  const left = corrugatedPanel(doorW, height - 0.18, steel, 0.2, 0.042);
  left.rotation.y = Math.PI / 2;
  left.position.set(x, height / 2, -doorW / 2 - 0.02);
  group.add(left);
  const right = corrugatedPanel(doorW, height - 0.18, steel, 0.2, 0.042);
  right.rotation.y = Math.PI / 2;
  right.position.set(x, height / 2, doorW / 2 + 0.02);
  group.add(right);

  for (const z of [-0.78, -0.32, 0.32, 0.78]) {
    group.add(cyl(0.016, 0.016, height - 0.38, mats.ironLight, x + 0.05, height / 2, z, 10));
    group.add(box(0.07, 0.04, 0.05, mats.ironLight, x + 0.06, height * 0.78, z));
    group.add(box(0.07, 0.04, 0.05, mats.ironLight, x + 0.06, height * 0.22, z));
    group.add(box(0.05, 0.08, 0.03, mats.iron, x + 0.07, height * 0.5, z + 0.04));
  }
  for (const z of [-1.05, 1.05]) {
    for (const y of [0.35, height * 0.5, height - 0.4]) {
      group.add(box(0.05, 0.1, 0.08, mats.ironLight, x + 0.02, y, z));
    }
  }
}

function addCutEdge(group, length, height) {
  const z = WIDTH / 2 - 0.01;
  const steel = mats.steelDark;
  group.add(box(length - 0.18, 0.045, 0.05, steel, 0, height - 0.1, z));
  group.add(box(length - 0.18, 0.045, 0.05, steel, 0, 0.12, z));
  group.add(box(0.045, height - 0.2, 0.05, steel, -length / 2 + 0.1, height / 2, z));
  group.add(box(0.045, height - 0.2, 0.05, steel, length / 2 - 0.1, height / 2, z));
  group.add(box(length - 0.28, 0.028, 0.035, mats.insulation, 0, height - 0.14, z - 0.01, false));
  group.add(box(length - 0.28, 0.028, 0.035, mats.insulation, 0, 0.16, z - 0.01, false));
  group.add(box(0.028, height - 0.3, 0.035, mats.insulation, -length / 2 + 0.14, height / 2, z - 0.01, false));
  group.add(box(0.028, height - 0.3, 0.035, mats.insulation, length / 2 - 0.14, height / 2, z - 0.01, false));
}

function addShell(group, length, height, steel) {
  const far = corrugatedPanel(length - 0.16, height - 0.16, steel);
  group.add(placePanel(far, 0, height / 2, -WIDTH / 2 + 0.01, Math.PI));

  const end = corrugatedPanel(WIDTH - 0.16, height - 0.16, steel);
  group.add(placePanel(end, -length / 2 + 0.01, height / 2, 0, -Math.PI / 2));

  const roof = corrugatedPanel(length - 0.1, WIDTH - 0.1, steel, 0.28, 0.03);
  roof.rotation.x = -Math.PI / 2;
  roof.position.set(0, height - 0.01, 0);
  group.add(roof);

  const nearReturn = corrugatedPanel(0.42, height - 0.2, steel, 0.22, 0.03);
  group.add(placePanel(nearReturn, -length / 2 + 0.28, height / 2, WIDTH / 2 - 0.02, 0));
  const doorReturn = corrugatedPanel(0.28, height - 0.2, steel, 0.2, 0.028);
  group.add(placePanel(doorReturn, length / 2 - 0.22, height / 2, WIDTH / 2 - 0.02, 0));

  group.add(box(length - 0.12, 0.06, WIDTH - 0.12, mats.oak, 0, 0.08, 0));
  addFrame(group, length, height);
  addDoors(group, length, height, steel);
  addCutEdge(group, length, height);
}

function addInteriorLight(group, color, intensity, y, z = 0) {
  const lamp = new THREE.PointLight(color, intensity, 7, 2);
  lamp.position.set(0, y, z);
  group.add(lamp);
}

function addPlunge(group, x, z, scale = 1) {
  const shell = mats.steelDark;
  group.add(box(0.98 * scale, 0.62 * scale, 0.78 * scale, shell, x, 0.34 * scale, z));
  const water = new THREE.MeshPhysicalMaterial({
    color: 0x3aa0bc,
    map: WATER,
    roughness: 0.06,
    metalness: 0.08,
    transparent: true,
    opacity: 0.92,
  });
  const surface = box(0.84 * scale, 0.035, 0.64 * scale, water, x, 0.68 * scale, z, false);
  surface.userData.water = true;
  group.add(surface);
  group.add(box(1.02 * scale, 0.035, 0.08, mats.ironLight, x, 0.63 * scale, z + 0.38 * scale));
  group.add(box(1.02 * scale, 0.035, 0.08, mats.ironLight, x, 0.63 * scale, z - 0.38 * scale));
  group.add(box(0.08, 0.035, 0.82 * scale, mats.ironLight, x + 0.47 * scale, 0.63 * scale, z));
  group.add(box(0.08, 0.035, 0.82 * scale, mats.ironLight, x - 0.47 * scale, 0.63 * scale, z));
}

function addShower(group, x, z) {
  if (loaded.shower) {
    group.add(placeModel(loaded.shower, x, z, Math.PI));
    return;
  }
  group.add(cyl(0.018, 0.018, 1.9, mats.ironLight, x, 0.98, z, 10));
  group.add(box(0.34, 0.03, 0.03, mats.ironLight, x + 0.14, 1.88, z));
  group.add(cyl(0.07, 0.09, 0.03, mats.ironLight, x + 0.3, 1.84, z, 12));
  group.add(box(0.7, 0.04, 0.7, mats.steelDark, x + 0.1, 0.04, z));
}

function addSauna(group, length, height) {
  const innerL = length - 0.28;
  group.add(box(innerL, height - 0.28, 0.03, mats.cedar, 0, height / 2, -WIDTH / 2 + 0.12, false));
  group.add(box(0.03, height - 0.28, WIDTH - 0.3, mats.cedar, -length / 2 + 0.16, height / 2, 0, false));
  group.add(box(innerL * 0.5, 0.08, 0.46, mats.cedar, -length * 0.12, 0.5, 0.15));
  group.add(box(innerL * 0.5, 0.08, 0.46, mats.cedar, -length * 0.12, 0.98, 0.15));
  group.add(box(0.46, 0.08, WIDTH - 0.85, mats.cedar, length * 0.18, 0.5, 0.05));
  group.add(box(0.4, 0.58, 0.4, mats.heater, -length / 2 + 0.5, 0.42, 0.35));
  for (let i = 0; i < 7; i += 1) {
    group.add(cyl(0.045, 0.05, 0.08, mats.stone, -length / 2 + 0.48, 0.72, 0.42 + (i % 3) * 0.08, 8));
  }
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xd7e6ee,
    roughness: 0.06,
    metalness: 0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  group.add(box(0.03, height * 0.72, WIDTH * 0.42, glass, length / 2 - 0.2, height * 0.42, 0.15, false));
  group.add(box(0.05, height * 0.76, 0.05, mats.iron, length / 2 - 0.2, height * 0.42, WIDTH * 0.22));
}

function addContrast(group, length, height) {
  addSauna(group, length, height);
  addPlunge(group, length / 2 + 0.15, WIDTH / 2 + 0.85, 1);
  addShower(group, -length / 2 - 0.15, WIDTH / 2 + 0.7);
  addInteriorLight(group, 0xffc48a, 2.4, 1.7, -0.2);
}

function glassDoor(length, height, z) {
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xd5e4ec,
    roughness: 0.08,
    metalness: 0,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const door = new THREE.Group();
  door.add(box(length * 0.42, height * 0.78, 0.03, glass, 0, 0, 0, false));
  door.add(box(length * 0.46, 0.04, 0.05, mats.iron, 0, height * 0.4, 0));
  door.add(box(length * 0.46, 0.04, 0.05, mats.iron, 0, -height * 0.4, 0));
  door.add(box(0.04, height * 0.78, 0.05, mats.iron, -length * 0.22, 0, 0));
  door.add(box(0.04, height * 0.78, 0.05, mats.iron, length * 0.22, 0, 0));
  door.position.set(0.1, height * 0.44, z);
  return door;
}

function addGym(group, length, height) {
  group.add(box(length - 0.28, height - 0.28, 0.025, mats.ply, 0, height / 2, -WIDTH / 2 + 0.12, false));
  group.add(box(0.025, height - 0.28, WIDTH - 0.3, mats.ply, -length / 2 + 0.16, height / 2, 0, false));
  group.add(box(length - 0.3, 0.03, WIDTH - 0.3, mats.rubber, 0, 0.12, 0, false));
  group.add(box(length * 0.55, 0.02, 0.04, mats.led, 0, height - 0.22, 0.15, false));
  group.add(box(0.7, 0.28, 0.22, mats.white, -length / 2 + 0.55, height - 0.42, -WIDTH / 2 + 0.28));
  group.add(box(0.7, 0.9, 0.04, mats.ironLight, length * 0.12, 1.2, -WIDTH / 2 + 0.16));
  group.add(box(0.9, 0.04, 0.35, mats.black, -0.2, 0.16, 0.2, false));
  const door = glassDoor(length, height, WIDTH / 2 - 0.08);
  door.userData.slide = true;
  group.add(door);
  addInteriorLight(group, 0xe8eef4, 1.8, 1.8, 0);
}

function addBarInterior(group, length, height) {
  group.add(box(length - 0.4, 0.08, 0.58, mats.steelBench, 0, 0.98, 0.15));
  group.add(box(length - 0.5, 0.72, 0.08, mats.oak, 0, 0.52, -0.2));
  group.add(box(0.72, 0.88, 0.55, mats.steelBench, -length * 0.28, 0.56, 0.05));
  group.add(box(0.55, 0.7, 0.5, new THREE.MeshPhysicalMaterial({
    color: 0x9eb4c0,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.55,
  }), length * 0.22, 0.5, 0.02, false));
  for (let i = 0; i < 6; i += 1) {
    group.add(cyl(0.025, 0.03, 0.22, mats.glassCup, -0.8 + i * 0.28, 1.14, 0.18, 10));
  }
  group.add(box(length * 0.42, 0.02, 0.28, mats.linen, 0.1, 1.03, 0.22, false));
  group.add(box(length - 0.3, height - 0.3, 0.02, mats.oak, 0, height / 2, -WIDTH / 2 + 0.12, false));
  addInteriorLight(group, 0xffd7a1, 2.6, 1.85, -0.2);
}

function addHatch(group, length, height) {
  const hatch = new THREE.Group();
  hatch.add(box(length * 0.52, height * 0.38, 0.05, mats.cream, 0, 0, 0));
  hatch.add(box(length * 0.46, 0.03, 0.18, mats.oak, 0, -height * 0.16, 0.08));
  hatch.position.set(0, height * 0.62, WIDTH / 2 + 0.04);
  hatch.userData.hatch = true;
  group.add(hatch);
  return hatch;
}

function addDeck(group, length, pale = false) {
  const deck = new THREE.Group();
  const timber = pale ? mats.deck : mats.oak;
  deck.add(box(length * 0.82, 0.08, 1.7, timber, 0, 0, 0.9));
  for (let i = 0; i < 10; i += 1) {
    deck.add(box(length * 0.8, 0.012, 0.025, mats.oak, 0, 0.05, 0.2 + i * 0.16, false));
  }
  deck.add(box(0.08, 0.7, 0.08, mats.iron, -length * 0.38, -0.3, 1.6));
  deck.add(box(0.08, 0.7, 0.08, mats.iron, length * 0.38, -0.3, 1.6));
  deck.position.set(0, 0.12, WIDTH / 2);
  deck.userData.fold = true;
  group.add(deck);
  return deck;
}

function addFestoon(group, length, height) {
  const line = new THREE.Group();
  for (let i = 0; i < 9; i += 1) {
    const x = -length * 0.38 + i * ((length * 0.76) / 8);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mats.festoon);
    bulb.position.set(x, height + 0.18 - Math.sin((i / 8) * Math.PI) * 0.12, WIDTH / 2 + 0.55);
    line.add(bulb);
  }
  group.add(line);
}

function addFlorals(group, x, z) {
  const bunch = new THREE.Group();
  for (let i = 0; i < 7; i += 1) {
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), i % 2 ? mats.blush : mats.cream);
    bloom.position.set((i % 3) * 0.05, 0.08 + (i % 2) * 0.04, Math.floor(i / 3) * 0.04);
    bunch.add(bloom);
  }
  bunch.add(cyl(0.012, 0.012, 0.16, mats.leaf, 0.04, 0.02, 0.03, 6));
  bunch.position.set(x, 0.95, z);
  group.add(bunch);
}

function addWeddingBar(group, length, height) {
  addBarInterior(group, length, height);
  const hatch = addHatch(group, length, height);
  const deck = addDeck(group, length, true);
  addFestoon(group, length, height);
  addFlorals(group, -0.55, 0.32);
  addFlorals(group, 0.7, 0.32);
  addFlorals(group, -length * 0.18, WIDTH / 2 + 1.15);
  if (loaded.chair) {
    const chair = cloneModel(loaded.chair);
    chair.position.set(length * 0.28, 0.16, WIDTH / 2 + 1.35);
    chair.rotation.y = -0.4;
    group.add(chair);
  }
  group.add(box(length * 0.7, 0.015, 0.22, mats.linen, 0, 0.18, WIDTH / 2 + 0.85, false));
  group.add(box(0.42, 0.06, 0.42, mats.linen, -length * 0.22, 0.16, WIDTH / 2 + 1.15));
  group.add(cyl(0.04, 0.04, 0.7, mats.iron, -length * 0.22, 0.48, WIDTH / 2 + 1.15, 8));
  group.add(box(0.55, 0.04, 0.55, mats.linen, -length * 0.22, 0.84, WIDTH / 2 + 1.15));
  group.add(cyl(0.03, 0.035, 0.12, mats.glassCup, -length * 0.22, 0.92, WIDTH / 2 + 1.15, 10));
  return [hatch, deck];
}

function addBarrier(group, x, z) {
  group.add(box(1.4, 0.06, 0.06, mats.ironLight, x, 0.95, z));
  group.add(box(0.05, 0.95, 0.05, mats.iron, x - 0.65, 0.48, z));
  group.add(box(0.05, 0.95, 0.05, mats.iron, x + 0.65, 0.48, z));
}

function addRecovery(group, length, height) {
  addSauna(group, length * 0.72, height);
  addPlunge(group, -1.5, WIDTH / 2 + 0.95, 1.05);
  addPlunge(group, 0.05, WIDTH / 2 + 0.95, 1.05);
  addShower(group, 2.15, WIDTH / 2 + 2.55);
  addShower(group, 3.2, WIDTH / 2 + 2.55);
  const deck = addDeck(group, length, false);
  addBarrier(group, -2.4, WIDTH / 2 + 2.3);
  addBarrier(group, -0.8, WIDTH / 2 + 2.3);
  addBarrier(group, 0.8, WIDTH / 2 + 2.3);
  group.add(box(1.2, 0.08, 0.4, mats.oak, 2.2, 0.42, WIDTH / 2 + 1.9));
  group.add(box(0.08, 0.4, 0.08, mats.iron, 1.7, 0.22, WIDTH / 2 + 1.9));
  group.add(box(0.08, 0.4, 0.08, mats.iron, 2.7, 0.22, WIDTH / 2 + 1.9));
  addInteriorLight(group, 0xffc48a, 2.2, height * 0.7, -0.2);
  return [deck];
}

function addScreenBay(group, length, height) {
  const bay = new THREE.Group();
  const shell = paintedSteel(0x1c2024, "#1c2024");
  bay.add(box(length * 0.62, 0.06, 1.7, mats.iron, 0, 0.08, 0.86));
  bay.add(box(0.05, height * 0.86, 1.65, shell, -length * 0.31, height * 0.46, 0.86));
  bay.add(box(0.05, height * 0.42, 1.65, shell, length * 0.31, height * 0.24, 0.86));
  bay.add(box(length * 0.62, 0.05, 1.7, shell, 0, height * 0.88, 0.86));
  bay.add(box(length * 0.54, height * 0.64, 0.04, mats.black, -0.1, height * 0.5, 1.56, false));
  bay.add(box(length * 0.5, height * 0.58, 0.03, mats.screen, -0.1, height * 0.5, 1.6, false));
  bay.add(box(length * 0.42, 0.04, 1.05, mats.turf, -0.15, 0.13, 0.78, false));
  bay.add(box(0.14, 0.08, 0.2, mats.black, 0.55, 0.18, 0.42));
  bay.add(box(0.2, 0.08, 0.12, mats.white, -0.2, height * 0.78, 0.28));
  const lamp = new THREE.PointLight(0xfff6e8, 2.4, 6, 2);
  lamp.position.set(0.2, height * 0.72, 0.9);
  bay.add(lamp);
  bay.position.set(0, 0, WIDTH / 2);
  bay.userData.bay = true;
  group.add(bay);
  return bay;
}

const PAINT = {
  contrast: { color: 0x3d4650, base: "#3d4650" },
  bar: { color: 0x4a433c, base: "#4a433c" },
  gym: { color: 0x3a4248, base: "#3a4248" },
  recovery: { color: 0x343a40, base: "#343a40" },
  golf: { color: 0x24282c, base: "#24282c" },
};

export function buildFitout(spec) {
  const group = new THREE.Group();
  const length = spec.length;
  const height = spec.height;
  const paint = PAINT[spec.kind] || PAINT.contrast;
  const steel = paintedSteel(paint.color, paint.base);

  addShell(group, length, height, steel);

  const movers = [];
  if (spec.kind === "contrast") addContrast(group, length, height);
  if (spec.kind === "bar") movers.push(...addWeddingBar(group, length, height));
  if (spec.kind === "gym") addGym(group, length, height);
  if (spec.kind === "recovery") movers.push(...addRecovery(group, length, height));
  if (spec.kind === "golf") movers.push(addScreenBay(group, length, height));

  group.userData.movers = movers;
  group.userData.length = length;
  group.userData.kind = spec.kind;
  return group;
}

function groundPlane(width, depth, material, x, z) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.012, z);
  mesh.receiveShadow = true;
  return mesh;
}

function grassSurface(repeatX, repeatY) {
  if (!mats.grass) return new THREE.MeshStandardMaterial({ color: 0x4d6b3c, roughness: 0.95, metalness: 0 });
  const map = mats.grass.map.clone();
  const normalMap = mats.grass.normalMap.clone();
  map.repeat.set(repeatX, repeatY);
  normalMap.repeat.set(repeatX, repeatY);
  map.needsUpdate = true;
  normalMap.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ color: 0xffffff, map, normalMap, roughness: 0.94, metalness: 0 });
}

function addPlanter(group, source, x, z, rotY = 0) {
  if (!source) return;
  const holder = placeModel(source, x, z, rotY);
  const top = new THREE.Box3().setFromObject(holder).max.y;
  const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mats.leaf);
  shrub.position.set(0, top - 0.04, 0);
  shrub.scale.set(1.35, 0.55, 1.05);
  shrub.castShadow = true;
  holder.add(shrub);
  group.add(holder);
}

function addPalingFence(group, z, width = 8.4) {
  const timber = mats.paling || mats.oak;
  group.add(box(width, 1.55, 0.06, timber, 0, 0.82, z, false));
  const posts = Math.max(5, Math.round(width / 1.3));
  for (let i = 0; i < posts; i += 1) {
    const x = -width / 2 + 0.2 + i * ((width - 0.4) / (posts - 1));
    group.add(box(0.08, 1.7, 0.08, mats.oak, x, 0.85, z));
  }
}

function addSideFence(group, x, z, depth) {
  const timber = mats.paling || mats.oak;
  group.add(box(0.06, 1.55, depth, timber, x, 0.82, z, false));
  const posts = Math.max(4, Math.round(depth / 1.2));
  for (let i = 0; i < posts; i += 1) {
    const pz = z - depth / 2 + 0.15 + i * ((depth - 0.3) / (posts - 1));
    group.add(box(0.08, 1.7, 0.08, mats.oak, x, 0.85, pz));
  }
}

function addRangeMat(group, x, z) {
  group.add(box(1.15, 0.03, 1.35, mats.turf, x, 0.03, z, false));
  group.add(box(0.28, 0.02, 0.28, mats.rubber, x + 0.22, 0.05, z - 0.18, false));
}

function addFairwayBand(group, z, width, depth, shade) {
  const band = new THREE.MeshStandardMaterial({
    color: shade,
    map: mats.grass ? mats.grass.map : null,
    roughness: 0.95,
    metalness: 0,
  });
  group.add(box(width, 0.012, depth, band, 0, 0.022, z, false));
}

function addGoal(group, x, z) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.45, metalness: 0.15 });
  group.add(box(0.08, 2.2, 0.08, white, x - 1.8, 1.1, z));
  group.add(box(0.08, 2.2, 0.08, white, x + 1.8, 1.1, z));
  group.add(box(3.68, 0.08, 0.08, white, x, 2.2, z));
}

function addPitchLines(group) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.65, metalness: 0 });
  const line = (w, d, x, z) => group.add(box(w, 0.012, d, white, x, 0.028, z, false));
  line(16, 0.08, 0, -5.2);
  line(16, 0.08, 0, 6.4);
  line(0.08, 11.6, -8, 0.6);
  line(0.08, 11.6, 8, 0.6);
  line(16, 0.08, 0, 0.6);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.45, 40), white);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.03, 0.6);
  group.add(ring);
}

function addFlag(group, x, z) {
  group.add(cyl(0.015, 0.015, 1.6, mats.ironLight, x, 0.8, z, 8));
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xc45c4a, roughness: 0.7, side: THREE.DoubleSide }),
  );
  cloth.scale.set(1.35, 1.35, 1);
  cloth.position.set(x + 0.3, 1.38, z);
  group.add(cloth);
}

export function buildSetting(kind) {
  const group = new THREE.Group();
  if (kind === "contrast") {
    group.add(groundPlane(16, 12, grassSurface(6, 5), 0.2, 0.4));
    group.add(box(6.2, 0.08, 5.2, mats.pavers || mats.oak, 0.15, 0.04, 0.45, false));
    addPalingFence(group, -3.15, 9.2);
    addSideFence(group, -4.15, -0.15, 5.8);
    addSideFence(group, 4.35, -0.15, 5.8);
    addPlanter(group, loaded.planter, -2.6, -2.5);
    addPlanter(group, loaded.planterTall, 2.7, -2.3, 0.2);
    addPlanter(group, loaded.planter, 3.4, 1.8, -0.15);
  }
  if (kind === "bar") {
    group.add(groundPlane(16, 12, grassSurface(6, 5), 0, 1.1));
    group.add(box(5.2, 0.06, 2.8, mats.pavers || mats.oak, 0.05, 0.03, WIDTH / 2 + 1.7, false));
    if (loaded.tableSet) {
      group.add(placeModel(loaded.tableSet, 2.55, WIDTH / 2 + 2.55, -0.3));
      group.add(placeModel(loaded.tableSet, -2.7, WIDTH / 2 + 2.65, 0.35));
    }
    if (loaded.chair) {
      group.add(placeModel(loaded.chair, -1.35, WIDTH / 2 + 2.05, 0.4));
      group.add(placeModel(loaded.chair, 1.2, WIDTH / 2 + 2.1, -0.25));
    }
    addPlanter(group, loaded.planterTall, -3.7, -0.4, 0.2);
    addPlanter(group, loaded.planterTall, 3.8, -0.35, -0.15);
    addPlanter(group, loaded.planter, -3.4, 1.9, 0.1);
    addPlanter(group, loaded.planter, 3.5, 1.95, -0.1);
    addPlanter(group, loaded.planter, -2.2, -2.6, 0.05);
    addPlanter(group, loaded.planter, 2.3, -2.55, -0.05);
    addPalingFence(group, -3.8, 9.4);
  }
  if (kind === "gym") {
    group.add(groundPlane(16, 12, grassSurface(6, 5), 0, 0.3));
    const paver = mats.pavers || mats.oak;
    for (let i = 0; i < 8; i += 1) {
      group.add(box(0.55, 0.06, 0.55, paver, -1.8 + (i % 4) * 0.7, 0.04, WIDTH / 2 + 1.5 + Math.floor(i / 4) * 0.7, false));
    }
    addPalingFence(group, -3.5);
    addSideFence(group, -4.3, -0.2, 6.2);
    addSideFence(group, 4.5, -0.2, 6.2);
    addPlanter(group, loaded.planter, 2.8, -2.3);
    addPlanter(group, loaded.planterTall, -2.9, -2.2, 0.15);
  }
  if (kind === "recovery") {
    group.add(groundPlane(18, 14, grassSurface(7, 6), 0, 0.6));
    addPitchLines(group);
    addGoal(group, -4.5, -1.2);
    addGoal(group, 5.6, -3.2);
    if (loaded.fence) {
      const panel = loaded.fence.getObjectByName("modular_chainlink_fence_double")
        || loaded.fence.getObjectByName("modular_chainlink_fence");
      if (panel) {
        group.add(placeModel(panel, -3.2, -5.6));
        group.add(placeModel(panel, 3.2, -5.6));
        group.add(placeModel(panel, -6.4, -2.2, Math.PI / 2));
        group.add(placeModel(panel, 6.6, -2.2, Math.PI / 2));
      }
    }
  }
  if (kind === "golf") {
    group.add(groundPlane(20, 16, grassSurface(8, 7), 0, 1.2));
    addFairwayBand(group, 3.4, 16, 1.1, 0xd7e2c4);
    addFairwayBand(group, 5.1, 16, 1.1, 0xc5d4ae);
    addFairwayBand(group, 6.8, 16, 1.1, 0xd7e2c4);
    addRangeMat(group, -3.6, 2.55);
    addRangeMat(group, -1.8, 2.55);
    addRangeMat(group, 0, 2.55);
    addRangeMat(group, 1.8, 2.55);
    addFlag(group, -5.1, 6.2);
    addFlag(group, 0.1, 7.1);
    addFlag(group, 5.2, 6.3);
    if (loaded.fence) {
      const panel = loaded.fence.getObjectByName("modular_chainlink_fence_double")
        || loaded.fence.getObjectByName("modular_chainlink_fence");
      if (panel) {
        group.add(placeModel(panel, -5.6, -2.4, Math.PI / 2));
        group.add(placeModel(panel, 5.8, -2.4, Math.PI / 2));
        group.add(placeModel(panel, -2.2, -4.6));
        group.add(placeModel(panel, 2.4, -4.6));
      }
    }
  }
  return group;
}
