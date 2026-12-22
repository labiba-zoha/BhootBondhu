import { maze, chase, migrate, echoes, treasure } from "./src/realm.js";
import assert from "node:assert/strict";
for (let i = 1; i <= 1000; i++) {
  let m = maze(i),
    start = m.n + 1;
  for (const dest of [...m.keys, m.exit, m.monster])
    assert.notEqual(chase(m, start, dest), start);
}
assert.deepEqual(migrate({ stage: 3 }).world.found, [0, 1, 2]);
assert.equal(echoes.length, 27);
assert.equal(treasure.length, 108);
console.log("1000 floors connected, migration and collectible counts passed");
import { rescued, roster } from "./src/realm.js";
assert.deepEqual(rescued({ found: [5], lost: [0, 26] }), [5, 6, 32]);
assert.equal(roster[32].name, "Ash Owl");
assert.equal(
  new Set(
    rescued({
      found: [0, 1, 2, 3, 4, 5],
      lost: Array.from({ length: 27 }, (_, i) => i),
    }),
  ).size,
  33,
);
import { wall, obstacles, tokens, chapters, gate } from "./src/lore.js";
for (let i = 0; i < chapters.length; i++) {
  for (let unlocked of [false, true]) {
    let seen = new Set([27]);
    for (let k of seen)
      for (let d of [-9, -1, 1, 9]) {
        let j = k + d;
        if (
          j >= 0 &&
          j < 63 &&
          Math.abs((j % 9) - (k % 9)) <= 1 &&
          !obstacles[i].includes(j) &&
          (!wall.includes(j) || (j === 31 && unlocked))
        )
          seen.add(j);
      }
    for (let j of tokens[i].slice(0, unlocked ? 3 : 2))
      assert.ok(seen.has(j), "level " + i + " token " + j);
    assert.equal(seen.has(35), unlocked);
  }
}
let full = {
  stage: 7,
  rooms: { 0: { bond: 50 } },
  world: {
    found: [0, 1, 2, 3, 4, 5],
    lost: Array.from({ length: 14 }, (_, i) => i),
    floor: 5,
    endings: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2 },
  },
};
for (let i = 0; i < 8; i++) {
  assert.equal(gate(full, i), "");
  assert.ok(gate(migrate({ stage: 0 }), i));
}
console.log("All 8 realms, 24 tokens and gates checked.");
import { jobs, ready, games, places } from "./src/stories.js";
for (const { nodes, site } of jobs) {
  assert(places[site]);
  function visit(done) {
    if (done.length === nodes.length) return;
    const available = ready(nodes, done);
    assert(available.length);
    for (const k of available) {
      const game = nodes[k][6];
      if (game && !["vows", "trial", "search", "dive", "rock"].includes(game)) {
        let [, labels, sequence] = games[game];
        assert(sequence.every((i) => labels[i]));
      }
      visit([...done, k]);
    }
  }
  visit([]);
}
console.log(
  "All job paths reachable",
  jobs.reduce((n, j) => n + j.nodes.length, 0),
  "objectives",
);
