// The driving school: twelve lessons on a training ground, three licenses. You steer, brake and reverse yourself, and the instructor takes points off.
// Like a drift race it runs 60 steps a second and only the keys are sent, so the engine of the game drives the whole lesson again.
// The ground: x to the right, z to the viewer, and a heading of 0 looks along x. Turning to the right makes the heading grow. A car of the game is 2.5 long and 1.64 wide.
import type { State } from "./engine.ts";

type Text = readonly [string, string];
export type Spot = readonly [x: number, z: number];
export const SCHOOL = { level: 2, hz: 60, perDay: 3, coins: 60, perLevel: 8, xp: [6, 10, 16], points: 100, pass: 60, stars: [60, 80, 95], base: 1.3, long: 2.5, wide: 1.64, steer: 0.5, top: 9, back: 2.8, kmh: 6.1, most: 9000 } as const;
/** What the instructor takes off. A second too late costs one point. */
export const costs = { cone: 8, crash: 15, red: 20, nostop: 15, slow: 10, far: 10 } as const;
export type FaultId = keyof typeof costs;
export const GAS = 1, BRAKE = 2, LEFT = 4, RIGHT = 8;

/** What has to be done, one after the other. `gate` is driven through, `stop` and `light` are lines to stop at, `brake` wants speed and then a full stop, and `box` is where the car has to stand still. */
export type Step = { kind: "gate" | "stop" | "light" | "brake" | "box"; at: Spot; /** In degrees, the way you drive. */ h: number; /** From side to side. */ w: number; l?: number; /** The nose has to look the way of `h`. */ nose?: true };
/** Something solid. A `car` is drawn as one, the rest are walls. */
export type Solid = { at: Spot; h?: number; l: number; w: number; car?: number; /** The wall of a garage. */ tall?: true };
/** One piece of the way of the instructor: how far (backwards below zero) and how many degrees it turns, or a smooth line through some spots. */
type Piece = readonly [far: number, turn: number] | { to: Spot[] };
export type LicenseId = "bronze" | "silver" | "gold";
export type Lesson = { id: string; license: LicenseId; name: Text; goal: Text; tip: Text; start: readonly [x: number, z: number, h: number]; way: Piece[]; steps: Step[]; cones: Spot[]; solids: Solid[]; /** A road under the way. */ road?: number; /** Seconds without a point off. */ par: number; /** Best seen from above. */ above?: true };
export type License = { id: LicenseId; name: Text; level: number; /** For every new star. */ star: number; coins: number; credits: number };
/** Three licenses, each needs the one before. Their names are made up: a real one is not made of gold. */
export const licenses: License[] = [
  { id: "bronze", name: ["SIM Perunggu", "Bronze License"], level: 2, star: 150, coins: 1000, credits: 1 },
  { id: "silver", name: ["SIM Perak", "Silver License"], level: 6, star: 300, coins: 3000, credits: 2 },
  { id: "gold", name: ["SIM Emas", "Gold License"], level: 12, star: 600, coins: 8000, credits: 4 },
];

