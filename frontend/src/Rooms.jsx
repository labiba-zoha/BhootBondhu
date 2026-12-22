import React, { useState } from "react";
import { roster } from "./realm";
import "./rooms.css";

const tales = [
  [
    "The wet footprints",
    "I used to leave a fish on the last step of the ghat for my little sister’s cat. One monsoon night, a small wet hand took it instead.",
    "I leaned over the water. My own face looked up at me. It put a finger to its lips. In the morning, my sister found two sets of footprints going into the pond.",
    "Every night since, I’ve left a fish on that step. Tonight you fed me first. Look behind you, bondhu. Those little wet footprints are going home.",
  ],
  [
    "The branch that knocked",
    "I guarded our mangoes from the roof. Three taps on the tiles meant my brother had climbed up to share one.",
    "After he moved away, the tapping started again. I followed it into the banyan. A branch curled around my wrist like a hand, and the house grew tiny below me.",
    "Years later, an old man leaned his walking stick against my tree. Tap. Tap. Tap. I dropped the sweetest mango into my brother’s hands.",
  ],
  [
    "The missing anklet",
    "Ma sewed tiny bells onto my anklets. That way she could hear me dancing in the courtyard even when the power went out.",
    "One night I stopped dancing. The bells didn’t. My shadow kept spinning across the wall until the plaster cracked and swallowed us both.",
    "You found my bells under the bricks. Listen. Someone in the kitchen is tapping a spoon against a pot, keeping time. Ma still knows my song.",
  ],
  [
    "A light below the boat",
    "I held a lamp at the bow of Baba’s boat. In the winter fog we counted the lights along the bank. There were always seven.",
    "One night an eighth flickered beneath us. I reached for it. The next time I saw the boat, I was looking up through its wooden floor.",
    "Now I drift above the reeds, lighting the safe channel. If you see two blue flames, follow the one that casts a shadow. The other is still hungry.",
  ],
  [
    "The locked bridal room",
    "On my wedding night, my cousins hid my bangles. I heard them clinking behind the mirror and slipped through the glass to fetch them.",
    "On the other side, a bride wearing my face put on my bangles. I beat my fists against the glass. Everyone outside thought I was waving goodbye.",
    "You heard the knocking. You opened the door. Tonight, when I lift my hand, the girl in the glass finally lifts hers at the same time.",
  ],
  [
    "The last name",
    "I taught children to write their names on little slates beneath the bel tree. Every dusk I called the roll before they went home.",
    "One by one they grew old. Still, each night a chorus answered me from the empty benches. Then a voice asked, ‘Master, who calls your name?’",
    "I had forgotten it. For a hundred years I stood there, chalk in hand. Tonight you called me bondhu. For the first time, I could answer, ‘Present.’",
  ],
];
function wanderingMemory(i) {
  const v = roster[i],
    k = i - 6;
  const clue = [
    "a mango leaf with my name scratched into it",
    "a brass key that turned in my palm",
    "a silver anklet still warm to the touch",
    "a net full of little teeth",
    "a coal that burned without heat",
    "a lamp filled with black water",
    "a wet footprint on a dry boat",
    "a splinter of moonlight",
    "a bell without a tongue",
  ][Math.floor(k / 3)];
  return [
    "The seal of " + v.place,
    "At midnight in " + v.place + ", I found " + clue + ".",
    [
      "I buried it under the steps. At dawn it lay beneath my pillow. Each night another step disappeared.",
      "I called for help. My voice came back from inside the wall, begging me to be quiet.",
      "I took it home. My reflection stayed behind. It watched me leave and locked the door.",
    ][k % 3],
    [
      "When you broke the seal I heard footsteps again. This time, I was the one walking.",
      "You remembered the signs. Now the wall is silent and I can finally say my name. Call me " +
        v.name +
        ".",
      "When you opened the seal, my reflection stepped out first. If you see two of me tonight, take us both home.",
    ][(Math.floor(k / 3) + k) % 3],
  ];
}
export function Memory({ i, Portrait, next, label, tone }) {
  const [page, set] = useState(0),
    t = tales[i] || wanderingMemory(i);
  return (
    <div className="memory">
      <div className="eyebrow">
        {roster[i].name} · {page + 1} / 3
      </div>
      <Portrait i={i} />
      <h2>{t[0]}</h2>
      <p key={page} aria-live="polite">
        “{t[page + 1]}”
      </p>
      {page > 0 && <button onClick={() => set(page - 1)}>Back</button>}{" "}
      <button
        className="primary"
        onClick={() => {
          tone(164 - page * 27);
          page === 2 ? next() : set(page + 1);
        }}
      >
        {page === 2 ? label : "Read on ›"}
      </button>
    </div>
  );
}
const choices = {
  theme: ["Blood moon", "Haunted", "Night tide", "Amber"],
  outfit: ["Natural", "Bow", "Witch", "Vampire", "Bunny"],
  rug: ["Lotus", "Web", "Stars", "Bare"],
  shelf: ["Flowers", "Candles", "Pumpkin", "Kitten"],
};
export function roomFor(data, i) {
  return (
    data.rooms?.[i] || {
      theme: [2, 3, 0, 2, 0, 1][i] ?? i % 4,
      outfit: 0,
      rug: i % 3,
      shelf: i % 4,
    }
  );
}
function Interior({ r, i, Portrait, pet, pulse }) {
  const [wall, wood, trim, light] = [
    ["#5e2038", "#180f21", "#982535", "#ffb39a"],
    ["#342342", "#140f25", "#94365c", "#ff805e"],
    ["#194157", "#0b1024", "#2a7083", "#aef8fc"],
    ["#9d5151", "#472234", "#fe985b", "#ffe092"],
  ][r.theme];
  return (
    <div className="interior">
      <svg viewBox="0 0 520 285" aria-label="Spirit bedroom">
        <defs>
          <linearGradient id="paper" x2="0" y2="1">
            <stop stopColor={wall} />
            <stop offset="1" stopColor={wood} />
          </linearGradient>
          <radialGradient id="halo">
            <stop stopColor={light} stopOpacity=".65" />
            <stop offset="1" stopColor={light} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="520" height="285" fill="url(#paper)" />
        {Array.from({ length: 18 }, (_, k) => (
          <path
            key={k}
            d={"M" + k * 31 + " 0v220"}
            stroke="#fff"
            strokeWidth="13"
            opacity=".035"
          />
        ))}
        <path d="M0 197H520V285H0Z" fill={wood} />
        <path
          d="M0 201H520M0 221H520M0 250H520M130 201L45 285M390 201L475 285M260 201V285"
          stroke={wall}
          strokeWidth="3"
        />
        <path
          d="M179 168V98a81 81 0 0 1 162 0v70Z"
          fill="#201a45"
          stroke={wood}
          strokeWidth="11"
        />
        <circle cx="283" cy="69" r="64" fill="url(#halo)" />
        <circle cx="283" cy="69" r="29" fill={light} />
        <path
          d="M180 146L213 118L252 150L312 112L341 128V168H180Z"
          fill={wall}
        />
        <path
          d="M260 18V168M179 102H341M168 171H352"
          stroke={wood}
          strokeWidth="7"
        />
        {[0, 1].map((n) => (
          <g key={n} transform={n ? "translate(520 0) scale(-1 1)" : ""}>
            <path
              d="M133 0H232Q213 65 159 103L181 187L116 182L139 103Z"
              fill={trim}
            />
            <path
              d="M193 0Q189 50 148 105L150 178"
              stroke={wood}
              strokeWidth="9"
              fill="none"
              opacity=".24"
            />
            <path d="M134 102L165 106" stroke={light} strokeWidth="8" />
            <path
              d="M0 0Q64 120 193 0"
              stroke={wood}
              strokeWidth="3"
              fill="none"
            />
            {[16, 43, 76, 112, 149].map((x, j) => (
              <g
                key={x}
                transform={
                  "translate(" + x + " " + [24, 49, 60, 54, 35][j] + ")"
                }
              >
                <circle r="20" fill="url(#halo)" />
                <circle r="4" fill={light} />
              </g>
            ))}
          </g>
        ))}
        <rect x="24" y="160" width="102" height="66" rx="6" fill={wood} />
        <rect x="16" y="155" width="118" height="10" rx="5" fill={trim} />
        {[173, 197].map((y) => (
          <g key={y}>
            <rect x="32" y={y} width="86" height="19" rx="4" fill={wall} />
            <circle cx="75" cy={y + 9} r="4" fill={light} />
          </g>
        ))}
        <g transform="translate(75 154)">
          {r.shelf === 0 ? (
            <>
              <path d="M-15 0L-20 -29H20L15 0Z" fill={trim} />
              {[-18, 0, 18].map((x) => (
                <g key={x}>
                  <path
                    d={"M0 -28L" + x + " -49"}
                    stroke="#80dbb0"
                    strokeWidth="5"
                  />
                  <circle cx={x} cy={x ? -45 : -59} r="12" fill="#fff2e1" />
                  <circle cx={x} cy={x ? -45 : -59} r="5" fill="#ff9c58" />
                </g>
              ))}
            </>
          ) : r.shelf === 1 ? (
            [-22, 0, 22].map((x) => (
              <g key={x}>
                <rect
                  x={x - 8}
                  y={x ? -29 : -49}
                  width="16"
                  height={x ? 29 : 49}
                  fill="#ffefd4"
                />
                <circle cx={x} cy={x ? -40 : -60} r="34" fill="url(#halo)" />
                <ellipse
                  cx={x}
                  cy={x ? -40 : -60}
                  rx="5"
                  ry="10"
                  fill={light}
                />
              </g>
            ))
          ) : (
            <>
              <path
                d="M-29 -22L-27 -60L-10 -43H10L27 -60L29 -22"
                fill={r.shelf === 2 ? "#618844" : "#221831"}
              />
              <ellipse
                cy="-23"
                rx="34"
                ry="25"
                fill={r.shelf === 2 ? "#ff8543" : "#221831"}
              />
              <path
                d="M-22 -31L-7 -26L-15 -20ZM22 -31L7 -26L15 -20ZM-8 -14Q0 -5 8 -14"
                fill={light}
              />
            </>
          )}
        </g>
        <rect x="376" y="155" width="126" height="74" rx="15" fill={wood} />
        <rect x="386" y="119" width="107" height="83" rx="31" fill={trim} />
        <rect x="379" y="170" width="119" height="39" rx="16" fill={wall} />
        <rect
          x="412"
          y="146"
          width="53"
          height="40"
          rx="12"
          fill={light}
          transform="rotate(-10 440 166)"
        />
        {r.rug !== 3 && (
          <g transform="translate(260 238) scale(1 .25)">
            <circle r="145" fill={trim} stroke={light} strokeWidth="6" />
            <circle
              r="126"
              fill={wall}
              stroke={light}
              strokeDasharray="5 6"
              strokeWidth="5"
            />
            {Array.from({ length: 12 }, (_, k) => (
              <g key={k} transform={"rotate(" + k * 30 + ")"} fill={light}>
                {r.rug === 0 ? (
                  <path d="M0 0Q-39 -50 0 -110Q39 -50 0 0" />
                ) : r.rug === 1 ? (
                  <path
                    d="M0 0V-125M0 -94Q26 -80 47 -81M0 -53Q14 -43 27 -46"
                    stroke={light}
                    strokeWidth="4"
                    fill="none"
                  />
                ) : (
                  <path d="M0 -110L6 -87L22 -82L6 -77L0 -54L-6 -77L-22 -82L-6 -87Z" />
                )}
              </g>
            ))}
          </g>
        )}
        <ellipse cx="260" cy="233" rx="54" ry="11" fill="#170c3066" />
        <g fill="#0d091b" opacity=".87">
          {[0, 1].map((n) => (
            <g key={n} transform={n ? "translate(520 0) scale(-1 1)" : ""}>
              <path d="M0 0H179L106 10L79 29L81 53L74 28L41 43L24 86L24 59L0 97ZM0 118L34 79L74 75L41 84L50 96L29 89L0 150Z" />
              <path d="M0 285V217L27 266L23 233L53 270L96 258L76 275L168 285Z" />
            </g>
          ))}
        </g>
      </svg>
      <button
        className="touchSpirit"
        aria-label={"Pet " + roster[i].name}
        onClick={pet}
      >
        <Portrait i={i} outfit={r.outfit} />
      </button>
      {pulse > 0 && (
        <span key={pulse} className="petHeart">
          ♥
        </span>
      )}
    </div>
  );
}
export function Room({ data, i, store, panel, Portrait, tone }) {
  const [tab, T] = useState("theme"),
    [undo, U] = useState(null);
  const [pulse, beat] = useState(0);
  const r = roomFor(data, i),
    v = roster[i];
  const bond = r.bond || 0;
  function pet() {
    tone(640 + bond * 2);
    beat((n) => n + 1);
    store({
      ...data,
      rooms: { ...data.rooms, [i]: { ...r, bond: Math.min(100, bond + 5) } },
    });
  }
  function change(p) {
    U(r);
    tone(540);
    store({ ...data, rooms: { ...data.rooms, [i]: { ...r, ...p, bond } } });
  }
  return (
    <div className="quarters">
      <div className="eyebrow">{v.bn}</div>
      <h2>{v.name}’s room</h2>
      <Interior {...{ r, i, Portrait, pet, pulse }} />
      <div className="bond">
        <button onClick={pet}>Pet ♥</button>
        <progress max="100" value={bond} aria-label="Bond" />
        <span aria-live="polite">
          {bond === 100 ? "Soulbound" : "Bond " + bond + "/100"}
        </span>
      </div>
      <div className="tools">
        {Object.keys(choices).map((k) => (
          <button
            key={k}
            className={tab === k ? "sel" : ""}
            onClick={() => T(k)}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="tools options">
        {choices[tab].map((name, k) => (
          <button
            key={name}
            aria-pressed={r[tab] === k}
            onClick={() => change({ [tab]: k })}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="tools">
        <button
          onClick={() =>
            change(
              Object.fromEntries(
                Object.entries(choices).map(([k, a]) => [
                  k,
                  (r[k] + 1 + Math.floor(Math.random() * (a.length - 1))) %
                    a.length,
                ]),
              ),
            )
          }
        >
          ✦ Let the ghost choose
        </button>
        <button disabled={!undo} onClick={() => change(undo)}>
          Undo
        </button>
      </div>
      <div className="tools foot">
        <button onClick={() => panel("book")}>‹ Book</button>
        <button onClick={() => panel("past")}>Read past</button>
        <button
          className="primary"
          onClick={() => {
            store({
              ...data,
              world: { ...data.world, form: data.world.form === i ? -1 : i },
            });
            panel("");
          }}
        >
          {data.world.form === i ? "Return to human" : "Play as ghost"}
        </button>
        <button onClick={() => panel("realms")}>Realms</button>
        <button
          disabled={data.buddy === i}
          onClick={() => store({ ...data, buddy: i })}
        >
          {data.buddy === i ? "Following" : "Follow me"}
        </button>
      </div>
    </div>
  );
}
