importScripts("progress.js");

const ENGINE = 2;

const LEGACY_THEMES = {
  "eye-dark-soft": "soft",
  "eye-dark-warm": "warm",
  "eye-dark-cool": "focus",
  "eye-dark-contrast": "soft"
};

chrome.runtime.onInstalled.addListener(async () => {
  const cur = await chrome.storage.local.get(["engine", "theme", "enabled", "siteOverrides"]);
  if (cur.engine === ENGINE) return;
  const theme = LEGACY_THEMES[cur.theme] || cur.theme || "warm";
  await chrome.storage.local.set({
    engine: ENGINE,
    enabled: true,
    theme: ["soft", "warm", "paper", "focus"].includes(theme) ? theme : "warm",
    siteOverrides: {}
  });
});

function today() {
  return new Date().toISOString().slice(0, 10);
}

async function grant(event) {
  const data = await chrome.storage.local.get(["progress"]);
  const next = eyeApply(data.progress, event);
  await chrome.storage.local.set({ progress: next });
  return next;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || (msg.type !== "eye-visit" && msg.type !== "eye-tick" && msg.type !== "eye-open" && msg.type !== "eye-theme")) {
    return false;
  }
  (async () => {
    const data = await chrome.storage.local.get(["enabled", "siteOverrides", "progress"]);
    if (data.enabled === false && msg.type !== "eye-open") {
      sendResponse({ ok: true });
      return;
    }
    const host = typeof msg.host === "string" ? msg.host : "";
    if (host && (data.siteOverrides || {})[host] === "off") {
      sendResponse({ ok: true });
      return;
    }
    const prev = eyeNormalize(data.progress);
    if (msg.type === "eye-tick" && Date.now() - prev.lastTick < 50000) {
      sendResponse({ ok: true, progress: prev });
      return;
    }
    const event = msg.type === "eye-open"
      ? { type: "open" }
      : msg.type === "eye-theme"
        ? { type: "theme", theme: msg.theme }
        : msg.type === "eye-tick"
          ? { type: "tick", day: today(), now: Date.now() }
          : { type: "visit", host, day: today() };
    const progress = await grant(event);
    const gained = progress.xp - prev.xp;
    const badges = progress.badges.filter((id) => prev.badges.indexOf(id) === -1);
    sendResponse({ ok: true, progress, gained, badges });
  })().catch(() => sendResponse({ ok: false }));
  return true;
});