const rad = (d: number) => (d * Math.PI) / 180;
export type Pose = { x: number; z: number; h: number };
/** The way as poses of the rear axle, a tenth apart, cut where the car changes direction. */
export function legsOf(x: Pick<Lesson, "start" | "way">): { back: boolean; poses: Pose[] }[] {
  const p: Pose = { x: x.start[0], z: x.start[1], h: rad(x.start[2]) }, legs: { back: boolean; poses: Pose[] }[] = [];
  for (const piece of x.way) {
    const back = "to" in piece ? false : piece[0] < 0; if (!legs.length || legs[legs.length - 1].back !== back) legs.push({ back, poses: [{ ...p }] }); const { poses } = legs[legs.length - 1];
    if ("to" in piece) {
      const all: Spot[] = [[p.x - Math.cos(p.h) * 4, p.z - Math.sin(p.h) * 4], [p.x, p.z], ...piece.to], e = all[all.length - 1], q = all[all.length - 2]; all.push([e[0] * 2 - q[0], e[1] * 2 - q[1]]);
      for (let i = 1; i < all.length - 2; i++) for (let k = 1; k <= 60; k++) { const u = k / 60, f = (n: 0 | 1) => 0.5 * (2 * all[i][n] + (all[i + 1][n] - all[i - 1][n]) * u + (2 * all[i - 1][n] - 5 * all[i][n] + 4 * all[i + 1][n] - all[i + 2][n]) * u * u + (3 * all[i][n] - all[i - 1][n] - 3 * all[i + 1][n] + all[i + 2][n]) * u ** 3), nx = f(0), nz = f(1); if (Math.hypot(nx - p.x, nz - p.z) < 0.1 && !(k === 60 && i === all.length - 3)) continue; p.h = Math.atan2(nz - p.z, nx - p.x); p.x = nx; p.z = nz; poses.push({ ...p }); }
    } else { const n = Math.max(1, Math.round(Math.abs(piece[0]) / 0.1)), d = piece[0] / n, a = rad(piece[1]) / n; for (let i = 0; i < n; i++) { p.x += Math.cos(p.h + a / 2) * d; p.z += Math.sin(p.h + a / 2) * d; p.h += a; poses.push({ ...p }); } }
  }
  return legs;
}
/** Cones on both sides of the way, but none where the way comes by again. */
function lane(start: Lesson["start"], way: Piece[], half: number, every: number, skip: Spot[] = []): Spot[] {
  const poses = legsOf({ start, way }).flatMap((l) => l.poses), out: Spot[] = []; let gone = every;
  poses.forEach((p, i) => { if (i) gone += Math.hypot(p.x - poses[i - 1].x, p.z - poses[i - 1].z); if (gone < every) return; gone = 0; for (const s of [-1, 1]) { const c: Spot = [Math.round((p.x - Math.sin(p.h) * half * s) * 100) / 100, Math.round((p.z + Math.cos(p.h) * half * s) * 100) / 100];
    if (poses.every((q) => Math.hypot(q.x - c[0], q.z - c[1]) > half - 0.12) && out.every((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) > 1) && skip.every((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) > 3)) out.push(c); } });
  return out;
}
const car = (x: number, z: number, h: number, look: number): Solid => ({ at: [x, z], h, l: 2.5, w: 1.64, car: look }), wall = (x: number, z: number, l: number, w: number): Solid => ({ at: [x, z], l, w });
/** Three walls around a parking place, open to the road above it. */
const shed = (x: number, z: number): Solid[] => [wall(x - 1.75, z, 0.3, 4.2), wall(x + 1.75, z, 0.3, 4.2), wall(x, z + 2.15, 3.8, 0.3)].map((s) => ({ ...s, tall: true }));
const box = (x: number, z: number, h: number, nose = false): Step => ({ kind: "box", at: [x, z], h, w: 2.5, l: 3.7, ...(nose && { nose: true as const }) });
const line = (kind: "gate" | "stop" | "light" | "brake", x: number, z: number, h = 0, w = 5): Step => ({ kind, at: [x, z], h, w });
const poles = (from: number, n: number): Spot[] => Array.from({ length: n }, (_, i) => [from + i * 6, 0] as const);
/** Gates on changing sides of a row of cones. */
const weave = (from: number, n: number): Step[] => poles(from, n).map(([x], i) => line("gate", x, i % 2 ? 1.75 : -1.75, 0, 3.3));

