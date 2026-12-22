import { run } from "./src/town.js";
import { places, jobs } from "./src/stories.js";
const ctx = new Proxy({}, { get: () => () => ctx, set: () => true });
global.document = { createElement: () => ({ getContext: () => ctx }) };
Object.assign(global, {
  innerWidth: 500,
  innerHeight: 800,
  devicePixelRatio: 1,
  addEventListener() {},
  requestAnimationFrame: (f) => (global.frame = f),
});
for (let id = -1; id < 8; id++) {
  run(
    document.createElement(),
    {
      current: {
        nodes: jobs[id]?.nodes || places,
        id,
        job: jobs[id],
        open: [0],
        done: [],
        data: { hero: 1, world: {} },
        update() {},
      },
    },
    {},
  );
  frame(20);
}
