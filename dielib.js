// Shared die geometry analysis + colouring (used by the gallery and the roller).
import * as THREE from 'three';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadGlobeDie } from './globe.js';

export const UP = new THREE.Vector3(0, 1, 0);

export function parseSTL(buf) {
  const dv = new DataView(buf);
  if (buf.byteLength >= 84) {
    const n = dv.getUint32(80, true);
    if (84 + 50 * n === buf.byteLength) {
      const pos = new Float32Array(n * 9);
      for (let i = 0; i < n; i++) {
        const o = 84 + 50 * i + 12;
        for (let k = 0; k < 9; k++) pos[9 * i + k] = dv.getFloat32(o + 4 * k, true);
      }
      return pos;
    }
  }
  const txt = new TextDecoder().decode(buf), out = [];
  const re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g; let m;
  while ((m = re.exec(txt))) out.push(+m[1], +m[2], +m[3]);
  return Float32Array.from(out);
}

// ---------------------------------------------------------------- helpers
// unique vertices via an open-addressing hash on quantized coordinates
function uniqueVerts(P, q) {
  const n = P.length / 3;
  let cap = 1; while (cap < n * 2) cap <<= 1;
  const table = new Int32Array(cap).fill(-1), Q = new Int32Array(3 * n), U = new Float64Array(3 * n);
  let nU = 0;
  for (let i = 0; i < n; i++) {
    const x = Math.round(P[3*i] / q), y = Math.round(P[3*i+1] / q), z = Math.round(P[3*i+2] / q);
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (cap - 1);
    for (;;) {
      const j = table[h];
      if (j < 0) { table[h] = nU; Q[3*nU] = x; Q[3*nU+1] = y; Q[3*nU+2] = z; U[3*nU] = P[3*i]; U[3*nU+1] = P[3*i+1]; U[3*nU+2] = P[3*i+2]; nU++; break; }
      if (Q[3*j] === x && Q[3*j+1] === y && Q[3*j+2] === z) break;
      h = (h + 1) & (cap - 1);
    }
  }
  return { U: U.subarray(0, 3 * nU), nU };
}

// planes bucketed by quantized normal, for fast "is there a plane like this one" lookups
class PlaneIndex {
  constructor(cell = 0.02) { this.cell = cell; this.map = new Map(); this.list = []; }
  key(ix, iy, iz) { return ((ix + 128) * 256 + (iy + 128)) * 256 + (iz + 128); }
  add(pl) {
    const c = this.cell, k = this.key(Math.round(pl.n.x / c), Math.round(pl.n.y / c), Math.round(pl.n.z / c));
    if (!this.map.has(k)) this.map.set(k, []);
    this.map.get(k).push(pl); this.list.push(pl); return pl;
  }
  find(nx, ny, nz, d, minDot, tolD) {
    const c = this.cell, ix = Math.round(nx / c), iy = Math.round(ny / c), iz = Math.round(nz / c);
    let best = null, bd = minDot;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) {
      const L = this.map.get(this.key(ix + a, iy + b, iz + e)); if (!L) continue;
      for (const pl of L) { const dt = pl.n.x * nx + pl.n.y * ny + pl.n.z * nz; if (dt > bd && Math.abs(pl.d - d) < tolD) { bd = dt; best = pl; } }
    }
    return best;
  }
}

