const THEMES = ["warm", "soft", "paper", "focus"];
const CHECKOUT_URL = "";
const PRODUCT_ID = "";

const enabledEl = document.getElementById("enabled");
const calmEl = document.getElementById("calm");
const soundEl = document.getElementById("sound");
const dimEl = document.getElementById("dimMedia");
const statusEl = document.getElementById("status");
const siteLegend = document.getElementById("siteLegend");
let host = "";
let tabId = null;
let muted = false;
let admin = false;
let licensed = false;
let preview = false;
let lastProgress = null;
let lang = eyePickLang();

function themeInputs() {
  return document.querySelectorAll('input[name="theme"]');
}
function siteInputs() {
  return document.querySelectorAll('input[name="site"]');
}

function isPro() {
  return admin || licensed;
}

function applyPro() {
  const pro = isPro();
  themeInputs().forEach(function (input) {
    const paid = input.value !== "warm";
    input.disabled = paid && !pro;
    input.closest("label").classList.toggle("locked", paid && !pro);
  });
  siteInputs().forEach(function (input) {
    input.disabled = !pro || !host;
  });
  const siteLock = document.getElementById("siteLock");
  if (siteLock) siteLock.hidden = pro;
  const buy = document.getElementById("buyBox");
  if (buy) buy.hidden = pro;
  const hint = document.getElementById("proHint");
  if (hint) hint.textContent = eyeT(lang, pro ? "proOn" : "proPitch");
}

function applyStatic() {
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = eyeT(lang, el.getAttribute("data-i18n"));
  });
  const keyInput = document.getElementById("licenseKey");
  if (keyInput) keyInput.placeholder = eyeT(lang, "keyPlaceholder");
  document.querySelectorAll(".lang").forEach(function (btn) {
    btn.classList.toggle("on", btn.dataset.lang === lang);
  });
  if (siteLegend) {
    siteLegend.textContent = host ? eyeT(lang, "thisSiteNamed", { host: host }) : eyeT(lang, "thisSite");
  }
  paintSkyMoon();
}