const bend: Piece[] = [[8, 0], [7.85, 90], [5, 0], [7.85, -90], [9, 0]], town: Piece[] = [[17, 0], [7.07, 90], [12, 0], [7.07, -90], [18, 0]], eight: Piece[] = [[5, 0], [28.3, 360], [28.3, -360], [10, 0]];
export const lessons: Lesson[] = [
  { id: "straight", license: "bronze", name: ["Jalan dan berhenti", "Go and stop"], goal: ["Jalan lurus, lalu berhenti tepat di dalam kotak.", "Drive straight on and stop right inside the box."], tip: ["Lepas gas lebih awal. Mobil butuh jarak untuk berhenti.", "Let go of the gas early. A car needs room to stop."], start: [0, 0, 0], way: [[24, 0]], steps: [box(24.65, 0, 0)], cones: lane([0, 0, 0], [[24, 0]], 2.2, 4), solids: [], road: 4.4, par: 14 },
  { id: "bend", license: "bronze", name: ["Belok kanan dan kiri", "Right and left"], goal: ["Ikuti jalannya tanpa menyentuh kerucut.", "Follow the road and touch no cone."], tip: ["Pelan dulu sebelum tikungan, baru gas lagi setelah lurus.", "Slow down before the bend, and speed up when it is straight again."], start: [0, 0, 0], way: bend, steps: [line("gate", 8, 0), line("gate", 13, 7.5, 90), box(27.65, 15, 0)], cones: lane([0, 0, 0], bend, 2.2, 2.4), solids: [], road: 4.4, par: 20 },
  { id: "slalom", license: "bronze", name: ["Zig-zag", "Slalom"], goal: ["Lewati kerucut bergantian: kiri, kanan, kiri, kanan, kiri.", "Pass the cones on changing sides: left, right, left, right, left."], tip: ["Belokkan setirnya sebelum kerucut, bukan sesudahnya.", "Turn the wheel before the cone, not after it."], start: [0, 0, 0], way: [{ to: [[8, -1.8], [14, 1.8], [20, -1.8], [26, 1.8], [32, -1.8], [38, 0], [42, 0]] }], steps: [...weave(9, 5), box(42.65, 0, 0)], cones: poles(9, 5), solids: [], par: 24 },
  { id: "brake", license: "bronze", name: ["Rem mendadak", "Emergency stop"], goal: ["Lewati garis kuning lebih dari 40 km/jam, lalu rem sampai berhenti. Dua kali.", "Cross the yellow line at more than 40 km/h, then brake to a full stop. Twice."], tip: ["Gas penuh sampai garis, lalu pindah jari ke rem secepatnya.", "Full gas up to the line, then get your finger on the brake at once."], start: [0, 0, 0], way: [[64, 0]], steps: [line("brake", 20, 0), line("brake", 46, 0), box(64.65, 0, 0)], cones: lane([0, 0, 0], [[64, 0]], 2.6, 5), solids: [], road: 5, par: 26 },

  { id: "park", license: "silver", name: ["Parkir maju", "Park nose first"], goal: ["Masuk ke tempat parkir di antara dua mobil.", "Drive into the parking place between two cars."], tip: ["Pelan saja. Mulai belok sebelum moncongmu sejajar kotaknya.", "Take it slow. Start to turn before your nose is level with the box."], start: [0, 0, 0], way: [[10.6, 0], [5.34, 90], [2.35, 0]], steps: [box(14, 6.4, 90, true)], cones: [[6, -2.6], [10, -2.6], [14, -2.6], [18, -2.6], [22, -2.6]], solids: [car(11, 6.4, 90, 0), car(17, 6.4, -90, 1), car(8, 6.4, 90, 2), car(20, 6.4, 90, 3), wall(14, 8.6, 15, 0.4)], par: 18, above: true },
  { id: "reverse", license: "silver", name: ["Parkir mundur", "Reverse into a bay"], goal: ["Lewati kotaknya, lalu mundur masuk. Moncong mobil menghadap jalan.", "Drive past the box, then reverse into it. Your nose faces the road."], tip: ["Injak rem sampai berhenti, lepas, lalu injak lagi untuk mundur.", "Brake to a stop, let go, then press the brake again to reverse."], start: [0, 0, 0], way: [[17.4, 0], [-5.34, -90], [-3.65, 0]], steps: [box(14, 6.4, -90, true)], cones: [[6, -2.6], [10, -2.6], [14, -2.6], [18, -2.6], [22, -2.6]], solids: [car(11, 6.4, -90, 1), car(17, 6.4, -90, 2), car(8, 6.4, 90, 3), car(20, 6.4, -90, 0), wall(14, 8.9, 15, 0.4)], par: 26, above: true },
  { id: "parallel", license: "silver", name: ["Parkir paralel", "Parallel parking"], goal: ["Mundur masuk ke celah di pinggir jalan, di antara dua mobil.", "Reverse into the gap by the side of the road, between two cars."], tip: ["Mundur sambil belok kanan, lalu balas ke kiri saat separuh jalan.", "Reverse with the wheel to the right, then turn it to the left halfway."], start: [0, 0, 0], way: [[17.8, 0], [-2.57, -52.6], [-2.57, 52.6], [-0.35, 0]], steps: [{ ...box(13.65, 2.2, 0, true), l: 4.2 }], cones: [[6, -2.6], [10, -2.6], [14, -2.6], [18, -2.6], [22, -2.6]], solids: [car(8.8, 2.2, 0, 3), car(18.5, 2.2, 0, 0), wall(13.65, 3.7, 17, 0.3)], par: 28, above: true },
  { id: "lights", license: "silver", name: ["Rambu dan lampu merah", "Signs and lights"], goal: ["Berhenti di rambu stop dan di lampu merah. Jalan lagi setelah hijau.", "Stop at the stop sign and at the red lights. Go on when they are green."], tip: ["Berhenti sampai benar-benar diam, sebelum garis putih.", "Come to a complete stop before the white line."], start: [0, 0, 0], way: town, steps: [line("stop", 13, 0), line("light", 21.5, 14, 90), line("light", 34, 21, 0), box(44.65, 21, 0)], cones: lane([0, 0, 0], town, 2.5, 3), solids: [], road: 5, par: 34 },

  { id: "turn", license: "gold", name: ["Putar balik di jalan sempit", "Turn around in a narrow street"], goal: ["Berbalik arah: maju, mundur, maju. Lalu berhenti di kotak.", "Turn around: forwards, backwards, forwards. Then stop in the box."], tip: ["Belok kanan penuh, mundur sambil belok kiri, lalu kanan lagi.", "Full right, reverse with the wheel to the left, then right again."], start: [0, 0, 0], way: [[9, 0], [4.24, 90], [-1.65, 35], [2.6, 55], [6, 0]], steps: [box(3, 2.3, 180, true)], cones: [], solids: [wall(7, -1.75, 24, 0.3), wall(7, 5, 24, 0.3)], par: 30, above: true },
  { id: "eight", license: "gold", name: ["Angka delapan", "Figure eight"], goal: ["Putari lingkaran kanan, lalu lingkaran kiri, tanpa menyentuh kerucut.", "Drive around the right circle, then the left one, and touch no cone."], tip: ["Cari satu kecepatan, lalu tahan setirnya. Jangan banyak gas.", "Find one speed and hold the wheel. Go easy on the gas."], start: [0, 0, 0], way: eight, steps: [line("gate", 10.15, 4.5, 90, 4.4), line("gate", 5.65, 9, 180, 4.4), line("gate", 1.15, 4.5, 270, 4.4), line("gate", 10.15, -4.5, -90, 4.4), line("gate", 5.65, -9, 180, 4.4), line("gate", 1.15, -4.5, 90, 4.4), box(15.65, 0, 0)], cones: [...lane([0, 0, 0], eight, 2.1, 2.2), [5, 4.5], [5, -4.5]], solids: [], road: 4.2, par: 42, above: true },
  { id: "sheds", license: "gold", name: ["Dari garasi ke garasi", "Garage to garage"], goal: ["Mundur keluar dari garasi pertama, lalu mundur masuk ke garasi kedua.", "Reverse out of the first garage, then reverse into the second one."], tip: ["Tunggu sampai moncongmu keluar dari pintu sebelum belok penuh.", "Wait until your nose is out of the door before you turn all the way."], start: [0, 5.75, 90], way: [[-2.35, 0], [-5.34, -90], [18.8, 0], [-5.34, -90], [-3.65, 0]], steps: [line("gate", 6, 0, 0, 5), box(12, 6.4, -90, true)], cones: [[-6, -2.8], [-2, -2.8], [2, -2.8], [6, -2.8], [10, -2.8], [14, -2.8], [18, -2.8]], solids: [...shed(0, 6.8), ...shed(12, 6.8), car(4.6, 6.4, 90, 2), car(7.4, 6.4, -90, 1)], par: 36, above: true },
  { id: "exam", license: "gold", name: ["Ujian akhir", "Final exam"], goal: ["Semuanya sekaligus: zig-zag, rambu stop, rem mendadak, lampu merah, dan parkir mundur.", "All of it at once: slalom, stop sign, emergency stop, a red light and reverse parking."], tip: ["Tidak perlu terburu-buru. Satu tugas dulu, baru yang berikutnya.", "No need to rush. One task first, then the next."], start: [0, 0, 0], way: [{ to: [[8, -1.8], [14, 1.8], [20, -1.8], [26, 0], [30, 0]] }, [38, 0], [7.07, 90], [25.4, 0], [-5.34, -90], [-3.65, 0]],
    steps: [...weave(9, 3), line("stop", 32, 0), line("brake", 52, 0), line("light", 72.5, 13, 90), box(66.25, 26.25, 0, true)], cones: [...poles(9, 3), [30, -2.6], [30, 2.6], [36, -2.6], [36, 2.6], [42, -2.6], [42, 2.6], [48, -2.6], [48, 2.6], [54, -2.6], [54, 2.6], [60, -2.6], [60, 2.6], [70, 8], [75, 8], [75, 13], [75, 20], [75, 26], [75, 32]], solids: [car(66.25, 23.2, 0, 0), car(66.25, 29.3, 0, 3), car(66.25, 20.2, 0, 1), wall(63.7, 25, 0.4, 13)], par: 62 },
];
export const lesson = (id: string) => { const x = lessons.find((l) => l.id === id); if (!x) throw new Error(`Unknown lesson: ${id}`); return x; };
export const license = (id: LicenseId) => licenses.find((l) => l.id === id)!;
export const lessonsOf = (id: LicenseId) => lessons.filter((l) => l.license === id);

