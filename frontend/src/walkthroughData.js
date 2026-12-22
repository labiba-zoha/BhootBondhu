import { creatures } from "./quests.js";
import { landmarks, echoes, rescued, zones } from "./realm.js";
import { chapters, gate, haunts, power } from "./lore.js";
import { jobs, places } from "./stories.js";

export const STORY_ORDER = [
  {
    id: 0,
    region: "Shapla Pond",
    dir: "West of Firefly Camp",
    tips: "Click/tap the swimming fish (🐟) and avoid old boots (🥾) and leaves (-2s). In Cozy mode you get 50s instead of 25s.",
    spoiler: "Need 6 🐟 catches. Power unlocked: Swim faster near ponds & dive in Sunken Village.",
    realmUnlock: "Unlocks Banyan Hollow (Realm 1)",
  },
  {
    id: 1,
    region: "Banyan Grove",
    dir: "North-West corner",
    tips: "Match the fruit icon shown at the top among the 9 fruit buttons. Wrong picks subtract 2s.",
    spoiler: "Need 8 correct fruit matches in 30s (60s Cozy). Power unlocked: Tree leap & outdoor speed boost.",
    realmUnlock: "Guardian for Banyan Hollow",
  },
  {
    id: 2,
    region: "Old Courtyard",
    dir: "North-East corner",
    tips: "Flip pairs of keepsake cards to match all 6 pairs within 60s (120s Cozy).",
    spoiler: "6 pairs: 🐚 🌺 🪷 🏮 🍃 🗝️. Power unlocked: Phase through 1 thin wall per Infinity House floor + Zamindar Palace gate.",
    realmUnlock: "Unlocks Petni's 5 Bond Memories (10/25/50/75/100 bond)",
  },
  {
    id: 3,
    region: "Firefly Marsh",
    dir: "South-West corner",
    tips: "Use Arrow keys or the on-screen D-pad to guide the flame from top-left to the lotus (🪷) at bottom-right.",
    spoiler: "Exact shortest path: → → ↓ ↓ ← ← ↓ ↓ → → → ↓ ↓ → → → (16 moves).",
    realmUnlock: "Power unlocked: Reveal paths & 112px coin magnet aura",
  },
  {
    id: 4,
    region: "Lantern Lane",
    dir: "East of Firefly Camp",
    tips: "Match all 6 pairs in the keepsake card memory grid within 60s (120s Cozy).",
    spoiler: "6 pairs to match. Power unlocked: Disguise — outdoor roaming shadows ignore you completely!",
    realmUnlock: "Guardian for Ghost Railway Station",
  },
  {
    id: 5,
    region: "Ancient Shrine",
    dir: "South-East corner",
    tips: "Answer 4 riddles about Bengal. Wrong answers cost 5 seconds.",
    spoiler: "Answers: 1) Mechho Bhoot  2) কাঁঠাল  3) Sundarbans  4) Lantern.",
    realmUnlock: "Power unlocked: +1 starting Ward in Infinity House",
  },
];

export const MAZE_HAUNTS_GUIDE = haunts.map(
  ([place, q, c1, c2, right, good]) => ({
    place,
    question: q,
    safeChoice: right === 0 ? c1 : c2,
    wrongChoice: right === 0 ? c2 : c1,
    reward: good + " (+1 Ward)",
  }),
);