function paintSkyMoon() {
  const canvas = document.querySelector(".moon canvas");
  if (!canvas) return;
  const synodic = 29.530588853;
  const known = Date.UTC(2000, 0, 6, 18, 14, 0);
  const days = (Date.now() - known) / 86400000;
  const phase = (((days % synodic) + synodic) % synodic) / synodic;
  const lit = Math.round((1 - Math.cos(phase * Math.PI * 2)) / 2 * 100);
  const moon = document.querySelector(".moon");
  if (moon) moon.title = eyeT(lang, "moonNow", { n: lit });
  const ctx = canvas.getContext("2d");
  const size = 16;
  ctx.clearRect(0, 0, size, size);
  const k = Math.cos(phase * Math.PI * 2);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5 - 8) / 6.4;
      const ny = (y + 0.5 - 8) / 6.4;
      const disk = nx * nx + ny * ny;
      if (disk > 1.05) continue;
      const edge = k * Math.sqrt(Math.max(0, 1 - ny * ny));
      const bright = phase < 0.5 ? nx > edge : nx < -edge;
      if (disk > 0.82) ctx.fillStyle = bright ? "#fff1c4" : "#3a3328";
      else if ((x + y) % 7 === 0 && bright) ctx.fillStyle = "#e7d39a";
      else ctx.fillStyle = bright ? "#f4e3b0" : "#241e18";
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function armDust() {
  document.querySelectorAll(".tag, .pro-mark").forEach(function (el) {
    if (el.querySelector("canvas.dust")) return;
    const canvas = document.createElement("canvas");
    canvas.className = "dust";
    const w = Math.max(88, Math.ceil(el.clientWidth + 64));
    const h = Math.max(48, Math.ceil(el.clientHeight + 48));
    canvas.width = w * 2;
    canvas.height = h * 2;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    el.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const stars = [];
    const n = 16;
    const cx0 = canvas.width / 2;
    const cy0 = canvas.height / 2;
    const textRx = el.clientWidth;
    const textRy = Math.max(8, el.clientHeight);
    const rx = textRx + 26;
    const ry = textRy + 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const band = 0.9 + Math.random() * 0.12;
      const dir = Math.random() * Math.PI * 2;
      const pace = 0.18 + Math.random() * 0.42;
      stars.push({
        x: cx0 + Math.cos(a) * rx * band,
        y: cy0 + Math.sin(a) * ry * band,
        vx: Math.cos(dir) * pace,
        vy: Math.sin(dir) * pace,
        size: i % 4 === 0 ? 2.4 : 1.1 + (i % 3) * 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 1.1 + (i % 5) * 0.35,
        band: band
      });
    }
    let t = 0;
    const tick = function () {
      const calm = document.body.classList.contains("calm") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!calm) {
        t += 0.045;
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        for (let i = 0; i < stars.length; i++) {
          const star = stars[i];
          star.vx += (Math.random() - 0.5) * 0.12;
          star.vy += (Math.random() - 0.5) * 0.12;
          const dx = star.x - cx;
          const dy = star.y - cy;
          const nx = dx / rx;
          const ny = dy / ry;
          const dist = Math.hypot(nx, ny) || 0.001;
          const pull = (star.band - dist) * 0.22;
          star.vx += (nx / dist) * pull;
          star.vy += (ny / dist) * pull;
          const cap = 0.85;
          const sp = Math.hypot(star.vx, star.vy);
          if (sp > cap) {
            star.vx = (star.vx / sp) * cap;
            star.vy = (star.vy / sp) * cap;
          }
          star.x += star.vx;
          star.y += star.vy;
          star.vx *= 0.98;
          star.vy *= 0.98;
          const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * star.speed + star.phase), 1.6);
          const s = star.size * (0.7 + tw * 0.8);
          const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, s * 7);
          glow.addColorStop(0, "rgba(255, 236, 170, " + (0.55 * tw) + ")");
          glow.addColorStop(0.35, "rgba(255, 186, 40, " + (0.28 * tw) + ")");
          glow.addColorStop(1, "rgba(255, 170, 20, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(star.x, star.y, s * 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(star.x, star.y);
          ctx.globalAlpha = 0.45 + tw * 0.55;
          ctx.fillStyle = tw > 0.7 ? "#fff6d0" : "#ffd35a";
          ctx.shadowColor = "#ffc83d";
          ctx.shadowBlur = 6 + tw * 8;
          ctx.fillRect(-s, -0.55, s * 2, 1.1);
          ctx.fillRect(-0.55, -s, 1.1, s * 2);
          ctx.fillRect(-0.7, -0.7, 1.4, 1.4);
          ctx.restore();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
armDust();

function selectedTheme() {
  const picked = document.querySelector('input[name="theme"]:checked');
  return picked && THEMES.includes(picked.value) ? picked.value : "warm";
}

function medalFace(badge) {
  const src = chrome.runtime.getURL("stars/badge-" + badge.id + ".png");
  const reel = {
    brume: 1, semaine: 1, archipel: 1, phare: 1, songe: 1, cycle: 1, atlas: 1, apogee: 1,
    halloween: 1, noel: 1, minuit: 1, amour: 1, solstice: 1, lanternes: 1
  };
  if (reel[badge.id]) {
    return '<div class="frame reel"><b><i style="background-image:url(\'' + src + '\')"></i></b></div>';
  }
  return '<div class="frame"><img alt="" src="' + src + '"></div>';
}

function formatDur(mins) {
  const n = Math.max(0, mins);
  if (n < 60) return n + " min";
  const h = Math.floor(n / 60);
  const m = n % 60;
  return m ? h + " h " + m : h + " h";
}

const FESTIVALS = { halloween: 1, noel: 1, minuit: 1, amour: 1, solstice: 1, lanternes: 1 };
const GOALS = {
  sites3: ["sites", 3],
  min30: ["min", 30],
  streak3: ["days", 3],
  hour: ["min", 120],
  sites10: ["sites", 20],
  level5: ["level", 5],
  brume: ["min", 300],
  semaine: ["days", 7],
  archipel: ["sites", 40],
  phare: ["level", 8],
  songe: ["min", 720],
  cycle: ["days", 21],
  atlas: ["sites", 80],
  apogee: ["level", 10]
};

function progressLine(badge, state, level) {
  const goal = GOALS[badge.id];
  if (!goal) return eyeT(lang, "h_" + badge.id) || badge.hint;
  const kind = goal[0];
  const need = goal[1];
  if (kind === "sites") {
    const have = Math.min(Object.keys(state.sites).length, need);
    return eyeT(lang, "progSites", { have: have, need: need });
  }
  if (kind === "min") return formatDur(Math.min(state.minutes, need)) + " / " + formatDur(need);
  if (kind === "days") return eyeT(lang, "progDays", { have: Math.min(state.days.length, need), need: need });
  return eyeT(lang, "progLevel", { have: Math.min(level.level, need), need: need });
}

function paintMedals(el, list, state, level, lineFor) {
  const sorted = list.slice().sort(function (a, b) {
    const ao = state.badges.indexOf(a.id) === -1 ? 1 : 0;
    const bo = state.badges.indexOf(b.id) === -1 ? 1 : 0;
    return ao - bo;
  });
  el.innerHTML = sorted.map(function (badge) {
    const owned = preview || state.badges.indexOf(badge.id) !== -1;
    const line = lineFor ? lineFor(badge, owned) : (owned ? (eyeT(lang, "h_" + badge.id) || badge.hint) : progressLine(badge, state, level));
    return '<article class="medal ' + (owned ? "on" : "lock") + " m-" + badge.id + '">' +
      medalFace(badge) +
      '<div class="copy"><b>' + (eyeT(lang, "b_" + badge.id) || badge.name) + "</b><span>" + line + "</span></div></article>";
  }).join("");
}

const FEST_WINDOWS = {
  halloween: [[10, 25, 31]],
  noel: [[12, 24, 26]],
  minuit: [[12, 31, 31], [1, 1, 1]],
  amour: [[2, 14, 14]],
  solstice: [[6, 20, 22]],
  lanternes: [[12, 7, 9]]
};

function festStatus(id, now) {
  const ranges = FEST_WINDOWS[id] || [];
  const y = now.getFullYear();
  const today = new Date(y, now.getMonth(), now.getDate());
  for (let i = 0; i < ranges.length; i++) {
    const month = ranges[i][0];
    const start = ranges[i][1];
    const end = ranges[i][2];
    if (now.getMonth() + 1 === month && now.getDate() >= start && now.getDate() <= end) {
      return { active: true, days: 0 };
    }
  }
  let best = null;
  for (let add = 0; add < 2; add++) {
    for (let i = 0; i < ranges.length; i++) {
      const start = new Date(y + add, ranges[i][0] - 1, ranges[i][1]);
      if (start >= today && (!best || start < best)) best = start;
    }
  }
  const days = best ? Math.round((best - today) / 86400000) : 0;
  return { active: false, days: days };
}

function visibleFests(state) {
  const now = new Date();
  const all = EYE_BADGES.filter(function (badge) { return FESTIVALS[badge.id]; });
  const meta = {};
  const shown = [];
  let upcoming = null;
  all.forEach(function (badge) {
    const info = festStatus(badge.id, now);
    meta[badge.id] = info;
    const owned = preview || state.badges.indexOf(badge.id) !== -1;
    if (owned || info.active) shown.push(badge);
    else if (!upcoming || info.days < upcoming.days) upcoming = { badge: badge, days: info.days };
  });
  if (upcoming && shown.every(function (badge) { return badge.id !== upcoming.badge.id; })) {
    shown.push(upcoming.badge);
  }
  return { shown: shown, meta: meta };
}

function renderProgress(progress) {
  lastProgress = progress;
  const state = eyeNormalize(progress);
  const level = eyeLevel(state.xp);
  document.getElementById("level").textContent = eyeT(lang, "levelTag", { n: level.level, name: eyeT(lang, "lv" + level.level).toUpperCase() });
  document.getElementById("xpText").textContent = level.into + " / " + level.need;
  const cells = 12;
  const lit = Math.round((level.into / level.need) * cells);
  document.getElementById("segments").innerHTML = Array.from({ length: cells }, function (_, i) {
    return '<i class="' + (i < lit ? "on" : "") + '"></i>';
  }).join("");
  const path = EYE_BADGES.filter(function (badge) { return !FESTIVALS[badge.id]; });
  const fest = visibleFests(state);
  paintMedals(document.getElementById("medals"), path, state, level);
  paintMedals(document.getElementById("festivals"), fest.shown, state, level, function (badge, owned) {
    if (owned) return eyeT(lang, "h_" + badge.id) || badge.hint;
    const info = fest.meta[badge.id];
    if (info && info.active) return eyeT(lang, "today");
    const days = info ? info.days : 0;
    return eyeT(lang, days > 1 ? "inDays" : "inDay", { n: days });
  });
  const onlyNext = !preview && fest.shown.length === 1 && state.badges.indexOf(fest.shown[0].id) === -1 && fest.meta[fest.shown[0].id] && !fest.meta[fest.shown[0].id].active;
  document.getElementById("festHead").textContent = onlyNext ? eyeT(lang, "nextFest") : eyeT(lang, "fests");
  document.getElementById("medalCount").textContent = state.badges.length + " / " + EYE_BADGES.length;
  const fresh = state.fresh.map(function (id) {
    const badge = EYE_BADGES.filter(function (item) { return item.id === id; })[0];
    return badge ? (eyeT(lang, "b_" + badge.id) || badge.name) : "";
  }).filter(Boolean);
  const box = document.getElementById("fresh");
  const newest = fresh[fresh.length - 1];
  box.innerHTML = newest ? "<span>" + eyeT(lang, "newMedal") + "</span><b>" + newest + "</b>" : "";
  const seeing = document.getElementById("view-medals").classList.contains("on");
  document.getElementById("tabMedals").classList.toggle("ping", fresh.length > 0 && !seeing);
  if (fresh.length && seeing) {
    chrome.storage.local.get(["progress"], (data) => {
      const next = eyeNormalize(data.progress);
      next.fresh = [];
      chrome.storage.local.set({ progress: next });
    });
  }
}

async function syncProgress() {
  const data = await chrome.storage.local.get(["progress", "theme"]);
  try {
    let res = await chrome.runtime.sendMessage({ type: "eye-open" });
    if ((data.theme || "warm") === "warm") {
      res = await chrome.runtime.sendMessage({ type: "eye-theme", theme: "warm" });
    }
    renderProgress(res && res.progress ? res.progress : data.progress);
  } catch (e) {
    renderProgress(data.progress);
  }
}

async function currentTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0] || null;
}

