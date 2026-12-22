import { creatures, seeded, ellipse, poly, line } from "./quests.js";
export const heroes = ["Maya", "Rafi", "Tuli", "Nilu"];
export function draw(c) {
  const e = (...a) => ellipse(c, ...a),
    p = (...a) => poly(c, ...a),
    l = (...a) => line(c, ...a),
    ink = "#211638";
  function group(x, y, s, f) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    f();
    c.restore();
  }
  function glow(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    e(x, y, r, r, g);
  }
  function ghost(x, y, s, i, t, outfit = 0) {
    group(x, y + Math.sin(t * 2 + i) * 5 * s, s, () => {
      let col =
        creatures[i]?.color ||
        [
          "#8fcaff",
          "#f5acbd",
          "#a995f1",
          "#7fd7c6",
          "#ffbe81",
          "#8ce6ef",
          "#ff8989",
          "#98c4a1",
          "#ceacf0",
        ][Math.floor((i - 6) / 3)] ||
        "#fff2ca";
      if (i >= 6) i = [1, 4, 5][i % 3];
      glow(0, 0, 88, col + "55");
      c.beginPath();
      c.moveTo(-40, 14);
      c.bezierCurveTo(-60, -70, 57, -70, 42, 11);
      c.quadraticCurveTo(39, 31, 62, 28);
      c.bezierCurveTo(44, 58, -31, 55, -40, 14);
      c.closePath();
      let g = c.createLinearGradient(0, -40, 0, 54);
      g.addColorStop(0, "#fff9ec");
      g.addColorStop(0.55, col);
      g.addColorStop(1, "#a08acb");
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "#fff8ef";
      c.lineWidth = 2;
      c.stroke();
      for (let h of [-1, 1]) {
        e(h * 16, -3, 6, 9, ink);
        e(h * 16 - 1, -6, 2, 3, "white");
        e(h * 27, 8, 8, 4, "#ff94ac");
        e(h * 33, 21, 8, 10, col);
      }
      l(
        [
          [-5, 7],
          [0, 10],
          [5, 7],
        ],
        ink,
        2.4,
      );
      if (outfit === 1) {
        for (const d of [-1, 1]) {
          e(15 * d, -39, 15, 12, "#cc316c");
          e(14 * d, -42, 10, 6, "#ff88ab");
        }
        e(0, -39, 8, 8, "#ffe48e");
      } else if (outfit === 2) {
        p(
          [
            [-31, -34],
            [-12, -65],
            [20, -69],
            [9, -58],
            [28, -34],
          ],
          ink,
        );
        p(
          [
            [-25, -42],
            [23, -42],
            [29, -32],
            [-31, -32],
          ],
          "#ad64dd",
        );
        e(0, -33, 45, 6, ink);
        e(0, -41, 5, 5, "#ffcd59");
      } else if (outfit === 3) {
        p(
          [
            [-40, 9],
            [0, 27],
            [39, 9],
            [33, 39],
            [50, 51],
            [0, 44],
            [-41, 54],
            [-30, 34],
          ],
          "#42132e",
        );
        p(
          [
            [-37, 13],
            [0, 29],
            [37, 13],
            [0, 41],
          ],
          "#d13954",
        );
        e(0, 29, 6, 6, "#ffcb68");
        for (const d of [-1, 1])
          p(
            [
              [d * 3, 9],
              [d * 7, 7],
              [d * 6, 15],
            ],
            "white",
          );
      } else if (outfit === 4) {
        for (const d of [-1, 1]) {
          e(d * 17, -46, 11, 23, "#fff7ef");
          e(d * 17, -48, 6, 16, "#ffabc4");
        }
      } else if (i === 1 || i === 0) {
        e(-6, -44, 13, 6, "#65b989");
        e(7, -49, 7, 11, "#9ee790");
      }
      if (!outfit && (i === 2 || i === 4)) {
        for (let j = 0; j < 5; j++)
          e(
            24 + 9 * Math.cos(j * 1.257),
            -30 + 9 * Math.sin(j * 1.257),
            6,
            6,
            "#ff789b",
          );
        e(24, -30, 5, 5, "#ffe194");
      }
      if (!outfit && (i === 3 || i === 5))
        p(
          [
            [-20, -36],
            [-23, -58],
            [-8, -48],
            [0, -65],
            [9, -48],
            [22, -58],
            [19, -36],
          ],
          "#ffce72",
        );
    });
  }
  function kid(x, y, s, i, t, walk) {
    group(x, y, s, () => {
      let dress = ["#e56278", "#42b9b2", "#a984e8", "#e49746"][i],
        skin = ["#d78d5e", "#b56d50", "#ebaa75", "#d78d64"][i],
        hair = ["#321c3c", "#231c37", "#522740", "#282442"][i];
      e(0, 0, 41, 8, "#0b092877");
      for (let h of [-1, 1]) {
        let off = walk ? Math.sin(t * 13) * 7 * h : 0;
        l(
          [
            [h * 12, -36],
            [h * 14 + off, -6],
          ],
          "#302341",
          12,
        );
        e(h * 14 + off, -6, 10, 6, "#171333");
      }
      if (i % 2 === 0)
        for (let h of [-1, 1]) {
          e(35 * h, -73, 16, 35, hair);
          e(h * 38, -109, 15, 16, hair);
          e(h * 37, -96, 8, 5, dress);
        }
      p(
        [
          [-17, -66],
          [-28, -21],
          [28, -21],
          [17, -66],
        ],
        dress,
      );
      l(
        [
          [-20, -28],
          [21, -28],
        ],
        "#ffdfa2",
        3,
      );
      for (let h of [-1, 1]) {
        l(
          [
            [h * 16, -53],
            [h * 32, -40],
          ],
          dress,
          13,
        );
        e(h * 32, -40, 6, 6, skin);
      }
      e(0, -92, 42, 41, hair);
      e(0, -84, 36, 30, skin);
      for (let h of [-1, 1]) {
        e(h * 14, -84, 5, 7, ink);
        e(h * 14 - 1, -86, 1.7, 2, "white");
        e(h * 23, -74, 6, 3, "#ee8177");
      }
      l(
        [
          [-4, -73],
          [0, -71],
          [4, -73],
        ],
        ink,
        2,
      );
      e(-13, -113, 26, 15, hair);
      e(21, -111, 16, 15, hair);
      p(
        [
          [-35, -108],
          [-28, -90],
          [-9, -106],
          [-6, -94],
          [11, -107],
          [28, -94],
          [36, -112],
        ],
        hair,
      );
      if (i % 2) {
        p(
          [
            [-34, -118],
            [-7, -143],
            [27, -124],
            [39, -107],
          ],
          dress,
        );
        e(0, -115, 39, 6, dress);
      }
      l(
        [
          [-16, -57],
          [4, -52],
          [19, -57],
        ],
        "#ffd47a",
        7,
      );
      glow(40, -23, 58, "#ffad4499");
      l(
        [
          [32, -40],
          [41, -43],
          [41, -31],
        ],
        ink,
        2,
      );
      e(41, -24, 11, 14, "#ff9c47");
      e(41, -24, 7, 11, "#ffe698");
      l(
        [
          [33, -35],
          [49, -35],
        ],
        ink,
        3,
      );
      l(
        [
          [34, -12],
          [48, -12],
        ],
        ink,
        3,
      );
    });
  }
  function scene(w, h, t, home, state, x, shade) {
    let r = seeded(74),
      mobile = h > w,
      ground = h * 0.8,
      s = Math.min(h / 530, w / 650 + 0.19),
      mx = home ? w * (mobile ? 0.52 : 0.76) : w * 0.62,
      my = h * (home && mobile ? 0.6 : 0.34),
      rad = Math.min(w * 0.145, h * 0.245);
    let bg = c.createLinearGradient(0, 0, 0, h);
    ["#100c32", "#30205a", "#78447f", "#ea897c", "#272046"].forEach((a, i) =>
      bg.addColorStop(i * 0.25, a),
    );
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 200; j++)
      e(r() * w, r() * h * 0.65, r() * 1.7, 0.9, "#ffe9ca99");
    glow(mx, my, rad * 2, "#ffbd8b88");
    e(mx, my, rad, rad, "#ffdfac");
    for (let j = 0; j < 22; j++) {
      let a = r() * 6.28,
        b = r() * rad * 0.8;
      e(
        mx + b * Math.cos(a),
        my + b * Math.sin(a),
        rad * r() * 0.12,
        rad * r() * 0.07,
        "#e9977040",
      );
    }
    for (let j = 0; j < 8; j++) {
      let a = mx + Math.sin(j * 8 + t * 0.14) * rad * 1.36,
        b = my - rad * 0.63 + Math.cos(j * 5 + t * 0.2) * rad * 0.59;
      let f = Math.sin(t * 5 + j) * 5;
      p(
        [
          [a - 13, b - f],
          [a - 4, b],
          [a, b - 2],
          [a + 4, b],
          [a + 13, b - f],
          [a + 6, b + 5],
          [a, b + 8],
          [a - 6, b + 5],
        ],
        "#271938",
      );
    }
    for (let j = 0; j < 3; j++) {
      let col = ["#594076", "#38265e", "#201a44"][j];
      for (let i = 0; i < 60; i++) {
        let a = (i * w) / 55,
          b = h * (0.56 + j * 0.072) + Math.cos(i * 0.23) * h * 0.045;
        e(a, b, w * 0.08, h * (0.05 + r() * 0.07), col);
        c.fillStyle = col;
        c.fillRect(a - w * 0.04, b, w * 0.09, h - b);
      }
    }
    for (let j = 0; j < 9; j++)
      group(
        (w * j) / 8,
        h * (0.7 + r() * 0.055),
        s * (0.52 + r() * 0.54),
        () => {
          c.fillStyle = "#171532";
          c.fillRect(-49, -66, 98, 66);
          p(
            [
              [-71, -59],
              [-28, -109],
              [26, -109],
              [72, -59],
            ],
            "#100f2d",
          );
          l(
            [
              [-65, -64],
              [-28, -107],
              [28, -107],
            ],
            "#946184",
            3,
          );
          for (let k of [-27, 25]) {
            glow(k, -34, 31, "#ff916055");
            c.fillStyle = "#ffac67";
            c.fillRect(k - 7, -46, 14, 21);
            l(
              [
                [k, -47],
                [k, -24],
              ],
              ink,
              2,
            );
          }
        },
      );
    c.fillStyle = "#161332";
    c.fillRect(0, ground - 5, w, h - ground + 5);
    for (let j = 0; j < 370; j++) {
      let a = r() * w,
        b = ground + r() * h * 0.2;
      l(
        [
          [a, b],
          [a + 4 + r() * 30, b],
        ],
        "#937db225",
        2,
      );
    }
    for (let side of [-1, 1])
      group(side === 1 ? 0 : w, 0, 1, () => {
        c.scale(side, 1);
        let a = w * 0.055;
        p(
          [
            [0, ground],
            [a * 1.4, ground],
            [a * 0.64, h * 0.56],
            [a * 0.96, h * 0.24],
            [a * 2, 0],
            [0, 0],
          ],
          "#100e27",
        );
        l(
          [
            [0, h * 0.33],
            [a * 2, h * 0.15],
            [a * 5, -12],
          ],
          "#100e27",
          a * 0.29,
        );
        for (let j = 0; j < 34; j++) {
          let b = r() * w * 0.34;
          e(
            b,
            h * (0.13 - (b / w) * 0.5) - r() * h * 0.09,
            w * 0.055,
            h * 0.065,
            "#100e27",
          );
        }
        for (let j = 0; j < 9; j++) {
          let b = r() * a * 3.6,
            y = h * (0.25 - r() * 0.14);
          l(
            [
              [b, 0],
              [b, y],
            ],
            "#100e27",
            2,
          );
          if (j % 4 === 0) {
            glow(b, y, 36, "#ffa36485");
            e(b, y, 6, 10, "#ffaf65");
          }
        }
      });
    for (let j = 0; j < 160; j++) {
      let a = r() * w,
        b = h * (0.62 + r() * 0.31) + Math.sin(t + j) * 6;
      e(a, b, 1.6, 1.6, j % 2 ? "#ffd67c" : "#bbfdea");
    }
    if (home) {
      let a = mobile ? w * 0.5 : w * 0.755,
        b = h * (mobile ? 0.825 : 0.81),
        z = Math.min(w / (mobile ? 580 : 850), h / 440);
      kid(a - 42 * z, b, z * 1.25, 0, t, true);
      kid(a + 47 * z, b + 5, z * 1.16, 1, t, true);
      ghost(a - 140 * z, b - 130 * z, z * 0.78, 1, t);
      ghost(a + 140 * z, b - 170 * z, z * 0.93, 2, t);
      ghost(a + 10 * z, b - 234 * z, z * 0.64, 3, t);
    } else {
      let goal = state.stage < 6 ? state.stage : 5;
      ghost(w * 0.81, ground - 90 * s, s * 0.8, goal, t);
      kid(w * x, ground, s, state.hero, t, !!state.walk);
      if (state.buddy >= 0)
        ghost(
          w * x - 54 * s,
          ground - 112 * s,
          0.38 * s,
          state.buddy,
          t,
          state.rooms?.[state.buddy]?.outfit,
        );
      if (shade > 0) {
        glow(w * shade, ground - 36 * s, s * 70, "#f6508780");
        e(w * shade, ground - 33 * s, 27 * s, 36 * s, "#0a081e");
        for (let h of [-1, 1])
          e(w * shade + h * 10 * s, ground - 38 * s, 4 * s, 5 * s, "#ff597d");
      }
    }
  }
  return { scene, kid, ghost };
}
