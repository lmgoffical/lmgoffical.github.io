{
// Put the address of the finished zip here. While it is empty, the button says the download isn't open yet.
const DOWNLOAD_URL = "";

const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const FX = "Ascension,Shatter,Void,Divine,Lightning,Dissolve,Frozen,Supernova,Ghost,Pixelated,Crystal,Spectral,Lotus,Eclipse,Rift,Crown,Orbit,Hourglass,Dragon,Reaper,Kraken,Underworld,Heaven,Phoenix,Shark,Skull,Titan,UFO,Scorpion,Wolf,Butterflies,Rose,Flytrap,Spider,Meteor,Samurai,Cobra,Mimic,Excalibur,Guillotine,Piano,Jester,Rex,Genie".split(",");
const CHAMS = "Off,Skin tint,Solid,Liquid Chrome,Galaxy,Molten,Black Ice,Fresnel,Glass,Wireframe,Aurora,Stormglass,Gold Dust,Pearlescent,Iridescent,Porcelain,Hologram,Plasma,Carbon Fiber,Crystal,Celestial,Neon,Eclipse,Liquid Gold,Matrix,Toxic,Blaze,Ocean,Rift,Damascus,Marble,Circuit,Frostbite,Energy Shield,Disco,Thermal,Dragonscale,Tiger,Stained Glass,Glitch,Sakura,Amber".split(",");
const LOOKS = "Whiteout,Blackout,Neon,Noir,Sketch,Vapor,Blueprint,Custom,Frost,Inferno,Matrix,Toon,Gold,Candy,Prism,Ocean,Space".split(",");
const SCENES = {Dragon: "#ff5a45", Reaper: "#5fd967", Kraken: "#35c9d0", Phoenix: "#ff9a3d"};
const cell = (k, cols, rows) => `${k % cols / (cols - 1) * 100}% ${Math.floor(k / cols) / (rows - 1) * 100}%`;
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---- What is switched on in the menu ----
const START = {tab: "effects", fx: "Dragon", sounds: false, sparks: true, shuffle: false, cham: 10, hue: 210, tint2: 0,
  playing: false, vol: 72, fps: true, cps: true, keys: true, cross: "Vanilla", coords: true, mini: true, cave: false, streamer: false,
  theme: "Dark Sleek", tint: 165, size: "Normal"};
const S = {...START};
// Like in the game, Reset never turns off streamer mode.
const RESETS = {chams: ["cham", "hue", "tint2"], effects: ["fx", "sounds", "sparks", "shuffle"], music: ["vol"], pvp: ["fps", "cps", "keys", "cross"], map: ["coords", "mini", "cave"], setup: ["theme", "tint", "size"]};
let undo = null;

const I = {
  chams: '<path d="M12 3a9 9 0 100 18c1.5 0 2-.9 1.7-2-.4-1.5.5-2.5 2-2.5H18c2 0 3-1.5 3-4C21 6.8 17 3 12 3z"/><circle cx="8" cy="9" r="1"/><circle cx="13" cy="7.5" r="1"/><circle cx="7.5" cy="14" r="1"/><circle cx="17" cy="10.5" r="1"/>',
  effects: '<path d="M12 3l2.7 5.9 6.3.8-4.6 4.4 1.2 6.4L12 17.3 6.4 20.5l1.2-6.4L3 9.7l6.3-.8z"/>',
  music: '<path d="M10 18V4c1 3 6 3 6 8"/><circle cx="7.5" cy="18" r="2.5"/>',
  pvp: '<path d="M5 21V4h8v3h7v9h-8v-3H5"/>',
  map: '<path d="M12 14V8M7 13l-4 7h18l-4-7"/><circle cx="12" cy="5.5" r="2.5"/>',
  setup: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const tile = (key, name, about) => `<button class="tile" role="switch" data-flip="${key}"><span><b>${name}</b>${about}</span><i></i></button>`;
const seg = (key, list) => `<div class="seg">${list.map(v => `<button data-set="${key}" data-v="${v}">${v}</button>`).join("")}</div>`;
const slide = (key, name, max, cls = "") => `<label class="row"><span>${name}</span><input type="range" class="${cls}" data-slide="${key}" min="0" max="${max}"><output data-out="${key}"></output></label>`;
const LYRICS = ["Paper boats across the kitchen floor", "Every little lantern learns to sail"];

const PAGES = {
  chams: {name: "Chams", about: "Material and visibility", hint: "Pick a material, then tint it", html: () =>
    `<div class="wear"><canvas class="orb" id="orb" width="264" height="264"></canvas><div><b id="chamName"></b>${slide("hue", "Color", 360, "rainbow")}${slide("tint2", "Tint", 100)}</div></div>
     <div class="orbs dent">${CHAMS.map((n, k) => `<button data-set="cham" data-v="${k}" aria-label="${n}" title="${n}" style="background-position:${orbAt(k)}"></button>`).join("")}</div>`},
  effects: {name: "Effects", about: "Finishers and hit feedback", hint: "Click one to equip it", html: () =>
    `<div class="eq"><span>Kill effect</span><em id="equipped"></em></div>
     <div class="fxgrid dent">${FX.map((n, k) => `<button data-set="fx" data-v="${n}" aria-label="${n}" title="${n}" style="background-position:${cell(k, 8, 6)}"></button>`).join("")}</div>
     <div class="g3">${tile("sparks", "Hit sparks", "On each click")}${tile("sounds", "Hit sounds", "On each click")}${tile("shuffle", "Shuffle", "Always new")}</div>`},
  music: {name: "Music", about: "Powered by your Spotify", hint: "A made-up song, without sound", html: () =>
    `<div class="song"><div class="cover"></div><div><b>Paper Boats</b>The Lanterns<progress id="bar" max="100" value="0" aria-label="Song position"></progress>
     <div class="ctl"><button data-skip="-1" aria-label="Start over"><svg viewBox="0 0 24 24"><path d="M18 6v12l-9-6zM6 6v12"/></svg></button><button class="pp" id="pp"></button><button data-skip="1" aria-label="Skip ahead"><svg viewBox="0 0 24 24"><path d="M6 6v12l9-6zM18 6v12"/></svg></button></div></div></div>
     <div class="ly" id="ly" aria-hidden="true"></div>${slide("vol", "Volume", 100)}`},
  pvp: {name: "PvP", about: "On-screen info and combat", hint: "These show above the menu", html: () =>
    `<div class="g2">${tile("fps", "FPS", "How fast this page runs")}${tile("cps", "CPS", "Your clicks per second")}${tile("keys", "Keystrokes", "Press W, A, S or D")}${tile("coords", "Coordinates", "Follows your mouse")}</div>
     <span class="lab">Crosshair</span>${seg("cross", ["Vanilla", "Dot", "Cross", "Circle"])}`},
  map: {name: "Map", about: "Coordinates, minimap and waypoints", hint: "Try streamer mode", html: () =>
    `<div class="mapp"><div class="g">${tile("mini", "Minimap", "Real block colors")}${tile("cave", "Cave view", "What's under your feet")}${tile("coords", "Coordinates", "X, Y, Z and direction")}${tile("streamer", "Streamer mode", "Hides where you are")}</div>
     <div class="mini"><span id="miniOff"></span><img id="m0" src="img/map-surface.webp" alt="Minimap of a coast"><img id="m1" src="img/map-cave.webp" alt="Minimap of a cave"></div></div>`},
  setup: {name: "Setup", about: "Theme, color and menu size", hint: "Changes this menu only", html: () =>
    `<span class="lab" style="margin:0">Theme</span>${seg("theme", ["Dark Sleek", "Lavender", "Custom"])}${slide("tint", "Color", 360, "rainbow")}
     <span class="lab">Menu size</span>${seg("size", ["Small", "Normal", "Large"])}`}
};
// A sphere sits in the middle of a 300 x 171 cell; zoom in on it for the small round buttons.
function orbAt(k) { const c = k % 6, r = Math.floor(k / 6), W = 13, H = 13 * 1197 / 1800;
  return `${(((c + .5) / 6) * W - .5) / (W - 1) * 100}% ${(((r + .5) / 7) * H - .5) / (H - 1) * 100}%`; }

const tabs = $("tabs"), page = $("page"), panel = $("panel"), hero = $("top"), stage = $("stage");
tabs.innerHTML = Object.keys(PAGES).map(k => `<button role="tab" data-tab="${k}" aria-label="${PAGES[k].name}" title="${PAGES[k].name}"></button>`).join("");

function openTab(k) {
  S.tab = k; undo = null;
  const p = PAGES[k];
  for (const b of tabs.children) { const on = b.dataset.tab === k; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; b.innerHTML = icon(b.dataset.tab) + (on ? p.name : ""); }
  page.innerHTML = `<div class="ph"><b>${p.name}</b><span>${p.about}</span></div>` + p.html();
  page.scrollTop = 0;
  page.setAttribute("aria-label", p.name);
  $("hint").textContent = p.hint;
  page.querySelectorAll(".dent").forEach(soft);
  show();
}

function set(key, v) { undo = null; S[key] = v; show(); if (key === "fx") equip(v); if (key === "hue" && S.tint2 === 0) { S.tint2 = 80; show(); } if (["cham", "hue", "tint2"].includes(key)) dressAll(); }

function show() {
  page.querySelectorAll("[data-flip]").forEach(b => b.setAttribute("aria-checked", S[b.dataset.flip]));
  page.querySelectorAll("[data-set]").forEach(b => b.setAttribute("aria-pressed", String(S[b.dataset.set]) === b.dataset.v));
  page.querySelectorAll("[data-slide]").forEach(i => { i.value = S[i.dataset.slide]; });
  page.querySelectorAll("[data-out]").forEach(o => { const k = o.dataset.out; o.textContent = S[k] + (k === "tint2" || k === "vol" ? "%" : "\u00b0"); });
  $("reset").textContent = undo ? "Undo" : "Reset";
  if (S.tab === "chams") {
    $("chamName").textContent = CHAMS[S.cham];
  }
  if (S.tab === "effects") $("equipped").textContent = S.fx;
  if (S.tab === "map") {
    const seen = S.mini && !S.streamer;
    $("m0").style.opacity = +(seen && !S.cave); $("m1").style.opacity = +(seen && S.cave);
    $("miniOff").textContent = S.streamer ? "Hidden for your stream" : "Minimap is off";
  }
  if (S.tab === "music") { $("pp").innerHTML = `<svg viewBox="0 0 24 24"><path d="${S.playing ? "M8 5v14M16 5v14" : "M8 5l11 7-11 7z"}" ${S.playing ? 'stroke-width="4"' : ""}/></svg>`; $("pp").setAttribute("aria-label", S.playing ? "Pause" : "Play"); song(); }
  // Theme and size
  const p = S.theme === "Dark Sleek" ? "#ffffff" : S.theme === "Lavender" ? "#b99cff" : `hsl(${S.tint} 85% 66%)`;
  panel.style.setProperty("--p", p);
  panel.style.setProperty("--tint", S.theme === "Dark Sleek" ? "#0a0a0c" : `color-mix(in srgb,${p} 9%,#08080a)`);
  panel.style.setProperty("--line", S.theme === "Dark Sleek" ? "#2a2b30" : `color-mix(in srgb,${p} 24%,#131316)`);
  size = {Small: .86, Normal: 1, Large: 1.06}[S.size];
  // The crosshair replaces the mouse arrow over the first screen
  const mark = {Dot: '<circle cx="12" cy="12" r="3" fill="white" stroke="none"/>', Cross: '<path d="M12 3v18M3 12h18"/>', Circle: '<circle cx="12" cy="12" r="8"/>'}[S.cross];
  hero.style.cursor = mark ? `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="white" stroke-width="2">${mark}</svg>`)}") 12 12,crosshair` : "";
  hud(); wake(); stir();
}

tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (b && b.dataset.tab !== S.tab) openTab(b.dataset.tab); });
tabs.addEventListener("keydown", e => {
  const step = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!step) return;
  const all = Object.keys(PAGES); openTab(all[(all.indexOf(S.tab) + step + all.length) % all.length]);
  tabs.querySelector("[aria-selected=true]").focus();
});
page.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.flip) { set(d.flip, !S[d.flip]); if (d.flip === "shuffle") shuffle(); }
  else if (d.set) set(d.set, d.set === "cham" ? +d.v : d.v);
  else if (d.skip) { at = d.skip < 0 ? 0 : Math.min(99, at + 15); song(); }
  else if (b.id === "pp") { S.playing = !S.playing; show(); }
});
page.addEventListener("input", e => { const k = e.target.dataset.slide; if (!k) return; if (k === "tint") S.theme = "Custom"; set(k, +e.target.value); });
$("reset").onclick = () => {
  const from = undo || START, was = {};
  for (const k of RESETS[S.tab]) { was[k] = S[k]; S[k] = from[k]; }
  undo = undo ? null : was;
  shuffle(); show(); if (S.tab === "effects") equip(S.fx); if (S.tab === "chams") dressAll();
};
function toggleMenu(open) { panel.classList.toggle("closed", !open); $("reopen").hidden = open; (open ? $("esc") : $("reopen")).focus({preventScroll: true}); wake(); }
$("esc").onclick = () => toggleMenu(false);
$("reopen").onclick = () => toggleMenu(true);