async function load() {
  const tab = await currentTab();
  tabId = tab ? tab.id : null;
  try {
    host = tab && tab.url ? new URL(tab.url).hostname : "";
  } catch (e) {
    host = "";
  }
  siteLegend.textContent = host ? eyeT(lang, "thisSiteNamed", { host: host }) : eyeT(lang, "thisSite");

  const data = await chrome.storage.local.get(["enabled", "theme", "siteOverrides", "calm", "muted", "dimMedia", "popupTab", "previewBadges", "admin", "license", "lang"]);
  enabledEl.checked = data.enabled !== false;
  calmEl.checked = data.calm === true;
  muted = data.muted === true;
  soundEl.checked = !muted;
  dimEl.checked = data.dimMedia !== false;
  admin = data.admin === true;
  licensed = !!(data.license && data.license.active);
  lang = eyePickLang(data.lang);
  preview = admin && data.previewBadges === true;
  document.getElementById("preview").checked = preview;
  document.querySelector(".preview-row").hidden = !admin;
  applyFeel();
  showTab(data.popupTab === "medals" ? "medals" : "veille", false);
  const storedTheme = THEMES.includes(data.theme) ? data.theme : "warm";
  const theme = !isPro() && storedTheme !== "warm" ? "warm" : storedTheme;
  themeInputs().forEach((input) => {
    input.checked = input.value === theme;
  });

  const override = host ? (data.siteOverrides || {})[host] : null;
  const siteValue = override === "off" ? "off" : THEMES.includes(override) ? "force" : "follow";
  siteInputs().forEach((input) => {
    input.checked = input.value === siteValue;
  });
  applyStatic();
  applyPro();
  statusEl.textContent = "";
  syncProgress();
}