export const REALMS_GUIDE = [
  {
    index: 0,
    title: "Banyan Hollow",
    icon: "🌳",
    unlock: "Rescue Mechho Bhoot (Shapla Pond)",
    guardian: "Gechho Bhoot (Tree leap)",
    steps:
      "Collect the 2 leaves (🍃) on the left side. Activate 'Become Gechho Bhoot' (or 'Borrow power' after 2 tokens), cross the center gate (✦), grab the 3rd leaf on the right, and reach 🌳.",
    endings:
      "Choice 1 (Wake the nest) or Choice 2 (Keep watch) — both award 60 coins on first clear.",
  },
  {
    index: 1,
    title: "Zamindar Palace",
    icon: "🏚️",
    unlock: "Rescue 5 total spirits (story + wandering)",
    guardian: "Petni (Phase)",
    steps:
      "Collect 2 keys (🗝️) on the left half, unlock center gate using Petni or Borrow power, grab the 3rd key on the right, then reach 🏚️.",
    endings:
      "Choice 1 (Read the ledger aloud) frees the family in court; Choice 2 (Hide the ledger) lets them slip into the rain. Either clear unlocks Realm 5 (Cursed Hospital).",
  },
  {
    index: 2,
    title: "Ghost Railway Station",
    icon: "🚂",
    unlock: "Clear Infinity House Floor 5",
    guardian: "Shakchunni (Disguise)",
    steps:
      "Collect 2 tickets (🎟️) on the left, pass the center gate with Shakchunni or Borrow power, collect the 3rd ticket on the right, and reach 🚂.",
    endings:
      "Choice 1 (Stop the train) wakes the children at dawn; Choice 2 (Board the train) rides to a future town.",
  },
  {
    index: 3,
    title: "Sunken Village",
    icon: "🪷",
    unlock: "Reach 50 Bond with Mechho Bhoot (in 3D Sanctuary / Spirit Book)",
    guardian: "Mechho Bhoot (Dive)",
    steps:
      "Collect 2 shells (🐚) on the left, pass the center gate with Mechho Bhoot or Borrow power, gather the 3rd shell on the right, and reach 🪷.",
    endings:
      "Choice 1 (Lift the village) vs Choice 2 (Seal the road).",
  },
  {
    index: 4,
    title: "Cursed Hospital",
    icon: "🏥",
    unlock: "Complete Realm 2 (Zamindar Palace)",
    guardian: "Aleya (Reveal)",
    steps:
      "Collect 2 stethoscopes (🩺) on the left, cross the center gate using Aleya or Borrow power, pick up the 3rd stethoscope, and reach 🏥.",
    endings:
      "Choice 1 (Ring the ward bell) vs Choice 2 (Leave a lantern).",
  },
  {
    index: 5,
    title: "Royal Archive",
    icon: "🏯",
    unlock: "Rescue 20 total spirits (also referenced by The Scribe in Lantern City)",
    guardian: "Brahmodaittyo (Read)",
    steps:
      "Collect 2 scrolls (📜) on the left, cross center gate using Brahmodaittyo or Borrow power, grab the 3rd scroll, and reach 🏯.",
    endings:
      "Choice 1 (Serve the crown) vs Choice 2 (Protect the heir).",
  },
  {
    index: 6,
    title: "Palace of the Ghost King",
    icon: "👑",
    unlock: "Restore the Moon (Stage 7) AND clear Realms 1–6",
    guardian: "None required — Center gate is open immediately!",
    steps:
      "Collect 2 jewels (💎) on the left, walk straight through the glowing center gate (✦), grab the 3rd jewel, and reach 👑.",
    endings:
      "IMPORTANT: To unlock Realm 8 (Mirror Dimension), you MUST choose Choice 2: 'Find the reflection'! (You can always replay this realm to pick the other ending.)",
  },
  {
    index: 7,
    title: "Mirror Dimension",
    icon: "🪞",
    unlock: "Choose 'Find the reflection' in Realm 7 (Palace of the Ghost King)",
    guardian: "None required — Center gate is open immediately!",
    steps:
      "Collect 2 candles (🕯️) on the left, cross the open center gate, grab the 3rd candle, and reach 🪞 for the secret true ending.",
    endings:
      "Choice 1 (Take its hand) shares a sunrise between worlds; Choice 2 (Let it go) gives your lantern two flames.",
  },
];

