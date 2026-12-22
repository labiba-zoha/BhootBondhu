const creatures = [
  {
    id: "fish",
    name: "Mechho Bhoot",
    bn: "মেছো ভূত",
    rarity: "Common",
    place: "Shapla Pond",
    icon: "🐟",
    x: 22,
    y: 66,
    game: "fish",
    xp: 40,
    points: 40,
    need: 0,
    color: "#8bd2b8",
    story:
      "This hungry little spirit loves fish. Help it collect dinner before the moon sets.",
    goal: "Catch 6 fish in 25 seconds. Avoid the floating boots.",
  },
  {
    id: "tree",
    name: "Gechho Bhoot",
    bn: "গেছো ভূত",
    rarity: "Common",
    place: "Banyan Grove",
    icon: "🌿",
    x: 72,
    y: 23,
    game: "fruit",
    xp: 40,
    points: 40,
    need: 0,
    color: "#a6c68a",
    story: "A shy tree spirit has lost its favourite fruits in the grove.",
    goal: "Collect 8 requested fruits in 30 seconds. Wrong fruit costs 2 seconds.",
  },
  {
    id: "petni",
    name: "Petni",
    bn: "পেত্নী",
    rarity: "Rare",
    place: "Old Courtyard",
    icon: "🏮",
    x: 45,
    y: 37,
    game: "memory",
    xp: 60,
    points: 60,
    need: 40,
    color: "#c5a6e6",
    story:
      "Petni has forgotten where her treasures are hidden. Reunite the matching keepsakes.",
    goal: "Match all 6 pairs in 60 seconds.",
  },
  {
    id: "aleya",
    name: "Aleya",
    bn: "আলেয়া",
    rarity: "Epic",
    place: "Firefly Marsh",
    icon: "✨",
    x: 79,
    y: 73,
    game: "maze",
    xp: 70,
    points: 60,
    need: 80,
    color: "#ffd77a",
    story: "A golden wandering light wants to find its way through the marsh.",
    goal: "Guide the light through the maze to the lotus within 45 seconds.",
  },
  {
    id: "shak",
    name: "Shakchunni",
    bn: "শাকচুন্নি",
    rarity: "Rare",
    place: "Lantern Lane",
    icon: "🌺",
    x: 34,
    y: 16,
    game: "memory",
    xp: 60,
    points: 60,
    need: 140,
    color: "#efa4b1",
    story: "The guardian of Lantern Lane has misplaced her favourite objects.",
    goal: "Match all 6 pairs in 60 seconds.",
  },
  {
    id: "brahm",
    name: "Brahmodaittyo",
    bn: "ব্রহ্মদৈত্য",
    rarity: "Epic",
    place: "Ancient Shrine",
    icon: "📜",
    x: 91,
    y: 46,
    game: "quiz",
    xp: 80,
    points: 60,
    need: 200,
    color: "#b4d8ef",
    story:
      "A wise and kindly spirit challenges explorers with riddles about Bengal.",
    goal: "Answer 4 riddles correctly.",
  },
];
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function stopGame() {
  clearInterval(timer);
  timer = null;
  run = null;
  document.removeEventListener("keydown", mazeKeys);
}
function startGame(c) {
  mazeMap = c.finale
    ? [
        "0100000",
        "0101110",
        "0001010",
        "1111010",
        "0000010",
        "0111110",
        "0000000",
      ]
    : [
        "0001000",
        "1101010",
        "0000010",
        "0111110",
        "0000000",
        "0110111",
        "0000000",
      ];
  stopGame();
  run = {
    c,
    score: 0,
    seconds: { fish: 25, fruit: 30, memory: 60, maze: 45, quiz: 60 }[c.game],
    done: false,
  };
  $("#modalContent").innerHTML =
    '<div class="eyebrow">' +
    c.place +
    '</div><h2 id="modalTitle">' +
    c.name +
    "</h2><p>" +
    c.goal +
    '</p><div class="game-hud"><span id="score">Progress: 0</span><span>⏱ <span id="time">' +
    run.seconds +
    '</span>s</span></div><div class="game-area" id="gameArea"></div>';
  let r = run;
  timer = setInterval(() => {
    if (run !== r) return;
    if (--r.seconds <= 0) {
      finish(false);
      return;
    }
    $("#time").textContent = r.seconds;
    if (c.game === "fish" && r.seconds % 2 === 0) r.drift?.();
  }, 1000);
  ({
    fish: fishGame,
    fruit: fruitGame,
    memory: memoryGame,
    maze: mazeGame,
    quiz: quizGame,
  })[c.game]();
}
function score(n, total) {
  if ($("#score")) $("#score").textContent = "Progress: " + n + " / " + total;
}
function fishGame() {
  let pool = document.createElement("div");
  pool.className = "fish-pool";
  $("#gameArea").appendChild(pool);
  let r = run;
  score(0, 6);
  function spawn() {
    if (run !== r) return;
    pool.innerHTML = "";
    const positions = shuffle([
      [9, 12],
      [39, 11],
      [72, 15],
      [15, 52],
      [46, 58],
      [76, 58],
    ]);
    let icons = shuffle(["🐟", "🥾", "🐟", "🍃"]);
    icons.forEach((ic, i) => {
      let b = document.createElement("button");
      b.className = "fish-target";
      b.textContent = ic;
      b.setAttribute(
        "aria-label",
        ic === "🐟" ? "Catch fish" : "Avoid obstacle",
      );
      b.style.left = positions[i][0] + "%";
      b.style.top = positions[i][1] + "%";
      b.onclick = () => {
        if (run !== r) return;
        if (ic === "🐟") {
          r.score++;
          score(r.score, 6);
          if (r.score === 6) return finish(true);
        } else {
          r.seconds = Math.max(1, r.seconds - 2);
          $("#time").textContent = r.seconds;
        }
        spawn();
      };
      pool.appendChild(b);
    });
  }
  r.drift = spawn;
  spawn();
}
function fruitGame() {
  const fruits = ["🥭", "🍌", "🍉", "🍍", "🍎", "🥥", "🍊", "🍇", "🍐"];
  let r = run;
  function next() {
    if (run !== r) return;
    let arr = shuffle(fruits),
      target = arr[Math.floor(Math.random() * arr.length)];
    $("#gameArea").innerHTML =
      '<div class="between" style="margin-bottom:10px"><strong>Find this fruit</strong><span style="font-size:32px">' +
      target +
      '</span></div><div class="fruit-grid">' +
      arr
        .map(
          (f) =>
            '<button class="fruit-button" aria-label="Choose ' +
            f +
            '">' +
            f +
            "</button>",
        )
        .join("") +
      "</div>";
    score(r.score, 8);
    document.querySelectorAll(".fruit-button").forEach(
      (b) =>
        (b.onclick = () => {
          if (b.textContent === target) {
            if (++r.score >= 8) return finish(true);
            next();
          } else {
            r.seconds = Math.max(1, r.seconds - 2);
            $("#time").textContent = r.seconds;
            next();
          }
        }),
    );
  }
  next();
}
function memoryGame() {
  let symbols = ["🐚", "🌺", "🪷", "🏮", "🍃", "🗝️"],
    items = shuffle([...symbols, ...symbols]),
    open = [],
    matched = [],
    locked = false,
    r = run;
  $("#gameArea").innerHTML =
    '<div class="memory-grid">' +
    items
      .map(
        (_, i) =>
          '<button class="memory-card" data-i="' +
          i +
          '" aria-label="Flip card ' +
          (i + 1) +
          '">?</button>',
      )
      .join("") +
    "</div>";
  let cards = [...document.querySelectorAll(".memory-card")];
  score(0, 6);
  cards.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (run !== r || locked || matched.includes(i) || open.includes(i))
          return;
        open.push(i);
        b.textContent = items[i];
        b.classList.add("open");
        if (open.length === 2) {
          let [a, z] = open;
          if (items[a] === items[z]) {
            matched.push(a, z);
            [a, z].forEach((j) => {
              cards[j].classList.add("matched");
              cards[j].disabled = true;
            });
            open = [];
            score(matched.length / 2, 6);
            if (matched.length === 12) finish(true);
          } else {
            locked = true;
            setTimeout(() => {
              if (run !== r) return;
              [a, z].forEach((j) => {
                cards[j].textContent = "?";
                cards[j].classList.remove("open");
              });
              open = [];
              locked = false;
            }, 650);
          }
        }
      }),
  );
}
let mazeMap = [
  "0001000",
  "1101010",
  "0000010",
  "0111110",
  "0000000",
  "0110111",
  "0000000",
];
let mazePos = [0, 0];
function mazeGame() {
  mazePos = [0, 0];
  let area = $("#gameArea");
  area.innerHTML =
    '<div class="maze" id="mazeGrid"></div><div class="dpad"><span></span><button data-move="up" aria-label="Move up">↑</button><span></span><button data-move="left" aria-label="Move left">←</button><button data-move="down" aria-label="Move down">↓</button><button data-move="right" aria-label="Move right">→</button></div>';
  area
    .querySelectorAll("[data-move]")
    .forEach((b) => (b.onclick = () => moveMaze(b.dataset.move)));
  document.addEventListener("keydown", mazeKeys);
  drawMaze();
  score(0, 1);
}
function mazeKeys(e) {
  if (!run || run.c.game !== "maze") return;
  let direction = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  }[e.key];
  if (direction) {
    e.preventDefault();
    moveMaze(direction);
  }
}
function moveMaze(dir) {
  let [r, c] = mazePos,
    delta = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir],
    nr = r + delta[0],
    nc = c + delta[1];
  if (mazeMap[nr]?.[nc] !== "0") return;
  mazePos = [nr, nc];
  if (nr === 6 && nc === 6) return finish(true);
  drawMaze();
}
function drawMaze() {
  $("#mazeGrid").innerHTML = mazeMap
    .flatMap((row, r) =>
      [...row].map(
        (val, c) =>
          '<div class="cell ' +
          (val === "1"
            ? "wall"
            : r === mazePos[0] && c === mazePos[1]
              ? "player"
              : r === 6 && c === 6
                ? "goal"
                : "") +
          '">' +
          (r === mazePos[0] && c === mazePos[1]
            ? "✦"
            : r === 6 && c === 6
              ? "🪷"
              : "") +
          "</div>",
      ),
    )
    .join("");
}
function quizGame() {
  let qs = [
    [
      "Which ghost is famous for loving fish?",
      ["Petni", "Mechho Bhoot", "Gechho Bhoot"],
      "Mechho Bhoot",
    ],
    ["Which fruit is a jackfruit?", ["কাঁঠাল", "আম", "কলা"], "কাঁঠাল"],
    [
      "Which forest is famous for mangroves?",
      ["Sundarbans", "Madhupur", "Srimangal"],
      "Sundarbans",
    ],
    ["Which object makes light?", ["Lantern", "Basket", "Clay pot"], "Lantern"],
  ];
  let r = run;
  function next() {
    score(r.score, 4);
    let q = qs[r.score];
    $("#gameArea").innerHTML =
      '<div class="question">' +
      q[0] +
      '</div><div class="answers">' +
      shuffle(q[1])
        .map((a) => '<button class="secondary">' + a + "</button>")
        .join("") +
      "</div>";
    document.querySelectorAll(".answers button").forEach(
      (b) =>
        (b.onclick = () => {
          if (b.textContent === q[2]) {
            if (++r.score === 4) return finish(true);
            next();
          } else {
            r.seconds = Math.max(1, r.seconds - 5);
            $("#time").textContent = r.seconds;
            toast("Not quite. Try another answer.");
          }
        }),
    );
  }
  next();
}
/* Original canvas art: hand-drawn landscape and collectible spirit portraits. */
function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
function poly(ctx, points, color) {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function line(ctx, points, color, width = 2) {
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}
let run, timer, finish, toast;
const $ = (s) => document.querySelector(s);
export function play(q, end, notify, cozy) {
  finish = (won) => {
    stopGame();
    end(won);
  };
  toast = notify;
  startGame(q);
  if (cozy) {
    run.seconds *= 2;
    $("#time").textContent = run.seconds;
  }
  return stopGame;
}
export { creatures, seeded, ellipse, poly, line };
