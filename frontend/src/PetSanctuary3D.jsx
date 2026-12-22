import React, { useEffect, useMemo, useRef, useState } from "react";
import { roster, rescued } from "./realm";
import { roomFor, Room } from "./Rooms";
import { createPetSanctuaryScene } from "./petScene3D";
import {
  loadSanctuaryVitals,
  saveSanctuaryVitals,
  getPetVitals,
  getPetMood,
  applyXp,
} from "./petCareStore";

const CHOICES = {
  theme: ["Blood moon", "Haunted", "Night tide", "Amber"],
  outfit: ["Natural", "Bow", "Witch", "Vampire", "Bunny"],
  rug: ["Lotus", "Web", "Stars", "Bare"],
  shelf: ["Flowers", "Candles", "Pumpkin", "Kitten"],
};

const TREATS = [
  { id: "payesh", name: "Payesh Bowl", icon: "🍚", cost: 0, fill: 22, bond: 3, color: "#fff1d0" },
  { id: "mango", name: "Ripe Mango", icon: "🥭", cost: 4, fill: 34, bond: 5, color: "#ffb84d" },
  { id: "fish", name: "Moon Fish", icon: "🐟", cost: 6, fill: 40, bond: 7, color: "#8ae0d2" },
  { id: "tea", name: "Lotus Tea", icon: "🍵", cost: 5, fill: 26, bond: 6, energy: 18, color: "#b6f09c" },
];