export const JOBS_GUIDE = [
  {
    id: 0,
    steps: [
      "1. Talk to Mina (available at start) -> learns watch stopped at 11:40.",
      "2. Go to Reed beds -> tap 3 sparks to recover broken brass button.",
      "3. Go to Clock cabinet -> set clock to 11:40 -> reveals Treasurer's missing relief money.",
      "4. Visit Dr Rupa & The boatman -> confirms brass button belongs to Treasurer.",
      "5. Visit Tea seller -> clears Gardener & Bell keeper.",
      "6. Go to Court of bells -> Trial answers: 1) Treasurer, 2) Brass button, 3) Relief ledger.",
    ],
  },
  {
    id: 1,
    steps: [
      "1. Talk to Asha & Noor (both open at start).",
      "2. Visit Grandmother (needs Asha) + Jasmine garden (Weave: Jasmine, Marigold, Jasmine, Marigold).",
      "3. Visit Banyan shrine (needs Noor, Chime: ☾, ★, ☀, ★, ☾).",
      "4. Go to Pavilion (Lamps: Centre, Left, Right).",
      "5. Go to Wedding drums (Rhythm: Low, Low, High, Low, High).",
      "6. Go to River altar -> Drag garland onto Asha, then Noor, then Ring the bell!",
    ],
  },
  {
    id: 2,
    steps: [
      "1. Talk to Dock keeper.",
      "2. Inspect Sandbank (touch 3 sparks in reeds).",
      "3. Inspect Capsized ferry (touch 3 sparks underwater).",
      "4. Check Passenger desk -> identifies Selim Rahman.",
      "5. Talk to Farah -> receive locket.",
      "6. Visit Memorial steps (Lamps: Centre, Left, Right).",
    ],
  },
  {
    id: 3,
    steps: [
      "1. Talk to Aunty Nila at Orphan Lanterns.",
      "2. Visit Laundry yard (find 3 sparks) & Toy stall (Chime: ☾, ★, ☀, ★, ☾).",
      "3. Approach Piku -> Rock left and right 6 times to calm Piku.",
      "4. Return to Aunty Nila -> Adopts Piku! Now visit Moon Cottage to raise Piku!",
    ],
  },
  {
    id: 4,
    steps: [
      "1. Talk to Healer.",
      "2. Visit Herb beds (3 sparks) & Moon well (3 sparks).",
      "3. Visit Mortar -> Mix sequence: Water, Leaves, Stir, Stir.",
      "4. Visit Sickroom -> heal the patient!",
    ],
  },
  {
    id: 5,
    steps: [
      "1. Talk to Porter.",
      "2. Inspect Lost cargo (3 sparks).",
      "3. Go to Warehouse -> Pack sequence: Tea, Silk, Tea, Incense.",
      "4. Go to Your stall -> Serve sequence: Silk, Tea, Tea, Incense.",
    ],
  },
  {
    id: 6,
    steps: [
      "1. Talk to Singer.",
      "2. Visit Backstage (Chime: ☾, ★, ☀, ★, ☾) & Prop room (3 sparks).",
      "3. Visit Upper gallery -> Seal sequence: ↑, →, ↓, ←, ↑.",
      "4. Return to Singer to return the stolen voices!",
    ],
  },
  {
    id: 7,
    steps: [
      "1. Talk to Captain.",
      "2. Visit Watchtower (Lamps: Centre, Left, Right) & Hidden steps (3 sparks).",
      "3. Talk to Young heir.",
      "4. Unlock Secret gate -> Seal sequence: ↑, →, ↓, ←, ↑.",
    ],
  },
];

export const PETNI_GUIDE = [
  {
    bond: 10,
    title: "First encounter",
    answer: "Sit beside her",
    note: "Rescue Petni at Old Courtyard, then pet/care for her in the 3D Pet Sanctuary to reach 10 Bond.",
  },
  {
    bond: 25,
    title: "The broken mirror",
    answer: "Trust the reflected right",
    note: "Unlocks at 25 Bond after completing Memory 1.",
  },
  {
    bond: 50,
    title: "Wedding night",
    answer: "Lift the brick",
    note: "Unlocks at 50 Bond after completing Memory 2.",
  },
  {
    bond: 75,
    title: "The hidden murderer",
    answer: "Show the key to the court",
    note: "Unlocks at 75 Bond after completing Memory 3.",
  },
  {
    bond: 100,
    title: "A second life",
    answer: "Your choice! (Offer reincarnation OR Invite her to stay)",
    note: "Unlocks at Soulbound 100/100. Both choices are meaningful and stay permanently saved.",
  },
];