// cube-map grid of directions -> candidate faces whose region (pyramid over the face) may contain it
function directionGrid(faces, G = 48) {
  const dirOf = (f, u, v) => { const s = [[1, u, v], [-1, u, v], [u, 1, v], [u, -1, v], [u, v, 1], [u, v, -1]][f]; const L = Math.hypot(s[0], s[1], s[2]); return [s[0] / L, s[1] / L, s[2] / L]; };
  const bestFace = (x, y, z) => { let b = -Infinity, bi = 0; for (let i = 0; i < faces.length; i++) { const f = faces[i], s = (f.n.x * x + f.n.y * y + f.n.z * z) / f.d; if (s > b) { b = s; bi = i; } } return bi; };
  const cand = new Array(6 * G * G);
  // best face at every half-cell sample point (shared between neighbouring cells)
  const H = 2 * G + 1, samp = new Int32Array(6 * H * H);
  for (let f = 0; f < 6; f++) for (let i = 0; i < H; i++) for (let j = 0; j < H; j++) {
    const u = -1 + i / G, v = -1 + j / G;               // half-cell spacing
    const [x, y, z] = dirOf(f, u * 1.04, v * 1.04);   // slightly past the cube edge so seams are covered
    samp[(f * H + i) * H + j] = bestFace(x, y, z);
  }
  for (let f = 0; f < 6; f++) for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const s = new Set();
    for (let a = 2 * i - 1; a <= 2 * i + 3; a++) for (let b = 2 * j - 1; b <= 2 * j + 3; b++)
      if (a >= 0 && a < H && b >= 0 && b < H) s.add(samp[(f * H + a) * H + b]);
    cand[(f * G + i) * G + j] = Int32Array.from(s);
  }
  const cell = (x, y, z) => {
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z); let f, u, v;
    if (ax >= ay && ax >= az) { f = x > 0 ? 0 : 1; u = y / ax; v = z / ax; }
    else if (ay >= az) { f = y > 0 ? 2 : 3; u = x / ay; v = z / ay; }
    else { f = z > 0 ? 4 : 5; u = x / az; v = y / az; }
    const i = Math.min(G - 1, Math.max(0, Math.floor((u + 1) / 2 * G))), j = Math.min(G - 1, Math.max(0, Math.floor((v + 1) / 2 * G)));
    return cand[(f * G + i) * G + j];
  };
  return (x, y, z) => {
    const c = cell(x, y, z); let b = -Infinity, bi = c[0];
    for (let k = 0; k < c.length; k++) { const f = faces[c[k]], s = (f.n.x * x + f.n.y * y + f.n.z * z) / f.d; if (s > b) { b = s; bi = c[k]; } }
    return bi;
  };
}

