import React, { useState, useEffect, useRef } from "react";
import { jobs, places, ready, games } from "./stories";
import { run } from "./town";
import { rescued } from "./realm";
import "./city.css";

const residents = [
  "Jui",
  "Dew",
  "Majhi",
  "Beli",
  "Dadu",
  "Rupa",
  "The scribe",
  "Nila",
  "Shiulī",
  "Chithi",
  "Tara",
  "Cha Dadi",
  "Dhrubo",
  "Mala",
];
const gossip = [
  "After midnight the guild takes its orders from a cat. Don’t ask how I know.",
  "One day Piku will be too big for my teacup. I’ve ordered a soup bowl.",
  "At dawn I ferry the names of lost children back to their mothers.",
  "Follow the petals to Marigold Court. My sister Mala knows every love story.",
  "On the thirteenth stroke, hide your shadow. Mine never came back.",
  "Little flames love moon water. Keep some by your bed.",
  "Rescue twenty spirits in the village to enter the hidden archive through Realms.",
  "Piku used to blow out the thunder like a birthday candle.",
  "Before I died, I planted one seed for every letter I never sent.",
  "Last night a letter arrived from tomorrow. It said to bring an umbrella.",
  "The theatre is haunted. What worries me is that the audience is alive.",
  "I keep the seat by the window empty. My husband still comes on rainy nights.",
  "Take Piku to see the stars. I’ll name the smallest one after you.",
  "Noor carved Asha’s initials in a tree. Now every leaf carries her name.",
];
function Activity({ kind, finish, tone, Portrait }) {
  const [seq, S] = useState([]),
    [error, E] = useState(""),
    [drag, D] = useState(null),
    n = seq.length;
  const tap = (v, max) => {
    tone(370 + 90 * n);
    E("");
    if (n + 1 === max) finish();
    else S([...seq, v]);
  };
  const step = (v, want, total) => {
    if (v === want) tap(v, total);
    else {
      E("That didn’t fit. Try again.");
      if (kind !== "trial") S([]);
      tone(160);
    }
  };
  if (kind === "vows") {
    function place(ev) {
      if (!drag) return;
      let rect = ev.currentTarget.getBoundingClientRect(),
        x = (ev.clientX - rect.x) / rect.width,
        y = (ev.clientY - rect.y) / rect.height;
      D({ x, y });
      if (Math.abs(x - (n === 0 ? 0.25 : 0.75)) < 0.16 && y < 0.6 && y > 0.1) {
        D(null);
        tap(n, 3);
      }
    }
    return (
      <>
        <p>
          {n === 2
            ? "Both spirits are ready. Ring the temple bell."
            : "Drag the flowers onto " + (n === 0 ? "Asha" : "Noor") + "."}
        </p>
        <div
          className="vows"
          onPointerMove={place}
          onPointerUp={() => D(null)}
          onPointerCancel={() => D(null)}
        >
          {[4, 1].map((g, j) => (
            <div key={j}>
              <Portrait i={g} outfit={j + 1} />
              <b>{j ? "Noor" : "Asha"}</b>
              {n > j && <span>✿❀✿</span>}
            </div>
          ))}
          {n === 2 ? (
            <button
              key="bell"
              className="primary"
              onPointerDown={() => tap(2, 3)}
              onClick={(e) => {
                if (e.detail === 0) tap(2, 3);
              }}
            >
              Ring the bell ♫
            </button>
          ) : (
            <button
              aria-label="Garland"
              style={{
                left: (drag?.x ?? 0.5) * 100 + "%",
                top: (drag?.y ?? 0.82) * 100 + "%",
              }}
              onPointerDown={(ev) => {
                ev.currentTarget.setPointerCapture(ev.pointerId);
                D({ x: 0.5, y: 0.82 });
              }}
            >
              ✿❀✿
            </button>
          )}
        </div>
      </>
    );
  }
  if (kind === "search" || kind === "dive")
    return (
      <>
        <p>
          {kind === "search"
            ? "Look through the reeds"
            : "Dive beneath the ferry lights"}
          . Touch three moving gold sparks. {n}/3
        </p>
        <div className={"marsh " + kind}>
          {Array.from({ length: 24 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 98) + "%",
                bottom: ((i * 23) % 81) + "%",
              }}
            >
              {kind === "search" ? "〽" : "◌"}
            </i>
          ))}
          {[0, 1, 2].map(
            (i) =>
              !seq.includes(i) && (
                <button
                  key={i}
                  aria-label={"Spark " + (i + 1)}
                  style={{
                    left: [14, 48, 74][i] + "%",
                    top: [59, 14, 48][i] + "%",
                    animationDelay: -i + "s",
                  }}
                  onClick={() => tap(i, 3)}
                >
                  ✦
                </button>
              ),
          )}
        </div>
      </>
    );
  if (
    kind === "rock" ||
    kind === "wash" ||
    kind === "feed" ||
    kind === "play"
  ) {
    let food = kind === "feed",
      play = kind === "play",
      wash = kind === "wash";
    function move(e) {
      if (!drag) return;
      let b = e.currentTarget.getBoundingClientRect(),
        x = (e.clientX - b.x) / b.width,
        y = (e.clientY - b.y) / b.height;
      D({ x, y });
      if (food) {
        if (Math.abs(x - 0.5) < 0.19 && Math.abs(y - 0.42) < 0.2) {
          D(null);
          tap(x, 3);
        }
      } else if (y > 0.15 && y < 0.82 && (n % 2 ? x > 0.64 : x < 0.36))
        tap(x, 6);
    }
    return (
      <>
        <p>
          {food
            ? "Drag each bowl of payesh to Piku."
            : play
              ? "Catch the bouncing ball three times."
              : wash
                ? "Scrub the bubbles away. Swipe across Piku, starting left."
                : "Rock Piku by sliding left and right, starting left."}{" "}
          {n}/{food || play ? 3 : 6}
        </p>
        <div
          className="nursery"
          onPointerDown={(e) => {
            if (play) return;
            let b = e.currentTarget.getBoundingClientRect(),
              x = (e.clientX - b.x) / b.width,
              y = (e.clientY - b.y) / b.height;
            if (food && (y < 0.68 || Math.abs(x - 0.5) > 0.17)) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            D({ x, y });
          }}
          onPointerMove={move}
          onPointerUp={() => D(null)}
          onPointerCancel={() => D(null)}
        >
          <div
            className="crib"
            style={{
              transform:
                "rotate(" +
                (!food && !play && drag ? (drag.x - 0.5) * 45 : 0) +
                "deg)",
            }}
          >
            <Portrait i={9} outfit={1} />
          </div>
          {wash &&
            Array.from({ length: 6 - n }, (_, i) => (
              <span
                key={i}
                style={{
                  left: 27 + i * 8 + "%",
                  top: 30 + ((i * 37) % 31) + "%",
                }}
              >
                ◯
              </span>
            ))}
          {food && (
            <span
              style={{
                left: (drag?.x ?? 0.5) * 100 + "%",
                top: (drag?.y ?? 0.86) * 100 + "%",
              }}
            >
              🍚
            </span>
          )}
          {play && (
            <button
              aria-label="Ball"
              className="ball"
              key={n}
              style={{ left: [12, 68, 35][n] + "%" }}
              onClick={() => tap(1, 3)}
            >
              ★
            </button>
          )}
          {!food && !play && (
            <strong>{n % 2 ? "Slide right →" : "← Slide left"}</strong>
          )}
        </div>
      </>
    );
  }
  let trial = kind === "trial";
  let [prompt, options, pattern] = trial
    ? [
        [
          "Who killed Nayan?",
          "Which object connects him to the body?",
          "What proves his motive?",
        ][n],
        [
          ["Gardener", "Treasurer", "Bell keeper"],
          ["Brass button", "Boat sail", "Silver bell"],
          ["Repair tools", "Tea receipt", "Relief ledger"],
        ][n],
        [1, 0, 2],
      ]
    : games[kind];
  return (
    <>
      <p>{prompt}</p>
      <h3>
        {"★ ".repeat(n)}
        {"☆ ".repeat(pattern.length - n)}
      </h3>
      <div className="cityrow">
        {options.map((v, i) => (
          <button key={v} onClick={() => step(i, pattern[n], pattern.length)}>
            {v}
          </button>
        ))}
      </div>
      <p>{error}</p>
    </>
  );
}
export function City({
  data,
  patch,
  panel,
  Portrait,
  tone,
  openWalkthrough,
  openSanctuary,
  sound,
  toggleSound,
}) {
  const w = data.world,
    city = w.city || {},
    id = city.active ?? -1,
    job = jobs[id],
    nodes = job?.nodes || places,
    done = city.done?.[id] || [],
    open = job ? ready(nodes, done) : [0, 1],
    parent = !!w.memories?.job5,
    care = w.care || 0;
  const [modal, M] = useState(null),
    [near, N] = useState(-1),
    canvas = useRef(),
    ref = useRef(),
    route = useRef();
  function save(values, extra = {}) {
    patch({ ...extra, city: { ...city, ...values } });
  }
  function show(kind, i = 0) {
    M({ kind, i });
  }
  function walk(i) {
    M(null);
    route.current(i);
  }
  function talk(i) {
    if (job && open.includes(i) && nodes[i][6]) show("activity", i);
    else if (!job && i === 1 && parent) show("nursery");
    else show("talk", i);
  }
  ref.current = {
    data,
    id,
    job,
    nodes,
    modal,
    open,
    done,
    talk,
    update: N,
    baby: parent && !job && city.outing !== false,
  };
  useEffect(() => {
    N(-1);
    return run(canvas.current, ref, route);
  }, [id]);
  function start(i) {
    save({ active: i });
    M(null);
  }
  function record(i) {
    if (!open.includes(i)) return;
    let progress = [...done, i],
      end = progress.length === nodes.length;
    tone(end ? 850 : 550);
    if (!end) {
      save({ done: { ...city.done, [id]: progress } });
      M(null);
      return;
    }
    save(
      {
        active: -1,
        done: { ...city.done, [id]: [] },
        finished: [...new Set([...(city.finished || []), id])],
      },
      {
        coins: w.coins + job.pay,
        memories: {
          ...w.memories,
          ...(id === 3 ? { job5: "Piku lives at Moon Cottage." } : {}),
        },
      },
    );
    show("ending", id);
  }
  let kind = modal?.kind,
    i = modal?.i ?? 0,
    node = nodes[i],
    offer = jobs[i],
    local = jobs.findIndex((j) => j.site === i),
    stage = Math.min(3, Math.floor(care / 4)),
    task = ["feed", "play", "wash", "rock"][care % 4],
    tended = kind === "care";
  const close = () => M(null);
  return (
    <div className="city">
      <canvas className="streets" ref={canvas} />
      <div className="cityhead">
        <button onClick={() => (job ? show("leave") : panel(""))}>
          ‹ {job ? "City" : "Village"}
        </button>
        <div>
          <b>{job?.role || "Lantern City"}</b>
          <small>{job ? job.name : "Ghost Kingdom"}</small>
        </div>
        <b>● {w.coins}</b>
        {openWalkthrough && (
          <button onClick={() => openWalkthrough("city")} title="Walkthrough [G]">
            📖 Guide
          </button>
        )}
        {toggleSound && (
          <button onClick={toggleSound} title="Toggle Sound">
            {sound ? "♫" : "♫ Off"}
          </button>
        )}
      </div>
      <div className="cityfoot">
        {job ? (
          <button className="hint" onClick={() => show("book")}>
            ✦ {open.map((v) => nodes[v][0]).join(" · ")}　{done.length}/
            {nodes.length}
          </button>
        ) : (
          <small>Tap to walk · WASD · E to talk</small>
        )}
        <div className="cityrow">
          <button onClick={() => show(job ? "book" : "map")}>
            {job ? "Casebook" : "Map"}
          </button>
          <button
            className="primary"
            onClick={() =>
              nodes[near] ? talk(near) : job ? walk(open[0]) : walk(0)
            }
          >
            {nodes[near]
              ? (job && typeof nodes[near][3] === "string"
                  ? "Inspect"
                  : "Talk") +
                " · " +
                nodes[near][0]
              : job
                ? "Walk to clue"
                : "Meet Jui"}
          </button>
          {job ? (
            <button onClick={() => walk(open[0])}>Guide</button>
          ) : (
            <>
              <button onClick={() => show("jobs")}>Jobs</button>
              <button onClick={() => walk(1)}>Home</button>
              {openSanctuary && (
                <button
                  onClick={() => openSanctuary(parent ? "piku" : undefined)}
                >
                  🐾 3D Pets
                </button>
              )}
            </>
          )}
        </div>
      </div>
      {modal && (
        <div
          className="curtain"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <section key={kind + i}>
            <button className="exitCity" aria-label="Close" onClick={close}>
              ×
            </button>
            {kind === "map" && (
              <>
                <small>14 stops · Choose a walking route</small>
                <h2>Lantern City</h2>
                <div className="citylist">
                  {places.map(([name], k) => (
                    <button key={k} onClick={() => walk(k)}>
                      {name}
                      <small>{residents[k]}</small>
                    </button>
                  ))}
                </div>
              </>
            )}
            {kind === "jobs" && (
              <>
                <small>
                  Jui’s night guild · {city.finished?.length || 0}/8 complete
                </small>
                <h2>Choose a story</h2>
                <div className="citylist">
                  {jobs.map((j, k) => (
                    <button key={k} onClick={() => show("offer", k)}>
                      {city.finished?.includes(k) ? "✓ " : ""}
                      {j.role}
                      <small>{j.name}</small>
                      <em>
                        {city.done?.[k]?.length ? "Resume · " : ""}● {j.pay}
                      </em>
                    </button>
                  ))}
                </div>
              </>
            )}
            {kind === "offer" && (
              <>
                <small>
                  {offer.role} · ● {offer.pay}
                </small>
                <h2>{offer.name}</h2>
                <Portrait i={places[offer.site][4]} />
                <p>{offer.intro}</p>
                <button className="primary" onClick={() => start(i)}>
                  {city.done?.[i]?.length ? "Resume story" : "Enter story"}
                </button>
              </>
            )}
            {kind === "ending" && (
              <>
                <small>Story complete · +{offer.pay} coins</small>
                <h2>{offer.name}</h2>
                {i === 1 ? (
                  <>
                    <Portrait i={4} />
                    <Portrait i={1} />
                  </>
                ) : (
                  <Portrait i={i === 3 ? 9 : places[offer.site][4]} />
                )}
                <p>{offer.end}</p>
                <button className="primary" onClick={close}>
                  Return to Lantern City
                </button>
              </>
            )}
            {kind === "leave" && (
              <>
                <h2>Pause this story?</h2>
                <p>
                  Completed tasks stay in your casebook. Pick the same job to
                  resume from the entrance.
                </p>
                <button onClick={() => start(-1)}>
                  Save and return to city
                </button>
              </>
            )}
            {kind === "book" && (
              <>
                <small>
                  {job.role} · {done.length}/{nodes.length}
                </small>
                <h2>{job.name}</h2>
                <p>{job.intro}</p>
                <div className="cityrow">
                  {open.map((k) => (
                    <button key={k} className="primary" onClick={() => walk(k)}>
                      Walk to {nodes[k][0]}
                    </button>
                  ))}
                </div>
                {done
                  .slice()
                  .reverse()
                  .map((k) => (
                    <p className="note" key={k}>
                      <b>{nodes[k][0]}</b>
                      <br />
                      {nodes[k][4]}
                    </p>
                  ))}
              </>
            )}
            {kind === "activity" && (
              <>
                <small>{job.role}</small>
                <h2>{node[0]}</h2>
                <Activity
                  kind={node[6]}
                  {...{ tone, Portrait }}
                  finish={() => show("talk", i)}
                />
                {["clock", "trial"].includes(node[6]) && (
                  <button onClick={() => show("book")}>Review evidence</button>
                )}
              </>
            )}
            {kind === "talk" && job && (
              <>
                <small>{job.name}</small>
                <h2>{node[0]}</h2>
                {typeof node[3] === "number" && <Portrait i={node[3]} />}
                <p>
                  {open.includes(i) || done.includes(i)
                    ? node[4]
                    : "Something is missing. First visit " +
                      node[5]
                        .filter((k) => !done.includes(k))
                        .map((k) => nodes[k][0])
                        .join(" and ") +
                      "."}
                </p>
                {open.includes(i) ? (
                  <button className="primary" onClick={() => record(i)}>
                    {done.length === nodes.length - 1
                      ? "Finish story"
                      : "Record in casebook"}
                  </button>
                ) : (
                  <button onClick={() => show("book")}>Casebook</button>
                )}
              </>
            )}
            {!job && (kind === "talk" || kind === "gossip") && (
              <>
                <small>{node[0]}</small>
                <h2>{residents[i]}</h2>
                <Portrait i={node[4]} />
                <p>
                  “
                  {kind === "gossip"
                    ? gossip[i]
                    : i === 7 && parent
                      ? "Piku looks happy with you! Come back for a visit soon."
                      : node[5]}
                  ”
                </p>
                <div className="cityrow">
                  <button
                    onClick={() => show(kind === "talk" ? "gossip" : "talk", i)}
                  >
                    {kind === "talk" ? "Tell me more" : "Say hello"}
                  </button>
                  {i === 0 ? (
                    <button className="primary" onClick={() => show("jobs")}>
                      Night guild
                    </button>
                  ) : i === 1 ? (
                    <button
                      className="primary"
                      onClick={() => show("offer", 3)}
                    >
                      Find Piku
                    </button>
                  ) : (
                    local >= 0 && (
                      <button
                        className="primary"
                        onClick={() => show("offer", local)}
                      >
                        {jobs[local].role}
                      </button>
                    )
                  )}
                  {i === 6 && (
                    <button onClick={() => panel("realms")}>
                      Archive · {rescued(w).length}/20 rescued
                    </button>
                  )}
                  {parent && city.outing !== false && (
                    <button onClick={() => show("outing", i)}>Show Piku</button>
                  )}
                </div>
              </>
            )}
            {kind === "outing" && (
              <>
                <h2>Piku at {node[0]}</h2>
                <Portrait i={9} outfit={1} />
                <p>
                  {
                    [
                      "Piku hides a lantern under your coat.",
                      "Piku rattles the cottage key.",
                      "Piku waves at a fish.",
                      "Piku sneezes jasmine petals.",
                      "Piku counts the bells backwards.",
                      "Piku offers a bandage.",
                      "Piku chews a royal scroll.",
                      "Aunty Nila gets a great big hug.",
                      "A firefly settles on Piku’s nose.",
                      "Piku posts a drawing for you.",
                      "Piku sings along, a little out of tune.",
                      "Piku blows on your tea.",
                      "Piku points to a tiny new star.",
                      "Piku makes you a crooked garland.",
                    ][i]
                  }
                </p>
                <button onClick={close}>Hug Piku</button>
              </>
            )}
            {kind === "nursery" && (
              <>
                <small>Moon Cottage · Day {1 + Math.floor(care / 4)}</small>
                <h2>
                  Piku ·{" "}
                  {["Baby", "Crawler", "Toddler", "Little explorer"][stage]}
                </h2>
                <div
                  style={{ transform: "scale(" + (0.8 + stage * 0.12) + ")" }}
                >
                  <Portrait i={9} outfit={[1, 2, 3, 4][stage]} />
                </div>
                <p>
                  {
                    [
                      "Piku pats a hungry tummy.",
                      "Piku rolls a star ball to you.",
                      "Piku is covered in moon dust!",
                      "One last cuddle before bed.",
                    ][care % 4]
                  }
                </p>
                <div className="cityrow">
                  <button className="primary" onClick={() => show("care")}>
                    {
                      [
                        "Feed Piku",
                        "Play ball",
                        "Bubble bath",
                        "Rock to sleep",
                      ][care % 4]
                    }
                  </button>
                  {openSanctuary && (
                    <button onClick={() => openSanctuary("piku")}>
                      🐾 Raise Piku in 3D
                    </button>
                  )}
                  <button
                    onClick={() => save({ outing: city.outing === false })}
                  >
                    {city.outing === false
                      ? "Bring Piku along"
                      : "Let Piku rest here"}
                  </button>
                </div>
                <p>
                  {stage < 3
                    ? 4 - (care % 4) + " activities until the next growth stage"
                    : "Piku can explore the kingdom with you."}
                </p>
              </>
            )}
            {tended && (
              <>
                <h2>Piku ♥</h2>
                <Activity
                  kind={task}
                  {...{ tone, Portrait }}
                  finish={() => {
                    save({}, { care: care + 1 });
                    show("nursery");
                  }}
                />
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
