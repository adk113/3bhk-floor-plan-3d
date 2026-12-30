/**
 * Procedural PBR CanvasTexture Generators (cached singletons)
 * Provides realistic diffuse/albedo + roughness maps with zero external image deps.
 */
import * as THREE from 'three';

const cache = new Map();

function makeCanvas(w = 512, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isSRGB = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getVitrifiedTileMaterial(repeatX = 4, repeatY = 3) {
  const key = `vitrified_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rc = makeCanvas(512, 512);
  const rctx = rc.getContext('2d');
  const rand = seededRand(101);

  ctx.fillStyle = '#ece9e1';
  ctx.fillRect(0, 0, 512, 512);
  rctx.fillStyle = '#2c2c2c';
  rctx.fillRect(0, 0, 512, 512);

  // Subtle 2×2 marble tiles per repeat
  const tiles = 2;
  const ts = 512 / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const shade = 232 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 9})`;
      ctx.fillRect(tx * ts + 2, ty * ts + 2, ts - 4, ts - 4);

      // Soft marble veining
      for (let v = 0; v < 4; v++) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(tx * ts + 2, ty * ts + 2, ts - 4, ts - 4);
        ctx.clip();
        ctx.strokeStyle = `rgba(175, 168, 155, ${0.14 + rand() * 0.16})`;
        ctx.lineWidth = 1 + rand() * 2.4;
        ctx.beginPath();
        let px = tx * ts + rand() * ts;
        let py = ty * ts;
        ctx.moveTo(px, py);
        for (let step = 0; step < 7; step++) {
          px += (rand() - 0.5) * 60;
          py += ts / 6;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Fine grout lines
  ctx.strokeStyle = '#cbc5b8';
  ctx.lineWidth = 3;
  rctx.strokeStyle = '#d0d0d0';
  rctx.lineWidth = 4;
  for (let i = 0; i <= tiles; i++) {
    const p = i * ts;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
    rctx.beginPath(); rctx.moveTo(p, 0); rctx.lineTo(p, 512); rctx.stroke();
    rctx.beginPath(); rctx.moveTo(0, p); rctx.lineTo(512, p); rctx.stroke();
  }

  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, repeatX, repeatY, true),
    roughnessMap: finalizeTexture(rc, repeatX, repeatY, false),
    roughness: 0.24,
    metalness: 0.08,
  });
  cache.set(key, mat);
  return mat;
}

export function getWoodFloorMaterial(repeatX = 3, repeatY = 3, tint = '#b9895b') {
  const key = `wood_${repeatX}_${repeatY}_${tint}`;
  if (cache.has(key)) return cache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rc = makeCanvas(512, 512);
  const rctx = rc.getContext('2d');
  const rand = seededRand(202);

  const base = new THREE.Color(tint);
  const rows = 8;
  const rowH = 512 / rows;

  rctx.fillStyle = '#757575';
  rctx.fillRect(0, 0, 512, 512);

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 128 + (r % 3) * 40;
    const cols = 3;
    for (let col = -1; col <= cols; col++) {
      const px = col * 200 + offset;
      const tone = 0.88 + rand() * 0.24;
      const cr = Math.min(255, Math.floor(base.r * 255 * tone));
      const cg = Math.min(255, Math.floor(base.g * 255 * tone));
      const cb = Math.min(255, Math.floor(base.b * 255 * tone));
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(px, r * rowH + 1, 198, rowH - 2);

      // Subtle wood grain streaks
      for (let g = 0; g < 16; g++) {
        ctx.strokeStyle = rand() > 0.5 ? `rgba(70, 42, 18, ${0.06 + rand() * 0.1})` : `rgba(255, 225, 185, ${0.05 + rand() * 0.08})`;
        ctx.lineWidth = 1;
        const gy = r * rowH + 3 + rand() * (rowH - 6);
        ctx.beginPath();
        ctx.moveTo(px, gy);
        ctx.lineTo(px + 198, gy + (rand() - 0.5) * 4);
        ctx.stroke();
      }

      // Plank seams
      ctx.fillStyle = 'rgba(58, 38, 22, 0.55)';
      ctx.fillRect(px + 198, r * rowH, 2, rowH);
      rctx.fillStyle = '#c8c8c8';
      rctx.fillRect(px + 198, r * rowH, 2, rowH);
    }
    ctx.fillStyle = 'rgba(58, 38, 22, 0.5)';
    ctx.fillRect(0, r * rowH, 512, 1.5);
  }

  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, repeatX, repeatY, true),
    roughnessMap: finalizeTexture(rc, repeatX, repeatY, false),
    roughness: 0.48,
    metalness: 0.04,
  });
  cache.set(key, mat);
  return mat;
}

