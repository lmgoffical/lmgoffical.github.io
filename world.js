// The Worlds section: a small village drawn in the browser with LMG's own world shader, so every look moves as it does in the game.
window.World = (() => {
const cv = document.getElementById("world"), gl = cv.getContext("webgl2", {antialias: true, alpha: false});
if (!gl) return {ok: false};
const par = gl.getExtension("KHR_parallel_shader_compile");
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ---- Block pictures, drawn here: sixteen tiles of 16 x 16 ----
const T = {grass: 0, side: 1, dirt: 2, plank: 3, log: 4, ring: 5, leaf: 6, brick: 7, cobble: 8, lamp: 9, lava: 10, water: 11, glass: 12, chest: 13, flower: 14, dark: 15};
const art = document.createElement("canvas"); art.width = art.height = 64; const a2 = art.getContext("2d");
const tile = (id, f) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = f(x, y); if (c) { const l = c[3] ?? 1 + (rnd() - .5) * .22; a2.fillStyle = `rgb(${c.slice(0, 3).map(v => Math.max(0, Math.min(255, v * l)) | 0).join()})`; a2.fillRect(id % 4 * 16 + x, (id >> 2) * 16 + y, 1, 1); } } };
const G = [104, 156, 70], D = [128, 92, 64], P = [172, 134, 82];
tile(T.grass, () => G); tile(T.dirt, () => D); tile(T.side, (x, y) => y < 3 + (x * 7 % 3) ? G : D);
tile(T.plank, (x, y) => y % 4 === 3 || (x + (y >> 2) * 5) % 16 === 0 ? [118, 88, 52] : P);
tile(T.dark, (x, y) => y % 4 === 3 || (x + (y >> 2) * 5) % 16 === 0 ? [58, 38, 22] : [88, 60, 36]);
tile(T.log, x => x % 5 === 1 ? [74, 56, 34] : [106, 82, 50]); tile(T.ring, (x, y) => Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) % 3 < 1 ? [140, 110, 66] : [176, 142, 88]);
tile(T.leaf, () => rnd() < .2 ? null : [62, 118, 44]);
tile(T.brick, (x, y) => y % 8 === 7 || (x + (y > 7 ? 8 : 0)) % 16 === 15 ? [92, 92, 96] : [146, 146, 150]);
tile(T.cobble, (x, y) => (x * 3 + y * 5) % 7 < 2 || (x * 5 - y * 3 + 48) % 9 < 2 ? [92, 92, 94] : [138, 138, 140]);
tile(T.lamp, (x, y) => (x * 5 + y * 3) % 7 < 3 ? [255, 226, 140] : [206, 144, 66]); tile(T.lava, (x, y) => (x + y * 2) % 9 < 3 ? [255, 196, 70] : [236, 104, 22]);
tile(T.water, (x, y) => (x + y * 3) % 11 < 2 ? [92, 140, 226] : [54, 98, 200]);
tile(T.glass, (x, y) => x === 0 || y === 0 || x === 15 || y === 15 ? [226, 236, 240] : Math.abs(x - y) % 11 === 3 ? [214, 236, 246] : [130, 176, 206]);
tile(T.chest, (x, y) => x === 0 || y === 0 || x === 15 || y === 15 || y === 6 ? [62, 40, 18] : x > 6 && x < 9 && y > 4 && y < 9 ? [206, 206, 210] : [164, 110, 44]);
tile(T.flower, (x, y) => (x === 7 || x === 8) && y > 7 ? [60, 130, 40] : Math.hypot(x - 7.5, y - 5) < 3.4 ? [214, 44, 40] : null);

