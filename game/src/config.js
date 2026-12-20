// Aurora Post — world data: the Ice Isles chain, mail drops, star charts, runway.
// Coordinates are metres: x east, z north, y altitude above the frozen sea.

export const WORLD = {
  seaLevel: 0,
  ceiling: 900,
  stallSpeed: 54, // knots
  cruiseSpeed: 118,
  maxSpeed: 196,
  dropRadius: 150,
  dropMaxAlt: 260,
  chartRadius: 95,
  missionSeconds: 420,
};

// Snow islands with a lit village each. peak = summit height, seed drives the
// deterministic scatter of houses, pines and ice.
export const ISLANDS = [
  { name: 'Havenholm', x: 0, z: 0, r: 620, peak: 90, seed: 11, village: 26 },
  { name: 'Brinewick', x: -520, z: 1500, r: 520, peak: 110, seed: 23, village: 20 },
  { name: 'Gullspire', x: 640, z: 2650, r: 470, peak: 140, seed: 37, village: 14 },
  { name: 'Ternfall', x: -380, z: 3900, r: 560, peak: 120, seed: 41, village: 22 },
  { name: 'Aurora Cay', x: 520, z: 5150, r: 500, peak: 130, seed: 53, village: 18 },
  { name: 'Lastlight', x: 0, z: 6600, r: 700, peak: 78, seed: 67, village: 30 },
];

// Five timed mail drops, one glowing ring per village, in route order.
export const DROPS = [
  { island: 'Brinewick', x: -520, z: 1500, par: 55 },
  { island: 'Gullspire', x: 640, z: 2650, par: 60 },
  { island: 'Ternfall', x: -380, z: 3900, par: 60 },
  { island: 'Aurora Cay', x: 520, z: 5150, par: 60 },
  { island: 'Lastlight', x: 0, z: 6600, par: 65 },
];

// Optional star charts floating off the direct line: worth points and fuel.
export const CHARTS = [
  { x: -180, y: 300, z: 820 },
  { x: 260, y: 380, z: 2050 },
  { x: -40, y: 330, z: 3280 },
  { x: 180, y: 420, z: 4520 },
  { x: -260, y: 350, z: 5850 },
  { x: 300, y: 300, z: 7050 },
];

// Lighthouses guarding the channel between islands.
export const LIGHTHOUSES = [
  { x: -880, z: 760 },
  { x: 980, z: 1980 },
  { x: -820, z: 3300 },
  { x: 900, z: 4550 },
  { x: -700, z: 5900 },
];

// Ice runway on Lastlight, heading north (000). Threshold at z, far end z+len.
export const RUNWAY = { x: 0, z: 6920, len: 760, halfWidth: 34, heading: 0 };

// Deterministic hash scatter so every visit sees the same isles.
export function scatter(seed, i) {
  let h = (seed * 374761393 + i * 668265263) >>> 0;
  h = (h ^ (h >> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

export function islandHeight(x, z) {
  let best = 0;
  for (const isl of ISLANDS) {
    const d = Math.hypot(x - isl.x, z - isl.z) / isl.r;
    if (d < 1) best = Math.max(best, isl.peak * Math.pow(1 - d * d, 1.35));
  }
  return best;
}
