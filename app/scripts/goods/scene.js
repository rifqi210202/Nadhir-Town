// One picture with all goods, taken in the light of the car audio gear.
import * as THREE from "three";
import { mirror, studio } from "../audio/gear.js";
import { shapes } from "./shapes.js";
window.goods = (list, across, S = 192) => {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true }); r.setSize(S * 2, S * 2, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; const shine = mirror(r), o = document.createElement("canvas"), g = o.getContext("2d"), cam = new THREE.PerspectiveCamera(22, 1, 0.5, 20); o.width = S * across; o.height = S * Math.ceil(list.length / across); g.imageSmoothingQuality = "high";
  list.forEach(([art, tint], i) => { const scene = new THREE.Scene(); scene.environment = shine; scene.environmentIntensity = 0.55; studio(scene, 1024); const m = shapes[art](tint); scene.add(m); m.rotation.y = -0.45; m.updateMatrixWorld(true); const q = new THREE.Box3().setFromObject(m), c = q.getCenter(new THREE.Vector3()), s = q.getSize(new THREE.Vector3()), d = Math.max(s.x, s.y * 1.05, s.z) * 3.05; cam.position.set(c.x, c.y + Math.sin(0.4) * d, c.z + Math.cos(0.4) * d); cam.lookAt(c); r.render(scene, cam); g.drawImage(r.domElement, (i % across) * S, Math.floor(i / across) * S, S, S); });
  return o.toDataURL("image/webp", 0.86);
};
window.ready = true;