async function save(partial) {
  const data = await chrome.storage.local.get(["enabled", "theme", "siteOverrides"]);
  if (partial.theme && partial.theme !== "warm" && !isPro()) return;
  const next = {
    enabled: partial.enabled !== undefined ? partial.enabled : data.enabled !== false,
    theme: partial.theme || data.theme || "warm",
    siteOverrides: data.siteOverrides || {}
  };
  if (partial.siteMode && host && isPro()) {
    if (partial.siteMode === "follow") delete next.siteOverrides[host];
    else if (partial.siteMode === "off") next.siteOverrides[host] = "off";
    else next.siteOverrides[host] = next.theme;
  }
  await chrome.storage.local.set(next);
  if (tabId !== null) {
    chrome.tabs.sendMessage(tabId, { type: "eye-refresh" }).catch(() => {});
  }
}

enabledEl.addEventListener("change", () => {
  save({ enabled: enabledEl.checked });
});

function applyFeel() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.classList.toggle("calm", calmEl.checked || reduce);
}

function showTab(name, store) {
  document.getElementById("view-veille").classList.toggle("on", name === "veille");
  document.getElementById("view-medals").classList.toggle("on", name === "medals");
  document.querySelectorAll(".tabs .tab").forEach(function (btn) {
    btn.classList.toggle("on", btn.dataset.tab === name);
  });
  if (name === "medals") document.getElementById("tabMedals").classList.remove("ping");
  if (store !== false) chrome.storage.local.set({ popupTab: name });
  if (name === "medals") {
    chrome.storage.local.get(["progress"], (data) => {
      const next = eyeNormalize(data.progress);
      if (!next.fresh.length) return;
      next.fresh = [];
      chrome.storage.local.set({ progress: next });
    });
  }
}

