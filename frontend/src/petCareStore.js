const CARE_KEY = "bhoot-sanctuary-1";

export const DEFAULT_VITALS = {
  fullness: 75,
  joy: 75,
  clean: 80,
  energy: 85,
  xp: 0,
  level: 1,
  lastTick: Date.now(),
};

export function loadSanctuaryVitals() {
  try {
    return JSON.parse(localStorage.getItem(CARE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function saveSanctuaryVitals(all) {
  try {
    localStorage.setItem(CARE_KEY, JSON.stringify(all));
  } catch {}
}

export function resetSanctuaryVitals() {
  try {
    localStorage.removeItem(CARE_KEY);
  } catch {}
}

export function getPetVitals(all, key) {
  const raw = all[key];
  if (!raw) return { ...DEFAULT_VITALS, lastTick: Date.now() };
  // Gentle cozy decay over real hours (never drops below 25 so pets are never sad/punished)
  const elapsedHours = Math.max(0, (Date.now() - (raw.lastTick || Date.now())) / 3600000);
  const drop = Math.min(25, Math.floor(elapsedHours * 3));
  return {
    fullness: Math.max(25, Math.min(100, (raw.fullness ?? 75) - drop)),
    joy: Math.max(25, Math.min(100, (raw.joy ?? 75) - drop)),
    clean: Math.max(25, Math.min(100, (raw.clean ?? 80) - Math.floor(drop * 0.7))),
    energy: Math.max(25, Math.min(100, (raw.energy ?? 85) - Math.floor(drop * 0.5))),
    xp: raw.xp ?? 0,
    level: raw.level ?? 1,
    lastTick: raw.lastTick || Date.now(),
  };
}

export function getPetMood(v) {
  if (v.energy < 38) return "Sleepy 💤";
  if (v.fullness < 40) return "Hungry 🍚";
  if (v.clean < 42) return "Dusty 🫧";
  if (v.joy < 45) return "Playful ⚽";
  if (v.fullness > 85 && v.joy > 85 && v.clean > 85) return "Sparkling Joy ✨";
  return "Content ♥";
}

export function applyXp(vitals, amount) {
  let xp = vitals.xp + amount;
  let level = vitals.level || 1;
  let leveledUp = false;
  while (xp >= level * 50) {
    xp -= level * 50;
    level += 1;
    leveledUp = true;
  }
  return { next: { ...vitals, xp, level, lastTick: Date.now() }, leveledUp };
}
