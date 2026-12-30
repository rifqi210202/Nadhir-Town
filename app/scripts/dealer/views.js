// Where the camera of a dealer stands. live.js and soft.js look at the place from the same spots.
/** The middle of the picture, the degrees to the side and down, and how many metres have to fit from side to side. */
export const VIEWS = { home: { name: "home", x: 1.5, y: 3, z: -1, yaw: 24, tilt: 21, wide: 45 }, bay: { name: "bay", x: 10.5, y: 2.15, z: -1.6, yaw: 17, tilt: 13, wide: 12.8 }, lane: { name: "lane", x: -13.4, y: 1.9, z: 8, yaw: -26, tilt: 13, wide: 14 } };
export function viewFrom(p, aspect, turned, dip, zoom) {
  const fov = 32, half = Math.tan((fov * Math.PI) / 360), a = ((p.yaw + turned) * Math.PI) / 180, t = (Math.min(60, Math.max(5, p.tilt + dip)) * Math.PI) / 180, wide = Math.max(p.wide, p.wide * 0.6 * aspect) / zoom, away = wide / 2 / half / aspect, to = [p.x, p.y, p.z];
  return { fov, to, at: [p.x + Math.sin(a) * Math.cos(t) * away, p.y + Math.sin(t) * away, p.z + Math.cos(a) * Math.cos(t) * away] };
}