// ---- The village ----
const blocks = new Map(), key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512;
const put = (x, y, z, b) => b ? blocks.set(key(x, y, z), b) : blocks.delete(key(x, y, z)), at = (x, y, z) => blocks.get(key(x, y, z));
const X = 46, near = 16, FAR_Z = -66;
const hill = (x, z) => Math.max(0, Math.round((Math.sin(x * .13 + 1) + Math.sin(z * .11 + x * .05) + 1.2) * 2.2 * Math.min(1, Math.max(0, (Math.hypot(x * 1.1, z + 6) - 17) / 16))));
for (let x = -X; x <= X; x++) for (let z = FAR_Z; z <= near; z++) { const h = hill(x, z); for (let y = Math.max(-1, h - 4); y <= h; y++) put(x, y, z, y === h ? "grass" : "dirt"); }
for (let z = -30; z <= near; z++) for (let x = -1; x <= 1; x++) { const h = hill(x, z); put(x, h, z, "brick"); }
for (let x = -7; x <= -4; x++) for (let z = 1; z <= 5; z++) put(x, 0, z, "lava");
for (let x = 4; x <= 10; x++) for (let z = -5; z <= 0; z++) if (Math.hypot((x - 7) / 3.6, (z + 2.5) / 3) < 1) put(x, 0, z, "water");
for (let x = -11; x <= -4; x++) for (let z = -10; z <= -3; z++) for (let y = 1; y <= 4; y++) if (x === -11 || x === -4 || z === -10 || z === -3) put(x, y, z, (x === -11 || x === -4) && (z === -10 || z === -3) ? "log" : "plank");
for (const [x, z] of [[-9, -3], [-8, -3], [-6, -3], [-4, -8], [-4, -5]]) for (let y = 2; y <= 3; y++) put(x, y, z, "glass");
for (let k = 0; k < 5; k++) for (let x = -12; x <= -3; x++) { put(x, 5 + k, -11 + k, "dark"); put(x, 5 + k, -2 - k, "dark"); if (x > -12 && x < -3) for (let z = -10 + k; z <= -3 - k; z++) if (x === -11 || x === -4) put(x, 5 + k, z, "plank"); }
for (const x of [-3, 3]) for (let y = 1; y <= 5; y++) put(x, y, -16, "cobble"); for (let x = -3; x <= 3; x++) { put(x, 5, -16, "cobble"); if (Math.abs(x) < 3) put(x, 6, -16, "cobble"); }
for (const [x, z] of [[-3, 0], [3, 3], [3, -9], [-3, -13]]) { put(x, 1, z, "lamp"); }
put(4, 1, -7, "chest"); put(5, 1, 3, "flower"); put(-3, 1, 4, "flower"); put(8, 1, 3, "flower"); put(6, 1, -8, "flower");
for (const [x, z, t] of [[9, -9, 5], [-14, 2, 5], [14, 4, 4], [13, -20, 6], [-16, -20, 6], [22, -8, 6], [-24, -9, 5], [5, -27, 5], [-9, -30, 6], [26, -26, 6], [-28, -30, 6]]) {
  const h = hill(x, z); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let y = 0; y < 4; y++) if (Math.hypot(dx, dz) < (y < 2 ? 2.7 : 1.5)) put(x + dx, h + t - 1 + y, z + dz, "leaf"); for (let y = 1; y <= t; y++) put(x, h + y, z, "log");
}

// ---- Faces: position, block color, picture, light ----
const mesh = [], solid = (x, y, z) => { const b = at(x, y, z); return b && b !== "flower" && b !== "leaf"; };
const SIDES = [[[0, 1, 0], [1, 0, 0], [0, 0, 1], 1], [[0, -1, 0], [1, 0, 0], [0, 0, -1], .5], [[1, 0, 0], [0, 0, -1], [0, -1, 0], .6], [[-1, 0, 0], [0, 0, 1], [0, -1, 0], .6], [[0, 0, 1], [1, 0, 0], [0, -1, 0], .8], [[0, 0, -1], [-1, 0, 0], [0, -1, 0], .8]];
const quad = (p, c, s, id, lamp) => { for (const i of [0, 1, 2, 0, 2, 3]) { const u = [0, 1, 1, 0][i], v = [0, 0, 1, 1][i]; mesh.push(...p[i], c[i] * s, (id % 4 + u * .998 + .001) / 4, ((id >> 2) + v * .998 + .001) / 4, lamp); } };
for (const [k, b] of blocks) {
  const x = Math.floor(k / 1048576) - 512, y = Math.floor(k / 1024) % 1024 - 512, z = k % 1024 - 512, lamp = b === "lamp" || b === "lava" ? 15 : 0;
  if (b === "flower") { for (const d of [0, 1]) for (const back of [0, 1]) { const p = [[x + .1, y + 1, z + (d ? .1 : .9)], [x + .9, y + 1, z + (d ? .9 : .1)], [x + .9, y, z + (d ? .9 : .1)], [x + .1, y, z + (d ? .1 : .9)]]; quad(back ? [p[1], p[0], p[3], p[2]] : p, [1, 1, 1, 1], 1, T.flower, 0); } continue; }
  for (const [n, r, d, s] of SIDES) {
    const o = at(x + n[0], y + n[1], z + n[2]); if (o && o !== "flower" && (o !== "leaf" || b === "leaf")) continue;
    if (y < 0 && n[1] < 1) continue;
    const c = [x + .5 + n[0] / 2, y + .5 + n[1] / 2, z + .5 + n[2] / 2], P4 = [], A4 = [];
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      P4.push(c.map((v, q) => v + r[q] * i / 2 + d[q] * j / 2));
      const e = solid(x + n[0] + r[0] * i, y + n[1] + r[1] * i, z + n[2] + r[2] * i), f = solid(x + n[0] + d[0] * j, y + n[1] + d[1] * j, z + n[2] + d[2] * j), g = solid(x + n[0] + r[0] * i + d[0] * j, y + n[1] + r[1] * i + d[1] * j, z + n[2] + r[2] * i + d[2] * j);
      A4.push(1 - .17 * (e && f ? 3 : +!!e + +!!f + +!!g));
    }
    quad(P4, A4, lamp ? 1 : s, b === "grass" ? (n[1] === 1 ? T.grass : n[1] ? T.dirt : T.side) : b === "log" && n[1] ? T.ring : T[b], lamp);
  }
}
const count = mesh.length / 7, terrain = gl.createVertexArray();
gl.bindVertexArray(terrain); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.STATIC_DRAW);
[[0, 3, 0], [1, 1, 12], [2, 2, 16], [3, 1, 24]].forEach(([k, n, o]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 28, o); });
const sky = gl.createVertexArray();
gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art); gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);