export type Fault = { id: FaultId; tick: number };
export type Run = { tick: number; keys: number; /** The rear axle. */ x: number; z: number; h: number; v: number; steer: number; /** Which step is next. */ step: number; faults: Fault[]; down: number[]; /** For how long it has stood where it should. */ still: number; /** The light is green, or the stop was made. */ clear: boolean; /** Past the yellow line, on the brake. */ braking: boolean; /** The brake now drives backwards. */ rev: boolean; bump: number; over: "" | "done" | "points" | "time" };
export const newRun = (x: Lesson): Run => ({ tick: 0, keys: 0, x: x.start[0], z: x.start[1], h: rad(x.start[2]), v: 0, steer: 0, step: 0, faults: [], down: [], still: 0, clear: false, braking: false, rev: false, bump: -99, over: "" });
export const middle = (r: Pose) => ({ x: r.x + Math.cos(r.h) * SCHOOL.base * 0.5, z: r.z + Math.sin(r.h) * SCHOOL.base * 0.5 });
export const lateOf = (x: Lesson, tick: number) => Math.min(30, Math.max(0, Math.floor(tick / SCHOOL.hz - x.par)));
export const pointsOf = (x: Lesson, r: Pick<Run, "faults" | "tick">) => Math.max(0, SCHOOL.points - lateOf(x, r.tick) - r.faults.reduce((n, f) => n + costs[f.id], 0));
export const starsFor = (points: number) => SCHOOL.stars.filter((s) => points >= s).length;

