import React, { useState } from "react";
import { creatures } from "./quests";
import { landmarks, echoes, zones, rescued } from "./realm";
import { chapters, gate, power } from "./lore";
import { jobs } from "./stories";
import {
  STORY_ORDER,
  MAZE_HAUNTS_GUIDE,
  REALMS_GUIDE,
  JOBS_GUIDE,
  PETNI_GUIDE,
  getNextObjective,
  getCompletionStats,
} from "./walkthroughData";

const TABS = [
  ["overview", "Roadmap"],
  ["story", "Main Story"],
  ["spirits", "27 Spirits"],
  ["house", "Infinity House"],
  ["realms", "8 Realms"],
  ["city", "City & Piku"],
  ["secrets", "Petni & 3D Pets"],
];

export function Walkthrough({
  data,
  initialTab = "overview",
  onClose,
  onTrack,
  onFastTravel,
  onOpenPanel,
  inTitleScreen = false,
}) {
  const [tab, setTab] = useState(initialTab);
  const [spoilers, setSpoilers] = useState(false);

  const w = data.world;
  const stats = getCompletionStats(data);
  const obj = getNextObjective(data);

  function goToRegion(id) {
    const lm = landmarks.find((l) => l.id === id);
    if (!lm) return;
    onTrack?.(lm);
    onClose();
  }

  function travelRegion(id) {
    const lm = landmarks.find((l) => l.id === id);
    if (!lm || !w.seen.includes(id)) return;
    onFastTravel?.(lm);
    onClose();
  }

  return (
    <div
      className="shade guideShade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="panel guidePanel"
        role="dialog"
        aria-label="Full Game Walkthrough"
      >
        <div className="guideHeader">
          <div>
            <div className="eyebrow">BhootBondhu · Complete Strategy Guide</div>
            <h2>Full Game Walkthrough</h2>
          </div>
          <div className="guideHeaderActions">
            <button
              className={`spoilerBtn ${spoilers ? "sel" : ""}`}
              onClick={() => setSpoilers((s) => !s)}
            >
              {spoilers ? "🔓 Spoilers: Shown" : "🔒 Spoilers: Hidden"}
            </button>
            <button className="closeStatic" aria-label="Close" onClick={onClose}>
              ×
            </button>
          </div>
        </div>

        <div className="guideObjBanner">
          <div>
            <small>{obj.phase}</small>
            <strong>{obj.title}</strong>
            <p>{obj.subtitle}</p>
          </div>
          {!inTitleScreen && (
            <div className="guideObjBtns">
              {obj.target && (
                <button
                  className="primary"
                  onClick={() => {
                    onTrack?.(obj.target);
                    onClose();
                  }}
                >
                  {obj.actionLabel}
                </button>
              )}
              {obj.openPanel && (
                <button
                  className="primary"
                  onClick={() => {
                    onOpenPanel?.(obj.openPanel);
                  }}
                >
                  {obj.actionLabel}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="guideTabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? "sel" : ""}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="guideBody">
          {tab === "overview" && (
            <>
              <div className="guideStatsGrid">
                <div className="guideStatCard">
                  <b>Main Shards</b>
                  <span>
                    {stats.story.done}/6 {stats.moonRestored ? "· Moon Restored ✓" : ""}
                  </span>
                  <progress max={6} value={stats.story.done} />
                </div>
                <div className="guideStatCard">
                  <b>Wandering Spirits</b>
                  <span>{stats.wandering.done}/27</span>
                  <progress max={27} value={stats.wandering.done} />
                </div>
                <div className="guideStatCard">
                  <b>Infinity House</b>
                  <span>Floor {stats.houseFloor} (Realm Gate: 5)</span>
                  <progress max={5} value={Math.min(5, stats.houseFloor)} />
                </div>
                <div className="guideStatCard">
                  <b>Spirit Realms</b>
                  <span>{stats.realms.done}/8</span>
                  <progress max={8} value={stats.realms.done} />
                </div>
                <div className="guideStatCard">
                  <b>Lantern City Jobs</b>
                  <span>{stats.jobs.done}/8</span>
                  <progress max={8} value={stats.jobs.done} />
                </div>
                <div className="guideStatCard">
                  <b>Petni Memories & Piku</b>
                  <span>
                    {stats.petniMemories.done}/5 ·{" "}
                    {stats.pikuAdopted
                      ? `Piku Stage ${stats.pikuStage + 1}/4`
                      : "Piku locked"}
                  </span>
                  <progress
                    max={9}
                    value={stats.petniMemories.done + (stats.pikuAdopted ? stats.pikuStage + 1 : 0)}
                  />
                </div>
              </div>

              <h3>Recommended Playthrough Order</h3>
              <div className="guideCards">
                <div className="guideCard">
                  <div className="guideBadge">Phase 1 · Start at Firefly Camp</div>
                  <p>
                    Explore the village with <b>WASD / Arrows</b> or click/tap to walk. Press{" "}
                    <b>E / Space</b> near characters to interact, or away from landmarks to cast{" "}
                    <b>Lantern Ward</b> (repels shadows).
                  </p>
                  <p>
                    Head <b>West to Shapla Pond</b> to rescue <b>Mechho Bhoot</b> first — this
                    unlocks Realm 1 (Banyan Hollow) and swim speed!
                  </p>
                </div>

                <div className="guideCard">
                  <div className="guideBadge">Phase 2 · Collect Coins & Upgrade</div>
                  <p>
                    Grab glowing gold coins (108 total) and free nearby <b>Wandering Spirits</b>{" "}
                    (15+ coins each). Spend coins at <b>Firefly Camp</b>: upgrade{" "}
                    <b>Spirit Tent</b> early for +5 bonus coins per rescue, plus{" "}
                    <b>Trail Boots</b> for faster movement.
                  </p>
                </div>

                <div className="guideCard">
                  <div className="guideBadge">Phase 3 · Rescue Remaining 5 Story Ghosts</div>
                  <p>
                    Visit Banyan Grove, Old Courtyard, Firefly Marsh, Lantern Lane, and Ancient
                    Shrine in any order. Remember: rescuing <b>Shakchunni</b> lets you disguise from
                    roaming shadows, and <b>Aleya</b> gives a huge coin magnet!
                  </p>
                </div>

                <div className="guideCard">
                  <div className="guideBadge">Phase 4 · Restore the Moon & Infinity House</div>
                  <p>
                    Once all 6 story spirits join you, head south to <b>Moon Gate</b> and defeat{" "}
                    <b>The Hollow Moon</b> (+100 coins). Clear at least <b>5 floors</b> of{" "}
                    <b>Infinity House</b> (North) to unlock all house-gated Realms.
                  </p>
                </div>

                <div className="guideCard">
                  <div className="guideBadge">Phase 5 · Realms, Lantern City, Piku & Petni</div>
                  <p>
                    Complete all 8 <b>Spirit Realms</b> (pick <i>"Find the reflection"</i> in Realm
                    7 to unlock Realm 8!). Visit <b>Lantern City</b> for all 8 story jobs —{" "}
                    <i>"A cradle in the rain"</i> lets you adopt & raise <b>Baby Piku</b>! Raise
                    spirits in the <b>3D Pet Sanctuary</b> to 100 Bond and unlock Petni's 5 memories.
                  </p>
                </div>
              </div>
            </>
          )}

          {tab === "story" && (
            <>
              <p className="guideLead">
                Free the 6 Story Spirits in any order to collect all 6 Moon Shards, then challenge
                The Hollow Moon at Moon Gate. Each rescue pays <b>40 + (5 × Tent Level)</b> coins.
              </p>
              <div className="guideCards">
                {STORY_ORDER.map((step, idx) => {
                  const g = creatures[step.id];
                  const done = w.found.includes(step.id);
                  const seen = w.seen.includes(step.id);
                  return (
                    <div key={step.id} className={`guideCard ${done ? "isDone" : ""}`}>
                      <div className="guideCardTop">
                        <div>
                          <span className="guideBadge">
                            {done ? "✓ Rescued" : `Step ${idx + 1}`} · {step.region}
                          </span>
                          <h4>
                            {g.icon} {g.name} ({g.bn})
                          </h4>
                        </div>
                        {!inTitleScreen && (
                          <div className="guideMiniBtns">
                            <button onClick={() => goToRegion(step.id)}>Track</button>
                            {seen && (
                              <button onClick={() => travelRegion(step.id)}>Fast Travel</button>
                            )}
                          </div>
                        )}
                      </div>
                      <p>
                        <b>Location:</b> {step.dir}. <b>Challenge:</b> {g.goal}
                      </p>
                      <p>
                        <b>Strategy:</b> {step.tips}
                      </p>
                      <p>
                        <b>Ghost Form Power:</b> {power(step.id)} · {step.realmUnlock}
                      </p>
                      {spoilers && (
                        <div className="spoilerBox">
                          <b>Solution:</b> {step.spoiler}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className={`guideCard ${data.stage === 7 ? "isDone" : ""}`}>
                  <div className="guideCardTop">
                    <div>
                      <span className="guideBadge">
                        {data.stage === 7
                          ? "✓ Moon Restored"
                          : data.stage === 6
                            ? "▶ Ready Now"
                            : `Locked (${w.found.length}/6 shards)`}{" "}
                        · Moon Gate
                      </span>
                      <h4>☾ Finale: The Hollow Moon</h4>
                    </div>
                    {!inTitleScreen && (
                      <div className="guideMiniBtns">
                        <button onClick={() => goToRegion(8)}>Track</button>
                        {w.seen.includes(8) && (
                          <button onClick={() => travelRegion(8)}>Fast Travel</button>
                        )}
                      </div>
                    )}
                  </div>
                  <p>
                    <b>Location:</b> South-center region (Moon Gate). Unlocked once all 6 story
                    spirits are rescued.
                  </p>
                  <p>
                    <b>Goal:</b> Navigate the 7×7 maze to reach the lotus within 45s (90s in Cozy).
                    Rewards <b>+100 coins</b> and restores the Moon!
                  </p>
                  {spoilers && (
                    <div className="spoilerBox">
                      <b>Exact Maze Path (16 moves):</b> ↓ ↓ → → ↑ ↑ → → → → ↓ ↓ ↓ ↓ ↓ ↓
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {tab === "spirits" && (
            <>
              <p className="guideLead">
                There are <b>27 Wandering Spirits</b> (3 per region: Kit, Wisp, Owl) and{" "}
                <b>108 Gold Coins</b> (12 per region, 5 coins each). Memorize the seal symbols (☾ ✦
                ♧ ♢) and repeat them from left to right.
              </p>
              <div className="guideCards">
                {zones.map(([name, id]) => {
                  const regionEchoes = echoes.filter((e) => e.place === name);
                  const foundCount = regionEchoes.filter((e) => w.lost.includes(e.id)).length;
                  const nextEcho = regionEchoes.find((e) => !w.lost.includes(e.id));
                  return (
                    <div
                      key={id}
                      className={`guideCard ${foundCount === 3 ? "isDone" : ""}`}
                    >
                      <div className="guideCardTop">
                        <div>
                          <span className="guideBadge">
                            {foundCount}/3 Spirits · {w.seen.includes(id) ? "Visited" : "Unexplored"}
                          </span>
                          <h4>{name}</h4>
                        </div>
                        {!inTitleScreen && (
                          <div className="guideMiniBtns">
                            {nextEcho && (
                              <button
                                onClick={() => {
                                  onTrack?.(nextEcho);
                                  onClose();
                                }}
                              >
                                Track {nextEcho.name}
                              </button>
                            )}
                            {w.seen.includes(id) && (
                              <button onClick={() => travelRegion(id)}>Fast Travel</button>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="echoPills">
                        {regionEchoes.map((e) => (
                          <span
                            key={e.id}
                            className={`echoPill ${w.lost.includes(e.id) ? "done" : ""}`}
                          >
                            {w.lost.includes(e.id) ? "✓ " : "✧ "}
                            {e.name} ({3 + (e.id % 4)} symbols)
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === "house" && (
            <>
              <p className="guideLead">
                Infinity House generates an endless sequence of mazes. Collect every diamond (◆),
                then step onto the exit (◎). Clearing <b>Floor 5</b> unlocks Realm 3 (Ghost Railway
                Station).
              </p>
              <div className="guideCard">
                <div className="guideBadge">Pro Tips & Form Synergies</div>
                <p>
                  • <b>Red Eye Speed:</b> Moves every 3 steps on Floors 1–4, every 2 steps on Floor
                  5+, or every 5 steps in Cozy Mode.
                  <br />• <b>Best Ghost Forms:</b> Play as <b>Petni</b> to phase through 1 thin wall
                  per floor! Play as <b>Brahmodaittyo</b> for +1 extra starting Ward!
                  <br />• <b>Upgrades:</b> Upgrade your <b>Lantern</b> at Camp (up to 3/3) for up to
                  3 extra Wards.
                </p>
              </div>
              <h3>6 Rotating Horror Dilemmas (+1 Extra Ward)</h3>
              <div className="guideCards">
                {MAZE_HAUNTS_GUIDE.map((h, i) => (
                  <div key={h.place} className="guideCard">
                    <div className="guideBadge">Floor {(i % 6) + 1}, {(i % 6) + 7}... · {h.place}</div>
                    <p>
                      <b>Prompt:</b> “{h.question}”
                    </p>
                    {spoilers ? (
                      <div className="spoilerBox">
                        <b>Safe Answer:</b> {h.safeChoice} — <i>{h.reward}</i>
                      </div>
                    ) : (
                      <p>
                        <i>Tip: Choose the cautious, protective option that preserves your name/memory. (Enable Spoilers above to see exact answer.)</i>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "realms" && (
            <>
              <p className="guideLead">
                Spirit Realms are 8 standalone tile puzzles accessed via <b>Realms → Places</b>.
                Collect the 2 tokens on the left, cross the center gate (✦) using the Guardian's
                Ghost Form (or click <b>Borrow power</b> after 2 tokens), collect the 3rd token, and
                reach the landmark!
              </p>
              <div className="guideCards">
                {REALMS_GUIDE.map((r) => {
                  const locked = gate(data, r.index);
                  const ending = w.endings?.[r.index];
                  return (
                    <div
                      key={r.index}
                      className={`guideCard ${ending ? "isDone" : ""}`}
                    >
                      <div className="guideCardTop">
                        <div>
                          <span className="guideBadge">
                            Realm {r.index + 1} ·{" "}
                            {ending
                              ? `✓ Cleared (Ending ${ending})`
                              : locked
                                ? "🔒 Locked"
                                : "▶ Unlocked"}
                          </span>
                          <h4>
                            {r.icon} {r.title}
                          </h4>
                        </div>
                        {!inTitleScreen && !locked && (
                          <button onClick={() => onOpenPanel?.("realms")}>Open Realms</button>
                        )}
                      </div>
                      <p>
                        <b>Unlock Gate:</b> {r.unlock}
                        {locked ? ` (Current: ${locked})` : ""}
                      </p>
                      <p>
                        <b>Guardian Power:</b> {r.guardian}
                      </p>
                      <p>
                        <b>Walkthrough:</b> {r.steps}
                      </p>
                      {spoilers && (
                        <div className="spoilerBox">
                          <b>Ending Choice:</b> {r.endings}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === "city" && (
            <>
              <p className="guideLead">
                Open <b>Kingdom</b> to enter Lantern City (14 stops & 8 independent detective/story
                jobs). Complete Job 4 (<b>A cradle in the rain</b>) to adopt <b>Baby Piku</b> at Moon
                Cottage!
              </p>
              <div className="guideCard">
                <div className="guideBadge">Raising Baby Piku (Moon Cottage)</div>
                <p>
                  After finishing <b>A cradle in the rain</b>, visit Moon Cottage (or open the{" "}
                  <b>3D Pet Sanctuary</b>!). Complete 4 care activities per day (Feed, Play, Wash,
                  Rock) for 3 days (<b>12 total activities</b>) to evolve Piku: <b>Baby → Crawler →
                  Toddler → Little explorer</b>. Then click <b>Show Piku</b> while visiting all 14
                  residents!
                </p>
              </div>
              <div className="guideCards">
                {jobs.map((j, idx) => {
                  const finished = w.city?.finished?.includes(idx);
                  const guide = JOBS_GUIDE[idx];
                  return (
                    <div key={idx} className={`guideCard ${finished ? "isDone" : ""}`}>
                      <div className="guideCardTop">
                        <div>
                          <span className="guideBadge">
                            Job {idx + 1} · {j.role} · ● {j.pay} coins{" "}
                            {finished ? "· ✓ Done" : ""}
                          </span>
                          <h4>{j.name}</h4>
                        </div>
                        {!inTitleScreen && (
                          <button onClick={() => onOpenPanel?.("city")}>Go to City</button>
                        )}
                      </div>
                      <p>{j.intro}</p>
                      {spoilers ? (
                        <div className="spoilerBox">
                          {guide.steps.map((s, k) => (
                            <div key={k}>{s}</div>
                          ))}
                        </div>
                      ) : (
                        <p>
                          <i>
                            Follow the gold ✦ markers and Casebook leads inside the story. Toggle
                            Spoilers above for exact step-by-step answers.
                          </i>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === "secrets" && (
            <>
              <div className="guideCard">
                <div className="guideBadge">3D Pet Sanctuary Guide</div>
                <p>
                  Open the <b>3D Pet Sanctuary</b> from the bottom bar <b>[P]</b>, from{" "}
                  <b>Spirit Book</b>, or from <b>Moon Cottage</b>!
                </p>
                <p>
                  • <b>Rotate & Zoom:</b> Drag anywhere in the 3D room to orbit 360°, scroll/pinch
                  to zoom in close, or pick quick camera views.
                  <br />• <b>5 Interactive Care Modes:</b> Stroke/Pet directly on your 3D spirit for
                  hearts & Bond, toss 3D food treats, bounce & play fetch with the 3D Star Ball,
                  scrub away 3D soap bubbles, or tuck your pet into the 3D bed for starlight rest!
                  <br />• <b>Customize Room & Outfits:</b> Switch between 4 3D room lighting themes,
                  5 3D outfits, 4 3D rugs, and 4 3D shelf decorations!
                </p>
                {!inTitleScreen && (
                  <button
                    className="primary"
                    onClick={() => onOpenPanel?.("sanctuary")}
                  >
                    Enter 3D Pet Sanctuary
                  </button>
                )}
              </div>

              <h3>Petni's 5 Bond Memories (Old Courtyard Ghost)</h3>
              <p className="guideLead">
                Rescue Petni at Old Courtyard, then raise her Bond to 100 in the 3D Pet Sanctuary
                and unlock her memories inside <b>Realms → Petni</b> (15 coins each).
              </p>
              <div className="guideCards">
                {PETNI_GUIDE.map((m, idx) => {
                  const done = !!w.memories?.["pet" + idx];
                  return (
                    <div key={idx} className={`guideCard ${done ? "isDone" : ""}`}>
                      <div className="guideBadge">
                        {m.bond} ♥ Bond · {done ? "✓ Unlocked" : "Memory " + (idx + 1)}
                      </div>
                      <h4>{m.title}</h4>
                      <p>{m.note}</p>
                      {spoilers && (
                        <div className="spoilerBox">
                          <b>Choice:</b> {m.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
