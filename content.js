(() => {
  if (window.__eyeFriendly) {
    window.__eyeFriendly.refresh();
    return;
  }

  const ENGINE = 2;
  const THEMES = {
    warm: {
      bg: "#1a1816",
      surface: "#262320",
      elevated: "#322e2a",
      text: "#e8e4dc",
      muted: "#a39e94",
      link: "#e0b15c",
      border: "#4a453e",
      input: "#2c2824",
      select: "#5c4a32"
    },
    soft: {
      bg: "#141414",
      surface: "#1f1f1f",
      elevated: "#2a2a2a",
      text: "#e3e3e3",
      muted: "#9b9b9b",
      link: "#9ec1ff",
      border: "#3d3d3d",
      input: "#242424",
      select: "#3d4f7c"
    },
    paper: {
      bg: "#1e1a15",
      surface: "#29241c",
      elevated: "#342d24",
      text: "#f0e6d4",
      muted: "#b3a78f",
      link: "#e0a85a",
      border: "#514736",
      input: "#2e281f",
      select: "#6a5433"
    },
    focus: {
      bg: "#12151c",
      surface: "#1b2030",
      elevated: "#252c3e",
      text: "#e4e8f0",
      muted: "#9aa3b5",
      link: "#8eb4ff",
      border: "#353c50",
      input: "#1e2433",
      select: "#3a4e78"
    }
  };

  const SKIP = "img, video, picture, canvas, svg, iframe, object, embed, script, style, noscript, link, meta, head, path, use";
  const FORM = "input[type='checkbox'], input[type='radio'], input[type='range'], input[type='color'], input[type='file'], input[type='image'], input[type='hidden']";

  let themeKey = "warm";
  let enabled = false;
  let calm = false;
  let muted = false;
  let dimMedia = true;
  let uiLang = "fr";

  function motionOff() {
    return calm || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  let painted = false;
  let scheduled = false;
  const queue = new Set();
  let observer = null;

  function theme() {
    return THEMES[themeKey] || THEMES.warm;
  }

  function parseColor(value) {
    if (!value || value === "transparent") return null;
    const m = value.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/i);
    if (!m) return null;
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  }

  function lum(c) {
    return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  }

  function isBlue(c) {
    return c.b > c.r + 25 && c.b >= c.g && c.b > 70;
  }

  function surfaceFor(c) {
    const t = theme();
    const L = lum(c);
    if (L > 0.94) return t.bg;
    if (L > 0.84) return t.surface;
    if (L > 0.72) return t.elevated;
    return null;
  }

  function ensureStyle() {
    const t = theme();
    let el = document.getElementById("eye-friendly-style");
    if (!el) {
      el = document.createElement("style");
      el.id = "eye-friendly-style";
    }
    el.textContent =
      "html.eye-on{color-scheme:dark !important;background-color:" + t.bg + " !important;background-image:none !important;}" +
      "html.eye-on body{background-color:" + t.bg + " !important;background-image:none !important;color:" + t.text + " !important;}" +
      "html.eye-on ::selection{background:" + t.select + " !important;color:#fff8ee !important;}" +
      "html.eye-on input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=image]):not([type=hidden])," +
      "html.eye-on textarea,html.eye-on select{background-color:" + t.input + " !important;color:" + t.text + " !important;border-color:" + t.border + " !important;}" +
      "html.eye-on input::placeholder,html.eye-on textarea::placeholder{color:" + t.muted + " !important;opacity:1 !important;}" +
      "html.eye-on{scrollbar-color:" + t.border + " " + t.bg + ";}" +
      (dimMedia
        ? "html.eye-on img,html.eye-on video,html.eye-on canvas,html.eye-on iframe,html.eye-on embed{background-color:" + t.bg + " !important;filter:brightness(0.74) contrast(1.06) saturate(0.92) sepia(" + (themeKey === "paper" ? "0.26" : themeKey === "warm" ? "0.18" : themeKey === "soft" ? "0.08" : "0.05") + ") !important;}"
        : "") +
      "html.eye-on img.eye-logo,html.eye-on svg.eye-logo{background-color:transparent !important;filter:invert(1) hue-rotate(180deg) brightness(0.86) contrast(1.06) saturate(0.92) !important;}";
    (document.head || document.documentElement).appendChild(el);
  }

  function paintRoot() {
    const t = theme();
    const html = document.documentElement;
    html.classList.add("eye-on");
    html.style.setProperty("background-color", t.bg, "important");
    html.style.setProperty("background-image", "none", "important");
    html.style.setProperty("color-scheme", "dark", "important");
    const body = document.body;
    if (!body) return;
    body.style.setProperty("background-color", t.bg, "important");
    body.style.setProperty("background-image", "none", "important");
    body.style.setProperty("color", t.text, "important");
  }

  function paint(el) {
    if (!enabled || !el || el.nodeType !== 1 || el.id === "eye-friendly-style") return;
    const tag = el.tagName;
    if (tag === "HTML" || tag === "BODY") {
      paintRoot();
      el.dataset.eyeT = themeKey;
      return;
    }
    if (!el.isConnected) return;
    if (el.id === "eye-xp-fx" || (el.closest && el.closest("#eye-xp-fx"))) return;
    if (el.matches(SKIP) || el.closest("svg, img, video, picture, canvas, iframe")) return;
    if (el.matches(FORM)) return;

    let cs;
    try {
      cs = getComputedStyle(el);
    } catch (e) {
      return;
    }

    const bgImg = cs.backgroundImage || "none";
    const hasPhoto = bgImg !== "none" && bgImg.indexOf("url(") !== -1;
    if (hasPhoto) return;

    const stamped = el.dataset.eyeT === themeKey;
    const bg = parseColor(cs.backgroundColor);
    const light = bg && bg.a >= 0.45 && lum(bg) > 0.72;
    if (stamped && !light && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") return;

    const t = theme();
    if (light) {
      const next = surfaceFor(bg);
      if (next) el.style.setProperty("background-color", next, "important");
      if (bgImg.indexOf("gradient") !== -1) el.style.setProperty("background-image", "none", "important");
      const border = parseColor(cs.borderTopColor);
      if (border && lum(border) > 0.7) el.style.setProperty("border-color", t.border, "important");
    }

    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      el.style.setProperty("background-color", t.input, "important");
      el.style.setProperty("color", t.text, "important");
      el.style.setProperty("border-color", t.border, "important");
      el.dataset.eyeT = themeKey;
      return;
    }

    const fg = parseColor(cs.color);
    if (fg && fg.a > 0.45) {
      const L = lum(fg);
      const onLight = !bg || bg.a < 0.45 || lum(bg) > 0.72;
      if (tag === "A" && onLight && (L < 0.5 || isBlue(fg))) {
        el.style.setProperty("color", t.link, "important");
      } else if (onLight && L < 0.45) {
        el.style.setProperty("color", t.text, "important");
      } else if (onLight && L < 0.68) {
        el.style.setProperty("color", t.muted, "important");
      }
    }
    el.dataset.eyeT = themeKey;
  }

  const seenMedia = new WeakSet();

  function isDarkPaint(value) {
    if (!value || value === "none" || value === "currentColor" || value === "transparent") return false;
    const hex = String(value).match(/^#([\da-f]{3}|[\da-f]{6})$/i);
    if (hex) {
      let h = hex[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      return lum({ r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }) < 0.45;
    }
    const c = parseColor(value);
    return !!(c && lum(c) < 0.45);
  }

  function classifyPixels(data) {
    let n = 0;
    let trans = 0;
    let light = 0;
    let dark = 0;
    let color = 0;
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      n += 1;
      if (a < 24) {
        trans += 1;
        continue;
      }
      const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (spread > 36 && L > 0.18 && L < 0.88) color += 1;
      if (L > 0.78) light += 1;
      else if (L < 0.32) dark += 1;
    }
    if (!n) return "photo";
    const opaque = Math.max(1, n - trans);
    const colorRatio = color / opaque;
    const lightRatio = light / opaque;
    const darkRatio = dark / opaque;
    const transRatio = trans / n;
    if (colorRatio < 0.28 && darkRatio > 0.03 && (lightRatio > 0.35 || transRatio > 0.18)) return "logo";
    if (lightRatio > 0.78 && colorRatio < 0.35) return "logo";
    return "photo";
  }

  function readKind(img, done) {
    const paint = (source) => {
      const canvas = document.createElement("canvas");
      const dw = 40;
      const dh = Math.max(1, Math.round(source.naturalHeight * (dw / source.naturalWidth)));
      canvas.width = dw;
      canvas.height = Math.min(dh, 40);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
      return classifyPixels(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
    };
    try {
      if (img.naturalWidth) {
        done(paint(img));
        return;
      }
    } catch (e) {}
    const probe = new Image();
    probe.crossOrigin = "anonymous";
    probe.onload = () => {
      try { done(paint(probe)); } catch (e) { done(null); }
    };
    probe.onerror = () => done(null);
    probe.src = img.currentSrc || img.src;
  }

  function inLogoWall(img) {
    let node = img.parentElement;
    for (let depth = 0; node && depth < 5; depth += 1, node = node.parentElement) {
      const imgs = node.querySelectorAll("img");
      if (imgs.length < 4 || imgs.length > 48) continue;
      let small = 0;
      for (let i = 0; i < imgs.length; i++) {
        const o = imgs[i].getBoundingClientRect();
        if (o.width >= 20 && o.height >= 12 && o.width <= 340 && o.height <= 180) small += 1;
      }
      if (small >= 4 && small >= imgs.length * 0.6) return true;
    }
    return false;
  }

  function wordmark(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 56 || r.height < 16 || r.height > 100 || r.width > 340) return false;
    return r.width / Math.max(1, r.height) >= 1.4;
  }

  function srcHintsLogo(img) {
    const blob = ((img.currentSrc || img.src || "") + " " + (img.alt || "") + " " + (img.className || "")).toLowerCase();
    return /logo|brand|partner|client|marque|sponsor/.test(blob);
  }

  function setKind(el, kind) {
    el.classList.toggle("eye-logo", kind === "logo");
    el.dataset.eyeKind = kind;
  }

  function svgIsDark(svg) {
    const nodes = [svg].concat(Array.from(svg.querySelectorAll("[fill], [stroke]")));
    for (let i = 0; i < nodes.length; i++) {
      if (isDarkPaint(nodes[i].getAttribute("fill")) || isDarkPaint(nodes[i].getAttribute("stroke"))) return true;
    }
    const fg = parseColor(getComputedStyle(svg).color);
    return !!(fg && lum(fg) < 0.42);
  }

  function consider(el) {
    if (!enabled || !el || !el.isConnected || seenMedia.has(el)) return;
    if (el.closest && el.closest("#eye-xp-fx")) return;
    const tag = el.tagName;
    if (tag !== "IMG" && tag !== "SVG") return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 && r.height < 2) return;
    if (r.width > 340 || r.height > 180) {
      seenMedia.add(el);
      setKind(el, "photo");
      return;
    }
    if (tag === "SVG") {
      seenMedia.add(el);
      setKind(el, svgIsDark(el) ? "logo" : "photo");
      return;
    }
    if (!el.complete || !el.naturalWidth) {
      if (el.dataset.eyeWait) return;
      el.dataset.eyeWait = "1";
      el.addEventListener("load", () => {
        delete el.dataset.eyeWait;
        consider(el);
      }, { once: true });
      return;
    }
    readKind(el, (kind) => {
      seenMedia.add(el);
      if (kind === "logo" || (kind == null && (inLogoWall(el) || wordmark(el) || srcHintsLogo(el)))) setKind(el, "logo");
      else setKind(el, "photo");
    });
  }

  function liftLogos(root) {
    if (!enabled) return;
    const scope = root && root.querySelectorAll ? root : document;
    if (scope.tagName === "IMG" || scope.tagName === "SVG") consider(scope);
    if (!scope.querySelectorAll) return;
    const nodes = scope.querySelectorAll("img, svg");
    for (let i = 0; i < nodes.length; i++) consider(nodes[i]);
  }

  function walk(root) {
    if (!enabled) return;
    const list = [];
    if (root && root.nodeType === 1) list.push(root);
    const scope = root && root.querySelectorAll ? root : document;
    if (scope.querySelectorAll) {
      const nodes = scope.querySelectorAll("body, body *");
      for (let i = 0; i < nodes.length; i++) list.push(nodes[i]);
    }
    let i = 0;
    const step = () => {
      if (!enabled) return;
      const end = Math.min(i + 600, list.length);
      for (; i < end; i++) paint(list[i]);
      if (i < list.length) requestAnimationFrame(step);
      else liftLogos(root && root.querySelectorAll ? root : document);
    };
    paintRoot();
    step();
  }

  function flush() {
    scheduled = false;
    if (!enabled) return;
    const batch = Array.from(queue);
    queue.clear();
    for (const node of batch) {
      paint(node);
      if (node.querySelectorAll) {
        const kids = node.querySelectorAll("*");
        for (let i = 0; i < kids.length; i++) paint(kids[i]);
      }
      liftLogos(node);
    }
  }

  function enqueue(node) {
    if (!node || node.nodeType !== 1) return;
    queue.add(node);
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(flush);
    }
  }

  function watch() {
    if (observer || !document.documentElement) return;
    observer = new MutationObserver((records) => {
      if (!enabled) return;
      for (const rec of records) {
        for (const node of rec.addedNodes) enqueue(node);
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  let retriesArmed = false;

  function armRetries() {
    if (retriesArmed) return;
    retriesArmed = true;
    [120, 400, 1000, 2200, 4500].forEach((ms) => {
      setTimeout(() => {
        if (enabled) walk(document);
      }, ms);
    });
  }

  function turnOn() {
    enabled = true;
    painted = true;
    try { sessionStorage.removeItem("eye-off-reload"); } catch (e) {}
    ensureStyle();
    paintRoot();
    watch();
    walk(document);
    armRetries();
    if (window.top === window) reportProgress();
  }

  const BADGE_NAMES = {
    spark: "Étincelle",
    sites3: "Refuge",
    warm: "Nuit chaude",
    min30: "Demi-heure",
    streak3: "Trois soirs",
    hour: "Heure dorée",
    sites10: "Cartographe",
    level5: "Lunaire",
    brume: "Brume",
    semaine: "Semaine",
    archipel: "Archipel",
    phare: "Phare",
    songe: "Songe",
    cycle: "Cycle",
    atlas: "Atlas",
    apogee: "Apogée",
    halloween: "Citrouille",
    noel: "Noël",
    minuit: "Minuit",
    amour: "Cœur",
    solstice: "Solstice",
    lanternes: "Lanternes"
  };

  function starUrl(n) {
    const index = ((n - 1) % 10) + 1;
    return chrome.runtime.getURL("stars/color-" + String(index).padStart(2, "0") + ".png");
  }

  function blast(ctx, big) {
    const t = ctx.currentTime;
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = "square";
    click.frequency.setValueAtTime(big ? 1568 : 1318, t);
    clickGain.gain.setValueAtTime(big ? 0.045 : 0.032, t);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(t);
    click.stop(t + 0.08);
    const notes = big ? [784, 1174, 1568] : [988, 1318];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      const start = t + i * 0.028;
      gain.gain.setValueAtTime(big ? 0.05 : 0.034, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  function playChime(big) {
    if (muted) return;
    const ctx = window.__eyeAudio;
    if (!ctx || ctx.state !== "running") return;
    blast(ctx, big);
  }

  function unlockAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!window.__eyeAudio) window.__eyeAudio = new Ctx();
    if (window.__eyeAudio.state === "suspended") window.__eyeAudio.resume().catch(() => {});
  }

  function ensureFx() {
    let host = document.getElementById("eye-xp-fx");
    if (host) return host.shadowRoot;
    host = document.createElement("div");
    host.id = "eye-xp-fx";
    host.style.cssText = "position:fixed;inset:0;z-index:2147483646;pointer-events:none;";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<style>" +
      ":host{all:initial}" +
      ".toast{position:fixed;right:18px;bottom:18px;display:flex;align-items:center;gap:8px;padding:8px 12px;background:#071423;color:#d7f6ff;font:700 13px/1.2 ui-monospace,monospace;box-shadow:inset 0 0 0 2px #3ecfff,0 0 16px rgba(126,200,255,.45);animation:out .4s ease 2.45s forwards}" +
      ".toast b{color:#ffe14a;font-size:15px;display:block}" +
      ".toast small{display:block;color:#d2a6ff;font-size:10px}" +
      ".toast img{width:28px;height:28px;image-rendering:pixelated}" +
      "canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}" +
      "@keyframes out{to{opacity:0;transform:translateY(-10px)}}" +
      "</style>";
    (document.body || document.documentElement).appendChild(host);
    return root;
  }

  const STAR_COLORS = ["#fff8e7", "#ffd56a", "#b388ff", "#7ec8ff", "#9b7bff"];

  function sky() {
    if (window.__eyeSky) return window.__eyeSky;
    const root = ensureFx();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    root.appendChild(canvas);
    const stars = [];
    let mx = window.innerWidth * 0.72;
    let my = window.innerHeight * 0.62;
    let raf = 0;
    let running = false;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, window.innerWidth * dpr);
      canvas.height = Math.max(1, window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });

    function makeStar(i) {
      const fromToast = i < 3;
      return {
        x: fromToast ? window.innerWidth - 70 - Math.random() * 40 : Math.random() * window.innerWidth,
        y: fromToast ? window.innerHeight - 54 : -12 - Math.random() * 80,
        vx: (Math.random() - 0.7) * 2.2,
        vy: fromToast ? -1.4 - Math.random() * 1.2 : 1 + Math.random() * 1.6,
        rot: Math.random() * Math.PI,
        spin: (Math.random() < 0.5 ? -1 : 1) * (0.045 + Math.random() * 0.07),
        phase: Math.random() * Math.PI * 2,
        size: 2 + (Math.random() < 0.35 ? 1 : 0),
        color: STAR_COLORS[i % STAR_COLORS.length],
        trail: [],
        born: performance.now(),
        life: 2600 + Math.random() * 800
      };
    }

    function drawStar(s, alpha) {
      const n = s.trail.length;
      for (let i = 0; i < n; i++) {
        const p = s.trail[i];
        const a = (i / n) * alpha * 0.7;
        ctx.globalAlpha = a;
        ctx.fillStyle = i > n * 0.7 ? "#fff8e7" : s.color;
        const w = Math.max(1, s.size - (i < n * 0.45 ? 1 : 0));
        ctx.fillRect(p.x, p.y, w, w);
      }
      const tw = 0.72 + 0.28 * Math.sin(s.phase + performance.now() * 0.02);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = alpha * tw;
      const u = s.size;
      ctx.fillStyle = "#fff8e7";
      ctx.fillRect(-u * 0.5, -u * 3, u, u * 6);
      ctx.fillRect(-u * 3, -u * 0.5, u * 6, u);
      ctx.fillStyle = s.color;
      ctx.fillRect(-u * 4, -u * 0.5, u, u);
      ctx.fillRect(u * 3, -u * 0.5, u, u);
      ctx.fillRect(-u * 0.5, -u * 4, u, u);
      ctx.fillRect(-u * 0.5, u * 3, u, u);
      ctx.restore();
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        const age = now - s.born;
        if (age > s.life) {
          stars.splice(i, 1);
          continue;
        }
        const fadeIn = Math.min(1, age / 90);
        const fadeOut = age > s.life - 500 ? (s.life - age) / 500 : 1;
        const dx = mx - s.x;
        const dy = my - s.y;
        const dist = Math.hypot(dx, dy) || 1;
        const pull = Math.min(0.55, 90 / dist);
        s.vx += (dx / dist) * pull;
        s.vy += (dy / dist) * pull;
        s.vx += Math.cos(s.phase + now * 0.0015) * 0.09;
        s.vy += Math.sin(s.phase * 1.4 + now * 0.0012) * 0.09;
        s.vx *= 0.965;
        s.vy *= 0.965;
        const speed = Math.hypot(s.vx, s.vy);
        const max = 3.6;
        if (speed > max) {
          s.vx = (s.vx / speed) * max;
          s.vy = (s.vy / speed) * max;
        }
        s.x += s.vx;
        s.y += s.vy;
        s.rot += s.spin;
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 18) s.trail.shift();
        drawStar(s, fadeIn * fadeOut);
      }
      ctx.globalAlpha = 1;
      if (!stars.length) {
        running = false;
        cancelAnimationFrame(raf);
      }
    }

    window.__eyeSky = {
      launch(n) {
        if (motionOff()) return;
        for (let i = 0; i < n; i++) stars.push(makeStar(i + stars.length));
        if (!running) {
          running = true;
          raf = requestAnimationFrame(frame);
        }
      }
    };
    return window.__eyeSky;
  }

  function showGain(gained, badges, sound) {
    const mount = () => {
      const names = (badges || []).map((id) => eyeT(uiLang, "b_" + id)).filter(Boolean);
      const big = names.length > 0;
      if (sound) playChime(big);
      sky().launch(big ? 12 : 8);
      const root = ensureFx();
      const prev = root.querySelector(".toast");
      if (prev) prev.remove();
      const toast = document.createElement("div");
      toast.className = "toast";
      const icon = document.createElement("img");
      icon.src = starUrl(1 + Math.floor(Math.random() * 10));
      icon.alt = "";
      const text = document.createElement("div");
      text.innerHTML = "<b>+" + gained + " XP</b>" + (names.length ? "<small>" + names.join(" · ") + "</small>" : "");
      toast.appendChild(icon);
      toast.appendChild(text);
      root.appendChild(toast);
      setTimeout(() => { if (toast.isConnected) toast.remove(); }, 2900);
    };
    if (document.body) mount();
    else document.addEventListener("DOMContentLoaded", mount, { once: true });
  }

  function reportProgress() {
    const send = (type) => {
      try {
        chrome.runtime.sendMessage({ type: type, host: location.hostname }, (res) => {
          if (chrome.runtime.lastError || !res || !res.gained) return;
          const badges = res.badges || [];
          showGain(res.gained, badges, type !== "eye-tick" || badges.length > 0);
        });
      } catch (e) {}
    };
    send("eye-visit");
    if (window.__eyeTick) return;
    window.__eyeTick = setInterval(() => {
      if (!enabled || document.visibilityState !== "visible") return;
      send("eye-tick");
    }, 60000);
    window.addEventListener("pointerdown", unlockAudio, true);
    window.addEventListener("keydown", unlockAudio, true);
  }

  function turnOff() {
    enabled = false;
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    document.documentElement.classList.remove("eye-on");
    if (!painted) return;
    const guard = "eye-off-reload";
    try {
      if (sessionStorage.getItem(guard) === "1") return;
      sessionStorage.setItem(guard, "1");
    } catch (e) {
      return;
    }
    location.reload();
  }

  function applyState(state) {
    const nextTheme = THEMES[state.theme] ? state.theme : "warm";
    const nextOn = state.enabled !== false && state.site !== "off";
    const themeChanged = nextTheme !== themeKey;
    themeKey = nextOn && state.site && THEMES[state.site] ? state.site : nextTheme;
    if (!nextOn) {
      turnOff();
      return;
    }
    if (themeChanged) {
      document.querySelectorAll("[data-eye-t]").forEach((el) => {
        el.style.removeProperty("background-color");
        el.style.removeProperty("background-image");
        el.style.removeProperty("color");
        el.style.removeProperty("border-color");
        delete el.dataset.eyeT;
      });
    }
    turnOn();
  }

  async function refresh() {
    let data = {};
    try {
      data = await chrome.storage.local.get(["engine", "enabled", "theme", "siteOverrides", "calm", "muted", "dimMedia", "admin", "license", "lang"]);
    } catch (e) {
      turnOn();
      return;
    }
    if (data.engine !== ENGINE) {
      try {
        await chrome.storage.local.set({
          engine: ENGINE,
          enabled: true,
          theme: "warm",
          siteOverrides: {}
        });
      } catch (e) {}
      data = { engine: ENGINE, enabled: true, theme: "warm", siteOverrides: {} };
    }
    calm = data.calm === true;
    muted = data.muted === true;
    dimMedia = data.dimMedia !== false;
    uiLang = eyePickLang(data.lang);
    const pro = data.admin === true || (data.license && data.license.active === true);
    let theme = data.theme || "warm";
    if (!pro && theme !== "warm") theme = "warm";
    let site = null;
    try {
      site = pro ? (data.siteOverrides || {})[location.hostname] : null;
    } catch (e) {
      site = null;
    }
    if (site && THEMES[site] === undefined && site !== "off") site = null;
    applyState({
      enabled: data.enabled !== false,
      theme: theme,
      site
    });
  }

  window.__eyeFriendly = { refresh };

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") refresh();
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === "eye-refresh") {
      refresh().then(() => sendResponse({ ok: true })).catch(() => sendResponse({ ok: false }));
      return true;
    }
    return false;
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      if (enabled) walk(document);
    }, { once: true });
  }
  window.addEventListener("load", () => {
    if (enabled) walk(document);
  }, { once: true });

  refresh();
})();