// ---- Pushing the menu ----
const spring = {rx: 0, ry: 0, z: 0}, speed = {rx: 0, ry: 0, z: 0}, goal = {rx: 0, ry: 0, z: 0};
let size = 1, touched = false, running = false, visible = true, last = 0, frames = 0, counted = 0, fps = 0;
let mouse = {x: 0, y: 0};
const clamp = (v, a) => Math.max(-a, Math.min(a, v));

hero.addEventListener("pointermove", e => {
  mouse = {x: e.clientX, y: e.clientY};
  const r = stage.getBoundingClientRect(), top = r.top + 48, h = r.height - 48;
  const x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - top) / h * 2 - 1;
  const on = Math.abs(x) <= 1 && Math.abs(y) <= 1 && e.pointerType !== "touch";
  // The side under the mouse goes back, as if it were pressed there.
  goal.ry = clamp(x, 1.15) * (on ? 11 : 6); goal.rx = -clamp(y, 1.15) * (on ? 9 : 4); goal.z = on ? -26 : 0;
  touched = true;
  panel.style.setProperty("--mx", (x + 1) * 50 + "%"); panel.style.setProperty("--my", (y + 1) * 50 + "%");
  wake();
});
hero.addEventListener("pointerleave", () => { touched = false; goal.rx = goal.ry = goal.z = 0; wake(); });
panel.addEventListener("pointerdown", e => {
  const r = panel.getBoundingClientRect();
  speed.z -= 5; speed.ry += ((e.clientX - r.left) / r.width - .5) * 1.6; speed.rx -= ((e.clientY - r.top) / r.height - .5) * 1.4; wake();
});

