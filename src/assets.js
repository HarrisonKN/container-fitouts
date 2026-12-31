import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

const MODELS = ["gym-10", "recovery-10", "gym-20", "recovery-20"];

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

function prepareLoaded(root) {
  root.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = true;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    materials.forEach((material) => {
      if (!material) return;
      material.envMapIntensity = 1.05;
      const glass =
        material.transmission > 0 ||
        /glass/i.test(material.name || "") ||
        /glass/i.test(node.name || "");
      if (glass) {
        material.transparent = true;
        material.depthWrite = false;
        material.roughness = Math.min(material.roughness ?? 0.08, 0.12);
        material.metalness = 0;
        if ("transmission" in material) material.transmission = Math.max(material.transmission || 0, 0.72);
        material.opacity = Math.min(material.opacity ?? 1, 0.38);
      }
    });
  });
}

export async function loadYardAssets() {
  const [lawnMap, lawnNormal, deckMap, deckNormal] = await Promise.all([
    loadTexture("/assets/textures/grass_ground_diff_1k.jpg", true),
    loadTexture("/assets/textures/grass_ground_nor_gl_1k.jpg", false),
    loadTexture("/assets/textures/wood_floor_deck_diff_2k.jpg", true),
    loadTexture("/assets/textures/wood_floor_deck_nor_gl_2k.jpg", false),
  ]);
  lawnMap.repeat.set(72, 72);
  lawnNormal.repeat.set(72, 72);
  deckMap.repeat.set(4.2, 2.4);
  deckNormal.repeat.set(4.2, 2.4);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const models = {};
  await Promise.all(
    MODELS.map(async (name) => {
      const version = name.startsWith("gym-") ? "gymslide2" : name === "recovery-10" ? "pod-layout1" : "hub3";
      const gltf = await loader.loadAsync(`/assets/models/showcase/${name}.glb?v=${version}`);
      prepareLoaded(gltf.scene);
      models[name] = gltf.scene;
    }),
  );

  return { lawnMap, lawnNormal, deckMap, deckNormal, models };
}