document.querySelectorAll(".lang").forEach(function (btn) {
  btn.addEventListener("click", function () {
    lang = btn.dataset.lang === "en" ? "en" : "fr";
    chrome.storage.local.set({ lang: lang });
    applyStatic();
    applyPro();
    if (lastProgress) renderProgress(lastProgress);
  });
});

document.querySelectorAll(".tabs .tab").forEach(function (btn) {
  btn.addEventListener("click", function () { showTab(btn.dataset.tab); });
});

calmEl.addEventListener("change", () => {
  chrome.storage.local.set({ calm: calmEl.checked });
  applyFeel();
});

soundEl.addEventListener("change", () => {
  muted = !soundEl.checked;
  chrome.storage.local.set({ muted: muted });
});

dimEl.addEventListener("change", () => {
  chrome.storage.local.set({ dimMedia: dimEl.checked });
});

document.getElementById("preview").addEventListener("change", (event) => {
  if (!admin) return;
  preview = event.target.checked;
  chrome.storage.local.set({ previewBadges: preview });
  if (lastProgress) renderProgress(lastProgress);
});

let adminTaps = 0;
let adminTimer = 0;
document.querySelector(".moon").addEventListener("click", () => {
  adminTaps += 1;
  clearTimeout(adminTimer);
  adminTimer = setTimeout(function () { adminTaps = 0; }, 2000);
  if (adminTaps < 5) return;
  adminTaps = 0;
  admin = !admin;
  if (!admin) preview = false;
  document.querySelector(".preview-row").hidden = !admin;
  document.getElementById("preview").checked = preview;
  chrome.storage.local.set({ admin: admin, previewBadges: preview });
  applyPro();
  if (lastProgress) renderProgress(lastProgress);
});

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
if (motionQuery.addEventListener) motionQuery.addEventListener("change", applyFeel);

themeInputs().forEach((input) => {
  input.addEventListener("change", async () => {
    if (!input.checked) return;
    if (input.value !== "warm" && !isPro()) {
      const warm = document.querySelector('input[name="theme"][value="warm"]');
      if (warm) warm.checked = true;
      statusEl.textContent = eyeT(lang, "proTheme");
      return;
    }
    const site = document.querySelector('input[name="site"]:checked');
    await save({ theme: input.value, siteMode: isPro() && site ? site.value : undefined });
    try {
      const res = await chrome.runtime.sendMessage({ type: "eye-theme", theme: input.value });
      if (res && res.progress) renderProgress(res.progress);
    } catch (e) {}
  });
});

siteInputs().forEach((input) => {
  input.addEventListener("change", () => {
    if (!input.checked || !isPro()) return;
    save({ theme: selectedTheme(), siteMode: input.value });
  });
});