// ---------------------------------------------------------------- analysis
// Finds the real faces (big planar facets of the convex hull), ignoring engraved symbols,
// colours every triangle lying on the hull as "outer", and assigns triangles to face regions.
// opts.minFace: a hull plane counts as an outcome face if its flat area >= minFace × the largest one
// opts.mode: 'rest-on-face' -> outcome is the face the die lies on; its value is the symbol on top
// opts.hlMode: 'engraving' -> only the engraved symbol of the outcome face lights up, not its flat plane
//              'flat'      -> only the exactly flat part of the face (stops where a rounded edge begins)
export function analyzeDie(pos, opts = {}) {
  const minFlat = opts.minFace ?? 0.1;
  const T = pos.length / 9;
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let j = 0; j < 3; j++) { const v = pos[i + j]; if (v < mn[j]) mn[j] = v; if (v > mx[j]) mx[j] = v; }
  const size = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
  const bc = mn.map((m, j) => (m + mx[j]) / 2);

  // volume centroid + orientation (computed relative to the bbox centre)
  let vol = 0; const cen = [0, 0, 0];
  for (let t = 0; t < T; t++) {
    const o = 9 * t;
    const ax = pos[o] - bc[0], ay = pos[o+1] - bc[1], az = pos[o+2] - bc[2];
    const bx = pos[o+3] - bc[0], by = pos[o+4] - bc[1], bz = pos[o+5] - bc[2];
    const cx = pos[o+6] - bc[0], cy = pos[o+7] - bc[1], cz = pos[o+8] - bc[2];
    const v = (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    vol += v; cen[0] += v * (ax + bx + cx) / 4; cen[1] += v * (ay + by + cy) / 4; cen[2] += v * (az + bz + cz) / 4;
  }
  const flip = vol < 0 ? -1 : 1;
  for (let j = 0; j < 3; j++) cen[j] = cen[j] / vol + bc[j];
  const P = new Float32Array(pos.length);          // centred positions (float32 like the STL itself)
  for (let i = 0; i < pos.length; i++) P[i] = pos[i] - cen[i % 3];

  const { U, nU } = uniqueVerts(P, size * 1e-7);

  // triangle normals / areas / plane offsets
  const tn = new Float32Array(3 * T), ta = new Float64Array(T), td = new Float64Array(T);
  for (let t = 0; t < T; t++) {
    const o = 9 * t;
    const ux = P[o+3] - P[o], uy = P[o+4] - P[o+1], uz = P[o+5] - P[o+2];
    const wx = P[o+6] - P[o], wy = P[o+7] - P[o+1], wz = P[o+8] - P[o+2];
    let nx = (uy * wz - uz * wy) * flip, ny = (uz * wx - ux * wz) * flip, nz = (ux * wy - uy * wx) * flip;
    const L = Math.hypot(nx, ny, nz);
    ta[t] = L / 2;
    if (L > 0) { nx /= L; ny /= L; nz /= L; }
    tn[3*t] = nx; tn[3*t+1] = ny; tn[3*t+2] = nz;
    td[t] = nx * P[o] + ny * P[o+1] + nz * P[o+2];
  }

  // convex hull (quickhull) of the unique vertices
  const pts = new Array(nU);
  for (let i = 0; i < nU; i++) pts[i] = new THREE.Vector3(U[3*i], U[3*i+1], U[3*i+2]);
  const hull = new ConvexHull().setFromPoints(pts);
  const hullPts = new Set();
  const tolD = size * 2e-4, tolN = 0.99995;
  const planes = new PlaneIndex();
  for (const f of hull.faces) {
    let e = f.edge; do { hullPts.add(e.head().point); e = e.next; } while (e !== f.edge);
    const n = f.normal, d = n.dot(f.midpoint);
    if (!planes.find(n.x, n.y, n.z, d, tolN, tolD)) planes.add({ n: n.clone(), d, a: 0, id: planes.list.length });
  }

  let R = 0;
  for (const p of hullPts) R = Math.max(R, p.length());
  // (0.006 R absorbs slightly non-planar CAD triangulation; real engravings are >= ~0.016 R deep)
  const tolFlat = Math.max(tolD * 2, 0.006 * R);

  // every mesh triangle lying in a hull plane is "outer"; accumulate flat area per plane
  const triPlane = new Int32Array(T).fill(-1);
  for (let t = 0; t < T; t++) {
    if (ta[t] <= 0) continue;
    const pl = planes.find(tn[3*t], tn[3*t+1], tn[3*t+2], td[t], 0.9995, tolFlat);
    if (!pl) continue;
    const o = 9 * t; let ok = true;
    for (let k = 0; k < 3 && ok; k++) if (Math.abs(pl.n.x * P[o+3*k] + pl.n.y * P[o+3*k+1] + pl.n.z * P[o+3*k+2] - pl.d) > tolFlat) ok = false;
    if (ok) { triPlane[t] = pl.id; pl.a += ta[t]; }
  }

  // merge near-duplicate planes (a face whose triangulation is slightly non-planar), then pick the faces
  const merged = new PlaneIndex(), planeToMerged = new Int32Array(planes.list.length).fill(-1);
  for (const pl of [...planes.list].sort((A, B) => B.a - A.a)) {
    if (pl.a <= 0) continue;
    let m = merged.find(pl.n.x, pl.n.y, pl.n.z, pl.d, 0.9995, tolD * 5);
    if (m) { m.a += pl.a; } else m = merged.add({ n: pl.n.clone(), d: pl.d, a: pl.a, id: merged.list.length });
    planeToMerged[pl.id] = m.id;
  }
  const maxA = Math.max(...merged.list.map(f => f.a));
  const faces = merged.list.filter(f => f.a >= minFlat * maxA);
  const mergedToFace = new Int32Array(merged.list.length).fill(-1);
  // deterministic numbering: top to bottom, then by azimuth
  faces.sort((A, B) => (Math.abs(B.n.y - A.n.y) > 1e-3 ? B.n.y - A.n.y : Math.atan2(A.n.z, A.n.x) - Math.atan2(B.n.z, B.n.x)));
  faces.forEach((f, i) => { mergedToFace[f.id] = i; });

  // normalize scale: circumradius 1
  const hv = new Float32Array(hullPts.size * 3); let k3 = 0;
  for (const p of hullPts) { hv[k3++] = p.x / R; hv[k3++] = p.y / R; hv[k3++] = p.z / R; }
  for (const f of faces) f.d /= R;
  for (let i = 0; i < P.length; i++) P[i] /= R;

  // triangle -> face region, and whether it lies on that face's plane
  const regionOf = directionGrid(faces);
  const triFace = new Int32Array(T), triTop = new Uint8Array(T), triOuter = new Uint8Array(T);
  const fc = faces.map(() => ({ x: 0, y: 0, z: 0, w: 0 }));
  const tol = tolFlat / R;
  for (let t = 0; t < T; t++) {
    const o = 9 * t;
    const gx = (P[o] + P[o+3] + P[o+6]) / 3, gy = (P[o+1] + P[o+4] + P[o+7]) / 3, gz = (P[o+2] + P[o+5] + P[o+8]) / 3;
    const viaPlane = triPlane[t] >= 0 ? mergedToFace[planeToMerged[triPlane[t]]] : -1;
    const bi = viaPlane >= 0 ? viaPlane : regionOf(gx, gy, gz);
    triFace[t] = bi;
    const f = faces[bi];
    let on = 1;
    for (let k = 0; k < 3 && on; k++) if (Math.abs(f.n.x * P[o+3*k] + f.n.y * P[o+3*k+1] + f.n.z * P[o+3*k+2] - f.d) > tol) on = 0;
    // it must also face the face's way: slivers on the rim of a shallow dimple lie within the tolerance too
    if (on && f.n.x * tn[3*t] + f.n.y * tn[3*t+1] + f.n.z * tn[3*t+2] < 0.99) on = 0;
    triTop[t] = on;
    triOuter[t] = on || triPlane[t] >= 0 ? 1 : 0;
    if (on) { const c = fc[bi], a = ta[t]; c.x += gx * a; c.y += gy * a; c.z += gz * a; c.w += a; }
  }
  // face centre (area centroid of the flat part of the face)
  faces.forEach((f, i) => { const c = fc[i]; f.c = c.w > 0 ? new THREE.Vector3(c.x / c.w, c.y / c.w, c.z / c.w) : f.n.clone().multiplyScalar(f.d); });
  const faceTris = faces.map(() => []);
  for (let t = 0; t < T; t++) if (triTop[t]) faceTris[triFace[t]].push(t);

  const anti = faces.map(f => faces.some(g => g.n.dot(f.n) < -0.9995));
  const UV = opts.uv ? Float32Array.from(opts.uv) : null;
  if (flip < 0) for (let t = 0; t < T; t++) {         // consistent outward winding
    const o = 9 * t;
    for (let j = 0; j < 3; j++) { const s = P[o + 3 + j]; P[o + 3 + j] = P[o + 6 + j]; P[o + 6 + j] = s; }
    if (UV) for (let j = 0; j < 2; j++) { const s = UV[6 * t + 2 + j]; UV[6 * t + 2 + j] = UV[6 * t + 4 + j]; UV[6 * t + 4 + j] = s; }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  if (UV) geo.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.length), 3));
  geo.computeVertexNormals();

  const rollR = faces.reduce((s, f) => s + f.d, 0) / faces.length;
  const die = { geo, faces, hv, triFace, triTop, triOuter, faceTris, anti, rollR, T };
  // what gets highlighted for outcome k: the face itself, or (rest-on-face) the symbol on top
  die.hlTris = opts.mode === 'rest-on-face' ? topSymbolTris(die, P)
    : opts.hlMode === 'flat' ? faceTris.map((L, k) => L.filter(t => faces[k].n.x * tn[3*t] + faces[k].n.y * tn[3*t+1] + faces[k].n.z * tn[3*t+2] > 0.99999))
    : opts.hlMode === 'engraving' ? faces.map((_, k) => { const o = []; for (let t = 0; t < T; t++) if (triFace[t] === k && !triOuter[t]) o.push(t); return o; })
    : faceTris;
  return die;
}

