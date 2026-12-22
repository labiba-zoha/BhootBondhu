import { size, landmarks, zones, echoes, treasure, dist } from "./realm";
import { draw } from "./art";
import { seeded, ellipse, poly, creatures } from "./quests";
function landscape() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size * 3;
  const c = canvas.getContext("2d"),
    r = seeded(83),
    e = (...a) => ellipse(c, ...a),
    p = (...a) => poly(c, ...a);
  landmarks.forEach(({ x, y, id }, i) => {
    const [, , bg, leaf] = zones[i];
    c.save();
    c.translate(x, y);
    c.fillStyle = bg;
    c.fillRect(-420, -420, 840, 840);
    for (let j = 0; j < 480; j++) {
      let a = r() * 800 - 400,
        b = r() * 800 - 400;
      e(a, b, 17 * r(), 6 * r(), j % 2 ? "#060b2426" : "#ffebc814");
      if (j % 6 === 0)
        for (let k = 0; k < 3; k++)
          e(a + k * 4, b + 3 * r(), 2, 2, j % 4 ? "#fffdb57a" : "#ffa4d284");
    }
    if (id === 0 || id === 3)
      for (let sign of [-1, 1]) {
        e(233 * sign, -213, 159, 110, "#5598a9");
        e(233 * sign, -220, 154, 105, "#142f59");
        for (let j = 0; j < 38; j++) {
          let a = sign * 233 + r() * 200 - 100,
            b = r() * 133 - 287;
          e(a, b, 12, 1, "#85ecfc66");
          if (j % 5 === 0) {
            e(a, b, 13, 7, "#279688");
            e(a, b - 4, 5, 4, "#ffc1da");
          }
        }
      }
    for (let k of [0, 1]) {
      c.save();
      c.rotate((k * Math.PI) / 2);
      c.fillStyle = "#ab819252";
      c.fillRect(-45, -420, 90, 840);
      for (let j = -405; j < 420; j += 30)
        for (let s of [-1, 1]) {
          c.fillStyle = r() > 0.5 ? "#ffcfa425" : "#201c3938";
          c.beginPath();
          c.roundRect(s * 19 - 17, j - 14, 34, 26, 6);
          c.fill();
        }
      c.restore();
    }
    e(0, 0, 149, 106, "#110f2b55");
    e(0, 0, 135, 96, "#ffe0c622");
    for (let j = 0; j < 22; j++) {
      let a = (r() * 263 + 112) * (j % 2 ? -1 : 1),
        b = (r() * 262 + 105) * (j % 4 < 2 ? -1 : 1);
      if ((id === 0 || id === 3) && b < 0) continue;
      e(a, b, 42, 15, "#0908225e");
      c.fillStyle = "#301c33";
      c.fillRect(a - 7, b - 52, 14, 54);
      for (let [dx, dy] of [
        [0, -43],
        [-24, -58],
        [23, -60],
        [0, -83],
      ]) {
        e(a + dx, b + dy, 32, 30, "#161934");
        e(a + dx, b + dy - 6, 32, 27, leaf);
        e(a + dx - 7, b + dy - 15, 22, 13, "#ffecb02b");
      }
    }
    function hut(a, b, h) {
      c.save();
      c.translate(a, b);
      c.scale(h, h);
      e(0, 0, 95, 19, "#11122e88");
      c.fillStyle = "#472741";
      c.fillRect(-66, -86, 132, 86);
      c.fillStyle = "#231530";
      c.fillRect(-19, -60, 38, 60);
      for (let sign of [-1, 1]) {
        c.fillStyle = id === 7 ? "#ff5874" : "#ffd384";
        c.fillRect(sign * 43 - 10, -58, 20, 31);
        c.fillStyle = "#542c42";
        c.fillRect(sign * 43 - 1, -58, 3, 31);
      }
      p(
        [
          [-91, -74],
          [-43, -136],
          [46, -136],
          [91, -74],
        ],
        "#241936",
      );
      p(
        [
          [-91, -82],
          [-43, -142],
          [46, -142],
          [91, -82],
        ],
        leaf,
      );
      for (let j = -3; j <= 3; j++) {
        c.strokeStyle = "#ffffff2b";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(j * 12, -140);
        c.lineTo(j * 23, -85);
        c.stroke();
      }
      c.restore();
    }
    if ([2, 4, 5, 7].includes(id)) {
      hut(-215, -129, 0.9);
      hut(218, -155, 1.15);
    }
    if (id === 7) {
      hut(0, -66, 1.35);
      hut(0, -188, 0.72);
    }
    if (id === 8 || id === 5) {
      c.lineWidth = 21;
      c.strokeStyle = "#ebbc79";
      c.beginPath();
      c.arc(0, -83, 82, Math.PI, 2 * Math.PI);
      c.stroke();
      for (let a of [-82, 82]) {
        c.fillStyle = "#99627c";
        c.fillRect(a - 11, -86, 22, 86);
      }
    }
    if (id === 6) {
      p(
        [
          [-146, -24],
          [-63, -145],
          [25, -24],
        ],
        "#f29f60",
      );
      p(
        [
          [-117, -24],
          [-63, -122],
          [-27, -24],
        ],
        "#482642",
      );
      p(
        [
          [-63, -145],
          [19, -135],
          [96, -34],
          [25, -24],
        ],
        "#bd6267",
      );
    }
    for (let k of [-1, 1])
      for (let v of [-1, 1]) {
        let a = k * 94,
          b = v * 109;
        c.fillStyle = "#30243a";
        c.fillRect(a - 3, b - 44, 6, 44);
        e(a, b - 48, 12, 17, "#fe8052");
        e(a, b - 48, 7, 14, "#ffe8a2");
      }
    c.restore();
  });
  return canvas;
}
let terrain;
export function paint(c) {
  const art = draw(c);
  terrain ??= landscape();
  return (
    width,
    height,
    t,
    p,
    w,
    data,
    foes,
    protect,
    target,
    mark,
    moving,
  ) => {
    let z = Math.max(0.63, Math.min(1.55, width / 680, height / 560)),
      sw = width / z,
      sh = height / z;
    c.fillStyle = "#0c112c";
    c.fillRect(0, 0, width, height);
    c.save();
    c.scale(z, z);
    c.translate(sw / 2 - p.x, sh / 2 - p.y);
    c.drawImage(terrain, 0, 0);
    let fog = c.createRadialGradient(
      p.x,
      p.y,
      40,
      p.x,
      p.y,
      Math.max(sw, sh) * 0.68,
    );
    fog.addColorStop(0, "#0f0b2422");
    fog.addColorStop(1, "#07031fbb");
    c.fillStyle = fog;
    c.fillRect(p.x - sw / 2, p.y - sh / 2, sw, sh);

    const e = (...args) => ellipse(c, ...args),
      show = (a) =>
        Math.abs(a.x - p.x) < sw / 2 + 180 &&
        Math.abs(a.y - p.y) < sh / 2 + 180;
    function glow(x, y, r, col) {
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col + "99");
      g.addColorStop(1, col + "00");
      e(x, y, r, r, g);
    }
    function label(x, y, s, color = "#ffe6b4") {
      c.font = "600 15px Georgia, sans-serif";
      c.textAlign = "center";
      c.fillStyle = "#16132cda";
      let b = c.measureText(s).width / 2 + 12;
      c.beginPath();
      c.roundRect(x - b, y - 18, b * 2, 26, 12);
      c.fill();
      c.fillStyle = color;
      c.fillText(s, x, y);
    }
    for (let a of treasure)
      if (show(a) && !w.loot.includes(a.id)) {
        let y = a.y + 4 * Math.sin(t * 3 + a.id);
        glow(a.x, y, 28, "#ff9b25");
        e(a.x, y, 10, 12, "#ee862e");
        e(a.x, y - 2, 9, 11, "#ffdd64");
        e(a.x, y - 2, 3, 6, "#ffad3e");
      }
    for (let a of landmarks.filter(show)) {
      let { id, x, y, name } = a;
      if (id < 6) {
        art.ghost(x, y - 24, 0.76, id, t, data.rooms?.[id]?.outfit);
        name = creatures[id].name + (w.found.includes(id) ? "  ✓" : "");
      }
      if (id === 6) {
        glow(x, y, 130, "#ffa529");
        e(x, y, 24, 32 + 5 * Math.sin(t * 7), "#ff8442");
        e(x, y + 4, 14, 23, "#fff098");
        for (let j = 0; j < w.tent; j++)
          art.ghost(x + 62 + j * 41, y - 24, 0.38, w.found[j] ?? j, t);
      }
      if (id === 8 || id === 7) {
        glow(x, y - 40, 97, id === 8 ? "#a456ff" : "#ff1e63");
        e(x, y - 38, 21 + Math.sin(t * 2) * 3, 33, "#161128");
        for (let d of [-8, 8]) e(x + d, y - 41, 3, 6, "#ffcc99");
      }
      label(x, y - 105, name);
    }
    for (let a of echoes)
      if (!w.lost.includes(a.id) && show(a)) {
        glow(a.x, a.y, 55, "#66fff0");
        art.ghost(a.x, a.y, 0.59, a.id + 6, t);
        label(a.x, a.y - 61, "✧ " + a.name, "#acf9f6");
      }
    for (let a of foes)
      if (show(a)) {
        e(a.x, a.y, 24, 27, "#150e28");
        for (let j of [-1, 1]) e(a.x + j * 9, a.y - 4, 4, 7, "#ff526f");
      }
    if (target) {
      c.lineWidth = 3;
      c.strokeStyle = "#ffdd98";
      c.beginPath();
      c.arc(target.x, target.y, 15, 0, 7);
      c.stroke();
    }
    glow(p.x, p.y, protect ? 125 : 68, protect ? "#77fff2" : "#ffb646");
    if (w.form >= 0 && w.form != null)
      art.ghost(p.x, p.y, 1.05, w.form, t, data.rooms?.[w.form]?.outfit);
    else art.kid(p.x, p.y + 42, 0.73, data.hero, t, !!moving);
    if (data.buddy >= 0 && data.buddy !== w.form)
      art.ghost(
        p.x - 65,
        p.y - 17,
        0.67,
        data.buddy,
        t,
        data.rooms?.[data.buddy]?.outfit,
      );
    for (let j = 0; j < 65; j++)
      e(
        p.x - sw / 2 + ((j * 153.12 + t * 5) % sw),
        p.y - sh / 2 + ((j * 117.18) % sh) + Math.sin(t + j) * 11,
        1.6,
        1.6,
        "#ffec9fbb",
      );
    if (mark && dist(mark, p) > 96) {
      let a = Math.atan2(mark.y - p.y, mark.x - p.x);
      label(
        p.x + 120 * Math.cos(a),
        p.y + 115 * Math.sin(a),
        "◆ " + Math.round(dist(p, mark) / 10) + " m",
      );
    }
    c.restore();
    const d = Math.min(118, width * 0.24, height * 0.21),
      left = width - d - 14,
      top = height < 520 ? 64 : 94;
    c.save();
    c.translate(left, top);
    c.fillStyle = "#111027ce";
    c.beginPath();
    c.roundRect(-4, -4, d + 8, d + 8, 9);
    c.fill();
    landmarks.forEach((a, j) => {
      c.fillStyle = zones[j][2];
      c.fillRect(
        ((j % 3) * d) / 3,
        (Math.floor(j / 3) * d) / 3,
        d / 3 - 1,
        d / 3 - 1,
      );
      e(
        (a.x * d) / 2520,
        (a.y * d) / 2520,
        2.7,
        2.7,
        w.found.includes(a.id) ? "#77efc4" : "#ffd584",
      );
    });
    if (mark) e((mark.x * d) / 2520, (mark.y * d) / 2520, 6, 6, "#ff9955");
    e((p.x * d) / 2520, (p.y * d) / 2520, 5, 5, "#19182c");
    e((p.x * d) / 2520, (p.y * d) / 2520, 3.5, 3.5, "white");
    c.restore();
    return z;
  };
}
