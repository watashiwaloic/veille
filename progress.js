const EYE_LEVELS = ["", "Lecteur", "Veilleur", "Gardien", "Lunaire", "Nocturne", "Iris", "Sentinelle", "Éclipse", "Oracle", "Astre"];

const EYE_BADGES = [
  { id: "spark", name: "Étincelle", hint: "Ouvre la veille", xp: 20, metal: "bronze", mark: "✦" },
  { id: "warm", name: "Nuit chaude", hint: "Choisis le thème du soir", xp: 15, metal: "gold", mark: "☾" },
  { id: "sites3", name: "Refuge", hint: "3 sites protégés", xp: 25, metal: "bronze", mark: "⌂" },
  { id: "min30", name: "Demi-heure", hint: "30 minutes au calme", xp: 30, metal: "silver", mark: "◔" },
  { id: "streak3", name: "Trois soirs", hint: "3 jours différents", xp: 35, metal: "silver", mark: "III" },
  { id: "hour", name: "Heure dorée", hint: "2 heures protégées", xp: 50, metal: "gold", mark: "◑" },
  { id: "sites10", name: "Cartographe", hint: "20 sites protégés", xp: 40, metal: "silver", mark: "✺" },
  { id: "level5", name: "Lunaire", hint: "Atteins le niveau 5", xp: 40, metal: "gold", mark: "★" },
  { id: "brume", name: "Brume", hint: "5 heures protégées", xp: 70, metal: "silver", mark: "☁" },
  { id: "semaine", name: "Semaine", hint: "7 jours différents", xp: 80, metal: "silver", mark: "7" },
  { id: "archipel", name: "Archipel", hint: "40 sites protégés", xp: 90, metal: "gold", mark: "⌖" },
  { id: "phare", name: "Phare", hint: "Atteins le niveau 8", xp: 80, metal: "gold", mark: "▲" },
  { id: "songe", name: "Songe", hint: "12 heures protégées", xp: 120, metal: "gold", mark: "✧" },
  { id: "cycle", name: "Cycle", hint: "21 jours différents", xp: 110, metal: "silver", mark: "↻" },
  { id: "atlas", name: "Atlas", hint: "80 sites protégés", xp: 130, metal: "gold", mark: "✶" },
  { id: "apogee", name: "Apogée", hint: "Atteins le niveau 10", xp: 150, metal: "gold", mark: "✸" },
  { id: "halloween", name: "Citrouille", hint: "Du 25 au 31 octobre", xp: 40, metal: "gold", mark: "◉" },
  { id: "noel", name: "Noël", hint: "Du 24 au 26 décembre", xp: 40, metal: "gold", mark: "✶" },
  { id: "minuit", name: "Minuit", hint: "31 décembre ou 1er janvier", xp: 40, metal: "gold", mark: "✦" },
  { id: "amour", name: "Cœur", hint: "Le 14 février", xp: 30, metal: "gold", mark: "♥" },
  { id: "solstice", name: "Solstice", hint: "Autour du 21 juin", xp: 40, metal: "gold", mark: "◐" },
  { id: "lanternes", name: "Lanternes", hint: "Autour du 8 décembre", xp: 40, metal: "gold", mark: "♨" }
];

function eyeBlank() {
  return { xp: 0, minutes: 0, sites: {}, days: [], badges: [], lastTick: 0, fresh: [] };
}

function eyeNormalize(raw) {
  const s = raw && typeof raw === "object" ? raw : {};
  return {
    xp: Number(s.xp) || 0,
    minutes: Number(s.minutes) || 0,
    sites: s.sites && typeof s.sites === "object" ? Object.assign({}, s.sites) : {},
    days: Array.isArray(s.days) ? s.days.slice() : [],
    badges: Array.isArray(s.badges) ? s.badges.slice() : [],
    lastTick: Number(s.lastTick) || 0,
    fresh: Array.isArray(s.fresh) ? s.fresh.slice() : []
  };
}

function eyeLevel(xp) {
  let level = 1;
  let need = 40;
  let rest = Math.max(0, xp);
  while (rest >= need && level < EYE_LEVELS.length - 1) {
    rest -= need;
    level += 1;
    need = 30 + level * 20;
  }
  return {
    level,
    name: EYE_LEVELS[level],
    into: rest,
    need,
    xp
  };
}

function eyeGive(state, id, xp) {
  if (state.badges.indexOf(id) !== -1) return;
  state.badges.push(id);
  state.xp += xp;
  state.fresh.push(id);
}

function eyeAddDay(state, day) {
  if (day && state.days.indexOf(day) === -1) state.days.push(day);
}

function eyeApply(raw, event) {
  const state = eyeNormalize(raw);
  if (event.type === "open") eyeGive(state, "spark", 20);
  if (event.type === "theme" && event.theme === "warm") eyeGive(state, "warm", 15);
  if (event.type === "visit" && event.host) {
    const known = Object.prototype.hasOwnProperty.call(state.sites, event.host);
    if (state.sites[event.host] !== event.day) {
      state.sites[event.host] = event.day;
      state.xp += known ? 4 : 12;
      eyeAddDay(state, event.day);
    }
  }
  if (event.type === "tick") {
    state.minutes += 1;
    state.xp += 6;
    state.lastTick = event.now || Date.now();
    eyeAddDay(state, event.day);
  }
  const count = Object.keys(state.sites).length;
  if (count >= 3) eyeGive(state, "sites3", 25);
  if (count >= 20) eyeGive(state, "sites10", 40);
  if (count >= 40) eyeGive(state, "archipel", 90);
  if (count >= 80) eyeGive(state, "atlas", 130);
  if (state.minutes >= 30) eyeGive(state, "min30", 30);
  if (state.minutes >= 120) eyeGive(state, "hour", 50);
  if (state.minutes >= 300) eyeGive(state, "brume", 70);
  if (state.minutes >= 720) eyeGive(state, "songe", 120);
  if (state.days.length >= 3) eyeGive(state, "streak3", 35);
  if (state.days.length >= 7) eyeGive(state, "semaine", 80);
  if (state.days.length >= 21) eyeGive(state, "cycle", 110);
  if (eyeLevel(state.xp).level >= 5) eyeGive(state, "level5", 40);
  if (eyeLevel(state.xp).level >= 8) eyeGive(state, "phare", 80);
  if (eyeLevel(state.xp).level >= 10) eyeGive(state, "apogee", 150);
  eyeFestival(state);
  return state;
}

function eyeFestival(state) {
  const now = new Date();
  const md = (now.getMonth() + 1) * 100 + now.getDate();
  if (md >= 1025 && md <= 1031) eyeGive(state, "halloween", 40);
  if (md >= 1224 && md <= 1226) eyeGive(state, "noel", 40);
  if (md === 1231 || md === 101) eyeGive(state, "minuit", 40);
  if (md === 214) eyeGive(state, "amour", 30);
  if (md >= 620 && md <= 622) eyeGive(state, "solstice", 40);
  if (md >= 1207 && md <= 1209) eyeGive(state, "lanternes", 40);
}
