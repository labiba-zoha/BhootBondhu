import { haunts } from "./lore";
import { roster, rescued } from "./realm";
import { creatures } from "./quests";
import { getNextObjective } from "./walkthroughData";
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  center,
  here,
  dist,
  nearest,
  landmarks,
  echoes,
  treasure,
  maze,
  chase,
  zones,
} from "./realm";
import { paint } from "./land";
import "./realm.css";
export function Realm({
  data,
  patch,
  box,
  panel,
  meet,
  toast,
  tone,
  mark,
  setMark,
  openWalkthrough,
}) {
  const w = data.world,
    ref = useRef(),
    latest = useRef(),
    action = useRef(),
    [local, L] = useState(here(w.x, w.y)[0]),
    [hint, J] = useState(""),
    [safe, F] = useState(false),
    [questCollapsed, setQuestCollapsed] = useState(false);
  const ownedCount = rescued(w).length;
  const objective = getNextObjective(data);
  latest.current = {
    data,
    patch,
    box,
    panel,
    meet,
    toast,
    tone,
    mark,
    setMark,
  };
  useEffect(() => {
    let canvas = ref.current,
      render = paint(canvas.getContext("2d")),
      p = { x: w.x, y: w.y },
      target = null,
      keys = {},
      z = 1,
      frame,
      last = performance.now(),
      tick = 0,
      shield = 0,
      prevBox = "",
      cool = 0;
    const resize = () => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    };
    resize();
    function act() {
      let { box, meet, data, toast, tone } = latest.current;
      if (box) return;
      let a = nearest(p, data.world);
      if (a) meet(a);
      else if (tick >= cool) {
        shield = tick + 2 + data.world.ward * 0.6;
        cool = shield + 1.5;
        tone(750);
        toast("Lantern ward active");
      } else toast("Your lantern is recharging");
    }
    action.current = act;
    function down(e) {
      if (latest.current.box) return;
      let k = e.key.toLowerCase();
      if (k === " " || k === "e") {
        e.preventDefault();
        if (!e.repeat) act();
        return;
      }
      if (
        ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(
          k,
        )
      ) {
        keys[k] = true;
        target = null;
      }
    }
    function up(e) {
      delete keys[e.key.toLowerCase()];
    }
    function tap(e) {
      if (!latest.current.box)
        target = {
          x: p.x + (e.clientX - innerWidth / 2) / z,
          y: p.y + (e.clientY - innerHeight / 2) / z,
        };
    }
    function clear() {
      keys = {};
      target = null;
    }
    function loop(now) {
      let dt = Math.min(0.09, (now - last) / 1000);
      last = now;
      const { data, patch, box, toast, tone, mark, setMark } = latest.current,
        W = data.world;
      if (box) {
        if (!prevBox) {
          clear();
          render(
            innerWidth,
            innerHeight,
            tick,
            p,
            W,
            data,
            [],
            false,
            null,
            mark,
          );
          patch({ ...p });
        }
        prevBox = box;
        frame = requestAnimationFrame(loop);
        return;
      }
      if (prevBox) {
        p = { x: W.x, y: W.y };
        prevBox = "";
        shield = tick + 1;
      }
      tick += dt;
      let dx =
          +(keys.d || keys.arrowright || 0) - (keys.a || keys.arrowleft || 0),
        dy = +(keys.s || keys.arrowdown || 0) - (keys.w || keys.arrowup || 0);
      if (target) {
        dx = target.x - p.x;
        dy = target.y - p.y;
        if (dist(p, target) < 3) {
          target = null;
          dx = dy = 0;
        }
      }
      let speed =
        Math.min(
          dt *
            (198 +
              W.boots * 43 +
              (W.form === 1
                ? 105
                : W.form === 0 && [0, 3].includes(here(p.x, p.y)[1])
                  ? 150
                  : W.form >= 6
                    ? 45
                    : 0)),
          target ? Math.hypot(dx, dy) : Infinity,
        ) / (Math.hypot(dx, dy) || 1);
      p.x = Math.min(2490, Math.max(30, p.x + speed * dx));
      p.y = Math.min(2490, Math.max(30, p.y + speed * dy));
      let [place, id] = here(p.x, p.y),
        change = {};
      if (!W.seen.includes(id)) {
        change.seen = [...W.seen, id];
        toast(place + " discovered · fast travel unlocked");
      }
      let drops = treasure.filter(
        (a) => !W.loot.includes(a.id) && dist(a, p) < (W.form === 3 ? 112 : 35),
      );
      if (drops.length) {
        change.loot = W.loot.concat(drops.map((a) => a.id));
        change.coins = W.coins + 5 * drops.length;
        tone(904);
      }
      let foes =
        data.cozy || W.form === 4
          ? []
          : landmarks
              .filter((a) => a.id !== 6)
              .map((a) => ({
                x: a.x + Math.cos(tick * 0.85 + a.id) * 175,
                y: a.y + Math.sin(tick * 1.2 + a.id) * 150,
              }));
      if (tick > shield && foes.some((a) => dist(a, p) < 40)) {
        clear();
        shield = tick + 3;
        p = { x: 1260, y: 1340 };
        toast("Caught! Back at camp with all your coins.");
        tone(96);
      }
      if (Object.keys(change).length) patch({ ...change, ...p });
      if (mark && dist(mark, p) < 96) setMark(null);
      let a = nearest(p, W);
      L(place);
      F(tick < shield);
      J(
        a
          ? a.wild
            ? "Free spirit"
            : a.id === 6
              ? "Camp"
              : a.id === 7
                ? "Enter house"
                : a.id === 8
                  ? "Moon gate"
                  : W.found.includes(a.id)
                    ? "Visit"
                    : "Meet spirit"
          : "",
      );
      z = render(
        innerWidth,
        innerHeight,
        tick,
        p,
        W,
        data,
        foes,
        tick < shield,
        target,
        mark,
        dx || dy,
      );
      frame = requestAnimationFrame(loop);
    }
    addEventListener("resize", resize);
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", clear);
    canvas.onpointerdown = tap;
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", clear);
    };
  }, []);
  return (
    <>
      <canvas id="scene" ref={ref} />
      <div className="hudLeft">
        <div className="realmTop">
          <div className="realmPlaceRow">
            <span>{local}</span>
            <em className={`modeBadge ${data.cozy ? "cozy" : "spooky"}`}>
              {data.cozy ? "Cozy" : "Spooky"}
            </em>
          </div>
          {roster[w.form] && (
            <div className="formPill">
              <small>Form: {roster[w.form].name}</small>
              <button
                type="button"
                onClick={() => patch({ form: -1 })}
                title="Return to Human form"
              >
                Human
              </button>
            </div>
          )}
          <span className="hudStatsLine">
            ● {w.coins}　 ☾ {w.found.length}/6　 ✧ {ownedCount}/33
          </span>
        </div>

        <div className={`questTracker ${questCollapsed ? "collapsed" : ""}`}>
          <button
            type="button"
            className="questToggle"
            onClick={() => setQuestCollapsed((c) => !c)}
          >
            <span>✦ {objective.phase}</span>
            <span>{questCollapsed ? "▸" : "▾"}</span>
          </button>
          {!questCollapsed && (
            <div className="questBody">
              <strong>{objective.title}</strong>
              <small>{objective.subtitle}</small>
              <div className="questBtns">
                {objective.target && (
                  <button
                    type="button"
                    onClick={() => {
                      setMark(objective.target);
                      toast(`Tracking ${objective.target.name}`);
                    }}
                  >
                    Track
                  </button>
                )}
                {objective.openPanel && (
                  <button
                    type="button"
                    onClick={() => panel(objective.openPanel)}
                  >
                    {objective.actionLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openWalkthrough?.(objective.walkthroughTab)}
                >
                  Guide
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div id="bottom">
        <div className="hotbar">
          <button onClick={() => panel("map")} title="World Map [M]">
            <span>🗺</span> Map <em>M</em>
          </button>
          <button onClick={() => panel("book")} title="Spirit Book [B]">
            <span>📖</span> Spirits ({ownedCount}) <em>B</em>
          </button>
          <button
            className="petDockBtn"
            onClick={() => panel("sanctuary")}
            title="3D Pet Sanctuary [P]"
          >
            <span>🐾</span> 3D Pets <em>P</em>
          </button>
          <button
            className="portalButton"
            onClick={() => panel("realms")}
            title="Spirit Realms [R]"
          >
            <span>🌀</span> Realms <em>R</em>
          </button>
          <button onClick={() => panel("city")} title="Lantern City [K]">
            <span>🏯</span> City <em>K</em>
          </button>
          {hint !== "Camp" && (
            <button onClick={() => panel("homecamp")} title="Firefly Camp">
              <span>⛺</span> Camp
            </button>
          )}
        </div>
        <button className="primary actionMainBtn" onClick={() => action.current()}>
          {hint || (safe ? "Protected" : "Lantern Ward")} <em>[E]</em>
        </button>
      </div>
    </>
  );
}
export function House({ data, patch, panel, tone }) {
  let w = data.world,
    f = w.floor + 1,
    m = useMemo(() => maze(f), [f]),
    { n, cells, exit } = m;
  let [p, P] = useState(n + 1),
    [keys, K] = useState(m.keys),
    [a, A] = useState(m.monster),
    [turn, T] = useState(0),
    [dead, D] = useState(false),
    [won, V] = useState(false),
    [left, B] = useState(1 + w.ward + (w.form === 5 ? 1 : 0));
  const [phase, Phase] = useState(w.form === 2),
    [answer, Answer] = useState(null);
  const [place, question, first, second, right, good, bad] =
    haunts[(f - 1) % 6];
  function move(d) {
    if (answer === null) return;
    let k = p + d;
    if (
      phase &&
      !cells[k] &&
      cells[k + d] &&
      Math.abs(((k + d) % n) - (p % n)) <= 2
    ) {
      k += d;
      Phase(false);
    }
    if (dead || won || !cells[k] || ![1, -1, n, -n].includes(d)) return;
    P(k);
    T(turn + 1);
    let rest = keys.filter((x) => x !== k);
    K(rest);
    if (rest.length < keys.length) tone(750);
    if (k === exit && !rest.length) {
      tone(900);
      V(true);
      return;
    }
    let b =
      a !== -1 && (turn + 1) % (data.cozy ? 5 : f < 5 ? 3 : 2) === 0
        ? chase(m, a, k)
        : a;
    if (k === b) {
      if (left) {
        B(left - 1);
        b = n + 1 === k ? exit : n + 1;
        tone(140);
      } else {
        D(true);
        tone(83);
      }
    }
    A(b);
  }
  useEffect(() => {
    function press(e) {
      let d = {
        ArrowUp: -n,
        ArrowDown: n,
        ArrowRight: 1,
        ArrowLeft: -1,
        w: -n,
        a: -1,
        s: n,
        d: 1,
      }[e.key];
      if (d) {
        e.preventDefault();
        move(d);
      }
    }
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  });
  let prize = a === -1 ? 10 : 20 + Math.min(80, 5 * f);
  return (
    <>
      <div className="eyebrow">Infinity House · Floor {f}</div>
      <h2>{place}</h2>
      {answer === null ? (
        <>
          <p>{question}</p>
          <div className="actions">
            {[first, second].map((a, i) => (
              <button
                key={i}
                onClick={() => {
                  Answer(i);
                  if (i === right) B(left + 1);
                  tone(i === right ? 830 : 130);
                }}
              >
                {a}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>
          {answer === right ? good + " +1 ward" : bad}{" "}
          {phase ? "Petni can pass through one thin wall." : ""}
        </p>
      )}
      {answer === null ? null : won ? (
        <>
          <p>
            You broke the loop. A voice behind the door counts one more step. +
            {prize} coins
          </p>
          <button
            className="primary"
            onClick={() => {
              patch({ floor: f, coins: w.coins + prize });
              panel("door");
            }}
          >
            Collect and continue
          </button>
        </>
      ) : dead ? (
        <>
          <p>The shadow found you. Your previous floors are safe.</p>
          <button onClick={() => panel("door")}>Try again</button>
          <button
            onClick={() => {
              P(n + 1);
              K(m.keys);
              A(-1);
              D(false);
              T(0);
            }}
          >
            Retry without shadow · 10 coins reward
          </button>
        </>
      ) : (
        <>
          <small>
            Collect ◆ then reach ◎.{" "}
            {a === -1 ? (
              "Quiet floor"
            ) : (
              <>
                The red eye moves every {data.cozy ? 5 : f < 5 ? 3 : 2} steps.
                Wards left {left}
              </>
            )}
          </small>
          <div
            className="lab"
            style={{ gridTemplateColumns: "repeat(" + n + ",1fr)" }}
          >
            {cells.map((open, i) => (
              <span
                key={i}
                onClick={() => move(i - p)}
                className={
                  !open
                    ? "wall"
                    : i === p
                      ? "you"
                      : i === a
                        ? "danger"
                        : i === exit
                          ? "gate"
                          : ""
                }
              >
                {i === p
                  ? "☾"
                  : i === a
                    ? "◉"
                    : keys.includes(i)
                      ? "◆"
                      : i === exit
                        ? "◎"
                        : ""}
              </span>
            ))}
          </div>
          <div className="cross">
            {[-n, -1, n, 1].map((d, i) => (
              <button key={i} onClick={() => move(d)}>
                {"↑←↓→"[i]}
              </button>
            ))}
          </div>
        </>
      )}
      {!won && (
        <button
          onClick={() => {
            patch({ x: 1260, y: 1340 });
            panel("homecamp");
          }}
        >
          Escape to camp
        </button>
      )}
    </>
  );
}
export function Rescue({ a, win }) {
  const [s, S] = useState([]),
    [attempt, Q] = useState(false);
  let code = Array.from(
    { length: 3 + (a.id % 4) },
    (_, j) => "☾✦♧♢"[(a.id * 7 + j * j + Math.floor(a.id / (j + 1)) + j) % 4],
  );
  return (
    <>
      <h2>{a.name}</h2>
      <p>
        Remember the seal. Repeat the symbols from left to right to free this
        spirit.
      </p>
      <h2>{attempt ? s.join(" ") + " …" : code.join(" ")}</h2>
      {!attempt ? (
        <button onClick={() => Q(true)}>Hide the seal</button>
      ) : (
        <div className="row">
          {[..."☾✦♧♢"].map((c) => (
            <button
              key={c}
              onClick={() => {
                if (c !== code[s.length]) {
                  S([]);
                  Q(false);
                } else if (s.length + 1 === code.length) win();
                else S([...s, c]);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
export function Atlas({ data, patch, panel, setMark }) {
  let w = data.world;
  const [sel, S] = useState(here(w.x, w.y)[1]),
    a = landmarks.find((v) => v.id === sel),
    next = echoes.find((v) => v.place === a.name && !w.lost.includes(v.id));
  function track(v) {
    setMark(v);
    panel("");
  }
  return (
    <>
      <div className="eyebrow">Nishi Gram · {w.seen.length}/9 regions</div>
      <h2>Spirit world</h2>
      <div className="grid">
        {landmarks.map((v, j) => (
          <button
            key={v.id}
            className={sel === v.id ? "sel" : ""}
            style={{ background: zones[j][2], minHeight: 73 }}
            onClick={() => S(v.id)}
          >
            {v.name}
            <br />
            {here(w.x, w.y)[1] === v.id
              ? "You are here"
              : w.found.includes(v.id)
                ? "✓ Rescued"
                : w.seen.includes(v.id)
                  ? "Visited"
                  : "Unexplored"}
          </button>
        ))}
      </div>
      <p>
        {a.name} ·{" "}
        {sel < 6
          ? creatures[sel].name
          : sel === 6
            ? "Rest and upgrade"
            : sel === 7
              ? "Endless labyrinth"
              : "Restore the moon"}
      </p>
      <div className="actions">
        <button onClick={() => track(a)}>Track destination</button>
        <button disabled={!next} onClick={() => track(next)}>
          {next ? "Find " + next.name : "All spirits free"}
        </button>
        <button
          disabled={!w.seen.includes(sel)}
          onClick={() => {
            patch({ x: a.x, y: a.y + 66 });
            setMark(null);
            panel("");
          }}
        >
          Fast travel
        </button>
        <button
          onClick={() => {
            setMark(null);
            panel("");
          }}
        >
          Clear route
        </button>
      </div>
      <p>
        Tap the ground to walk. Follow the gold distance marker. Walk over gold
        coins to collect them.
      </p>
    </>
  );
}
export function Camp({ data, patch, panel, tone, Portrait }) {
  let w = data.world;
  return (
    <>
      <div className="eyebrow">Firefly camp · ● {w.coins}</div>
      <h2>Lantern keepers</h2>
      <div className="actions">
        <button className="primary" onClick={() => panel("sanctuary")}>
          🐾 3D Pet Sanctuary
        </button>
        <button onClick={() => panel("city")}>
          {w.memories?.job5 ? "Visit Piku in Lantern City" : "Visit Lantern City"}
        </button>
      </div>
      <p>
        Rescue six friends and bring the moon to Moon Gate. Free wandering
        spirits for 15 coins each. Reach new floors for more treasure.
      </p>
      {Object.entries({
        boots: "Trail boots · move faster",
        ward: "Lantern · extra house ward",
        tent: "Spirit tent · 5 bonus coins per rescue per level",
      }).map(([k, title]) => {
        let cost = 25 * (w[k] + 1);
        return (
          <button
            className="upgrade"
            key={k}
            disabled={w.coins < cost || w[k] >= 3}
            onClick={() => {
              patch({ [k]: w[k] + 1, coins: w.coins - cost });
              tone(740);
            }}
          >
            {title} · {w[k]}/3 <b>{w[k] === 3 ? "Max" : "● " + cost}</b>
          </button>
        );
      })}
      <p>
        Floors cleared {w.floor} · Coins found {w.loot.length}/108
      </p>
      <div className="actions">
        <button onClick={() => panel("book")}>Spirit collection</button>
        <button onClick={() => panel("map")}>World map</button>
        <button onClick={() => panel("")}>Leave camp</button>
      </div>
    </>
  );
}