/** Do these two boxes touch? Each is a middle, a heading and half its length and width. */
export function touch(ax: number, az: number, ah: number, al: number, aw: number, bx: number, bz: number, bh: number, bl: number, bw: number) {
  const dx = bx - ax, dz = bz - az; if (Math.hypot(dx, dz) > Math.hypot(al, aw) + Math.hypot(bl, bw)) return false;
  for (const a of [ah, ah + Math.PI / 2, bh, bh + Math.PI / 2]) { const c = Math.cos(a), s = Math.sin(a), reach = (h: number, l: number, w: number) => Math.abs(Math.cos(h) * c + Math.sin(h) * s) * l + Math.abs(-Math.sin(h) * c + Math.cos(h) * s) * w; if (Math.abs(dx * c + dz * s) > reach(ah, al, aw) + reach(bh, bl, bw)) return false; }
  return true;
}
const L = SCHOOL.long / 2, W = SCHOOL.wide / 2, turnTo = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** How far past the line a spot is, and how far to its side. */
const past = (s: Step, x: number, z: number) => { const c = Math.cos(rad(s.h)), n = Math.sin(rad(s.h)); return { on: (x - s.at[0]) * c + (z - s.at[1]) * n, off: Math.abs(-(x - s.at[0]) * n + (z - s.at[1]) * c) }; };
export const FAST = 40 / SCHOOL.kmh, ROOM = 7.5;

