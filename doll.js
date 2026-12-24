// The player in the Chams section: LMG's own cham shader on a player model, one cham for each body part.
window.Doll = (() => {
const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", {antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true});
const PARTS = ["Head", "Body", "Right arm", "Left arm", "Right leg", "Left leg"];
const wear = PARTS.map(() => ({id: 10, hue: 0, tint: 0, was: 0}));
if (!gl) return {ok: false, PARTS, wear, draw() {}, pick: () => 0, skin() {}, hop() {}};
const par = gl.getExtension("KHR_parallel_shader_compile");

// ---- The model: Minecraft's player boxes, each with its place on the skin and in the body ----
const BOX = [[0, 0, -4, -8, -4, 8, 8, 8], [16, 16, -4, 0, -2, 8, 12, 4], [40, 16, -8, 0, -2, 4, 12, 4], [32, 48, 4, 0, -2, 4, 12, 4], [0, 16, -4, 12, -2, 4, 12, 4], [16, 48, 0, 12, -2, 4, 12, 4]];
const OVER = [[32, 0], [16, 32], [40, 32], [48, 48], [0, 32], [0, 48]];
const PIVOT = [[0, 1.5, 0], [0, .75, 0], [-.3125, 1.375, 0], [.3125, 1.375, 0], [-.125, .75, 0], [.125, .75, 0]];
const conv = p => [p[0] / 16, (24 - p[1]) / 16, -p[2] / 16], data = [], runs = [];
function box(u0, v0, x, y, z, w, h, d, grow) {
  const from = data.length / 11, X = x + w, Y = y + h, Z = z + d, mid = [x + w / 2, y + h / 2, z + d / 2];
  const out = p => p.map((c, i) => c + Math.sign(c - mid[i]) * grow);
  const f = (a, b, c, e, n, u, v, uw, vh) => { const q = [a, b, c, e], t = [[u, v], [u + uw, v], [u + uw, v + vh], [u, v + vh]]; for (const i of [0, 1, 2, 0, 2, 3]) data.push(...conv(out(q[i])), n[0], -n[1], -n[2], t[i][0] / 64, t[i][1] / 64, ...q[i]); };
  f([x, y, Z], [X, y, Z], [X, y, z], [x, y, z], [0, -1, 0], u0 + d, v0, w, d);
  f([x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z], [0, 1, 0], u0 + d + w, v0, w, d);
  f([x, y, Z], [x, y, z], [x, Y, z], [x, Y, Z], [-1, 0, 0], u0, v0 + d, d, h);
  f([x, y, z], [X, y, z], [X, Y, z], [x, Y, z], [0, 0, -1], u0 + d, v0 + d, w, h);
  f([X, y, z], [X, y, Z], [X, Y, Z], [X, Y, z], [1, 0, 0], u0 + d + w, v0 + d, d, h);
  f([X, y, Z], [x, y, Z], [x, Y, Z], [X, Y, Z], [0, 0, 1], u0 + 2 * d + w, v0 + d, w, h);
  runs.push([from, data.length / 11 - from]);
}
BOX.forEach(b => box(...b, 0));
BOX.forEach((b, k) => box(...OVER[k], ...b.slice(2), k ? .25 : .5));
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
[[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 3, 32]].forEach(([k, n, o]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 44, o); });

const VS = `#version 300 es
in vec3 P;in vec3 N;in vec2 U;in vec3 B;uniform mat4 VP;uniform mat3 Turn;uniform vec3 cam,pivot;uniform vec4 tint;
out vec3 eye;out vec3 normalWorld;out vec2 skin;out vec4 dye;out vec4 damage;out vec2 distances;out vec4 glow;out vec3 ball;
void main(){vec3 q=Turn*(P-pivot)+pivot;gl_Position=VP*vec4(q,1.);eye=q-cam;normalWorld=Turn*N;skin=U;ball=B;dye=tint;damage=vec4(0,0,0,1);distances=vec2(0);glow=vec4(1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;uniform float GameTime;uniform vec4 ColorModulator;
const float FogEnvironmentalStart=0.,FogEnvironmentalEnd=0.,FogRenderDistanceStart=0.,FogRenderDistanceEnd=0.;const vec4 FogColor=vec4(0);
vec4 apply_fog(vec4 c,float a,float b,float d,float e,float f,float g,vec4 h){return c;}\n`;
const GLOW = `#version 300 es
precision highp float;in vec3 eye;in vec3 normalWorld;in vec2 skin;in vec4 dye;in vec4 damage;in vec2 distances;in vec4 glow;in vec3 ball;out vec4 o;
void main(){float r=1.-abs(dot(normalize(normalWorld),normalize(eye)));o=vec4(vec3(1),dye.a*(.35+.65*r));}`;

const progs = {};
function program(id) {
  if (progs[id]) return progs[id];
  const p = gl.createProgram(), made = progs[id] = {p, ok: false, bad: false};
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, id === "glow" ? GLOW : HEAD + "#define FINISH " + id + "\n" + SHADERS.finish]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); made.last = o; }
  ["P", "N", "U", "B"].forEach((n, k) => gl.bindAttribLocation(p, k, n));
  gl.linkProgram(p);
  return made;
}
/** True once a cham can be drawn. Until then the part keeps its last one, so nothing freezes. */
function ready(id) {
  const m = program(id);
  if (m.ok || m.bad) return m.ok;
  if (par && !gl.getProgramParameter(m.p, par.COMPLETION_STATUS_KHR)) return false;
  if (!gl.getProgramParameter(m.p, gl.LINK_STATUS)) { m.bad = true; console.error("Cham " + id, gl.getShaderInfoLog(m.last)); return false; }
  m.at = {}; for (const n of ["VP", "Turn", "cam", "pivot", "tint", "GameTime", "ColorModulator"]) m.at[n] = gl.getUniformLocation(m.p, n);
  return m.ok = true;
}