function wake() { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(t) {
  if (!visible || document.hidden) { running = false; return; }
  const steps = Math.min(6, Math.max(1, Math.round((t - last) / 8))); last = t;
  const sway = !touched && !calm.matches;
  const want = {rx: goal.rx + (sway ? Math.sin(t / 1700) * 1.6 : 0), ry: goal.ry + (sway ? -7 + Math.sin(t / 2300) * 2.6 : 0), z: goal.z};
  for (const k in spring) for (let i = 0; i < steps; i++) {
    speed[k] = (speed[k] + (want[k] - spring[k]) * .022) * .87; spring[k] += speed[k];
  }
  panel.style.transform = calm.matches ? `scale(${size})` : `translateZ(${spring.z.toFixed(2)}px) rotateX(${spring.rx.toFixed(2)}deg) rotateY(${spring.ry.toFixed(2)}deg) scale(${size})`;
  frames++;
  if (t - counted > 500) { fps = Math.round(frames * 1000 / (t - counted)); frames = 0; counted = t; hud(); }
  if (S.playing && at < 100) { at += steps * .02; if (at >= 100) at = 0; if (S.tab === "music") song(); }
  requestAnimationFrame(tick);
}
const heroWatch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; counted = performance.now(); frames = 0; wake(); });
heroWatch.observe(hero);
document.addEventListener("visibilitychange", () => { counted = performance.now(); frames = 0; wake(); });

/** Makes a grid of buttons feel soft: they sink and slide aside around the mouse, and settle slowly after it. */
function soft(grid) {
  const kids = [...grid.children].map(b => ({b, x: 0, y: 0, s: 0})), to = {x: 0, y: 0, on: 0}, at = {x: 0, y: 0, on: 0};
  let live = false, before = 0;
  const run = t => {
    const dt = Math.min(50, t - before); before = t;
    const quick = 1 - Math.exp(-dt / 55), slow = 1 - Math.exp(-dt / 110);
    at.x += (to.x - at.x) * quick; at.y += (to.y - at.y) * quick; at.on += (to.on - at.on) * slow;
    let moving = Math.abs(to.on - at.on) > .004 || Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > .3;
    for (const k of kids) {
      const dx = k.cx - at.x, dy = k.cy - at.y, near = at.on * Math.exp(-(dx * dx + dy * dy) / (k.w * k.w * 1.9));
      const s = near * .16, x = dx * near * .11, y = dy * near * .11;
      k.s += (s - k.s) * quick; k.x += (x - k.x) * quick; k.y += (y - k.y) * quick;
      if (Math.abs(s - k.s) > .0008) moving = true;
      k.b.style.transform = k.s < .0015 && !to.on ? "" : `translate(${k.x.toFixed(2)}px,${k.y.toFixed(2)}px) scale(${(1 - k.s).toFixed(4)})`;
    }
    grid.style.setProperty("--gx", at.x + "px"); grid.style.setProperty("--gy", at.y + "px"); grid.style.setProperty("--lit", at.on.toFixed(3));
    if (moving && grid.isConnected) requestAnimationFrame(run); else live = false;
  };
  const go = () => { if (!live) { live = true; before = performance.now(); requestAnimationFrame(run); } };
  grid.addEventListener("pointermove", e => {
    if (calm.matches || e.pointerType === "touch") return;
    const r = grid.getBoundingClientRect(); to.x = (e.clientX - r.left) / r.width * grid.offsetWidth; to.y = (e.clientY - r.top) / r.height * grid.offsetHeight;
    if (!to.on) { for (const k of kids) { k.w = k.b.offsetWidth; k.cx = k.b.offsetLeft + k.w / 2; k.cy = k.b.offsetTop + k.b.offsetHeight / 2; } if (at.on < .05) { at.x = to.x; at.y = to.y; } }
    to.on = 1; go();
  });
  grid.addEventListener("pointerleave", () => { to.on = 0; go(); });
}

