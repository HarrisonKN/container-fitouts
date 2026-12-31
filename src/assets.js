import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const TEXTURES = [
  "japanese_cedar_planks",
  "plywood",
  "rubber_tiles",
  "concrete_pavers",
  "grass_ground",
  "wood_floor_deck",
  "wooden_gate",
];

function loadTexture(url, color) {
  const loader = new THREE.TextureLoader();
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (texture) => {
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        texture.anisotropy = 8;
        resolve(texture);
      },
      undefined,
      reject,
    );
  });
}

export async function loadYardAssets() {
  const maps = {};
  await Promise.all(
    TEXTURES.map(async (name) => {
      const [map, normalMap] = await Promise.all([
        loadTexture(`/assets/textures/${name}_diff_1k.jpg`, true),
        loadTexture(`/assets/textures/${name}_nor_gl_1k.jpg`, false),
      ]);
      maps[name] = { map, normalMap };
    }),
  );

  const loader = new GLTFLoader();
  const [shower, chair, fence, tableSet, planter, planterTall] = await Promise.all([
    loader.loadAsync("/assets/models/outdoor-shower.glb"),
    loader.loadAsync("/assets/models/bar_chair_round_01/bar_chair_round_01_1k.gltf"),
    loader.loadAsync("/assets/models/modular_chainlink_fence/modular_chainlink_fence_1k.gltf"),
    loader.loadAsync("/assets/models/outdoor_table_chair_set_01/outdoor_table_chair_set_01_1k.gltf"),
    loader.loadAsync("/assets/models/planter_box_01/planter_box_01_1k.gltf"),
    loader.loadAsync("/assets/models/planter_box_03/planter_box_03_1k.gltf"),
  ]);

  return {
    maps,
    shower: shower.scene,
    chair: chair.scene,
    fence: fence.scene,
    tableSet: tableSet.scene,
    planter: planter.scene,
    planterTall: planterTall.scene,
  };
}