// ---- Skins ----
function texture(src) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  return t;
}
function sheet(paint) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); paint(g); return c; }
/** A skin drawn for this page: dark hoodie, messy hair, white shoes. */
const own = sheet(g => {
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const fill = (x, y, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const l = 1 + (rnd() - .5) * .13; g.fillStyle = `rgb(${c.map(v => Math.min(255, v * l)).join()})`; g.fillRect(x + i, y + j, 1, 1); } };
  const face = [222, 170, 134], hair = [66, 44, 36], hood = [44, 46, 56], dark = [31, 32, 40], jeans = [50, 66, 104], shoe = [226, 228, 236];
  fill(0, 8, 32, 8, face); fill(8, 0, 8, 8, hair); fill(16, 0, 8, 8, face);
  fill(0, 8, 32, 2, hair); fill(0, 10, 7, 2, hair); fill(17, 10, 7, 2, hair); fill(24, 10, 8, 5, hair); fill(8, 10, 2, 1, hair); fill(13, 10, 3, 1, hair);
  fill(9, 12, 1, 1, [250, 250, 252]); fill(10, 12, 1, 1, [58, 108, 190]); fill(13, 12, 1, 1, [58, 108, 190]); fill(14, 12, 1, 1, [250, 250, 252]); fill(11, 14, 2, 1, [176, 112, 92]);
  fill(16, 16, 24, 16, hood); fill(20, 29, 8, 3, dark); fill(16, 31, 24, 1, dark); fill(23, 20, 2, 2, face); fill(22, 20, 1, 4, shoe); fill(25, 20, 1, 3, shoe);
  for (const [x, y] of [[40, 16], [32, 48]]) { fill(x, y, 16, 16, hood); fill(x, y + 13, 16, 1, dark); fill(x, y + 14, 16, 2, face); fill(x + 8, y, 4, 4, face); }
  for (const [x, y] of [[0, 16], [16, 48]]) { fill(x, y, 16, 16, jeans); fill(x, y + 13, 16, 3, shoe); fill(x, y + 15, 16, 1, [150, 152, 164]); fill(x + 8, y, 4, 4, dark); }
});
const white = texture(sheet(g => { g.fillStyle = "#fff"; g.fillRect(0, 0, 64, 64); }));
let skin = texture(own);