// ---- HUD above the menu ----
let clicks = [];
const down = new Set();
function hud() {
  const now = performance.now(); clicks = clicks.filter(t => now - t < 1000);
  const r = stage.getBoundingClientRect(), dx = mouse.x - (r.left + r.width / 2), dy = mouse.y - (r.top + r.height / 2);
  const wind = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"][(Math.round(Math.atan2(dy, dx) / Math.PI * 4) + 8) % 8], dots = "\u2022\u2022\u2022";
  $("hud").innerHTML = (S.fps ? `<span><b>${fps || "\u2013"}</b> <small>FPS</small></span>` : "") + (S.cps ? `<span><b>${clicks.length}</b> <small>CPS</small></span>` : "")
    + (S.keys ? `<span class="keys">${[..."WASD"].map(k => `<kbd class="${down.has(k) ? "down" : ""}">${k}</kbd>`).join("")}</span>` : "")
    + (S.coords ? `<span>${["X", "Y", "Z"].map((n, k) => `<small>${n}</small> ${S.streamer ? dots : [Math.round(dx / 4), 64 - Math.round(scrollY / 16), Math.round(dy / 4)][k]}`).join(" ")} <small>${S.streamer ? "\u2022" : wind}</small></span>` : "");
}
addEventListener("keydown", e => {
  if (e.code === "ShiftRight" && !e.repeat) { toggleMenu(panel.classList.contains("closed")); return; }
  if (e.key === "Escape" && panel.contains(document.activeElement)) toggleMenu(false);
  const k = e.key.toUpperCase(); if ("WASD".includes(k) && !e.ctrlKey && !e.metaKey) { down.add(k); hud(); }
});
addEventListener("keyup", e => { down.delete(e.key.toUpperCase()); hud(); });
addEventListener("blur", () => { down.clear(); hud(); });

// ---- Hits ----
let audio;
addEventListener("pointerdown", e => {
  if (e.button) return;
  clicks.push(performance.now()); hud();
  if (S.sounds) {
    audio ||= new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = "triangle"; o.frequency.value = 880 * 2 ** (Math.min(12, clicks.length - 1) / 12);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .3);
  }
  if (S.sparks && !calm.matches) burstAt(e.clientX, e.clientY);
});

const skyCanvas = $("sparks"), sg = skyCanvas.getContext("2d"), bits = [], rings = [];
let sparking = false, sparkAt = 0;
/** One soft dot of light, drawn once for each color and then reused. */
const dots = new Map();
function dot(color) {
  if (dots.has(color)) return dots.get(color);
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#fff"); r.addColorStop(.18, color); r.addColorStop(.45, color + "55"); r.addColorStop(1, color + "00"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  dots.set(color, c); return c;
}
function burstAt(x, y) {
  const color = SCENES[S.fx] || "#ffca5c", pic = dot(color);
  rings.push({x, y, age: 0, color});
  for (let i = 0; i < 22; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() ** 2 * 330; bits.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, age: 0, life: .5 + Math.random() * .6, size: 5 + Math.random() * 11, pic}); }
  if (!sparking) { sparking = true; sparkAt = performance.now(); requestAnimationFrame(sparkle); }
}
function sparkle(t) {
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, dt = Math.min(.05, (t - sparkAt) / 1000); sparkAt = t;
  if (skyCanvas.width !== Math.round(W * dpr) || skyCanvas.height !== Math.round(H * dpr)) { skyCanvas.width = Math.round(W * dpr); skyCanvas.height = Math.round(H * dpr); }
  sg.setTransform(dpr, 0, 0, dpr, 0, 0); sg.clearRect(0, 0, W, H); sg.globalCompositeOperation = "lighter";
  for (let i = rings.length; i--;) {
    const r = rings[i]; r.age += dt / .6; if (r.age >= 1) { rings.splice(i, 1); continue; }
    const out = 1 - (1 - r.age) ** 3, fade = (1 - r.age) ** 2;
    sg.globalAlpha = fade * .5; const d = 40 + 90 * out; sg.drawImage(dot(r.color), r.x - d / 2, r.y - d / 2, d, d);
    sg.globalAlpha = fade * .8; sg.strokeStyle = r.color; sg.lineWidth = 3.5 * (1 - r.age) + .3; sg.beginPath(); sg.arc(r.x, r.y, 6 + 46 * out, 0, 6.283); sg.stroke();
  }
  for (let i = bits.length; i--;) {
    const b = bits[i]; b.age += dt / b.life; if (b.age >= 1) { bits.splice(i, 1); continue; }
    const drag = Math.exp(-3.6 * dt); b.vx *= drag; b.vy = b.vy * drag + 150 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const s = b.size * (1 - b.age * .7); sg.globalAlpha = (1 - b.age) ** 1.4;
    // A short tail along its way
    for (let k = 0; k < 3; k++) { const q = s * (1 - k * .25); sg.drawImage(b.pic, b.x - b.vx * .012 * k - q / 2, b.y - b.vy * .012 * k - q / 2, q, q); }
  }
  if (bits.length || rings.length) requestAnimationFrame(sparkle); else { sg.clearRect(0, 0, W, H); sparking = false; }
}