export function PetSanctuary3D({
  data,
  initialPetId,
  store,
  patch,
  panel,
  visit,
  tone,
  toast,
  Portrait,
  onClose,
}) {
  const w = data.world;
  const owned = rescued(w);
  const pikuAdopted = !!w.memories?.job5;
  const pikuStage = Math.min(3, Math.floor((w.care || 0) / 4));

  // Build selectable roster inside Sanctuary: Piku (if adopted) + all rescued spirits + Starter Firefly if empty
  const pets = useMemo(() => {
    const list = [];
    if (pikuAdopted) {
      list.push({
        key: "piku",
        id: 9,
        isPiku: true,
        isStarter: false,
        name: "Piku",
        sub: ["Baby", "Crawler", "Toddler", "Little explorer"][pikuStage],
      });
    }
    owned.forEach((id) => {
      list.push({
        key: String(id),
        id,
        isPiku: false,
        isStarter: false,
        name: roster[id].name,
        sub: roster[id].place,
      });
    });
    if (!list.length) {
      list.push({
        key: "starter",
        id: 0,
        isPiku: false,
        isStarter: true,
        name: "Camp Firefly",
        sub: "Starter Spirit · Rescue ghosts to expand!",
      });
    }
    return list;
  }, [owned, pikuAdopted, pikuStage]);

  const [activeKey, setActiveKey] = useState(() => {
    if (initialPetId === "piku" && pikuAdopted) return "piku";
    if (typeof initialPetId === "number" && owned.includes(initialPetId)) {
      return String(initialPetId);
    }
    return pets[0]?.key || "starter";
  });

  const activePet = pets.find((p) => p.key === activeKey) || pets[0];
  const [mode, setMode] = useState("pet");
  const [decorOpen, setDecorOpen] = useState(false);
  const [decorTab, setDecorTab] = useState("theme");
  const [undo, setUndo] = useState(null);
  const [webglError, setWebglError] = useState(false);
  const [banner, setBanner] = useState("Drag or click your 3D spirit to pet — drag background to orbit 360°!");
  const [allVitals, setAllVitals] = useState(() => loadSanctuaryVitals());

  const canvasWrapRef = useRef(null);
  const sceneCtrlRef = useRef(null);
  const latestRef = useRef({});

  const room = activePet.isPiku || activePet.isStarter
    ? roomFor(data, 0)
    : roomFor(data, activePet.id);
  const bond = activePet.isPiku
    ? Math.min(100, (w.care || 0) * 8 + 4)
    : activePet.isStarter
      ? 0
      : room.bond || 0;

  const vitals = getPetVitals(allVitals, activePet.key);
  const mood = mode === "sleep" ? "Dreaming 💤" : getPetMood(vitals);

  function updateVitals(mutator, xpGain = 10) {
    setAllVitals((prev) => {
      const cur = getPetVitals(prev, activePet.key);
      const mutated = mutator(cur);
      const { next, leveledUp } = applyXp(mutated, xpGain);
      const updatedAll = { ...prev, [activePet.key]: next };
      saveSanctuaryVitals(updatedAll);
      if (leveledUp) {
        tone(940);
        toast(`${activePet.name} reached Care Lv. ${next.level}! (+10 coins)`);
        store((prev) => ({
          ...prev,
          world: { ...prev.world, coins: prev.world.coins + 10 },
        }));
      }
      return updatedAll;
    });
  }

  function addBond(delta) {
    if (activePet.isStarter) return;
    if (activePet.isPiku) {
      store((prev) => ({
        ...prev,
        world: { ...prev.world, care: (prev.world.care || 0) + 1 },
      }));
      return;
    }
    store((prev) => {
      const curRoom = roomFor(prev, activePet.id);
      const nextBond = Math.min(100, (curRoom.bond || 0) + delta);
      return {
        ...prev,
        rooms: {
          ...prev.rooms,
          [activePet.id]: { ...curRoom, bond: nextBond },
        },
      };
    });
  }

  function changeRoom(partial) {
    const targetId = activePet.isPiku || activePet.isStarter ? 0 : activePet.id;
    setUndo(roomFor(data, targetId));
    tone(540);
    store((prev) => {
      const curRoom = roomFor(prev, targetId);
      return {
        ...prev,
        rooms: {
          ...prev.rooms,
          [targetId]: { ...curRoom, ...partial, bond: curRoom.bond || 0 },
        },
      };
    });
  }

  // Keep latest callbacks accessible to Three.js scene
  latestRef.current = {
    activePet,
    bond,
    w,
    tone,
    toast,
    store,
    patch,
    addBond,
    updateVitals,
    setBanner,
    setMode,
  };

  useEffect(() => {
    if (!canvasWrapRef.current) return;
    const companions = owned
      .filter((id) => String(id) !== activePet.key)
      .slice(0, 3)
      .map((id) => ({ id, outfit: roomFor(data, id).outfit }));

    const ctrl = createPetSanctuaryScene(
      canvasWrapRef.current,
      {
        petId: activePet.id,
        isPiku: activePet.isPiku,
        isStarter: activePet.isStarter,
        pikuStage,
        room,
        companions,
      },
      {
        onPetTap() {
          const L = latestRef.current;
          L.tone(620 + L.bond * 2);
          L.addBond(5);
          L.updateVitals(
            (v) => ({
              ...v,
              joy: Math.min(100, v.joy + 8),
              energy: Math.max(25, v.energy - 1),
            }),
            8,
          );
          L.setBanner(`${L.activePet.name} loves that! (+5 Bond ♥)`);
        },
        onPetStroke() {
          const L = latestRef.current;
          L.tone(710 + L.bond * 2);
          L.addBond(2);
          L.updateVitals(
            (v) => ({ ...v, joy: Math.min(100, v.joy + 5) }),
            5,
          );
          L.setBanner(`Gentle petting! ${L.activePet.name} is purring ♥`);
        },
        onFeedTap() {
          const L = latestRef.current;
          L.tone(690);
          L.addBond(3);
          L.updateVitals(
            (v) => ({
              ...v,
              fullness: Math.min(100, v.fullness + 18),
              joy: Math.min(100, v.joy + 6),
            }),
            10,
          );
          L.setBanner(`Yum! ${L.activePet.name} munched a bowl of Payesh!`);
        },
        onBallKick() {
          const L = latestRef.current;
          L.tone(520);
          L.setBanner("Star Ball launched! Watch your spirit chase & boop it!");
        },
        onPetCatchBall() {
          const L = latestRef.current;
          L.tone(860);
          L.addBond(3);
          L.updateVitals(
            (v) => ({
              ...v,
              joy: Math.min(100, v.joy + 14),
              energy: Math.max(25, v.energy - 4),
              fullness: Math.max(25, v.fullness - 2),
            }),
            12,
          );
          if (!L.activePet.isStarter) {
            L.store((prev) => ({
              ...prev,
              world: { ...prev.world, coins: prev.world.coins + 2 },
            }));
            L.setBanner(`Nice rally! +2 coins & +14 Joy ⚽`);
          } else {
            L.setBanner("Boop! Great rally! ⚽");
          }
        },
        onBubblePop(left) {
          const L = latestRef.current;
          L.tone(600 + (10 - left) * 45);
          L.setBanner(
            left > 0
              ? `Scrubbing bubbles... ${left} left! 🫧`
              : "Sparkling clean! ✨",
          );
        },
        onBathComplete() {
          const L = latestRef.current;
          L.tone(920);
          L.addBond(5);
          L.updateVitals(
            (v) => ({
              ...v,
              clean: 100,
              joy: Math.min(100, v.joy + 12),
            }),
            18,
          );
          L.setBanner(`${L.activePet.name} is sparkling clean! (+5 Bond ✨)`);
        },
        onWake() {
          const L = latestRef.current;
          L.tone(560);
          L.setMode("pet");
          L.setBanner(`${L.activePet.name} woke up refreshed!`);
        },
      },
    );

    if (ctrl.error) {
      setWebglError(true);
      return;
    }
    sceneCtrlRef.current = ctrl;
    return () => {
      ctrl.dispose();
      sceneCtrlRef.current = null;
    };
  }, []);

  // Push config changes to live 3D scene
  useEffect(() => {
    if (!sceneCtrlRef.current) return;
    const companions = owned
      .filter((id) => String(id) !== activePet.key)
      .slice(0, 3)
      .map((id) => ({ id, outfit: roomFor(data, id).outfit }));
    sceneCtrlRef.current.updateConfig({
      petId: activePet.id,
      isPiku: activePet.isPiku,
      isStarter: activePet.isStarter,
      pikuStage,
      room,
      companions,
    });
  }, [activePet.id, activePet.isPiku, activePet.isStarter, pikuStage, room.theme, room.outfit, room.rug, room.shelf, owned.length]);

  useEffect(() => {
    if (!sceneCtrlRef.current) return;
    sceneCtrlRef.current.setMode(mode);
  }, [mode]);

  // Passive energy recovery while sleeping
  useEffect(() => {
    if (mode !== "sleep") return;
    const id = setInterval(() => {
      updateVitals(
        (v) => ({ ...v, energy: Math.min(100, v.energy + 12) }),
        4,
      );
      if (!activePet.isStarter && activePet.isPiku) {
        addBond(1);
      }
    }, 1800);
    return () => clearInterval(id);
  }, [mode, activePet.key]);

  function selectMode(nextMode) {
    setMode(nextMode);
    tone(500);
    if (nextMode === "pet")
      setBanner("Drag or click your 3D spirit to pet — drag room to orbit 360°!");
    if (nextMode === "feed")
      setBanner("Pick a treat below or tap your spirit to toss a bowl of Payesh!");
    if (nextMode === "play")
      setBanner("Click the 3D Star Ball or floor to toss & play fetch!");
    if (nextMode === "bath")
      setBanner("Swipe or tap the 3D soap bubbles around your spirit to scrub clean!");
    if (nextMode === "sleep") {
      setBanner(`${activePet.name} floats to the cozy bed to rest & recharge...`);
      updateVitals((v) => ({ ...v, energy: Math.min(100, v.energy + 15) }), 8);
      if (!activePet.isStarter && !activePet.isPiku) addBond(2);
    }
  }

  function feedTreat(tr) {
    if (tr.cost > 0 && w.coins < tr.cost) {
      toast("Not enough coins for " + tr.name);
      return;
    }
    if (tr.cost > 0) {
      store((prev) => ({
        ...prev,
        world: {
          ...prev.world,
          coins: Math.max(0, prev.world.coins - tr.cost),
        },
      }));
    }
    sceneCtrlRef.current?.triggerFeed(tr.color);
    tone(740);
    addBond(tr.bond);
    updateVitals(
      (v) => ({
        ...v,
        fullness: Math.min(100, v.fullness + tr.fill),
        energy: Math.min(100, v.energy + (tr.energy || 4)),
        joy: Math.min(100, v.joy + 8),
      }),
      12,
    );
    setBanner(`Fed ${tr.name}! (+${tr.fill}% Fullness, +${tr.bond} Bond ♥)`);
  }

  // Fallback to classic SVG room if WebGL fails
  if (webglError && !activePet.isStarter && !activePet.isPiku) {
    return (
      <div className="shade">
        <section className="panel" role="dialog" aria-label="Pet Room">
          <button className="close" onClick={onClose}>
            ×
          </button>
          <Room i={activePet.id} {...{ data, store, panel, Portrait, tone }} />
        </section>
      </div>
    );
  }

  const petniNextMilestone =
    activePet.id === 2 && !activePet.isStarter
      ? [10, 25, 50, 75, 100].find((m) => !w.memories?.["pet" + [10, 25, 50, 75, 100].indexOf(m)])
      : null;

  return (
    <div className="sanctuaryRoot" role="dialog" aria-label="3D Pet Sanctuary">
      <div className="sanctuaryViewport" ref={canvasWrapRef} />

      {/* Top Navigation & Pet Switcher */}
      <header className="sanctuaryTop">
        <div className="sanctuaryTopLeft">
          <button className="sanctuaryBackBtn" onClick={onClose}>
            ‹ Exit 3D Sanctuary
          </button>
          <div className="sanctuaryPetBadge">
            <strong>{activePet.name}</strong>
            <small>
              Lv.{vitals.level} · {mood}
            </small>
          </div>
        </div>

        <div className="sanctuaryCamPills">
          <button onClick={() => sceneCtrlRef.current?.setCameraPreset("front")}>
            Front
          </button>
          <button onClick={() => sceneCtrlRef.current?.setCameraPreset("close")}>
            Close-up
          </button>
          <button onClick={() => sceneCtrlRef.current?.setCameraPreset("room")}>
            Room
          </button>
          <button onClick={() => sceneCtrlRef.current?.setCameraPreset("bed")}>
            Bed
          </button>
        </div>

        <div className="sanctuaryTopRight">
          <div className="sanctuaryCoins">● {w.coins}</div>
          <button onClick={() => panel("book")}>Spirit Book ({owned.length})</button>
        </div>
      </header>

      {/* Left Pet Vitals & Stats Panel */}
      <aside className="sanctuaryVitals">
        <div className="vitalHeader">
          <span>{activePet.sub}</span>
          <b>
            {activePet.isStarter
              ? "Starter Preview"
              : bond >= 100
                ? "Soulbound ♥"
                : `Bond ${bond}/100`}
          </b>
        </div>
        <div className="vitalRow">
          <span>♥ Bond</span>
          <progress max={100} value={bond} />
          <em>{bond}</em>
        </div>
        <div className="vitalRow">
          <span>🍚 Full</span>
          <progress max={100} value={vitals.fullness} />
          <em>{vitals.fullness}%</em>
        </div>
        <div className="vitalRow">
          <span>⚽ Joy</span>
          <progress max={100} value={vitals.joy} />
          <em>{vitals.joy}%</em>
        </div>
        <div className="vitalRow">
          <span>🫧 Clean</span>
          <progress max={100} value={vitals.clean} />
          <em>{vitals.clean}%</em>
        </div>
        <div className="vitalRow">
          <span>🌙 Rest</span>
          <progress max={100} value={vitals.energy} />
          <em>{vitals.energy}%</em>
        </div>
        <div className="vitalXpRow">
          <small>
            Lv.{vitals.level} Care XP ({vitals.xp}/{vitals.level * 50})
          </small>
        </div>

        {activePet.isPiku && (
          <div className="sanctuaryNote">
            Day {1 + Math.floor((w.care || 0) / 4)} · Stage {pikuStage + 1}/4 ({activePet.sub})
          </div>
        )}
        {petniNextMilestone && (
          <button
            className="sanctuaryNoteBtn"
            onClick={() => panel("realms")}
          >
            Petni Memory at {petniNextMilestone} ♥ — Open Realms ›
          </button>
        )}
        {activePet.isStarter && (
          <div className="sanctuaryNote">
            Rescue Mechho Bhoot at Shapla Pond (West) or adopt Piku to add real spirits here!
          </div>
        )}
      </aside>

      {/* Pet Switcher Carousel */}
      {pets.length > 1 && (
        <div className="sanctuaryRoster" aria-label="Switch Pet">
          {pets.map((p) => (
            <button
              key={p.key}
              className={p.key === activePet.key ? "sel" : ""}
              onClick={() => {
                setActiveKey(p.key);
                if (!p.isPiku && !p.isStarter) visit?.(p.id);
                setMode("pet");
                tone(600);
              }}
            >
              {p.isPiku ? "★ " : ""}
              {p.name}
            </button>
          ))}
        </div>
      )}

      {/* Right Slide-out Decorate & Companion Drawer */}
      {decorOpen && (
        <aside className="sanctuaryDecorDrawer">
          <div className="decorHead">
            <b>Room & Dress Up</b>
            <button onClick={() => setDecorOpen(false)}>×</button>
          </div>
          <div className="decorTabs">
            {Object.keys(CHOICES).map((k) => (
              <button
                key={k}
                className={decorTab === k ? "sel" : ""}
                onClick={() => setDecorTab(k)}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="decorOpts">
            {CHOICES[decorTab].map((name, idx) => (
              <button
                key={name}
                aria-pressed={room[decorTab] === idx}
                className={room[decorTab] === idx ? "sel" : ""}
                onClick={() => changeRoom({ [decorTab]: idx })}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="decorActions">
            <button
              onClick={() =>
                changeRoom(
                  Object.fromEntries(
                    Object.entries(CHOICES).map(([k, a]) => [
                      k,
                      (room[k] + 1 + Math.floor(Math.random() * (a.length - 1))) %
                        a.length,
                    ]),
                  ),
                )
              }
            >
              ✦ Randomize Room
            </button>
            <button disabled={!undo} onClick={() => changeRoom(undo)}>
              Undo
            </button>
          </div>
          {!activePet.isStarter && !activePet.isPiku && (
            <div className="decorSpiritLinks">
              <button
                onClick={() => {
                  visit?.(activePet.id);
                  panel("past");
                }}
              >
                Read Past Memory
              </button>
              <button
                className="primary"
                onClick={() => {
                  store({
                    ...data,
                    world: {
                      ...w,
                      form: w.form === activePet.id ? -1 : activePet.id,
                    },
                  });
                  onClose();
                }}
              >
                {w.form === activePet.id ? "Return to Human" : "Play as Ghost"}
              </button>
              <button
                disabled={data.buddy === activePet.id}
                onClick={() => {
                  store({ ...data, buddy: activePet.id });
                  toast(`${activePet.name} is now following you!`);
                }}
              >
                {data.buddy === activePet.id ? "✓ Following You" : "Follow Me"}
              </button>
            </div>
          )}
        </aside>
      )}

      {/* Bottom Interactive Pet Care Dock */}
      <footer className="sanctuaryBottom">
        <div className="sanctuaryBanner">{banner}</div>

        {mode === "feed" && (
          <div className="treatBar">
            {TREATS.map((tr) => (
              <button key={tr.id} onClick={() => feedTreat(tr)}>
                <span>{tr.icon}</span>
                <div>
                  <b>{tr.name}</b>
                  <small>{tr.cost === 0 ? "Free" : `● ${tr.cost}`}</small>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="careDock">
          <button
            className={mode === "pet" ? "sel" : ""}
            onClick={() => selectMode("pet")}
          >
            ✋ Pet
          </button>
          <button
            className={mode === "feed" ? "sel" : ""}
            onClick={() => selectMode("feed")}
          >
            🍚 Feed
          </button>
          <button
            className={mode === "play" ? "sel" : ""}
            onClick={() => selectMode("play")}
          >
            ⚽ Play Ball
          </button>
          <button
            className={mode === "bath" ? "sel" : ""}
            onClick={() => selectMode("bath")}
          >
            🫧 Bubble Bath
          </button>
          <button
            className={mode === "sleep" ? "sel" : ""}
            onClick={() => selectMode("sleep")}
          >
            🌙 Tuck In
          </button>
          <button
            className={decorOpen ? "sel" : ""}
            onClick={() => setDecorOpen((o) => !o)}
          >
            🎨 Customize
          </button>
        </div>
      </footer>
    </div>
  );
}