// For dice whose value sits on top while lying on a face: the engraved symbol parts (connected
// components of non-hull triangles) nearest to the top point (direction -n of the resting face).
function topSymbolTris(die, p) {
  const T = die.T, par = new Int32Array(T).map((_, i) => i);
  const find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  const vm = new Map(), key = i => Math.round(p[i] * 1e5) + ',' + Math.round(p[i+1] * 1e5) + ',' + Math.round(p[i+2] * 1e5);
  for (let t = 0; t < T; t++) {
    if (die.triOuter[t]) continue;
    for (let k = 0; k < 3; k++) {
      const kk = key(9 * t + 3 * k);
      if (vm.has(kk)) { const a = find(vm.get(kk)), b = find(t); if (a !== b) par[a] = b; } else vm.set(kk, t);
    }
  }
  const comps = new Map();
  for (let t = 0; t < T; t++) {
    if (die.triOuter[t]) continue;
    const r = find(t);
    if (!comps.has(r)) comps.set(r, { tris: [], c: new THREE.Vector3() });
    const C = comps.get(r); C.tris.push(t);
    C.c.x += p[9*t] + p[9*t+3] + p[9*t+6]; C.c.y += p[9*t+1] + p[9*t+4] + p[9*t+7]; C.c.z += p[9*t+2] + p[9*t+5] + p[9*t+8];
  }
  const list = [...comps.values()].map(C => {
    const pos = C.c.clone().divideScalar(3 * C.tris.length);         // centroid; r = reach of the part around it
    let r = 0;
    for (const t of C.tris) for (let k = 0; k < 9; k += 3)
      r = Math.max(r, Math.hypot(p[9*t+k] - pos.x, p[9*t+k+1] - pos.y, p[9*t+k+2] - pos.z));
    return { tris: C.tris, u: C.c.normalize(), pos, r };
  });
  die.symbolComps = list;
  return die.faces.map(f => {
    const top = f.n.clone().negate();
    const ang = list.map(C => Math.acos(Math.min(1, C.u.dot(top))));
    const a0 = Math.min(...ang);
    // everything within a window around the nearest part (the two dotted squares of the value)
    const out = [], parts = [];
    list.forEach((C, i) => { if (ang[i] <= a0 + SYMBOL_WINDOW) { out.push(...C.tris); parts.push(C); } });
    (die.topParts ||= []).push(parts);
    return out;
  });
}
const SYMBOL_WINDOW = 0.12;   // radians