// ---- Kill effects: twelve pictures each, four by three, melted into one another ----
const reels = new Map(), STEP = 105;
let reeling = false;
function play(el, name, times, done) {
  const pic = new Image(), token = {}; el.reel = token;
  pic.onload = () => {
    if (el.reel !== token) return;
    const old = reels.get(el); reels.set(el, {pic, start: performance.now(), times, done, old: old && {pic: old.pic, k: old.k ?? 0}});
    if (!reeling) { reeling = true; requestAnimationFrame(reel); }
  };
  pic.src = `img/fx/${name.toLowerCase()}.webp`;
}
function stopReel(el) { el.reel = null; reels.delete(el); }
const seen = new Set(), seer = new IntersectionObserver(list => { for (const e of list) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); if (reels.size && !reeling) { reeling = true; requestAnimationFrame(reel); } });
function reel(t) {
  let any = false;
  for (const [el, r] of reels) {
    if (!seen.has(el)) continue;
    any = true;
    const g = el.getContext("2d"), W = el.width, H = el.height, age = t - r.start, pos = calm.matches ? 6 : Math.max(0, age) / STEP, k = pos % 12;
    const frame = (pic, n, alpha) => { g.globalAlpha = alpha; g.drawImage(pic, n % 4 * 320, Math.floor(n / 4) * 180, 320, 180, 0, 0, W, H); };
    const i = Math.floor(k), f = k - i, ease = f * f * (3 - 2 * f); r.k = i;
    g.imageSmoothingQuality = "high"; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    frame(r.pic, i, 1); if (i < 11 || r.times > 1) frame(r.pic, (i + 1) % 12, ease);
    if (r.old && age < 260) frame(r.old.pic, r.old.k, 1 - age / 260);
    if (pos >= 12 * r.times && r.done) { const d = r.done; r.done = null; d(); }
  }
  if (any && !calm.matches) requestAnimationFrame(reel); else reeling = false;
}
seer.observe($("film")); seer.observe($("burst"));

function equip(name) {
  const scene = $("scene"), burst = $("burst"), big = name in SCENES, src = `img/${big ? name.toLowerCase() : "nightfall"}.webp`;
  if (scene.dataset.src !== src) {
    scene.dataset.src = src;
    const pic = new Image();
    pic.onload = () => {
      if (scene.dataset.src !== src) return;
      const layer = document.createElement("i"); layer.style.backgroundImage = `url(${src})`; layer.className = name.toLowerCase(); layer.style.opacity = 0; scene.append(layer);
      requestAnimationFrame(() => requestAnimationFrame(() => { layer.style.opacity = 1; }));
      setTimeout(() => { while (scene.firstChild && scene.firstChild !== layer) scene.firstChild.remove(); }, 750);
    };
    pic.src = src;
  }
  document.documentElement.style.setProperty("--accent", SCENES[name] || "#ffca5c");
  if (big) { burst.classList.remove("on"); setTimeout(() => { if (!burst.classList.contains("on")) stopReel(burst); }, 500); } else { burst.classList.add("on"); play(burst, name, Infinity); }
}
let shuffling;
function shuffle() { clearInterval(shuffling); if (S.shuffle) shuffling = setInterval(() => { if (!visible || document.hidden) return; S.fx = pick(FX.filter(n => n !== S.fx)); show(); equip(S.fx); }, 2800); }

// The big preview goes through the effects by itself until one is chosen.
const wall = $("fxwall"), film = $("film");
wall.innerHTML = FX.map(n => `<button data-fx="${n}"><span>${n}</span></button>`).join("");
[...wall.children].forEach((b, k) => { b.style.backgroundSize = "1404% auto"; const W = 14.04, H = 14.04 * 936 / 2192; b.style.backgroundPosition = `${((k % 8 + .5) / 8 * W - .5) / (W - 1) * 100}% ${((Math.floor(k / 8) + .5) / 6 * H - .5) / (H - 1) * 100}%`; });
let resting = 0;
const fxNow = () => $("fxname").textContent, follow = name => FX[(FX.indexOf(name) + 1) % FX.length];
/** Shows an effect. While the mouse is on it, it repeats; otherwise the next one follows, through all of them. */
function feature(name, stay) {
  clearTimeout(resting);
  $("fxname").textContent = name;
  for (const b of wall.children) b.setAttribute("aria-pressed", b.dataset.fx === name);
  play(film, name, stay ? Infinity : 1, stay ? null : () => feature(follow(name)));
  new Image().src = `img/fx/${follow(name).toLowerCase()}.webp`;
}
const filmWatch = new IntersectionObserver(([e]) => { if (e.isIntersecting && !reels.has(film)) feature("Dragon"); });
filmWatch.observe(film);
wall.addEventListener("pointerover", e => { const b = e.target.closest("button"); if (b && e.pointerType === "mouse") { clearTimeout(resting); if (b.dataset.fx !== fxNow() || reels.get(film)?.times === 1) feature(b.dataset.fx, true); } });
wall.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { clearTimeout(resting); resting = setTimeout(() => feature(follow(fxNow())), 250); } });
wall.addEventListener("click", e => { const b = e.target.closest("button"); if (b) feature(b.dataset.fx, e.pointerType === "mouse"); });
soft(wall);

