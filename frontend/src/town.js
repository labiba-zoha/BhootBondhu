import { seeded, ellipse, poly, line } from "./quests.js";
import { draw } from "./art.js";
const ink = "#1b1837";
function shapes(c) {
  const e = (...a) => ellipse(c, ...a),
    l = (...a) => line(c, ...a),
    p = (...a) => poly(c, ...a);
  function r(x, y, w, h, d, col) {
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(x, y, w, h, d);
    c.fill();
  }
  function light(x, y, size, color) {
    let g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    e(x, y, size, size, g);
  }
  function lantern(x, y) {
    l(
      [
        [x, y - 37],
        [x, y + 24],
      ],
      "#ffc881",
      3,
    );
    light(x, y, 57, "#ff902c99");
    r(x - 9, y - 17, 18, 34, 3, ink);
    e(x, y, 13, 15, "#ff7149");
    e(x, y, 7, 14, "#ffbf61");
    e(x - 2, y - 3, 4, 7, "#fff5aa");
  }
  return { e, p, r, l, light, lantern };
}
function paint(nodes, W, H, id, color) {
  let map = document.createElement("canvas");
  map.width = W;
  map.height = H;
  let c = map.getContext("2d"),
    { e, p, l, r, light, lantern } = shapes(c),
    rnd = seeded(597 + id);
  c.fillStyle = color;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < (W * H) / 8000; i++)
    e(
      rnd() * W,
      rnd() * H,
      40 + rnd() * 140,
      40 + rnd() * 90,
      rnd() < 0.5 ? "#b599ed0e" : "#11133424",
    );
  for (let i = 0; i < (W * H) / 550; i++) {
    let x = rnd() * W,
      y = rnd() * H;
    l(
      [
        [x - 3, y - 5],
        [x, y],
        [x + 4, y - 6],
      ],
      "#aec3ea26",
      2,
    );
    if (i % 9 === 0)
      e(x, y - 3, 3, 2, ["#fdadc0", "#a67dca", "#ffdc8b"][(i % 4) % 3]);
  }
  let paths = nodes.map(([, x, y], i) => {
    let a = nodes
      .slice(0, i)
      .sort(
        (a, b) =>
          Math.hypot(x - a[1], y - a[2]) - Math.hypot(x - b[1], y - b[2]),
      )[0];
    return [
      [x, y],
      [x, a?.[2] ?? H / 2],
      [a?.[1] ?? W / 2, a?.[2] ?? H / 2],
    ];
  });
  if (id < 0)
    paths.push(
      [
        [555, 535],
        [555, 1250],
        [700, 1250],
        [700, 1950],
        [1600, 1950],
      ],
      [
        [1600, 470],
        [2020, 470],
        [2020, 1740],
        [2580, 1740],
        [2580, 1880],
      ],
      [
        [2610, 1260],
        [2610, 640],
      ],
    );
  c.lineJoin = "round";
  for (let [width, col] of [
    [119, "#181a393d"],
    [104, "#ffc68635"],
    [96, "#655471"],
    [85, "#85708a"],
  ])
    for (let path of paths) l(path, col, width);
  for (let path of paths)
    for (let j = 0; j < path.length - 1; j++) {
      let [x, y] = path[j],
        [u, v] = path[j + 1],
        n = Math.hypot(u - x, v - y) / 16;
      for (let k = 0; k < n; k++)
        r(
          x + ((u - x) * k) / n + rnd() * 65 - 35,
          y + ((v - y) * k) / n + rnd() * 65 - 35,
          12 + rnd() * 18,
          8,
          4,
          "#ffe2d332",
        );
    }
  for (let i = 0; i < (W * H) / 9100; i++) {
    let x = rnd() * W,
      y = rnd() * H;
    if (
      nodes.some(
        ([, u, v]) => Math.abs(x - u) < 163 && Math.abs(y - v + 60) < 203,
      ) ||
      paths.some((path) =>
        path
          .slice(1)
          .some(
            ([u, v], j) =>
              Math.abs(x - u) + Math.abs(x - path[j][0]) <
                Math.abs(u - path[j][0]) + 170 &&
              Math.abs(y - v) + Math.abs(y - path[j][1]) <
                Math.abs(v - path[j][1]) + 190,
          ),
      )
    )
      continue;
    e(x, y, 47, 16, "#120f314a");
    r(x - 9, y - 53, 18, 55, 6, "#35233d");
    let t = Math.floor(rnd() * 3);
    for (let [u, v, s] of [
      [0, -48, 46],
      [-23, -49, 29],
      [20, -55, 31],
      [0, -76, 32],
    ]) {
      e(x + u, y + v, s, s, ["#153447", "#342751", "#1d3949"][t]);
      e(x + u, y + v - 6, s - 3, s - 6, ["#23605e", "#6a447f", "#285978"][t]);
      e(
        x + u - 6,
        y + v - 15,
        s * 0.61,
        s * 0.48,
        ["#388377", "#92568f", "#417496"][t],
      );
    }
    for (let j = 0; j < 5; j++)
      e(x + rnd() * 62 - 31, y - rnd() * 47 - 48, 3, 3, "#ffafab");
    if (i % 6 === 0) lantern(x + 30, y - 33);
  }
  nodes.forEach(([, x, y, type], i) => {
    if (typeof type === "number") return;
    c.save();
    c.translate(x, y - 54);
    light(0, 0, 209, "#ffa46d44");
    if (type === "water" || type === "garden") {
      let wet = type === "water";
      for (let [s, col] of [
        [157, "#171a3e"],
        [151, wet ? "#68bbca" : "#68a896"],
        [145, wet ? "#246389" : "#264e55"],
      ])
        e(0, -51, s, s * 0.51, col);
      for (let k = 0; k < 33; k++) {
        let u = rnd() * 224 - 112,
          v = rnd() * 78 - 89;
        if (wet)
          l(
            [
              [u, v],
              [u + 18, v],
            ],
            "#ace4f494",
            2,
          );
        if (!wet || k % 4 === 0) {
          e(u, v, 14, 7, "#4c9482");
          for (let j = -1; j <= 1; j++)
            e(u + j * 4, v - 6, 4, 6 + j, "#ffaac6");
          e(u, v - 4, 3, 3, "#ffdc8d");
        }
      }
      for (let j = 0; j < 6; j++)
        r(-39, -49 + j * 12, 78, 11, 3, j % 2 ? "#ab7164" : "#d8946b");
    } else {
      let tower = type === "tower",
        wide = type === "palace" || type === "stage",
        roof =
          type === "home"
            ? "#bc5273"
            : type === "clinic"
              ? "#338c91"
              : type === "market"
                ? "#cf634e"
                : "#6353a3";
      e(0, -7, 132, 35, "#17153077");
      for (let k = 0; k < (tower ? 2 : 1); k++) {
        c.save();
        c.translate(0, -98 * k);
        c.scale(k ? 0.72 : wide ? 1.2 : 1, 1);
        r(-91, -115, 182, 118, 10, ink);
        r(-84, -110, 168, 103, 8, "#bc7569");
        for (let j = -1; j <= 1; j++) {
          let u = j * 56;
          r(u - 22, -80, 44, j ? 56 : 80, 22, ink);
          r(u - 16, -74, 32, j ? 42 : 73, 16, j ? "#ffca79" : "#482743");
          if (j) {
            light(u, -52, 60, "#ffae5455");
            l(
              [
                [u, -74],
                [u, -29],
              ],
              "#9b5253",
              4,
            );
            l(
              [
                [u - 17, -51],
                [u + 17, -51],
              ],
              "#9b5253",
              4,
            );
          }
        }
        for (let [v, col] of [
          [9, ink],
          [3, "#ffb675"],
          [0, roof],
        ])
          p(
            [
              [-119, -97 + v],
              [-76, -134 + v],
              [0, -162 + v],
              [76, -134 + v],
              [119, -97 + v],
              [0, -90 + v],
            ],
            col,
          );
        for (let j = -4; j <= 4; j++)
          l(
            [
              [j * 14, -153 + Math.abs(j) * 6],
              [j * 23, -103],
            ],
            "#ffcdae43",
            4,
          );
        e(0, -163, 7, 9, "#ffcc7c");
        if (!k) {
          e(0, -118, 23, 23, ink);
          c.fillStyle = "#ffda91";
          c.font = "bold 25px sans-serif";
          c.textAlign = "center";
          c.fillText(
            {
              home: "♥",
              guild: "☾",
              market: "✿",
              clinic: "✚",
              tower: "◷",
              stage: "♫",
              palace: "♛",
            }[type],
            0,
            -110,
          );
        }
        c.restore();
      }
    }
    for (let j of [-1, 1]) {
      r(j * 98 - 4, -93, 8, 103, 4, ink);
      lantern(j * 98, -61);
    }
    c.restore();
  });
  return map;
}
export function run(canvas, ref, route) {
  const { id, nodes, job } = ref.current,
    W = job ? 1600 : 3200,
    H = job ? 1200 : 2450;
  const ground = paint(nodes, W, H, id, job?.hue || "#214855"),
    c = canvas.getContext("2d"),
    brush = draw(c),
    { r, e, light } = shapes(c);
  let x = W / 2,
    y = job ? 700 : 1360,
    px = x - 66,
    py = y + 15,
    goal = null,
    s = 1,
    a = 0,
    b = 0,
    keys = {},
    last = 0,
    frame,
    near = -1;
  function aim(i) {
    goal = { x: nodes[i][1], y: nodes[i][2] + 55, i };
  }
  route.current = aim;
  const dist = (u, v) => Math.hypot(u - x, v - y);
  function order() {
    return [...new Set([...ref.current.open, ...nodes.map((_, i) => i)])];
  }
  function tap(ev) {
    let u = ev.clientX / s + a,
      v = ev.clientY / s + b;
    let i = order().find(
      (i) =>
        Math.abs(nodes[i][1] - u) < 78 &&
        v > nodes[i][2] - (typeof nodes[i][3] === "string" ? 195 : 133) &&
        v < nodes[i][2] + 30,
    );
    if (i != null) aim(i);
    else
      goal = {
        x: Math.max(35, Math.min(W - 35, u)),
        y: Math.max(35, Math.min(H - 35, v)),
      };
  }
  function down(ev) {
    if (ref.current.modal) return;
    let k = ev.key.toLowerCase();
    if ((k === "e" || k === " ") && near >= 0 && !ev.repeat) {
      ev.preventDefault();
      goal = null;
      ref.current.talk(near);
    }
    keys[k] = 1;
  }
  function up(ev) {
    delete keys[ev.key.toLowerCase()];
  }
  function reset() {
    keys = {};
  }
  function label(name, u, v, col) {
    c.font = "600 17px Fredoka, sans-serif";
    c.textAlign = "center";
    let w = c.measureText(name).width + 24;
    r(u - w / 2, v - 21, w, 30, 13, "#171530ef");
    c.fillStyle = col;
    c.fillText(name, u, v);
  }
  function tick(ms) {
    frame = requestAnimationFrame(tick);
    let t = ms / 1000,
      dt = Math.min(0.15, t - last);
    last = t;
    let { modal, open, done, data, baby, update } = ref.current;
    if (modal) {
      reset();
      goal = null;
      return;
    }
    let dx = (keys.d || keys.arrowright || 0) - (keys.a || keys.arrowleft || 0),
      dy = (keys.s || keys.arrowdown || 0) - (keys.w || keys.arrowup || 0);
    if (dx || dy) goal = null;
    if (goal) {
      dx = goal.x - x;
      dy = goal.y - y;
    }
    let length = Math.hypot(dx, dy),
      speed = Math.min(goal ? length : Infinity, dt * (goal ? 390 : 310));
    if (length) {
      x = Math.max(30, Math.min(W - 30, x + (dx / length) * speed));
      y = Math.max(30, Math.min(H - 30, y + (dy / length) * speed));
    }
    if (goal && length <= speed + 1) {
      let i = goal.i;
      goal = null;
      if (i != null) ref.current.talk(i);
    }
    let list = order(),
      next = list.find((i) => dist(nodes[i][1], nodes[i][2]) < 122) ?? -1;
    if (next !== near) {
      near = next;
      update(near);
    }
    let w = innerWidth,
      h = innerHeight,
      d = Math.min(2, devicePixelRatio);
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    s = Math.max(0.57, Math.min(1.22, w / 720, h / 620));
    a = x - w / 2 / s;
    b = y - (h * 0.54) / s;
    c.setTransform(d * s, 0, 0, d * s, -a * d * s, -b * d * s);
    c.fillStyle = "#141329";
    c.fillRect(a, b, w / s, h / s);
    c.drawImage(ground, 0, 0);
    for (let i = 0; i < 70; i++) {
      let u = Math.floor(a / 1300) * 1300 + ((i * 157) % 1300),
        v = Math.floor(b / 1000) * 1000 + ((i * 83) % 1000);
      if (u < a) u += 1300;
      if (v < b) v += 1000;
      u += 12 * Math.sin(t + i);
      v += 18 * Math.cos(i + t * 0.7);
      light(u, v, 12, "#ffda737d");
      e(u, v, 1.9, 1.9, "#fff5a2");
    }
    if (goal) {
      e(goal.x, goal.y, 18, 8, "#ffcc80");
      e(goal.x, goal.y, 12, 5, ink);
    }
    let seen = new Set();
    for (let i of list) {
      let [name, u, v, type, n] = nodes[i];
      if (seen.has(name)) continue;
      seen.add(name);
      const active = open.includes(i),
        person = !job || typeof type === "number";
      e(u, v, 43, 12, active ? "#ffcd866e" : "#100f3059");
      if (person)
        brush.ghost(u + Math.cos(i + t) * 7, v - 44, 0.79, job ? type : n, t);
      else {
        light(u, v - 21, 45, "#ffcc689e");
        e(u, v - 21, 8, 8, "#fff8ac");
      }
      label(
        (active ? "✦ " : done.includes(i) ? "✓ " : "") + name,
        u,
        v - (person ? 111 : 61),
        active ? "#ffe693" : "#fff2e1",
      );
    }
    const form = data.world.form;
    e(x, y, 37, 11, "#110e305e");
    if (form >= 0 && form != null)
      brush.ghost(x, y - 45, 0.86, form, t, data.rooms?.[form]?.outfit);
    else brush.kid(x, y, 0.76, data.hero, t, length > 0);
    if (
      baby ||
      (id === 7 && done.includes(3)) ||
      (id === 3 && done.includes(3))
    ) {
      px += (x - 72 - px) * dt * 4;
      py += (y + 16 - py) * dt * 4;
      let stage = baby
        ? Math.min(3, Math.floor((data.world.care || 0) / 4))
        : 0;
      brush.ghost(
        px,
        py - 27,
        0.49 + stage * 0.06,
        id === 7 ? 8 : 9,
        t,
        stage + 1,
      );
    }
    let gx = goal?.x ?? nodes[open[0]]?.[1],
      gy = goal?.y ?? nodes[open[0]]?.[2];
    if (gx != null && dist(gx, gy) > 145) {
      let rot = Math.atan2(gy - y, gx - x);
      c.save();
      c.translate(x + 112 * Math.cos(rot), y + 112 * Math.sin(rot));
      c.rotate(rot);
      poly(
        c,
        [
          [17, 0],
          [-11, -13],
          [-4, 0],
          [-11, 13],
        ],
        "#ffdf87",
      );
      c.restore();
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    let m = Math.min(w * 0.28, 164),
      q = m / W,
      X = w - m - 14,
      Y = 75;
    r(X - 6, Y - 6, m + 12, H * q + 12, 15, "#14142bd9");
    for (let i of list.reverse()) {
      e(
        X + nodes[i][1] * q,
        Y + nodes[i][2] * q,
        open.includes(i) ? 4 : 2.6,
        open.includes(i) ? 4 : 2.6,
        open.includes(i) ? "#ffd66f" : "#8e83b4",
      );
    }
    e(X + x * q, Y + y * q, 4, 4, "white");
  }
  canvas.onpointerdown = tap;
  addEventListener("keydown", down);
  addEventListener("keyup", up);
  addEventListener("blur", reset);
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("keydown", down);
    removeEventListener("keyup", up);
    removeEventListener("blur", reset);
  };
}