export function getNextObjective(data) {
  const w = data.world;
  const stage = data.stage || 0;
  const owned = rescued(w);
  const endings = w.endings || {};
  const finishedJobs = w.city?.finished || [];
  const memories = w.memories || {};
  const petniDone = [0, 1, 2, 3, 4].every((j) => memories["pet" + j]);

  if (stage < 6) {
    const nextStep =
      STORY_ORDER.find((s) => !w.found.includes(s.id)) || STORY_ORDER[0];
    const lm = landmarks.find((l) => l.id === nextStep.id);
    const ghost = creatures[nextStep.id];
    return {
      phase: `Chapter ${w.found.length + 1} of 6 · Story Quest`,
      title: `Rescue ${ghost.name} at ${nextStep.region}`,
      subtitle: `${nextStep.dir} · ${ghost.goal}`,
      actionLabel: "Track on Map",
      target: lm,
      walkthroughTab: "story",
    };
  }

  if (stage === 6) {
    const lm = landmarks.find((l) => l.id === 8);
    return {
      phase: "Main Finale · Moon Gate",
      title: "Defeat The Hollow Moon",
      subtitle: "Travel south to Moon Gate to restore the moon (+100 coins).",
      actionLabel: "Track Moon Gate",
      target: lm,
      walkthroughTab: "story",
    };
  }

  if ((w.floor || 0) < 5) {
    const lm = landmarks.find((l) => l.id === 7);
    return {
      phase: "Post-Moon · Infinity House",
      title: `Clear Infinity House Floor ${w.floor + 1} (Goal: 5/5)`,
      subtitle: `Currently cleared ${w.floor}/5 floors. Floor 5 unlocks Ghost Railway Station.`,
      actionLabel: "Track House",
      target: lm,
      walkthroughTab: "house",
    };
  }

  const nextRealmIdx = chapters.findIndex((_, i) => !endings[i]);
  if (nextRealmIdx >= 0) {
    const lockedMsg = gate(data, nextRealmIdx);
    if (!lockedMsg) {
      return {
        phase: "Spirit Realms · Portal Ready",
        title: `Enter ${chapters[nextRealmIdx][0]}`,
        subtitle: "Open Realms to play this tile puzzle (+60 coins).",
        openPanel: "realms",
        actionLabel: "Open Realms",
        walkthroughTab: "realms",
      };
    }
    return {
      phase: "Spirit Realms · Unlock Goal",
      title: `Unlock ${chapters[nextRealmIdx][0]}`,
      subtitle: lockedMsg,
      openPanel: "realms",
      actionLabel: "View Realms",
      walkthroughTab: "realms",
    };
  }

  const nextJob = jobs.findIndex((_, i) => !finishedJobs.includes(i));
  if (nextJob >= 0) {
    return {
      phase: `Lantern City · Guild Job (${finishedJobs.length}/8)`,
      title: `${jobs[nextJob].role}: ${jobs[nextJob].name}`,
      subtitle: "Enter Kingdom and open Jobs to investigate this story.",
      openPanel: "city",
      actionLabel: "Enter Kingdom",
      walkthroughTab: "city",
    };
  }

  if (memories.job5 && (w.care || 0) < 12) {
    return {
      phase: "Lantern City · Raising Piku",
      title: `Raise Baby Piku (${Math.min(12, w.care || 0)}/12 Care)`,
      subtitle:
        "Visit Moon Cottage in Lantern City or use the 3D Pet Sanctuary to grow Piku to Little Explorer.",
      openPanel: "sanctuary",
      actionLabel: "Open 3D Sanctuary",
      walkthroughTab: "city",
    };
  }

  if (!petniDone) {
    const bond = data.rooms?.[2]?.bond || 0;
    return {
      phase: "Spirit Bond · Petni's Memories",
      title: `Raise Petni's Bond (${bond}/100) & Unlock Memories`,
      subtitle:
        "Pet and care for Petni in the 3D Sanctuary, then read her memories in Realms → Petni.",
      openPanel: "sanctuary",
      actionLabel: "Care for Petni",
      walkthroughTab: "secrets",
    };
  }

  if (w.lost.length < echoes.length) {
    const nextEcho = echoes.find((e) => !w.lost.includes(e.id));
    return {
      phase: `100% Completion · Wandering Spirits (${w.lost.length}/27)`,
      title: `Free ${nextEcho.name} in ${nextEcho.place}`,
      subtitle: "Follow the gold tracker and memorize the seal symbols.",
      target: nextEcho,
      actionLabel: "Track Spirit",
      walkthroughTab: "spirits",
    };
  }

  return {
    phase: "Grand Master · 100% Story Complete",
    title: "All Main Quests, Realms & Jobs Cleared!",
    subtitle: `Rescued ${owned.length}/33 spirits · ${w.loot.length}/108 coins. Relax in the 3D Pet Sanctuary!`,
    openPanel: "sanctuary",
    actionLabel: "3D Pet Sanctuary",
    walkthroughTab: "overview",
  };
}

export function getCompletionStats(data) {
  const w = data.world;
  const petniCount = [0, 1, 2, 3, 4].filter(
    (j) => w.memories?.["pet" + j],
  ).length;
  const soulboundCount = rescued(w).filter(
    (id) => (data.rooms?.[id]?.bond || 0) >= 100,
  ).length;
  return {
    story: { done: w.found.length, total: 6 },
    moonRestored: data.stage === 7,
    wandering: { done: w.lost.length, total: 27 },
    coins: { done: w.loot.length, total: 108 },
    houseFloor: w.floor || 0,
    realms: {
      done: Object.keys(w.endings || {}).length,
      total: chapters.length,
    },
    jobs: {
      done: (w.city?.finished || []).length,
      total: jobs.length,
    },
    pikuAdopted: !!w.memories?.job5,
    pikuStage: Math.min(3, Math.floor((w.care || 0) / 4)),
    pikuCare: w.care || 0,
    petniMemories: { done: petniCount, total: 5 },
    soulbound: { done: soulboundCount, total: 33 },
    upgrades: (w.boots || 0) + (w.ward || 0) + (w.tent || 0),
    zones: zones.length,
    places: places.length,
  };
}