// ---- Chams: a player to dress ----
const orbs = $("chamwall"), view = $("dollView"), wear = Doll.wear;
let part = 0, back = null, walking = false, turn = -.5, tilt = .06, spin = 0, hot = 0, glowing = 0, flash = 0, held = null, dollSeen = false, miniTurn = 0;
$("parts").innerHTML = ["Whole body", ...Doll.PARTS].map((n, k) => `<button data-part="${k}">${n}</button>`).join("");
orbs.innerHTML = CHAMS.map((n, k) => `<button style="background-position:${cell(k, 6, 7)}" data-k="${k}"><span>${k ? n : "No cham"}</span></button>`).join("");
const chosen = () => part ? [wear[part - 1]] : wear;
function dress() {
  const p = chosen()[0], same = k => chosen().every(q => q[k] === p[k]);
  for (const b of $("parts").children) b.setAttribute("aria-pressed", +b.dataset.part === part);
  for (const b of orbs.children) b.setAttribute("aria-pressed", same("id") && +b.dataset.k === p.id);
  $("dHue").value = p.hue; $("dTint").value = p.tint; $("dHueOut").textContent = p.hue + "\u00b0"; $("dTintOut").textContent = p.tint + "%";
  $("dReset").textContent = back ? "Undo" : "Reset"; $("walk").setAttribute("aria-pressed", walking);
}
function dressAll() { back = null; for (const p of wear) Object.assign(p, {id: S.cham, hue: S.hue, tint: S.tint2}); Doll.hop(); dress(); }
$("parts").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { part = +b.dataset.part; flash = part ? 1 : 0; dress(); } });
orbs.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; back = null; for (const p of chosen()) p.id = +b.dataset.k; Doll.hop(); dress(); });
$("dHue").oninput = e => { back = null; for (const p of chosen()) { p.hue = +e.target.value; if (!p.tint) p.tint = 80; } dress(); };
$("dTint").oninput = e => { back = null; for (const p of chosen()) p.tint = +e.target.value; dress(); };
$("walk").onclick = () => { walking = !walking; dress(); };
$("mix").onclick = () => { back = null; for (const p of wear) Object.assign(p, {id: 3 + Math.floor(Math.random() * (CHAMS.length - 3)), hue: Math.floor(Math.random() * 360), tint: Math.random() < .3 ? 80 : 0}); Doll.hop(); dress(); };
$("dReset").onclick = () => { const was = wear.map(({id, hue, tint}) => ({id, hue, tint})); wear.forEach((p, i) => Object.assign(p, back ? back[i] : {id: 10, hue: 210, tint: 0})); back = back ? null : was; Doll.hop(); dress(); };
$("skinFile").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const img = await createImageBitmap(f); if (img.width !== 64 || img.height !== 64 && img.height !== 32) throw 0;
    Doll.skin(img); $("skinNote").textContent = "That's your skin. Pick No cham or Skin tint to see it.";
    for (const p of chosen()) p.id = 0; back = null; Doll.hop(); dress();
  } catch { $("skinNote").textContent = "That isn't a Minecraft skin. It should be a 64 x 64 PNG."; }
};
const spot = e => { const r = view.getBoundingClientRect(); return Doll.pick((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1, r.width / r.height, turn, tilt); };
view.addEventListener("pointerdown", e => { held = {x: e.clientX, y: e.clientY, far: 0}; view.setPointerCapture(e.pointerId); spin = 0; });
view.addEventListener("pointermove", e => {
  if (!held) { hot = e.pointerType === "touch" ? 0 : spot(e); view.style.cursor = hot ? "pointer" : ""; return; }
  const dx = e.clientX - held.x, dy = e.clientY - held.y; held.far += Math.abs(dx) + Math.abs(dy); held.x = e.clientX; held.y = e.clientY;
  spin = -dx * .011; turn += spin; tilt = Math.max(-.5, Math.min(.9, tilt + dy * .006));
});
view.addEventListener("pointerup", e => { if (held && held.far < 6) { const p = spot(e); part = p === part ? 0 : p; flash = part ? 1 : 0; dress(); } held = null; });
view.addEventListener("pointercancel", () => { held = null; });
view.addEventListener("pointerleave", () => { hot = 0; });
soft(orbs);
if (!Doll.ok) $("skinNote").textContent = "Your browser can't show the 3D player.";

// ---- World looks ----
const looks = $("looks"), wipe = {to: .3, at: .3};
let worldSeen = false;
looks.innerHTML = LOOKS.map(n => `<button aria-pressed="${n === "Inferno"}">${n}</button>`).join("");
looks.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  for (const o of looks.children) o.setAttribute("aria-pressed", o === b);
  $("wName").textContent = b.textContent; if (World.ok) World.set(LOOKS.indexOf(b.textContent) + 1); stir();
});
$("wipe").addEventListener("input", e => { wipe.to = e.target.value / 100; stir(); });
$("compare").addEventListener("pointermove", e => { if (e.pointerType === "touch" || !World.ok) return; const r = $("compare").getBoundingClientRect(); World.look(((e.clientX - r.left) / r.width - .5) * .22, ((e.clientY - r.top) / r.height - .5) * -.12); });
$("compare").addEventListener("pointerleave", () => World.ok && World.look(0, 0));
if (!World.ok) $("wName").textContent = "Needs WebGL";

