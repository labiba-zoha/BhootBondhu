import { creatures, seeded } from "./quests.js";
export const size = 840;
export const zones = [
  ["Banyan Grove", 1, "#18504f", "#429572"],
  ["Infinity House", 7, "#382348", "#874969"],
  ["Old Courtyard", 2, "#65405c", "#d07c89"],
  ["Shapla Pond", 0, "#184563", "#388ba2"],
  ["Firefly Camp", 6, "#314863", "#63826e"],
  ["Lantern Lane", 4, "#624254", "#d57854"],
  ["Firefly Marsh", 3, "#183659", "#398692"],
  ["Moon Gate", 8, "#33275f", "#8756a8"],
  ["Ancient Shrine", 5, "#473452", "#b88c56"],
];
export function center(id) {
  let n = zones.findIndex((z) => z[1] === id);
  return [((n % 3) + 0.5) * size, (Math.floor(n / 3) + 0.5) * size];
}
export const start = {
  coins: 0,
  found: [],
  lost: [],
  loot: [],
  seen: [6],
  floor: 0,
  boots: 0,
  ward: 0,
  tent: 0,
  x: 1260,
  y: 1340,
};
export function migrate(v) {
  if (!v) return v;
  return {
    ...v,
    world: {
      ...start,
      found: Array.from({ length: Math.min(6, v.stage) }, (_, i) => i),
      ...v.world,
    },
  };
}
export const names = [
  "Tamarind",
  "Rain",
  "Shiulī",
  "Jackfruit",
  "Lantern",
  "Salt",
  "Kadam",
  "Dew",
  "Ash",
];
export const echoes = [],
  treasure = [];
const random = seeded(956);
zones.forEach(([place, id], n) => {
  const [x, y] = center(id);
  for (let j = 0; j < 3; j++) {
    const angle = j * 2.094 + n;
    echoes.push({
      x: x + Math.cos(angle) * 300,
      y: y + Math.sin(angle) * 300,
      name: names[n] + " " + ["Kit", "Wisp", "Owl"][j],
      id: echoes.length,
      place,
    });
  }
  for (let j = 0; j < 12; j++)
    treasure.push({
      x: x + random() * 700 - 350,
      y: y + random() * 700 - 350,
      id: treasure.length,
    });
});
export const here = (x, y) =>
  zones[Math.floor(y / size) * 3 + Math.floor(x / size)];
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const landmarks = zones.map(([name, id]) => {
  let [x, y] = center(id);
  return { name, id, x, y };
});
export function nearest(p, w) {
  return [
    ...landmarks,
    ...echoes
      .filter((a) => !w.lost.includes(a.id))
      .map((a) => ({ ...a, wild: true })),
  ]
    .filter((a) => dist(p, a) < 96)
    .sort((a, b) => dist(p, a) - dist(p, b))[0];
}
export function maze(floor) {
  const rand = seeded(1003 + floor * 313),
    n = 9 + 2 * Math.min(3, Math.floor(floor / 3)),
    cells = Array(n * n).fill(false),
    stack = [n + 1],
    steps = [1, -1, n, -n];
  cells[n + 1] = true;
  while (stack.length) {
    let i = stack.at(-1),
      options = steps.filter((d) => {
        let k = i + d * 2;
        return (
          k > n &&
          k < n * (n - 1) &&
          Math.abs((k % n) - (i % n)) <= 2 &&
          k % n > 0 &&
          k % n < n - 1 &&
          !cells[k]
        );
      });
    if (!options.length) {
      stack.pop();
      continue;
    }
    let d = options[Math.floor(rand() * options.length)];
    cells[i + d] = cells[i + 2 * d] = true;
    stack.push(i + 2 * d);
  }
  let path = cells.flatMap((a, k) => (a && k !== n + 1 ? [k] : []));
  for (let k = path.length - 1; k > 0; k--) {
    let j = Math.floor(rand() * (k + 1));
    [path[k], path[j]] = [path[j], path[k]];
  }
  return {
    cells,
    n,
    exit: path[0],
    keys: path.slice(1, 3 + Math.min(3, Math.floor(floor / 4))),
    monster: path.at(-1),
  };
}
export function chase(m, a, b) {
  let queue = [b],
    prev = { [b]: b };
  for (let i = 0; i < queue.length; i++) {
    const k = queue[i];
    if (k === a) return prev[k];
    for (let d of [1, -1, m.n, -m.n])
      if (m.cells[k + d] && prev[k + d] === undefined) {
        queue.push(k + d);
        prev[k + d] = k;
      }
  }
  return a;
}

// The world stores local encounter IDs. Rooms and companions use a shared index.
export const roster = [
  ...creatures,
  ...echoes.map((e) => ({ ...e, bn: e.place })),
];
export function rescued(w) {
  return [...w.found, ...w.lost.map((id) => id + 6)];
}