// ---- Drawing ----
const mul = (a, b) => { const r = Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const FOV = .5, AT = [0, .98, 0];
function camera(yaw, pitch) { const d = 4.6, cam = [Math.sin(yaw) * Math.cos(pitch) * d, AT[1] + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d], f = unit(AT.map((x, i) => x - cam[i])), r = unit(cross(f, [0, 1, 0])), u = cross(r, f); return {cam, f, r, u}; }
function rot(x, z) { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(z), d = Math.sin(z); return [c, d * a, d * b, -d, c * a, c * b, 0, -b, a]; }
/** Hue and strength of a tint as a color; strength 0 leaves a cham its own colors. */
function dye(hue, much) { const f = n => { const k = (n + hue / 60) % 6; return 1 - much / 100 * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; }
let jump = 0, still = 0;

function draw(out, o) {
  const g = out.getContext("2d"), w = out.width, h = out.height;
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  const {cam, f, r, u} = camera(o.yaw, o.pitch), n = .1, F = 30, k = 1 / Math.tan(FOV / 2), t = performance.now() / 1000, asp = w / h;
  const VP = mul([k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0], [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, cam), -dot(u, cam), dot(f, cam), 1]);
  const since = t - jump, lift = since < .5 ? Math.sin(since / .5 * Math.PI) * .13 : 0, step = o.walk ? Math.sin(t * 6.5) * .75 : 0, calm = Math.sin(t * 1.4) * .035;
  if (lift) for (let i = 0; i < 4; i++) VP[12 + i] += VP[4 + i] * lift;
  const turns = [rot(calm * .6, 0), rot(0, 0), rot(step + calm, -.05 - calm * .5), rot(-step - calm, .05 + calm * .5), rot(-step, 0), rot(step, 0)];
  gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  let used = null;
  const part = (id, run, i, color, tex) => {
    const m = progs[id];
    if (used !== m) { used = m; gl.useProgram(m.p); gl.uniformMatrix4fv(m.at.VP, false, VP); gl.uniform3fv(m.at.cam, cam); gl.uniform4f(m.at.ColorModulator, 1, 1, 1, 1); gl.uniform1f(m.at.GameTime, (still || t % 3600 + 37) / 1200); }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniformMatrix3fv(m.at.Turn, false, turns[i]); gl.uniform3fv(m.at.pivot, PIVOT[i]); gl.uniform4f(m.at.tint, ...color); gl.drawArrays(gl.TRIANGLES, ...runs[run]);
  };
  wear.forEach((p, i) => {
    if (p.id !== p.was && ready(p.id)) p.was = p.id;
    if (!ready(p.was)) return;
    const c = p.was ? dye(p.hue, p.tint) : [1, 1, 1], plain = p.was <= 1;
    part(p.was, i, i, [...c, 7 / 255], plain ? skin : white);
    if (plain) part(p.was, i + 6, i, [...c, 7 / 255], skin);
  });
  if (o.hot > 0 && o.glow > .01 && ready("glow")) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthFunc(gl.LEQUAL); used = null;
    part("glow", o.hot - 1, o.hot - 1, [1, 1, 1, o.glow], white); gl.depthFunc(gl.LESS);
  }
  g.clearRect(0, 0, w, h); g.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
}
/** Which part lies under a spot of the picture, -1 to 1 both ways; 0 for none. */
function pick(x, y, asp, yaw, pitch) {
  const {cam, f, r, u} = camera(yaw, pitch), k = Math.tan(FOV / 2), ray = unit(f.map((c, i) => c + r[i] * x * k * asp - u[i] * y * k));
  let best = 0, near = 1e9;
  BOX.forEach(([, , bx, by, bz, w, h, d], i) => {
    const a = conv([bx, by + h, bz + d]), b = conv([bx + w, by, bz]); let lo = 0, hi = 1e9;
    for (let c = 0; c < 3; c++) { const p = (a[c] - cam[c]) / ray[c], q = (b[c] - cam[c]) / ray[c]; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); }
    if (lo < hi && lo < near) { near = lo; best = i + 1; }
  });
  return best;
}
return {ok: true, PARTS, wear, draw, pick, ready, dye, hop() { jump = performance.now() / 1000; }, freeze(on) { still = on ? 41 : 0; },
  skin(img) { gl.deleteTexture(skin); skin = texture(img ? sheet(g => { g.drawImage(img, 0, 0); if (img.height < 64) { /* old skins have one arm and one leg */ g.drawImage(img, 0, 16, 16, 16, 16, 48, 16, 16); g.drawImage(img, 40, 16, 16, 16, 32, 48, 16, 16); } }) : own); }};
})();
