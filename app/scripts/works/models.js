// The vehicles of the businesses for the viewer in the game (scripts/cars/live.js): the same models as on their pictures, without a camera.
import * as THREE from "three";
import { shadow } from "../cars/build.js";
import { angkotPaint, makeAngkot } from "../angkot/parts.js";
import { electric } from "../bus/models.js";
import { makeBus } from "../bus/parts.js";
import { makeAmbulance } from "../ambulance/parts.js";
import { truck } from "../tow/parts.js";
import { makeVan } from "../travel/parts.js";
import { truckBack, truckCab, truckFoot, truckPaint } from "../trucks/parts.js";

/** `room` is how much more space it needs than a car. `lit` has the materials of three.js, which need lamps.
 * @param {{ type: string; kind: string; body?: string; paint?: string; skin?: string; no?: string }} work
 * @returns {{ all: THREE.Group; room: number; lit: boolean; skin: HTMLCanvasElement | THREE.Texture | null; paint: number[] | (() => void) }} */
export function makeWork({ type, kind, body = "bed", paint = "#e8402c", skin, no }) {
  const all = new THREE.Group();
  if (type === "truck") { const { mid, sh } = truckFoot(kind), inner = new THREE.Group().add(truckCab(kind), ...truckBack(kind, body)); inner.position.x = -mid; all.add(sh, inner); return { all, room: 1.36, lit: false, skin: null, paint: () => truckPaint(kind, body) }; }
  if (type === "angkot") { const { car, sh } = makeAngkot(kind); all.add(sh, car); return { all, room: 1.16, lit: false, skin: null, paint: () => angkotPaint(kind) }; }
  if (type === "bus") { const [shape, frame] = kind.split("-"), { car, sh } = makeBus(shape, skin, no, electric.includes(frame)); all.add(sh, car); return { all, room: 1.42, lit: true, skin: null, paint: [1, 1, 1] }; }
  if (type === "tow") { const g = truck(Number(kind), paint, false), size = new THREE.Box3().setFromObject(g), mid = (size.min.x + size.max.x) / 2; g.position.x = -mid; all.add(shadow({ ends: [size.min.x - mid, size.max.x - mid], half: (size.max.z - size.min.z) / 2 }), g); return { all, room: 1.2, lit: true, skin: null, paint: [1, 1, 1] }; }
  const m = type === "travel" ? makeVan(kind) : makeAmbulance(kind); all.add(m.sh, m.car); return { all, room: 1.06, lit: false, skin: m.skin, paint: m.paint };
}
