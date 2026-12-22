import { City } from "./City";
import { gate, chapters } from "./lore";
import { Realms } from "./Realms";
import "./sugar.css";
import { Realm, Atlas, Camp, House, Rescue } from "./Adventure";
import { migrate, roster, rescued, landmarks } from "./realm";
import { Room, Memory, roomFor } from "./Rooms";
import { PetSanctuary3D } from "./PetSanctuary3D";
import { Walkthrough } from "./Walkthrough";
import { resetSanctuaryVitals } from "./petCareStore";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "./style.css";
import "./game-ui.css";
import { draw, heroes } from "./art";
import { play, creatures } from "./quests";

const key = "bhoot-moon-1",
  blank = { hero: 0, stage: 0, buddy: -1, cozy: false };
const boss = {
  name: "The Hollow Moon",
  place: "The last lantern",
  game: "maze",
  finale: true,
  goal: "Find the lotus within 45 seconds to break the curse.",
  story:
    "The shadow curls around your lantern. Six familiar voices whisper, “Follow the light, even when it leads away from the moon.”",
};
const whispers = [
  "The pond is still. Something beneath it calls your name.",
  "A banyan branch taps your shoulder. No wind blows.",
  "A pair of anklets rings in the empty courtyard.",
  "A blue flame drifts over the reeds.",
  "A bride hums softly behind a locked door.",
  "A stone guardian opens one eye.",
  "The moon has gone silent.",
];
const stories = [
  "“I kept one fish for you,” whispers Mechho. Inside its mouth lies a sliver of moonlight.",
  "A leaf falls into your hands. Silver veins trace a path to the old house.",
  "Petni finds her mother’s anklets. The ringing stops. A blue flame flickers across the marsh.",
  "Aleya lights the road back to the village. You spot a lonely figure beneath the lanterns.",
  "Shakchunni slips a silver bangle over your lantern. Its light reveals the forgotten shrine.",
  "“The shadow is our fear of being forgotten,” says the guardian. “Take us with you.”",
];
function Portrait({ hero, i, outfit = 0 }) {
  const ref = useRef();
  useEffect(() => {
    let c = ref.current.getContext("2d");
    c.setTransform(3, 0, 0, 3, 0, 0);
    c.clearRect(0, 0, 144, 144);
    const brush = draw(c);
    if (hero) brush.kid(72, 140, 0.95, i, 0);
    else brush.ghost(72, 74, 1, i, 0, outfit);
  }, [i, hero, outfit]);
  return <canvas width="432" height="432" className="portrait" ref={ref} />;
}
function Challenge({ q, done, toast, cozy }) {
  useEffect(() => play(q, done, toast, cozy), []);
  return <div id="modalContent" />;
}
let audio;
function chime(freq = 520) {
  try {
    audio ??= new AudioContext();
    audio.resume();
    let o = audio.createOscillator(),
      g = audio.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    o.connect(g);
    g.connect(audio.destination);
    g.gain.setValueAtTime(0.07, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.55);
    o.start();
    o.stop(audio.currentTime + 0.58);
  } catch {}
}
function App() {
  const [room, visit] = useState(0);
  const tone = (f) => sound && chime(f);
  const [save, S] = useState(() => {
    try {
      return migrate(JSON.parse(localStorage.getItem(key)));
    } catch {
      return null;
    }
  });
  const data = save || migrate(blank),
    dataRef = useRef(data),
    [home, H] = useState(true),
    [box, B] = useState(""),
    [msg, M] = useState(""),
    [mark, setMark] = useState(null),
    [wild, selectWild] = useState(null),
    [mission, setMission] = useState(0),
    [sound, A] = useState(true),
    [code, C] = useState(""),
    [pick, P] = useState(0),
    [easy, E] = useState(false),
    [replay, R] = useState(null),
    [guideTab, setGuideTab] = useState(null),
    [sanctuaryPet, setSanctuaryPet] = useState(null),
    [bookFilter, setBookFilter] = useState("rescued"),
    [menuTab, setMenuTab] = useState("game");
  dataRef.current = data;

  const ref = useRef(),
    notice = useRef(),
    fileRef = useRef(),
    stage = data.stage,
    w = data.world,
    owned = rescued(w),
    q = replay || creatures[mission] || boss;

  function toast(s) {
    M(s);
    clearTimeout(notice.current);
    notice.current = setTimeout(() => M(""), 2400);
  }
  function store(nextOrUpdater) {
    const prev = dataRef.current;
    const v =
      typeof nextOrUpdater === "function" ? nextOrUpdater(prev) : nextOrUpdater;
    dataRef.current = v;
    if (save && v.world && v.stage >= prev.stage) {
      const unlocked = chapters.filter((_, i) => gate(prev, i) && !gate(v, i));
      if (unlocked.length)
        toast("Unlocked · " + unlocked.map((a) => a[0]).join(", "));
    }
    S(v);
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      toast("Local save unavailable. Keep this window open.");
    }
  }
  function panel(b) {
    B(b);
  }
  function patch(changes) {
    store((prev) => ({
      ...prev,
      world: { ...prev.world, ...changes },
    }));
  }
  function openSanctuary(petId = null) {
    if (typeof petId === "number") visit(petId);
    setSanctuaryPet(petId);
    setGuideTab(null);
    panel("sanctuary");
  }
  function openWalkthrough(tab = "overview") {
    setGuideTab(tab);
  }
  function begin(v) {
    resetSanctuaryVitals();
    store(migrate(v));
    setMark(null);
    R(null);
    H(false);
    panel("story");
  }
  function meet(a) {
    if (a.wild) {
      selectWild(a);
      panel("rescue");
      return;
    }
    const i = a.id;
    if (i === 6) {
      panel("homecamp");
      return;
    }
    if (i === 7) {
      panel("door");
      return;
    }
    if (i === 8 && stage !== 6) {
      panel(stage === 7 ? "ending" : "gate");
      return;
    }
    if (w.found.includes(i)) {
      openSanctuary(i);
      return;
    }
    setMission(i);
    R(null);
    panel("intro");
  }
  useEffect(() => {
    if (!home) return;
    let canvas = ref.current,
      art = draw(canvas.getContext("2d")),
      frame;
    function tick(t) {
      if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
      }
      art.scene(innerWidth, innerHeight, t / 1000, true, data, 0, -1);
      frame = requestAnimationFrame(tick);
    }
    tick(0);
    return () => cancelAnimationFrame(frame);
  }, [home]);

  useEffect(() => {
    function onKey(e) {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();

      if (e.key === "Escape") {
        if (guideTab) {
          setGuideTab(null);
          return;
        }
        if (box === "city") return;
        if (box) {
          R(null);
          panel("");
        } else if (!home) {
          setMenuTab("game");
          panel("menu");
        }
        return;
      }

      if (guideTab) return;

      if (k === "g" && !e.repeat && box !== "play") {
        e.preventDefault();
        openWalkthrough(box === "city" ? "city" : "overview");
        return;
      }

      if (!home && !box && !e.repeat) {
        if (k === "m") {
          e.preventDefault();
          panel("map");
        } else if (k === "b") {
          e.preventDefault();
          panel("book");
        } else if (k === "p") {
          e.preventDefault();
          openSanctuary(data.buddy >= 0 ? data.buddy : null);
        } else if (k === "r") {
          e.preventDefault();
          panel("realms");
        } else if (k === "k") {
          e.preventDefault();
          panel("city");
        }
      }
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [box, home, guideTab, data.buddy]);

  function done(win) {
    tone(win ? 880 : 175);
    if (!win) {
      panel("lose");
      return;
    }
    if (replay) {
      panel("win");
      return;
    }
    if (mission === 8) {
      store((prev) => ({
        ...prev,
        stage: 7,
        world: { ...prev.world, coins: prev.world.coins + 100 },
      }));
      panel("ending");
      return;
    }
    visit(mission);
    store((prev) => ({
      ...prev,
      stage: prev.stage + 1,
      buddy: mission,
      world: {
        ...prev.world,
        found: [...prev.world.found, mission],
        coins: prev.world.coins + 40 + prev.world.tent * 5,
      },
    }));
    panel("memory");
  }
  async function sync(load) {
    try {
      if (location.protocol === "file:") throw Error();
      let r = await fetch(
        "/api/saves" + (load ? "/" + encodeURIComponent(code.trim()) : ""),
        load
          ? {}
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            },
      );
      if (!r.ok) throw Error();
      let v = await r.json();
      if (load) {
        if (!Number.isInteger(v.stage)) throw Error();
        begin(v);
      } else {
        C(v.code);
        toast("Backup created. Keep your code.");
      }
    } catch {
      toast("Check your code and run the Spring Boot server with React.");
    }
  }
  function exportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bhootbondhu-${heroes[data.hero].toLowerCase()}-save.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Save exported!");
  }
  function importJson(ev) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Number.isInteger(parsed.stage)) throw Error();
        store(migrate(parsed));
        H(false);
        panel("");
        toast("Save loaded!");
      } catch {
        toast("Invalid save file.");
      }
    };
    reader.readAsText(file);
    ev.target.value = "";
  }
  const button = (label, fn) => (
    <button className="primary" onClick={fn}>
      {label}
    </button>
  );

  // Build filtered roster for Spirit Book
  const bookItems = roster
    .map((entry, idx) => ({
      ...entry,
      idx,
      isStory: idx < 6,
      isOwned: owned.includes(idx),
      bond: roomFor(data, idx).bond || 0,
    }))
    .filter((item) => {
      if (bookFilter === "rescued") return item.isOwned;
      if (bookFilter === "missing") return !item.isOwned;
      if (bookFilter === "story") return item.isStory;
      if (bookFilter === "wandering") return !item.isStory;
      return true;
    })
    .sort((a, b) => {
      if (a.idx === data.buddy) return -1;
      if (b.idx === data.buddy) return 1;
      if (a.isOwned !== b.isOwned) return a.isOwned ? -1 : 1;
      return a.idx - b.idx;
    });

  return (
    <>
      {home ? (
        <canvas id="scene" ref={ref} />
      ) : (
        <Realm
          {...{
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
          }}
        />
      )}
      {box !== "city" && box !== "sanctuary" && box !== "room" && (
        <div id="top">
          {home && <div className="chip">☾ নিশি গ্রাম</div>}
          <div className="row">
            <button onClick={() => openWalkthrough("overview")} title="Full Game Walkthrough [G]">
              📖 Walkthrough
            </button>
            <button
              onClick={() => {
                A(!sound);
                if (!sound) chime();
              }}
            >
              {sound ? "♫ On" : "♫ Off"}
            </button>
            <button
              onClick={() => {
                setMenuTab("game");
                panel("menu");
              }}
            >
              ☰ Menu
            </button>
          </div>
        </div>
      )}
      {home ? (
        <div id="title">
          <h1>
            Bhoot<span>Bondhu</span>
          </h1>
          <div className="sub">Lantern City</div>
          <p>
            One lantern. Two worlds.
            <br />
            Bring the moon back to Nishi Gram.
          </p>
          {save && (
            <div className="titleSaveSummary">
              <span>
                {heroes[data.hero]} · {data.cozy ? "Cozy" : "Spooky"}
              </span>
              <span>
                ☾ {w.found.length}/6 · ✧ {owned.length}/33 · ● {w.coins}
              </span>
            </div>
          )}
          <div className="row">
            {save &&
              button("Continue", () => {
                H(false);
                panel("");
              })}
            <button
              className={save ? "" : "primary"}
              onClick={() => panel("choose")}
            >
              {save ? "New game" : "Start adventure"}
            </button>
            <button onClick={() => openWalkthrough("overview")}>
              📖 Full Walkthrough
            </button>
          </div>
        </div>
      ) : null}
      {box === "city" ? (
        <City
          {...{
            data,
            patch,
            panel,
            Portrait,
            tone,
            openWalkthrough,
            openSanctuary,
            sound,
            toggleSound: () => {
              A(!sound);
              if (!sound) chime();
            },
          }}
        />
      ) : box === "sanctuary" || box === "room" ? (
        <PetSanctuary3D
          data={data}
          initialPetId={box === "room" ? room : sanctuaryPet}
          store={store}
          patch={patch}
          panel={(nextPanel) => {
            if (nextPanel === "sanctuary") openSanctuary();
            else panel(nextPanel);
          }}
          visit={visit}
          tone={tone}
          toast={toast}
          Portrait={Portrait}
          onClose={() => panel("")}
        />
      ) : (
        box && (
          <div className="shade">
            <section
              key={box}
              className="panel"
              role="dialog"
              aria-label="Adventure"
            >
              <button
                className="close"
                aria-label="Close"
                onClick={() => {
                  R(null);
                  panel("");
                }}
              >
                ×
              </button>
              {box === "realms" && (
                <Realms
                  {...{
                    data,
                    patch,
                    panel,
                    Portrait,
                    tone,
                    toast,
                    store,
                    visit,
                  }}
                />
              )}
              {box === "map" && <Atlas {...{ data, patch, panel, setMark }} />}
              {box === "homecamp" && (
                <Camp {...{ data, patch, panel, tone, Portrait }} />
              )}

              {box === "gate" && (
                <>
                  <h2>Moon Gate</h2>
                  <p>
                    Find all six story spirits first. You have {stage} moon
                    shards.
                  </p>
                  <button onClick={() => panel("map")}>Map</button>
                </>
              )}
              {box === "door" && (
                <>
                  <h2>Infinity House</h2>
                  <p>
                    Floor {w.floor + 1} waits. A shadow follows every few steps.
                    Take the diamonds and reach the glowing exit. Leaving resets
                    this floor only.
                  </p>
                  {button("Enter floor " + (w.floor + 1), () => panel("house"))}
                  <br />
                  <button onClick={() => panel("")}>Return to world</button>
                </>
              )}
              {box === "house" && <House {...{ data, patch, panel, tone }} />}
              {box === "rescue" && (
                <>
                  <Portrait i={wild.id + 6} />
                  <Rescue
                    a={wild}
                    win={() => {
                      visit(wild.id + 6);
                      store((prev) => ({
                        ...prev,
                        buddy: wild.id + 6,
                        world: {
                          ...prev.world,
                          lost: [...prev.world.lost, wild.id],
                          coins: prev.world.coins + 15 + prev.world.tent * 5,
                        },
                      }));
                      tone(820);
                      toast(
                        wild.name + " freed! +" + (15 + w.tent * 5) + " coins",
                      );
                      openSanctuary(wild.id + 6);
                    }}
                  />
                </>
              )}
              {box === "choose" && (
                <>
                  <h2>Choose your explorer</h2>
                  <p>Every hero carries a lantern and the same magic.</p>
                  <div
                    className="grid"
                    style={{ gridTemplateColumns: "repeat(2,1fr)" }}
                  >
                    {heroes.map((name, i) => (
                      <button
                        key={name}
                        className={pick === i ? "sel" : ""}
                        onClick={() => P(i)}
                      >
                        <Portrait hero i={i} />
                        {name}
                      </button>
                    ))}
                  </div>
                  <div className="row">
                    <button
                      className={!easy ? "sel" : ""}
                      onClick={() => E(false)}
                    >
                      Spooky
                    </button>
                    <button
                      className={easy ? "sel" : ""}
                      onClick={() => E(true)}
                    >
                      Cozy
                    </button>
                  </div>
                  <small>
                    {easy
                      ? "Double time and no roaming shadows."
                      : "Timed challenges and roaming shadows."}
                  </small>
                  <br />
                  {button(
                    save ? "Replace save and start" : "Enter the village",
                    () => begin({ ...blank, hero: pick, cozy: easy }),
                  )}
                </>
              )}
              {box === "story" && (
                <>
                  <div className="eyebrow">Chapter 1 · Nishi Gram</div>
                  <h2>The night the moon fell</h2>
                  <p>
                    “{heroes[data.hero]}, wake up!” A tiny voice slips through
                    your window. The moon has cracked into six shards, and six
                    frightened spirits hold them across the village.
                  </p>
                  <p>
                    Follow your Quest Tracker on the top-left, visit the 3D Pet
                    Sanctuary to raise spirits, or travel to Lantern City for
                    detective stories and Baby Piku.
                  </p>
                  <div className="row">
                    {button("Start Chapter 1 · Track Shapla Pond", () => {
                      const pond = landmarks.find((l) => l.id === 0);
                      setMark(pond);
                      panel("");
                      toast("Follow the gold marker West to Shapla Pond!");
                    })}
                    <button onClick={() => openWalkthrough("story")}>
                      📖 Open Walkthrough
                    </button>
                  </div>
                </>
              )}
              {box === "intro" && (
                <>
                  <Portrait
                    i={replay ? creatures.indexOf(q) : Math.min(mission, 5)}
                  />
                  <h2>{q.name}</h2>
                  <p>
                    {!replay && whispers[Math.min(mission, 6)]} {q.story}
                  </p>
                  <strong>{q.goal}</strong>
                  {data.cozy && <p>Cozy mode doubles the time shown above.</p>}
                  <br />
                  {button("Begin challenge", () => panel("play"))}
                </>
              )}
              {box === "play" && (
                <Challenge q={q} done={done} toast={toast} cozy={data.cozy} />
              )}
              {box === "lose" && (
                <>
                  <h2>The mist returns</h2>
                  <p>
                    Your friends are still with you. Try again as often as you
                    like.
                  </p>
                  {button("Try again", () => panel("play"))}
                </>
              )}
              {(box === "memory" || box === "past") && (
                <Memory
                  i={room}
                  Portrait={Portrait}
                  tone={tone}
                  next={() => panel(box === "past" ? "sanctuary" : "win")}
                  label={box === "past" ? "Back to 3D Sanctuary" : "Finish memory"}
                />
              )}
              {box === "win" && (
                <>
                  <Portrait i={replay ? creatures.indexOf(replay) : room} />
                  <h2>
                    {replay
                      ? "Well played!"
                      : creatures[room].name + " joined you!"}
                  </h2>
                  <p>
                    {replay
                      ? "Your adventure progress is safe."
                      : stories[room]}
                  </p>
                  {!replay && (
                    <>
                      <button onClick={() => openSanctuary(room)}>
                        🐾 Visit in 3D Pet Sanctuary
                      </button>
                      <br />
                    </>
                  )}
                  {button(
                    replay ? "Back to spirit book" : "Explore world",
                    () => {
                      R(null);
                      panel(replay ? "book" : "");
                    },
                  )}
                </>
              )}
              {box === "book" && (
                <>
                  <div className="eyebrow">
                    Rescued · {owned.length} / 33 ({w.found.length}/6 Story ·{" "}
                    {w.lost.length}/27 Wandering)
                  </div>
                  <h2>Spirit book</h2>
                  <div className="row" style={{ marginBottom: 10 }}>
                    <button
                      className="primary"
                      onClick={() => openSanctuary(data.buddy >= 0 ? data.buddy : null)}
                    >
                      🐾 Open 3D Pet Sanctuary
                    </button>
                    <button onClick={() => openWalkthrough("spirits")}>
                      📖 Spirit Guide
                    </button>
                  </div>
                  <div className="bookTabs">
                    {[
                      ["rescued", `Rescued (${owned.length})`],
                      ["story", "Story (6)"],
                      ["wandering", "Wandering (27)"],
                      ["missing", `Missing (${33 - owned.length})`],
                      ["all", "All (33)"],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        className={bookFilter === id ? "sel" : ""}
                        onClick={() => setBookFilter(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="grid album">
                    {bookItems.map((item) => (
                      <div
                        key={item.idx}
                        className={`bookCard ${data.buddy === item.idx ? "sel" : ""} ${!item.isOwned ? "lockedCard" : ""}`}
                      >
                        <button
                          disabled={!item.isOwned}
                          onClick={() => openSanctuary(item.idx)}
                        >
                          <Portrait
                            i={item.idx}
                            outfit={item.isOwned ? roomFor(data, item.idx).outfit : 0}
                          />
                          {item.name}
                          <small>
                            {item.isOwned
                              ? data.buddy === item.idx
                                ? `Following · ♥ ${item.bond}`
                                : `${item.place} · ♥ ${item.bond}`
                              : `In ${item.place}`}
                          </small>
                        </button>
                        {!item.isOwned && (
                          <button
                            className="trackMiniBtn"
                            onClick={() => {
                              const dest = item.isStory
                                ? landmarks.find((l) => l.id === item.idx)
                                : item;
                              if (dest) setMark(dest);
                              panel("");
                              toast(`Tracking ${item.name} in ${item.place}`);
                            }}
                          >
                            Track
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {!bookItems.length && (
                    <p>No spirits match this filter yet. Open Map or Track missing spirits!</p>
                  )}
                  {data.buddy >= 0 && data.buddy < 6 && (
                    <button
                      onClick={() => {
                        R(creatures[data.buddy]);
                        panel("intro");
                      }}
                    >
                      Replay {roster[data.buddy].name} mission
                    </button>
                  )}
                </>
              )}
              {box === "menu" && (
                <>
                  <div className="eyebrow">Game Menu</div>
                  <h2>Lantern Keeper</h2>
                  <div className="bookTabs">
                    {[
                      ["game", "Overview"],
                      ["controls", "Controls"],
                      ["save", "Save & Backup"],
                    ].map(([id, label]) => (
                      <button
                        key={id}
                        className={menuTab === id ? "sel" : ""}
                        onClick={() => setMenuTab(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {menuTab === "game" && (
                    <div className="menuStack">
                      <button className="primary" onClick={() => panel("")}>
                        ▶ Resume Game
                      </button>
                      <button onClick={() => openWalkthrough("overview")}>
                        📖 Full Game Walkthrough
                      </button>
                      {!home && (
                        <button onClick={() => openSanctuary()}>
                          🐾 Open 3D Pet Sanctuary
                        </button>
                      )}
                      {!home && (
                        <button
                          onClick={() => {
                            patch({ x: 1260, y: 1340 });
                            panel("");
                            toast("Warped to Firefly Camp");
                          }}
                        >
                          ⛺ Warp to Firefly Camp
                        </button>
                      )}
                      <button
                        onClick={() => {
                          store((prev) => ({ ...prev, cozy: !prev.cozy }));
                          toast(
                            !data.cozy
                              ? "Cozy mode enabled (no shadows, 2× timer)"
                              : "Spooky mode enabled",
                          );
                        }}
                      >
                        Mode: {data.cozy ? "Cozy (Switch to Spooky)" : "Spooky (Switch to Cozy)"}
                      </button>
                      {save && (
                        <button
                          onClick={() => {
                            H(true);
                            panel("");
                          }}
                        >
                          Return to Title Screen
                        </button>
                      )}
                    </div>
                  )}
                  {menuTab === "controls" && (
                    <div className="controlsTable">
                      <div><b>WASD / Arrow Keys</b><span>Walk around Village & City</span></div>
                      <div><b>Click / Tap Ground</b><span>Auto-walk to destination</span></div>
                      <div><b>E or Space</b><span>Talk / Interact / Lantern Ward</span></div>
                      <div><b>P</b><span>Open 3D Pet Sanctuary</span></div>
                      <div><b>M / B / R / K</b><span>Map / Spirits / Realms / City</span></div>
                      <div><b>G</b><span>Open Full Game Walkthrough</span></div>
                      <div><b>Esc</b><span>Pause Menu / Close Dialog</span></div>
                    </div>
                  )}
                  {menuTab === "save" && (
                    <div className="menuStack">
                      <p>
                        Progress saves automatically in your browser. You can
                        also export a backup JSON file or sync with the optional
                        Spring Boot server.
                      </p>
                      <div className="row">
                        <button disabled={!save} onClick={exportJson}>
                          Export Save (.json)
                        </button>
                        <button onClick={() => fileRef.current?.click()}>
                          Import Save (.json)
                        </button>
                        <input
                          ref={fileRef}
                          type="file"
                          accept="application/json"
                          hidden
                          onChange={importJson}
                        />
                      </div>
                      <h3>Optional server backup</h3>
                      <small>
                        Run the project with Spring Boot to create or restore a
                        save code.
                      </small>
                      <input
                        aria-label="Save code"
                        placeholder="Paste a save code"
                        value={code}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => C(e.target.value)}
                      />
                      <div className="row">
                        <button disabled={!save} onClick={() => sync(false)}>
                          Get code
                        </button>
                        <button disabled={!code} onClick={() => sync(true)}>
                          Load save
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
              {box === "ending" && (
                <>
                  <div className="eyebrow">All six spirits rescued</div>
                  <h2>Moonrise over Nishi Gram</h2>
                  <p>
                    The shadow shrinks to a trembling little ghost. “Is there
                    room for one more?” it asks. You lift the lantern. Seven
                    small hands reach for yours, and the moon rises whole.
                  </p>
                  <p>
                    Exploration remains open! Check the Walkthrough for the 8
                    Spirit Realms, Lantern City jobs, Piku, and Petni's 5
                    memories.
                  </p>
                  <div className="row">
                    {button("See your friends", () => panel("book"))}
                    <button onClick={() => openWalkthrough("realms")}>
                      📖 Post-Moon Guide
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>
        )
      )}
      {guideTab && (
        <Walkthrough
          data={data}
          initialTab={guideTab}
          inTitleScreen={home}
          onClose={() => setGuideTab(null)}
          onTrack={(target) => {
            setMark(target);
            toast("Tracking " + target.name);
          }}
          onFastTravel={(lm) => {
            patch({ x: lm.x, y: lm.y + 66 });
            setMark(null);
            toast("Fast traveled to " + lm.name);
          }}
          onOpenPanel={(targetPanel) => {
            setGuideTab(null);
            if (targetPanel === "sanctuary") openSanctuary();
            else panel(targetPanel);
          }}
        />
      )}
      {msg && (
        <div className="chip" id="msg">
          {msg}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
