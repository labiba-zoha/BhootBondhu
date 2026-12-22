import React, { useState, useEffect } from "react";
import { roster, rescued } from "./realm";
import {
  chapters,
  gate,
  power,
  wall,
  obstacles as allObstacles,
  tokens,
} from "./lore";
const petni = [
  [
    10,
    "First encounter",
    "An anklet rings on an empty step. “I was here first,” says a voice.",
    "Sit beside her",
    "Grab the anklet",
    0,
    "Petni whispers the name of her childhood home.",
  ],
  [
    25,
    "The broken mirror",
    "As little Petni, you see Ma in the mirror. The real Ma always wears her ring on the left.",
    "Trust the left hand",
    "Trust the reflected right",
    1,
    "You find Ma behind the looking glass and she fastens your anklets.",
  ],
  [
    50,
    "Wedding night",
    "You are Petni. Your shadow dances on after the drums stop. It points to a loose brick.",
    "Lift the brick",
    "Keep dancing",
    0,
    "Inside is the caretaker’s key, stained with red sealing wax.",
  ],
  [
    75,
    "The hidden murderer",
    "The caretaker claims he never entered. Only his key fits the lock on the outside.",
    "Blame the musicians",
    "Show the key to the court",
    1,
    "The caretaker confesses to sealing the room. The dancers finally stop.",
  ],
  [
    100,
    "A second life",
    "Petni rests her head on your shoulder. “If I leave, will you remember me?”",
    "Offer reincarnation",
    "Invite her to stay",
    -1,
    "",
  ],
];
function Crossing({ index, ctx, back }) {
  const { data, patch, tone, Portrait } = ctx,
    w = data.world;
  const [title, icon, color, guardian, token, intro, truth, c1, r1, c2, r2] =
    chapters[index];
  const [pos, P] = useState(27),
    [taken, T] = useState([]),
    [ending, E] = useState(0),
    [msg, M] = useState(intro),
    [seal, S] = useState(false);
  const spots = tokens[index],
    obstacles = allObstacles[index];
  let open = guardian === null || w.form === guardian || seal;
  function move(k) {
    if (
      ending ||
      k < 0 ||
      k >= 63 ||
      Math.abs((pos % 9) - (k % 9)) +
        Math.abs(Math.floor(pos / 9) - Math.floor(k / 9)) !==
        1
    )
      return;
    if (obstacles.includes(k)) {
      M("Thorns. Walk around them.");
      return;
    }
    if (wall.includes(k) && (k !== 31 || !open)) {
      M(
        k === 31
          ? "Use the gate power below the map."
          : "Cross at the glowing centre gate.",
      );
      return;
    }
    P(k);
    if (spots.includes(k) && !taken.includes(k)) {
      T([...taken, k]);
      tone(655);
      M(
        taken.length === 2
          ? "The path is clear. Reach " + icon
          : "A whisper escapes the " + token + " …",
      );
    } else if (k === 35 && taken.length < 3) M("Bring all three tokens first.");
    else if (k === 31)
      M("The veil parts. Something is breathing on the other side.");
  }
  useEffect(() => {
    const key = (e) => {
      let d = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -9,
        ArrowDown: 9,
        w: -9,
        a: -1,
        s: 9,
        d: 1,
      }[e.key];
      if (d) {
        e.preventDefault();
        move(pos + d);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  function finish(n) {
    E(n);
    tone(920);
    patch({
      endings: { ...w.endings, [index]: n },
      coins: w.coins + (w.endings?.[index] ? 0 : 60),
    });
  }
  let ready = pos === 35 && taken.length === 3;
  return (
    <div className="crossing" style={{ "--hue": color }}>
      <div className="eyebrow">
        {token} {taken.length}/3 ·{" "}
        {w.endings?.[index] ? "Replay" : "Reward 60 coins"}
      </div>
      <h2>{title}</h2>
      {ending ? (
        <>
          <p>{ending === 1 ? r1 : r2}</p>
          <button className="primary" onClick={back}>
            Return to realms
          </button>
        </>
      ) : ready ? (
        <>
          <p>{truth}</p>
          <div className="actions">
            <button onClick={() => finish(1)}>{c1}</button>
            <button onClick={() => finish(2)}>{c2}</button>
          </div>
        </>
      ) : (
        <>
          <p aria-live="polite">{msg}</p>
          <div className="board">
            {Array.from({ length: 63 }, (_, k) => (
              <button
                key={k}
                aria-label={"Tile " + k}
                onClick={() => move(k)}
                className={
                  wall.includes(k)
                    ? "barrier"
                    : obstacles.includes(k)
                      ? "thorn"
                      : ""
                }
              >
                {pos === k ? (
                  <Portrait
                    i={roster[w.form] ? w.form : data.hero}
                    hero={!roster[w.form]}
                    outfit={data.rooms?.[w.form]?.outfit}
                  />
                ) : spots.includes(k) && !taken.includes(k) ? (
                  token
                ) : k === 35 ? (
                  icon
                ) : k === 31 ? (
                  open ? (
                    "✦"
                  ) : (
                    "🔒"
                  )
                ) : obstacles.includes(k) ? (
                  "♠"
                ) : wall.includes(k) ? (
                  ["🌿", "🚪", "🚧", "🌊", "🌫️", "📜", "✧", "◇"][index]
                ) : (
                  "·"
                )}
              </button>
            ))}
          </div>
          <small>
            Tap adjacent tiles or use arrows. Collect three {token} and reach{" "}
            {icon}.
          </small>
          <div className="cross">
            {[-9, -1, 9, 1].map((d, j) => (
              <button key={j} onClick={() => move(pos + d)}>
                {"↑←↓→"[j]}
              </button>
            ))}
          </div>
          {!open && (
            <button
              className="primary"
              onClick={() => {
                if (w.found.includes(guardian)) {
                  patch({ form: guardian });
                  tone(510);
                  M(power(guardian) + ". Cross the centre gate.");
                } else if (taken.length >= 2) {
                  S(true);
                  M(
                    "Two tokens awaken a borrowed power. Cross the centre gate.",
                  );
                } else
                  M("Find the two tokens on the left to borrow this power.");
              }}
            >
              {w.found.includes(guardian)
                ? "Become " + roster[guardian].name
                : "Borrow power · 2 tokens"}{" "}
              ·{" "}
              {
                ["Tree leap", "Phase", "Disguise", "Dive", "Reveal", "Read"][
                  index
                ]
              }
            </button>
          )}
          <br />
          <button onClick={back}>Leave scene</button>
        </>
      )}
    </div>
  );
}
export function Realms(ctx) {
  const { data, patch, panel, tone, visit, Portrait } = ctx,
    w = data.world,
    ids = rescued(w);
  const [tab, U] = useState("Places"),
    [current, C] = useState(null),
    [note, N] = useState("");
  const isGhost = w.form >= 0 && w.form != null;
  function swap(i) {
    patch({ form: i });
    tone(610);
    panel("");
  }
  if (current !== null)
    return <Crossing index={current} ctx={ctx} back={() => C(null)} />;
  const progress = w.memories || {},
    bond = data.rooms?.[2]?.bond || 0;
  function solve(j, result, coins) {
    patch({ memories: { ...progress, [j]: result }, coins: w.coins + coins });
    tone(810);
    N(result + " · +" + coins + " coins");
  }
  return (
    <div className="realms">
      <div className="eyebrow">
        ☾ {isGhost ? roster[w.form].name : "Human"} · ● {w.coins}
      </div>
      <h2>Spirit realms</h2>
      <div className="actions">
        {["Places", "Forms", "Jobs", "Petni"].map((label) => (
          <button
            className={tab === label ? "sel" : ""}
            key={label}
            onClick={() => {
              U(label);
              N("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {note && <p role="status">{note}</p>}
      {tab === "Places" && (
        <>
          <p>
            Explore freely on the main map. Open these portals as you earn new
            memories.
          </p>
          <div className="portals">
            {chapters.map(([name, icon, color], k) => (
              <button
                key={k}
                style={{ "--hue": color }}
                disabled={!!gate(data, k)}
                onClick={() => C(k)}
              >
                <b>
                  {icon} {name}
                </b>
                <small>
                  {gate(data, k) ||
                    (w.endings?.[k]
                      ? "✓ Ending " + w.endings[k] + " · Replay"
                      : "Enter scene ›")}
                </small>
              </button>
            ))}
          </div>
          <button onClick={() => panel("map")}>Village map</button>
        </>
      )}
      {tab === "Forms" && (
        <>
          <p>Pick a rescued spirit to control it in the world.</p>
          <button onClick={() => swap(-1)}>Return to human</button>
          {!ids.length && (
            <p>Rescue your first ghost to unlock transformations.</p>
          )}
          {ids.map((i) => (
            <button key={i} className="formrow" onClick={() => swap(i)}>
              <Portrait i={i} outfit={data.rooms?.[i]?.outfit} />
              <span>
                {roster[i].name}
                <small>{power(i)}</small>
              </span>
            </button>
          ))}
        </>
      )}
      {tab === "Jobs" && (
        <>
          <p>
            Take a story job in Lantern City. Visit Jui at Lantern Square or
            open Jobs anywhere in the capital.
          </p>
          <button className="primary" onClick={() => panel("city")}>
            Enter Lantern City
          </button>
        </>
      )}
      {tab === "Petni" && (
        <>
          <Portrait i={2} outfit={data.rooms?.[2]?.outfit} />
          <p>Petni’s life · Bond {bond}/100</p>
          {w.found.includes(2) ? (
            <button
              onClick={() => {
                visit(2);
                panel("room");
              }}
            >
              Visit Petni
            </button>
          ) : (
            <button onClick={() => panel("map")}>
              Find Petni in Old Courtyard
            </button>
          )}
          {petni.map(([min, title, q, a, b, answer, text], j) => (
            <details key={j}>
              <summary>
                {progress["pet" + j] ? "✓ " : ""}
                {min} ♥ · {title}
              </summary>
              {progress["pet" + j] ? (
                <p>{progress["pet" + j]}</p>
              ) : bond < min || !w.found.includes(2) ? (
                <p>Visit her room and pet her to reach {min} bond.</p>
              ) : j && !progress["pet" + (j - 1)] ? (
                <p>Finish the previous memory first.</p>
              ) : (
                <>
                  <p>{q}</p>
                  {[a, b].map((label, k) => (
                    <button
                      key={k}
                      onClick={() =>
                        answer !== -1 && answer !== k
                          ? N("The memory fades. Try the other choice.")
                          : solve(
                              "pet" + j,
                              text ||
                                (k
                                  ? "Petni stays at camp and hangs her bells above your door."
                                  : "Petni is reborn by the pond. Her echo remains in your book."),
                              15,
                            )
                      }
                    >
                      {label}
                    </button>
                  ))}
                </>
              )}
            </details>
          ))}
        </>
      )}
    </div>
  );
}