/** One sixtieth of a second of driving, with nothing in the way. The taxi drives like this too. */
export function roll(r: Pick<Run, "x" | "z" | "h" | "v" | "steer" | "keys" | "rev">) {
  const gas = r.keys & GAS, brake = r.keys & BRAKE, side = (r.keys & RIGHT ? 1 : 0) - (r.keys & LEFT ? 1 : 0), dt = 1 / SCHOOL.hz, fast = Math.abs(r.v);
  // The faster it goes, the less the wheels turn.
  const most = SCHOOL.steer / (1 + (fast / 6.5) ** 2), aim = side * most, pace = (side ? 1.9 : 2.6) * dt; r.steer += Math.max(-pace, Math.min(pace, aim - r.steer));
  if (brake && !r.rev) { r.v = r.v > 0 ? Math.max(0, r.v - 10.5 * dt) : Math.min(0, r.v + 10.5 * dt); }
  else if (brake) r.v = Math.max(-SCHOOL.back, r.v - 2.6 * dt);
  else if (gas) r.v = r.v < 0 ? Math.min(0, r.v + 10.5 * dt) : Math.min(SCHOOL.top, r.v + 4.6 * (1 - 0.8 * (r.v / SCHOOL.top) ** 2) * dt);
  else r.v = r.v > 0 ? Math.max(0, r.v - (1.1 + r.v * 0.12) * dt) : Math.min(0, r.v + 2.4 * dt);
  const a = (r.v * Math.tan(r.steer) * dt) / SCHOOL.base; r.x += Math.cos(r.h + a / 2) * r.v * dt; r.z += Math.sin(r.h + a / 2) * r.v * dt; r.h += a;
}
/** One sixtieth of a second. */
export function step(x: Lesson, r: Run) {
  if (r.over) return; r.tick++; const was = { x: r.x, z: r.z, h: r.h }, before = middle(r); roll(r);
  let m = middle(r); const fault = (id: FaultId) => { r.faults.push({ id, tick: r.tick }); };
  for (const s of x.solids) if (touch(m.x, m.z, r.h, L, W, s.at[0], s.at[1], rad(s.h ?? 0), s.l / 2, s.w / 2)) { const hard = Math.abs(r.v) > 0.25 && r.tick - r.bump > 40; r.x = was.x; r.z = was.z; r.h = was.h; r.v = 0; m = before; if (hard) { r.bump = r.tick; fault("crash"); } break; }
  const c = Math.cos(r.h), n = Math.sin(r.h);
  x.cones.forEach(([cx, cz], i) => { const dx = cx - m.x, dz = cz - m.z; if (Math.abs(dx * c + dz * n) > L + 0.16 || Math.abs(-dx * n + dz * c) > W + 0.16 || r.down.includes(i)) return; r.down.push(i); r.v *= 0.85; fault("cone"); });
  const s = x.steps[r.step], next = () => { r.step++; r.still = 0; r.clear = false; r.braking = false; if (r.step >= x.steps.length) r.over = "done"; };
  if (s.kind === "gate") { const p = past(s, before.x, before.z), q = past(s, m.x, m.z); if (p.on < 0 && q.on >= 0 && q.off <= s.w / 2) next(); }
  else if (s.kind === "box") { const q = past(s, m.x, m.z), turn = Math.abs(turnTo(r.h - rad(s.h))), good = Math.abs(q.on) <= (s.l! - SCHOOL.long) / 2 + 0.15 && q.off <= (s.w - SCHOOL.wide) / 2 + 0.1 && (turn < 0.26 || (!s.nose && turn > Math.PI - 0.26)); r.still = good && Math.abs(r.v) < 0.05 ? r.still + 1 : 0; if (r.still >= 40) next(); }
  else {
    // The front of the car counts, not its middle.
    const p = past(s, before.x + Math.cos(was.h) * L, before.z + Math.sin(was.h) * L), q = past(s, m.x + c * L, m.z + n * L), here = q.off <= s.w / 2;
    if (s.kind === "brake") { if (r.braking) { if (Math.abs(r.v) < 0.05) { if (q.on > ROOM) fault("far"); next(); } } else if (p.on < 0 && q.on >= 0 && here) { if (r.v >= FAST) r.braking = true; else { fault("slow"); next(); } } }
    else { if (!r.clear && here && q.on > -4.5 && q.on < 0.45 && Math.abs(r.v) < 0.08) { r.still++; if (r.still >= (s.kind === "light" ? 90 : 35)) r.clear = true; } if (p.on < 0.45 && q.on >= 0.45 && here) { if (!r.clear) fault(s.kind === "light" ? "red" : "nostop"); next(); } }
  }
  if (!r.over && pointsOf(x, r) < SCHOOL.pass) r.over = "points"; if (!r.over && r.tick >= SCHOOL.most) r.over = "time";
}
/** Other keys from now on. Pressing the brake while the car stands still drives it backwards. */
export function press(r: Pick<Run, "keys" | "rev" | "v">, keys: number) { if (keys & BRAKE && !(r.keys & BRAKE)) r.rev = r.v < 0.12; r.keys = keys; }