export const lin = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };   // sRGB -> linear

// Everything gets the inner colour, except triangles lying in a convex-hull plane (outer colour).
export function paintDie(die, cfg) {
  if (die.paintAll) return die.paintAll(cfg);
  const c = die.geo.attributes.color.array, outer = lin(cfg.outer), inner = lin(cfg.inner);
  const fo = die.faceCol?.map(lin);                  // per-face colours (roulette dice), else one outer colour
  for (let t = 0; t < die.T; t++) {
    // per-face colours: only the flat face gets its colour; rounded edges and engravings take the inner colour
    const col = fo ? (die.flatTri[t] ? fo[die.triFace[t]] : inner) : die.triOuter[t] ? outer : inner;
    for (let k = 0; k < 3; k++) c.set(col, 9 * t + 3 * k);
  }
  die.geo.attributes.color.needsUpdate = true;
}
// highlight outcome k: blend each highlighted triangle from its own colour -> hl by s (s = 1 -> full)
export function paintFace(die, cfg, face, s) {
  if (die.paintOne) return die.paintOne(cfg, face, s);
  const c = die.geo.attributes.color.array, o = lin(cfg.outer), i = lin(cfg.inner), b = lin(cfg.hl);
  if (die.faceCol) { const f = lin(die.faceCol[face]); o.splice(0, 3, ...f); }
  const co = [0, 1, 2].map(j => o[j] + (b[j] - o[j]) * s), ci = [0, 1, 2].map(j => i[j] + (b[j] - i[j]) * s);
  for (const t of die.hlTris[face]) { const col = die.triOuter[t] ? co : ci; for (let k = 0; k < 3; k++) c.set(col, 9 * t + 3 * k); }
  die.geo.attributes.color.needsUpdate = true;
}

