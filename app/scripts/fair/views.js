// Where the camera of the motor show stands. live.js and soft.js look from the same spots.
import { spotOf } from "./parts.js";
const FOV = 40, half = Math.tan((FOV * Math.PI) / 360);
/** The whole hall, or one booth. */
export const poseOf = (i, n) => { if (i < 0) return { x: 0, y: 0, z: n > 28 ? 12 : 4, yaw: 22, tilt: 25, wide: 60 }; const { x, y } = spotOf(i, n); return { x, y: 1.75, z: y + 0.2, yaw: 13, tilt: 11, wide: 10.2 }; };
export function viewFrom(p, aspect, turned, dip, zoom) {
  const a = ((p.yaw + turned) * Math.PI) / 180, t = (Math.min(55, Math.max(4, p.tilt + dip)) * Math.PI) / 180, wide = Math.max(p.wide, p.wide * 0.62 * aspect) / zoom, away = wide / 2 / half / aspect;
  return { fov: FOV, to: [p.x, p.y, p.z], at: [p.x + Math.sin(a) * Math.cos(t) * away, p.y + Math.sin(t) * away, p.z + Math.cos(a) * Math.cos(t) * away] };
}
/** How the car on the stage turns. */
export const spinAt = (t, calm) => (calm ? 0 : t / 5200);
/** The name of the brand and what comes off today. */
export const nameplate = ({ name, color, off, luxury }) => (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, luxury ? "#3b4a58" : color); g.addColorStop(1, luxury ? "#18222b" : color); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,.14)"; x.fillRect(0, 0, w, h * 0.46);
  const tag = off ? h * 2.05 : 0; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffffff"; x.strokeStyle = "rgba(8,20,36,.55)"; x.lineJoin = "round"; x.lineWidth = h * 0.1; x.font = `${h * 0.66}px "Lilita One", sans-serif`; x.strokeText(name, (w - tag) / 2, h * 0.54, w - tag - h * 0.5); x.fillText(name, (w - tag) / 2, h * 0.54, w - tag - h * 0.5);
  if (off) { x.fillStyle = "#ffd23f"; x.beginPath(); x.moveTo(w - tag, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(w - tag - h * 0.3, h); x.fill(); x.fillStyle = "#c2121d"; x.font = `${h * 0.7}px "Lilita One", sans-serif`; x.fillText(`-${off}%`, w - tag / 2 - h * 0.05, h * 0.54, tag * 0.86); }
};