/** Drives a lesson again from its keys: pairs of a tick and the keys from then on. Null when the game could not have written it. */
export function replay(x: Lesson, moves: unknown): Run | null {
  if (!Array.isArray(moves) || moves.length % 2 || moves.length > 6000) return null; const r = newRun(x); let last = 0;
  for (let i = 0; i < moves.length; i += 2) { const [tick, keys] = [moves[i], moves[i + 1]]; if (!Number.isInteger(tick) || !Number.isInteger(keys) || tick < last || tick > SCHOOL.most || keys < 0 || keys > 15) return null; last = tick; while (r.tick < tick && !r.over) step(x, r); if (r.over) return r; press(r, keys); }
  while (!r.over) step(x, r); return r;
}

/** The instructor drives: along the way, with the same keys as you. Used to show a lesson, and to prove that every lesson can be done. */
export function instructor(x: Lesson) {
  const legs = legsOf(x); let leg = 0, at = 0, wait = 0;
  return (r: Run): number => {
    const { back, poses } = legs[leg], end = poses[poses.length - 1], s = x.steps[r.step]; while (at < poses.length - 1 && Math.hypot(poses[at + 1].x - r.x, poses[at + 1].z - r.z) <= Math.hypot(poses[at].x - r.x, poses[at].z - r.z)) at++;
    let left = (poses.length - 1 - at) * 0.1; const last = leg === legs.length - 1;
    // Where the wheels have to point to be on the way a moment from now.
    const see = Math.min(poses.length - 1, at + Math.round(back ? 9 : 8 + Math.abs(r.v) * 2.2)), t = poses[see], far = see === poses.length - 1 ? 0.6 : 0, side = back ? -1 : 1, tx = t.x + Math.cos(t.h) * far * side - r.x, tz = t.z + Math.sin(t.h) * far * side - r.z, d = Math.max(0.4, Math.hypot(tx, tz)), off = -tx * Math.sin(r.h) + tz * Math.cos(r.h), want = Math.max(-SCHOOL.steer, Math.min(SCHOOL.steer, Math.atan((2 * SCHOOL.base * off) / (d * d))));
    const keys = want - r.steer > 0.035 ? RIGHT : want - r.steer < -0.035 ? LEFT : 0;
    if (!back && s && (s.kind === "stop" || s.kind === "light") && !r.clear) { const m = middle(r), q = past(s, m.x + Math.cos(r.h) * L, m.z + Math.sin(r.h) * L); if (q.off < 3 && q.on > -30) left = Math.min(left, Math.max(0, -q.on - 0.7)); }
    if (r.braking) return keys | BRAKE; if (left < 0.12 && Math.abs(r.v) < 0.05) { if (last || left < 0.12 && s && (s.kind === "stop" || s.kind === "light") && !r.clear) return keys; if (++wait < 14) return 0; wait = 0; leg++; at = 0; return 0; }
    let curve = 0; for (let i = at; i < Math.min(poses.length - 1, at + 45); i++) curve = Math.max(curve, Math.abs(turnTo(poses[i + 1].h - poses[i].h)) / 0.1);
    const rush = s?.kind === "brake" && !back, goal = Math.min(rush ? SCHOOL.top : back ? 1.7 : 5.2, curve > 0.05 && !rush ? Math.max(2, 1.3 / Math.sqrt(curve) + (curve < 0.3 ? 1.2 : 0.4)) : 99, Math.sqrt(2 * (back ? 2 : 4.2) * Math.max(0, left - 0.04)) + 0.12), v = Math.abs(r.v);
    if (back) return keys | (r.v > 0.05 ? BRAKE : v < goal && left > 0.05 ? (r.keys & BRAKE && !r.rev ? 0 : BRAKE) : v > goal + 0.25 || left < 0.08 ? GAS : 0);
    return keys | (left < 0.06 || v > goal + 0.35 ? (v > 0 ? BRAKE : 0) : v < goal ? GAS : 0);
  };
}
export function showRun(x: Lesson) { const r = newRun(x), drive = instructor(x), moves: number[] = []; while (!r.over) { const k = drive(r); if (k !== r.keys) { moves.push(r.tick, k); press(r, k); } step(x, r); } return { run: r, moves }; }