export function dieMaterial(map = null) {
  return new THREE.MeshStandardMaterial({ vertexColors: true, map, roughness: 0.45, metalness: 0.0, flatShading: true });
}

// The published site stores every STL gzipped (<name>.stl.gz; GitHub's file limit is 100 MB, d1000.stl is 132 MB)
// and unpacks it here; the local server (serve.js) hands out the plain .stl files.
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
async function fetchSTL(file) {
  if (!LOCAL) {
    const r = await fetch(encodeURI(file) + '.gz');
    if (r.ok) {
      const buf = await r.arrayBuffer(), b = new Uint8Array(buf, 0, 2);
      if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;          // already unpacked by the browser (Content-Encoding)
      return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
  }
  const r = await fetch(encodeURI(file)); if (!r.ok) throw new Error(file + ': ' + r.status);
  return await r.arrayBuffer();
}

// Load any catalogue die -> { die, object } ready to add to a scene.
export async function loadAnyDie(cfg) {
  if (cfg.type === 'globe') { const die = await loadGlobeDie(cfg); return { die, object: die.object }; }
  let die;
  if (cfg.type === 'glb') {
    // textured model: geometry analysed like an STL, the texture carries the symbols
    const gltf = await new GLTFLoader().loadAsync(encodeURI(cfg.file));
    gltf.scene.updateMatrixWorld(true);
    let src = null; gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
    const g = src.geometry.clone().applyMatrix4(src.matrixWorld).toNonIndexed();
    die = analyzeDie(Float32Array.from(g.attributes.position.array), { ...cfg, uv: g.attributes.uv?.array });
    die.map = src.material.map;
  } else {
    die = analyzeDie(parseSTL(await fetchSTL(cfg.file)), cfg);
  }
  if (cfg.colours) {                                   // per-face colours, matched to the faces by outward normal
    const lab = (await (await fetch(cfg.colours)).json()).faces;
    // the flat part of each face: triangles on its plane AND facing exactly its way (a gently rounded edge
    // stays within the plane tolerance for a while, but its normal turns away)
    const P = die.geo.attributes.position.array, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    die.flatTri = new Uint8Array(die.T);
    for (let t = 0; t < die.T; t++) {
      if (!die.triTop[t]) continue;
      A.fromArray(P, 9 * t); B.fromArray(P, 9 * t + 3); C.fromArray(P, 9 * t + 6);
      const nrm = B.sub(A).cross(C.sub(A)).normalize();
      die.flatTri[t] = nrm.dot(die.faces[die.triFace[t]].n) > 0.99999 ? 1 : 0;
    }
    die.faceCol = die.faces.map(f => lab.reduce((b, L) => (f.n.x * L.n[0] + f.n.y * L.n[1] + f.n.z * L.n[2] > b.d ? { d: f.n.x * L.n[0] + f.n.y * L.n[1] + f.n.z * L.n[2], c: L.c } : b), { d: -2, c: cfg.outer }).c);
  }
  paintDie(die, cfg);
  const mesh = new THREE.Mesh(die.geo, dieMaterial(die.map));
  mesh.castShadow = true; mesh.receiveShadow = true;
  return { die, object: mesh };
}

// height of the centre so that the lowest point touches the floor
export function lowest(die, q) {
  if (die.sphereR) return die.sphereR;
  const x = q.x, y = q.y, z = q.z, w = q.w;
  const m10 = 2 * (x * y + w * z), m11 = 1 - 2 * (x * x + z * z), m12 = 2 * (y * z - w * x);
  const hv = die.hv; let mn = Infinity;
  for (let i = 0; i < hv.length; i += 3) { const yy = m10 * hv[i] + m11 * hv[i+1] + m12 * hv[i+2]; if (yy < mn) mn = yy; }
  return -mn;
}