// ---- Shaders: one small program for each look, so choosing one is quick ----
const VS = `#version 300 es
layout(location=0) in vec3 P;layout(location=1) in float A;layout(location=2) in vec2 U;layout(location=3) in float L;uniform mat4 VP;uniform vec3 cam;
out vec2 distances;out vec4 shade;out vec4 light;out vec2 uv;out float visible;out vec3 rel;out vec3 cell;out float lamp;out vec3 chunk;
void main(){rel=P-cam;gl_Position=VP*vec4(rel,1.);distances=vec2(length(rel),max(length(rel.xz),abs(rel.y)));shade=vec4(vec3(A),1.);light=vec4(1);uv=U;cell=P;lamp=L;chunk=vec3(64.);visible=1.;}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;uniform vec4 FogColor;uniform int Inside;
const int UseRgss=0;const vec2 TextureSize=vec2(64);const float FogEnvironmentalStart=0.,FogEnvironmentalEnd=0.,FogRenderDistanceStart=30.,FogRenderDistanceEnd=62.;
vec4 sampleNearest(sampler2D s,vec2 u,vec2 p){return texture(s,u);}vec4 sampleRGSS(sampler2D s,vec2 u,vec2 p){return texture(s,u);}
vec4 apply_fog(vec4 c,float a,float b,float d,float e,float s,float f,vec4 k){return vec4(mix(c.rgb,k.rgb,smoothstep(s,f,a)),1.);}
#define ALPHA_CUTOUT .5\n`;
const SKY = [`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,1.,1.);}`, `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform vec3 f,r,u,top,low;uniform vec4 k;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec3 d=normalize(f+r*q.x*k.x+u*q.y*k.y);vec3 c=mix(low,top,smoothstep(0.,.55,d.y));
 if(k.w>0.&&d.y>.03){vec2 w=d.xz/d.y*9.+vec2(k.z*.25,0.);vec3 g=vec3(floor(w/3.),1.);c=mix(c,vec3(1.),k.w*.75*step(.70,h(g))*smoothstep(.03,.2,d.y));}
 if(k.w<0.){vec3 s=d*70.,g=floor(s),e=fract(s)-.5;float n=h(g);c+=smoothstep(.93,1.,n)*exp(-dot(e,e)*40.)*(1.+.7*sin(k.z*(1.+n*3.)+n*80.));}
 o=vec4(c,1.);}`];
const progs = {};
function program(id) {
  if (progs[id]) return progs[id];
  const p = gl.createProgram(), m = progs[id] = {p};
  for (const [t, s] of id === "sky" ? [[gl.VERTEX_SHADER, SKY[0]], [gl.FRAGMENT_SHADER, SKY[1]]] : [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, HEAD + "#define LOOK " + id + "\n" + SHADERS.realm]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); m.last = o; }
  gl.linkProgram(p); return m;
}
function ready(id) {
  const m = program(id); if (m.ok || m.bad) return m.ok;
  if (par && !gl.getProgramParameter(m.p, par.COMPLETION_STATUS_KHR)) return false;
  if (!gl.getProgramParameter(m.p, gl.LINK_STATUS)) { m.bad = true; console.error("World " + id, gl.getShaderInfoLog(m.last), gl.getProgramInfoLog(m.p)); return false; }
  m.at = n => m[n] ??= gl.getUniformLocation(m.p, n);
  const block = gl.getUniformBlockIndex(m.p, "Realm"); if (block < 1e6) gl.uniformBlockBinding(m.p, block, 0);
  return m.ok = true;
}
const rules = new Float32Array(20), buffer = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, buffer); gl.bufferData(gl.UNIFORM_BUFFER, 80, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);