/** `n` counts finished lessons, `best` holds the most points per lesson. */
export type School = { n: number; day: string; used: number; best: Record<string, number> };
export const NO_SCHOOL: School = { n: 0, day: "", used: 0, best: {} };
export type SchoolResult = { lesson: string; points: number; stars: number; /** New stars since last time. */ more: number; record: boolean; faults: Fault[]; late: number; time: number; paid: boolean; /** The license that was earned with this lesson. */ license?: LicenseId };
type Has = Pick<State, "school">;
export const lessonStars = (s: Has, id: string) => starsFor(s.school.best[id] ?? 0);
export const hasLicense = (s: Has, id: LicenseId) => lessonsOf(id).every((l) => lessonStars(s, l.id));
export const licensesOf = (s: Has) => licenses.filter((l) => hasLicense(s, l.id)).length;
/** Why this license is still closed: a level, or the license before it. */
export function closed(s: Has & Pick<State, "level">, id: LicenseId): { level: number } | { needs: License } | null { const i = licenses.findIndex((l) => l.id === id), l = licenses[i]; return s.level < l.level ? { level: l.level } : i && !hasLicense(s, licenses[i - 1].id) ? { needs: licenses[i - 1] } : null; }
export const lessonsLeft = (s: Has, day: string) => (s.school.day === day ? Math.max(0, SCHOOL.perDay - s.school.used) : SCHOOL.perDay);
export const lessonCoins = (level: number, stars: number) => Math.round((SCHOOL.coins + level * SCHOOL.perLevel) * (stars === 3 ? 1.5 : 1));
/** The first open lesson that was never passed, or else the one with the fewest stars. */
export const nextLesson = (s: Has & Pick<State, "level">) => { const open = lessons.filter((l) => !closed(s, l.license)); return open.find((l) => !lessonStars(s, l.id)) ?? open.find((l) => lessonStars(s, l.id) < 3) ?? null; };
/** Whether the map shows a dot: a lesson you may take and never passed. */
export const schoolCalls = (s: Has & Pick<State, "level">) => s.level >= SCHOOL.level && lessons.some((l) => !closed(s, l.license) && !lessonStars(s, l.id));

export const isSchool = (x: unknown): x is School => { const s = x as School, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0; return !!s && typeof s === "object" && whole(s.n) && whole(s.used) && s.used <= SCHOOL.perDay && typeof s.day === "string" && !!s.best && typeof s.best === "object" && !Array.isArray(s.best) && Object.entries(s.best).every(([id, p]) => lessons.some((l) => l.id === id) && whole(p) && p >= SCHOOL.pass && p <= SCHOOL.points); };
