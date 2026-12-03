// "Equal Earth" spherical die: 195 equal-area cells with flags (data from github.com/thomas-shapiro/equal-earth).
// Returns a die-like object the roller and gallery understand (faces = cells, rolls as a true sphere).
import * as THREE from 'three';

const SUBDIV = 8, LIFT = 0.035;

function buildCells(cells, texIndex, key = 'inner', radius = 1) {
  const pos = [], uv = [], cellAttr = [], index = [];
  const v3 = new THREE.Vector3();
  cells.forEach((cl, ci) => {
    if (texIndex >= 0 && cl.tex !== texIndex) return;
    const c = new THREE.Vector3(...cl.c), e = new THREE.Vector3(...cl.e), n = new THREE.Vector3(...cl.n);
    const [u0, v0, sz] = cl.tile, s = cl.s, poly = cl[key], k = poly.length;
    for (let j = 0; j < k; j++) {
      const A = poly[j], B = poly[(j + 1) % k];
      const base = pos.length / 3, id = {};
      let m = 0;
      for (let a = 0; a <= SUBDIV; a++) for (let b = 0; b <= SUBDIV - a; b++) {
        const pu = (a * A[0] + b * B[0]) / SUBDIV, pw = (a * A[1] + b * B[1]) / SUBDIV;
        v3.copy(c).addScaledVector(e, pu).addScaledVector(n, pw).normalize().multiplyScalar(radius);
        pos.push(v3.x, v3.y, v3.z);
        uv.push(u0 + (0.5 + pu / (2 * s)) * sz, v0 + (0.5 + pw / (2 * s)) * sz);
        cellAttr.push(ci);
        id[a + ',' + b] = base + m++;
      }
      for (let a = 0; a < SUBDIV; a++) for (let b = 0; b < SUBDIV - a; b++) {
        index.push(id[a + ',' + b], id[(a + 1) + ',' + b], id[a + ',' + (b + 1)]);
        if (a + b + 2 <= SUBDIV) index.push(id[(a + 1) + ',' + b], id[(a + 1) + ',' + (b + 1)], id[a + ',' + (b + 1)]);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('cell', new THREE.Float32BufferAttribute(cellAttr, 1));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

export async function loadGlobeDie(cfg) {
  const data = await (await fetch(encodeURI(cfg.file))).json();
  const cells = data.cells;
  const hlCell = { value: -1 }, hlAmt = { value: 0 };
  const makeMaterial = tex => {
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0 });
    m.onBeforeCompile = shader => {
      shader.uniforms.uHl = hlCell; shader.uniforms.uAmt = hlAmt;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float cell;\nuniform float uHl;\nuniform float uAmt;\nvarying float vHi;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvHi = (1.0 - step(0.5, abs(cell - uHl))) * uAmt;\ntransformed *= 1.0 + ${LIFT.toFixed(4)} * vHi;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vHi;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.25 + vec3(0.12, 0.10, 0.0), vHi);');
    };
    return m;
  };
  const loader = new THREE.TextureLoader();
  const textures = await Promise.all(data.atlases.map(src => loader.loadAsync(cfg.root + src)));
  const group = new THREE.Group();
  // white ground sphere: the gaps between flags show it as borders
  group.add(new THREE.Mesh(new THREE.SphereGeometry(0.997, 160, 120), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })));
  textures.forEach((tex, ti) => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    group.add(new THREE.Mesh(buildCells(cells, ti), makeMaterial(tex)));
  });
  group.add(new THREE.Mesh(buildCells(cells, -1, 'rim', 0.9993), new THREE.MeshStandardMaterial({ color: 0xa9b2bf, roughness: 0.9 })));
  group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const faces = cells.map(cl => { const n = new THREE.Vector3(...cl.c).normalize(); return { n, d: 1, c: n.clone(), a: 1, name: cl.name, iso: cl.iso }; });
  return {
    object: group, faces, sphereR: 1, rollR: 1, T: 0,
    anti: faces.map(() => false),
    paintAll() { hlCell.value = -1; hlAmt.value = 0; },
    paintOne(_cfg, k, s) { hlCell.value = k; hlAmt.value = s; },
  };
}