// Far color and top of the sky for each look, as in the game
const FAR = [0xb9d2ff, 0xf6f9ff, 0x040507, 0x04040a, 0xd0d0d0, 0xf3f0e6, 0xf0705f, 0x061c4e, 0xff9a5c, 0xcfe6fa, 0x3a0d08, 0x010a04, 0x9fd4ff, 0x0c0a0a, 0xffdcec, 0x07060f, 0x0c5a70, 0x04030c];
const TOP = [0x78a7ff, 0xffffff, 0x000000, 0x000002, 0xa6a6a6, 0xfaf8f0, 0x3a1470, 0x03102e, 0xff9a5c, 0x7fb2e6, 0x120302, 0x000301, 0x3f9dff, 0x000000, 0xbfe0ff, 0x000003, 0x02263c, 0x000004];
const rgb = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255], mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
let now = 10, before = 10, wanted = 10, started = -1e9, dragX = 0, dragY = 0, eased = [0, 0];

function draw(wipe, calm) {
  const box = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5), w = Math.max(2, Math.round(box.width * dpr)), h = Math.max(2, Math.round(box.height * dpr));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const t = calm ? 40 : performance.now() / 1000;
  if (wanted !== now && ready(wanted)) { before = now; now = wanted; started = t; }
  if (!ready(now) || !ready(0) || !ready("sky")) return false;
  // The wave that carries a new look out from the viewer, as in the game
  const age = calm ? 9 : (t - started) / 1.5, wave = age >= 1 ? 1e6 : 260 * age ** 2.1, turned = Math.min(1, Math.max(0, (age - .1) / .6));
  eased = eased.map((v, i) => v + ([dragX, dragY][i] - v) * .12);
  const cam = [Math.sin(t * .11) * 1.3, 3.1 + Math.sin(t * .17) * .25, 11.5 + Math.sin(t * .083) * 2.2], yaw = -.02 + Math.sin(t * .09) * .10 + eased[0], pitch = -.09 + eased[1];
  const f = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, Math.sin(yaw)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const asp = w / h, k = 1 / Math.tan(asp < 1.2 ? .62 : .52), n = .1, F = 120, A = (F + n) / (n - F), B = 2 * F * n / (n - F);
  const VP = [r[0] * k / asp, u[0] * k, -f[0] * A, f[0], r[1] * k / asp, u[1] * k, -f[1] * A, f[1], r[2] * k / asp, u[2] * k, -f[2] * A, f[2], 0, 0, B, 0];
  rules.set([.21, .78, 1, t % 3600, 0, 0, 0, wave, .29, .23, .54, .5, 1, .85, .63, .5, now, before, 0, 8]);
  gl.bindBuffer(gl.UNIFORM_BUFFER, buffer); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, rules);
  gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST);
  const cut = Math.round(w * wipe);
  const side = (x, wide, looks) => {
    if (wide < 1) return;
    gl.scissor(x, 0, wide, h); gl.clear(gl.DEPTH_BUFFER_BIT);
    const a = looks[0], b = looks[1] ?? a, far = mix(rgb(FAR[b]), rgb(FAR[a]), turned), top = mix(rgb(TOP[b]), rgb(TOP[a]), turned), s = progs.sky;
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(s.p); gl.bindVertexArray(sky);
    gl.uniform3fv(s.at("f"), f); gl.uniform3fv(s.at("r"), r); gl.uniform3fv(s.at("u"), u); gl.uniform3fv(s.at("top"), top); gl.uniform3fv(s.at("low"), far); gl.uniform4f(s.at("k"), asp / k, 1 / k, t, a === 0 || a === 12 ? 1 : a === 17 || a === 15 || a === 3 ? -1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.bindVertexArray(terrain);
    looks.forEach((id, i) => { const m = progs[id]; gl.useProgram(m.p); gl.uniformMatrix4fv(m.at("VP"), false, VP); gl.uniform3fv(m.at("cam"), cam); gl.uniform4f(m.at("FogColor"), ...far, 1); gl.uniform1i(m.at("Inside"), i ? 0 : 1); gl.drawArrays(gl.TRIANGLES, 0, count); });
  };
  // The normal side ignores the wave; the look's side shows the old one beyond it.
  if (age < 1) { rules[7] = 1e6; gl.bufferSubData(gl.UNIFORM_BUFFER, 0, rules); }
  side(0, cut, [0]);
  if (age < 1) { rules[7] = wave; gl.bufferSubData(gl.UNIFORM_BUFFER, 0, rules); }
  side(cut, w - cut, age < 1 && before !== now ? [now, before] : [now]);
  return true;
}
return {ok: true, draw, ready, set(id) { wanted = id; ready(id); }, look(x, y) { dragX = x; dragY = y; }, busy: () => wanted !== now};
})();
