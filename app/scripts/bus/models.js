// The twenty coach bodies as numbers, in metres of the game: shorter than a real one and round all over, but the heights, the floors, the glass and the axles stay as they are on the real thing.
// `glass` is the front: "single", "double" (two windshields with a strip in between) or "deck" (two floors). `rows` are the windows on the side. `sash` is the band behind the first window, `face` the shape of the lamps.
export const bodies = {
  sr3hd: { long: 4.0, high: 2.02, axles: 2, glass: "single", rows: "one", rake: 0.2, bow: 0.12, round: 0.2, sash: "slant", face: "swept", belt: 0.5 },
  panhd: { long: 4.0, high: 2.04, axles: 2, glass: "single", rows: "wide", rake: 0.24, bow: 0.14, round: 0.22, sash: "none", face: "swept", belt: 0.42 },
  jb5mhd: { long: 4.02, high: 2.1, axles: 2, glass: "single", rows: "one", rake: 0.26, bow: 0.16, round: 0.24, sash: "curve", face: "slim", belt: 0.52 },
  avanteh8: { long: 4.14, high: 2.24, axles: 2, glass: "single", rows: "one", rake: 0.22, bow: 0.18, round: 0.26, sash: "arch", face: "triple", belt: 0.54 },
  jb5shd: { long: 4.16, high: 2.28, axles: 2, glass: "single", rows: "one", rake: 0.3, bow: 0.16, round: 0.24, sash: "curve", face: "slim", belt: 0.55 },
  jb5shddg: { long: 4.16, high: 2.3, axles: 2, glass: "double", rows: "one", rake: 0.26, bow: 0.16, round: 0.24, sash: "curve", face: "slim", belt: 0.55 },
  sr3xhd: { long: 4.18, high: 2.34, axles: 2, glass: "double", rows: "one", rake: 0.2, bow: 0.12, round: 0.2, sash: "slant", face: "swept", belt: 0.56 },
  panxhd: { long: 4.18, high: 2.36, axles: 2, glass: "double", rows: "wide", rake: 0.24, bow: 0.14, round: 0.22, sash: "none", face: "swept", belt: 0.46 },
  avanteh9: { long: 4.2, high: 2.36, axles: 2, glass: "double", rows: "one", rake: 0.28, bow: 0.2, round: 0.28, sash: "arch", face: "bars", belt: 0.55 },
  jb3uhd: { long: 4.5, high: 2.5, axles: 3, glass: "double", rows: "high", rake: 0.24, bow: 0.14, round: 0.22, sash: "curve", face: "wide", belt: 0.6 },
  avanted1: { long: 4.5, high: 2.54, axles: 3, glass: "double", rows: "high", rake: 0.3, bow: 0.2, round: 0.28, sash: "arch", face: "triple", belt: 0.6 },
  unicoach: { long: 4.16, high: 2.28, axles: 2, glass: "single", rows: "pods", rake: 0.14, bow: 0.1, round: 0.16, sash: "none", face: "round", belt: 0.4 },
  sr3suites: { long: 4.18, high: 2.34, axles: 2, glass: "double", rows: "pods", rake: 0.2, bow: 0.12, round: 0.2, sash: "slant", face: "swept", belt: 0.4 },
  suitescombi: { long: 4.2, high: 2.36, axles: 2, glass: "double", rows: "combi", rake: 0.2, bow: 0.12, round: 0.2, sash: "slant", face: "swept", belt: 0.4 },
  dreamcoach: { long: 4.18, high: 2.32, axles: 2, glass: "single", rows: "pods", rake: 0.3, bow: 0.16, round: 0.24, sash: "curve", face: "slim", belt: 0.4 },
  dcxl: { long: 4.3, high: 2.42, axles: 2, glass: "double", rows: "pods", rake: 0.28, bow: 0.18, round: 0.26, sash: "curve", face: "bars", belt: 0.4 },
  r25dd: { long: 4.52, high: 2.76, axles: 3, glass: "deck", rows: "deck", rake: 0.14, bow: 0.12, round: 0.18, sash: "none", face: "hexa", belt: 0.6 },
  sr3dd: { long: 4.54, high: 2.8, axles: 3, glass: "deck", rows: "deck", rake: 0.18, bow: 0.14, round: 0.2, sash: "slant", face: "swept", belt: 0.6 },
  avanted2: { long: 4.54, high: 2.82, axles: 3, glass: "deck", rows: "deck", rake: 0.24, bow: 0.22, round: 0.28, sash: "arch", face: "triple", belt: 0.6 },
  jb5sdd: { long: 4.56, high: 2.84, axles: 3, glass: "deck", rows: "deck", rake: 0.28, bow: 0.18, round: 0.24, sash: "curve", face: "slim", belt: 0.6 },
};
/** The chassis that run on electricity: a closed nose with a line of light, a charging flap, and batteries on the roof. */
export const electric = ["d9", "eo500", "bzr", "bzr6", "lce"];
/** The liveries, in the order of the sheets. `front`, `back` and `roof` are what the pattern on the side runs into. */
export const liveries = {
  parahyangan: { front: "#f8fafc", back: "#12468f", roof: "#f8fafc", ink: "#12468f", text: "#ffffff", edge: "#12468f" },
  senja: { front: "#ffb02e", back: "#6d2a94", roof: "#f0593e", ink: "#ffffff", text: "#ffffff", edge: "#6d2a94" },
  mega: { front: "#14305e", back: "#14305e", roof: "#10264b", ink: "#f2c14e", text: "#ffffff", edge: "#0a1a38" },
  elang: { front: "#17191d", back: "#17191d", roof: "#17191d", ink: "#e9b949", text: "#ffe9b0", edge: "#17191d" },
  kawung: { front: "#8c1d2c", back: "#6b1220", roof: "#8c1d2c", ink: "#f1cf7a", text: "#fff3cf", edge: "#5a0d19" },
  pantura: { front: "#f7fbf8", back: "#0c6b46", roof: "#f7fbf8", ink: "#0c6b46", text: "#ffffff", edge: "#0c6b46" },
};