export function getDeckTileMaterial(repeatX = 5, repeatY = 1) {
  const key = `deck_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rand = seededRand(303);

  ctx.fillStyle = '#9c8c78';
  ctx.fillRect(0, 0, 512, 512);

  const count = 4;
  const s = 512 / count;
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      const d = Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${156 + d}, ${140 + d}, ${122 + d})`;
      ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = `rgba(90,78,66,${rand() * 0.14})`;
        ctx.fillRect(x * s + 4 + rand() * (s - 10), y * s + 4 + rand() * (s - 10), 4, 2);
      }
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, repeatX, repeatY, true),
    roughness: 0.85,
    metalness: 0.02,
  });
  cache.set(key, mat);
  return mat;
}

export function getBathTileMaterial(repeatX = 2, repeatY = 2) {
  const key = `bath_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(404);
  ctx.fillStyle = '#cfd6db';
  ctx.fillRect(0, 0, 256, 256);

  const n = 4;
  const s = 256 / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = 205 + Math.floor(rand() * 16);
      ctx.fillStyle = `rgb(${v - 4}, ${v}, ${v + 4})`;
      ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
    }
  }
  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, repeatX, repeatY, true),
    roughness: 0.55,
    metalness: 0.05,
  });
  cache.set(key, mat);
  return mat;
}

export function getKitchenTileMaterial(repeatX = 3, repeatY = 2) {
  const key = `ktile_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(505);
  ctx.fillStyle = '#d8d3c8';
  ctx.fillRect(0, 0, 256, 256);

  const n = 2;
  const s = 256 / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = 212 + Math.floor(rand() * 12);
      ctx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 11})`;
      ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
    }
  }
  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, repeatX, repeatY, true),
    roughness: 0.45,
    metalness: 0.04,
  });
  cache.set(key, mat);
  return mat;
}

export function getGraniteMaterial() {
  const key = 'granite';
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(606);
  ctx.fillStyle = '#3b3733';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const shade = rand();
    ctx.fillStyle = shade > 0.7 ? 'rgba(220,210,195,0.45)' : shade > 0.4 ? 'rgba(130,118,104,0.45)' : 'rgba(28,25,22,0.55)';
    ctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 2.5, 1 + rand() * 2.5);
  }
  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, 2, 1, true),
    roughness: 0.28,
    metalness: 0.12,
  });
  cache.set(key, mat);
  return mat;
}

export function getContactShadowMaterial() {
  const key = 'contact_shadow';
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(15, 18, 22, 0.34)');
  g.addColorStop(0.55, 'rgba(15, 18, 22, 0.14)');
  g.addColorStop(1, 'rgba(15, 18, 22, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  cache.set(key, mat);
  return mat;
}

export function getWovenRugMaterial() {
  const key = 'woven_rug';
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(909);
  ctx.fillStyle = '#e5dfd5';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle geometric Scandinavian woven motif
  ctx.strokeStyle = 'rgba(138, 120, 98, 0.25)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 256; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 32, 32); ctx.lineTo(i, 64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i, 128); ctx.lineTo(i + 32, 160); ctx.lineTo(i, 192); ctx.stroke();
  }
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,242,0.22)' : 'rgba(130,115,96,0.16)';
    ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 4, 1);
  }
  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, 2, 2, true),
    roughness: 0.96,
    metalness: 0.0,
  });
  cache.set(key, mat);
  return mat;
}

export function getWallPaintMaterial(color = '#f2eee6') {
  const key = `wall_${color}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(707);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const a = rand() * 0.03;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(120,110,95,${a})`;
    ctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, 2, 1, true),
    roughness: 0.9,
    metalness: 0.0,
  });
  cache.set(key, mat);
  return mat;
}

export function getFabricMaterial(color = '#7c8a96', roughness = 0.92) {
  const key = `fab_${color}_${roughness}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 128; i += 4) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.07)';
  for (let i = 2; i < 128; i += 4) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
  }
  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, 3, 3, true),
    roughness,
    metalness: 0.0,
  });
  cache.set(key, mat);
  return mat;
}

export function getWoodLaminateMaterial(color = '#8a6240', roughness = 0.55) {
  const key = `lam_${color}_${roughness}`;
  if (cache.has(key)) return cache.get(key);
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(808);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(30,15,5,0.09)' : 'rgba(255,235,210,0.08)';
    ctx.lineWidth = 1 + rand() * 1.5;
    const y = rand() * 256;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + (rand() - 0.5) * 10, 170, y + (rand() - 0.5) * 10, 256, y);
    ctx.stroke();
  }
  const mat = new THREE.MeshStandardMaterial({
    map: finalizeTexture(c, 1, 1, true),
    roughness,
    metalness: 0.03,
  });
  cache.set(key, mat);
  return mat;
}