// ---- One loop draws whatever 3D is on the screen ----
let stirring = false, stirAt = 0;
function stir() { if (!stirring) { stirring = true; stirAt = performance.now(); requestAnimationFrame(scenes); } }
function scenes(t) {
  if (document.hidden) { stirring = false; return; }
  const dt = Math.min(.05, (t - stirAt) / 1000); stirAt = t;
  let more = false;
  if (dollSeen && Doll.ok) {
    if (!held) { spin *= Math.exp(-dt * 3); turn += spin + (calm.matches || hot ? 0 : dt * .16); }
    flash = Math.max(0, flash - dt * 1.4); const aim = hot ? .30 : 0; glowing += (aim - glowing) * (1 - Math.exp(-dt * 12));
    const r = view.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
    lastHot = hot || lastHot;
    Doll.draw(view, {yaw: turn, pitch: tilt, walk: walking && !calm.matches, hot: flash > glowing ? part : lastHot, glow: Math.max(glowing, flash * .7)}); more = true;
  }
  if (visible && S.tab === "chams" && Doll.ok && $("orb")) { miniTurn += calm.matches ? 0 : dt * .5; Doll.draw($("orb"), {yaw: Math.sin(miniTurn) * .8, pitch: .08, hot: 0}); more = true; }
  if (worldSeen && World.ok) {
    wipe.at += (wipe.to - wipe.at) * (1 - Math.exp(-dt * 16)); $("compare").style.setProperty("--w", wipe.at * 100 + "%");
    World.draw(wipe.at, calm.matches); more = true;
  }
  if (more) requestAnimationFrame(scenes); else stirring = false;
}
let lastHot = 0;
const sceneWatch = new IntersectionObserver(list => { for (const e of list) { if (e.target === view) dollSeen = e.isIntersecting; else worldSeen = e.isIntersecting; } stir(); }, {rootMargin: "120px"});
sceneWatch.observe(view); sceneWatch.observe($("compare"));
document.addEventListener("visibilitychange", stir);
dress();

// ---- Music ----
let at = 18;
function song() {
  const bar = $("bar"), ly = $("ly"); if (!bar) return;
  bar.value = at;
  const pos = at / 100 * 8, line = Math.floor(pos) % 2, words = LYRICS[line].split(" "), sung = (pos % 1) * (words.length + 1);
  ly.innerHTML = `<div>${words.map((w, k) => `<i class="${k < sung ? "sung" : ""}">${w}</i>`).join(" ")}</div>`;
}

// ---- Updates and download ----
function post(n) {
  const a = document.createElement("article"), v = document.createElement("small"), h = document.createElement("h3");
  v.textContent = "Version " + n.v; h.textContent = n.t; a.append(v, h);
  for (const s of n.p) { const p = document.createElement("p"); p.textContent = s; a.append(p); }
  return a;
}
$("latest").append(...NEWS.slice(0, 3).map(post));
$("older").append(...NEWS.slice(3).map(post));
document.querySelectorAll("[data-version]").forEach(e => { e.textContent = NEWS[0].v; });
if (DOWNLOAD_URL) $("dl").href = DOWNLOAD_URL;
else { const b = $("dl"); b.removeAttribute("href"); b.setAttribute("aria-disabled", "true"); b.textContent = "Download opens soon"; $("dlnote").textContent = "Version " + NEWS[0].v + " is being tested before it goes up here."; }

openTab(S.tab);
equip(S.fx);
wake();
}
