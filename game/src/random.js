/* random.js — one tiny seeded random number generator.
   The game uses it for spawns and scenery, so a screenshot run with a
   fixed seed always shows the same farm. Nothing here reads the clock. */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* A small helper the spawner and scenery share: pick one item from a list. */
function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}

/* Roll a value between min and max, inclusive of min, exclusive of max. */
function rangeRandom(random, min, max) {
  return min + random() * (max - min);
}