document.getElementById("checkout").addEventListener("click", () => {
  if (!CHECKOUT_URL) {
    statusEl.textContent = eyeT(lang, "shopClosed");
    return;
  }
  chrome.tabs.create({ url: CHECKOUT_URL });
});

document.getElementById("activate").addEventListener("click", async () => {
  const key = document.getElementById("licenseKey").value.trim();
  if (!key) {
    statusEl.textContent = eyeT(lang, "needKey");
    return;
  }
  statusEl.textContent = eyeT(lang, "checking");
  try {
    const body = new URLSearchParams();
    body.set("license_key", key);
    body.set("instance_name", chrome.runtime.id);
    const res = await fetch("https://api.lemonsqueezy.com/v1/licenses/activate", {
      method: "POST",
      headers: { Accept: "application/json" },
      body
    });
    const json = await res.json();
    const productOk = !PRODUCT_ID || (json.meta && String(json.meta.product_id) === String(PRODUCT_ID));
    if (!json || json.activated !== true || !productOk) {
      statusEl.textContent = eyeT(lang, "keyNo");
      return;
    }
    licensed = true;
    await chrome.storage.local.set({
      license: {
        active: true,
        key: key,
        instanceId: json.instance && json.instance.id ? json.instance.id : ""
      }
    });
    applyPro();
    if (tabId !== null) chrome.tabs.sendMessage(tabId, { type: "eye-refresh" }).catch(() => {});
    statusEl.textContent = eyeT(lang, "proActive");
  } catch (e) {
    statusEl.textContent = eyeT(lang, "checkFail");
  }
});

document.getElementById("reapply").addEventListener("click", async () => {
  if (tabId === null) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId, allFrames: true },
      files: ["content.js"]
    });
    statusEl.textContent = eyeT(lang, "reapplied");
  } catch (e) {
    statusEl.textContent = eyeT(lang, "reapplyFail");
  }
});

load();

const HoverCtx = window.AudioContext || window.webkitAudioContext;
let hoverAudio = null;
let lastSpark = 0;

function gestureOn() {
  return navigator.userActivation && navigator.userActivation.isActive;
}

function ensureHover() {
  if (!HoverCtx || !gestureOn()) return hoverAudio && hoverAudio.state === "running" ? hoverAudio : null;
  if (!hoverAudio) hoverAudio = new HoverCtx();
  if (hoverAudio.state === "suspended") hoverAudio.resume().catch(() => {});
  return hoverAudio.state === "running" ? hoverAudio : null;
}

document.addEventListener("pointerdown", (event) => {
  ensureHover();
  const label = event.target.closest("label.choice");
  const input = label && label.querySelector('input[name="theme"]');
  if (!input) return;
  const play = () => themeTone();
  if (hoverAudio && hoverAudio.state === "running") play();
  else if (hoverAudio) {
    hoverAudio.resume().then(() => {
      if (hoverAudio.state === "running") play();
    }).catch(() => {});
  }
});
ensureHover();

function themeTone() {
  if (muted) return;
  if (!hoverAudio || hoverAudio.state !== "running") return;
  const t = hoverAudio.currentTime;
  const base = 349 + Math.random() * 24;
  [base, base * 1.5, base * 2].forEach((freq, i) => {
    const osc = hoverAudio.createOscillator();
    const gain = hoverAudio.createGain();
    osc.type = i === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, t);
    const start = t + i * 0.02;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.04, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
    osc.connect(gain);
    gain.connect(hoverAudio.destination);
    osc.start(start);
    osc.stop(start + 0.24);
  });
}

function sparkle() {
  if (muted) return;
  const ctx = hoverAudio && hoverAudio.state === "running" ? hoverAudio : null;
  if (!ctx) return;
  const now = performance.now();
  if (now - lastSpark < 80) return;
  lastSpark = now;
  const t = ctx.currentTime;
  const base = 1568 + Math.random() * 180;
  [base, base * 1.5, base * 2].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = i === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, t);
    const start = t + i * 0.012;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.028, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.12);
  });
}

document.body.addEventListener("mouseover", (event) => {
  const card = event.target.closest(".medal");
  if (!card) return;
  if (event.relatedTarget && card.contains(event.relatedTarget)) return;
  sparkle();
});
