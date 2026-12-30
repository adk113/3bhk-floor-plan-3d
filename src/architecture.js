/**
 * Builds any floor plan from FLOOR_PLANS (3BHK Unit 02 or Compact 2BHK Sample)
 * Organized into Stage 1–6 groups for the Step-by-Step Build Timeline:
 *   Stage 1: Structural shell, exterior plinth, raw sub-floor, shafts, walls
 *   Stage 2: Finish floors, baseboards, doors, windows, sliding glass doors, deck railings
 *   Stage 3: Woodwork (kitchen counters/cabinets, walk-in shelving, bathroom vanities)
 *   Stage 4: Built-in appliances & sanitaryware (stove, chimney, sink, WCs, basins, showers)
 *   Stage 6: Decor & lighting (area rug, sheer curtains, hanging clothes, chandelier, LEDs)
 */
import * as THREE from 'three';
import { FLOOR_PLANS, CEILING_HEIGHT, DECK_RAILING_H } from './layout_math.js?v=10';
import {
  getVitrifiedTileMaterial, getWoodFloorMaterial, getDeckTileMaterial,
  getBathTileMaterial, getKitchenTileMaterial, getGraniteMaterial,
  getWallPaintMaterial, getWoodLaminateMaterial, getWovenRugMaterial,
} from './textures.js?v=10';

function addBox(parent, w, h, d, x, y, z, mat, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

export function buildArchitecture(plan = FLOOR_PLANS['3bhk_unit02']) {
  const archGroup = new THREE.Group();
  archGroup.name = `Architecture_${plan.id}`;
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = `Ceiling_${plan.id}`;

  const stageGroups = {
    1: new THREE.Group(),
    2: new THREE.Group(),
    3: new THREE.Group(),
    4: new THREE.Group(),
    5: new THREE.Group(), // furniture lives outside archGroup, kept for symmetry
    6: new THREE.Group(),
  };
  Object.entries(stageGroups).forEach(([k, g]) => {
    g.name = `ArchStage_${k}`;
    archGroup.add(g);
  });

  const eveningLights = [];
  const emissiveFixtures = [];
  const slidingDoorPanels = [];

  const wallIntMat = getWallPaintMaterial('#f2eee6');
  const wallExtMat = getWallPaintMaterial('#dad4c9');
  const rawSlabMat = new THREE.MeshStandardMaterial({ color: '#8f9399', roughness: 0.96, metalness: 0.02 });
  const baseboardMat = getWoodLaminateMaterial('#cfc6b7', 0.55);
  const doorFrameMat = getWoodLaminateMaterial('#4f3726', 0.5);
  const doorLeafMat = getWoodLaminateMaterial('#7b5235', 0.48);
  const mainDoorMat = getWoodLaminateMaterial('#3d2516', 0.42);
  const aluMat = new THREE.MeshStandardMaterial({ color: '#272d36', roughness: 0.35, metalness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#dfe4ea', roughness: 0.16, metalness: 0.92 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#cde8f4', transparent: true, opacity: 0.28, roughness: 0.06, metalness: 0.1, transmission: 0.15, side: THREE.DoubleSide,
  });
  const curtainMat = new THREE.MeshStandardMaterial({
    color: '#faf7f2', transparent: true, opacity: 0.56, roughness: 0.92, side: THREE.DoubleSide,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.18, metalness: 0.05 });
  const cabinetWhite = getWoodLaminateMaterial('#ebe6dc', 0.45);
  const cabinetOak = getWoodLaminateMaterial('#9e7450', 0.55);
  const graniteMat = getGraniteMaterial();

  const b = plan.bounds;
  const cx = b.centerX;
  const cz = b.centerZ;
  const spanX = b.maxX - b.minX;
  const spanZ = b.maxZ - b.minZ;

  // ---- Stage 1: Horizon Base, Plinth, Raw Concrete Sub-floor, Shafts, Walls ----
  const basePad = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(48, spanX + 36), 0.2, Math.max(40, spanZ + 32)),
    new THREE.MeshStandardMaterial({ color: '#1b2432', roughness: 0.95, metalness: 0.05 })
  );
  basePad.position.set(cx, -0.36, cz);
  basePad.receiveShadow = true;
  stageGroups[1].add(basePad);

  // Lower plinth top face to y = -0.04 so it NEVER z-fights with finish room floors at y = 0.0
  addBox(stageGroups[1], spanX + 0.6, 0.22, spanZ + 0.6, cx, -0.15, cz, new THREE.MeshStandardMaterial({ color: '#333b46', roughness: 0.85 }), false, true);

  // Dedicated raw concrete sub-floor group (auto-hidden when finish floors activate in Stage >= 2)
  const rawSubFloorGroup = new THREE.Group();
  rawSubFloorGroup.name = 'RawSubFloor';
  for (const r of plan.rooms) {
    const rw = r.x2 - r.x1;
    const rd = r.z2 - r.z1;
    const raw = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), rawSlabMat);
    raw.rotation.x = -Math.PI / 2;
    raw.position.set((r.x1 + r.x2) / 2, r.openAir ? -0.032 : -0.018, (r.z1 + r.z2) / 2);
    raw.receiveShadow = true;
    raw.userData = { isFloor: true, roomId: r.id };
    rawSubFloorGroup.add(raw);
  }
  stageGroups[1].add(rawSubFloorGroup);

  // Scenic exterior gradient Sky Dome with soft distant greenery & skyline silhouettes
  const makeSkyTex = (topCol, midCol, botCol, treeCol, cityCol) => {
    const sc = document.createElement('canvas');
    sc.width = 512; sc.height = 256;
    const sctx = sc.getContext('2d');
    const g = sctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, topCol);
    g.addColorStop(0.46, midCol);
    g.addColorStop(0.62, botCol);
    g.addColorStop(1, '#323a45');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 512, 256);
    // Soft distant city skyline haze
    sctx.fillStyle = cityCol;
    for (let i = 0; i < 28; i++) {
      const bw = 12 + (i * 7) % 20;
      const bh = 18 + (i * 19) % 34;
      sctx.fillRect(i * 19, 152 - bh, bw, bh + 18);
    }
    // Soft distant green treetop band
    sctx.fillStyle = treeCol;
    for (let i = 0; i < 40; i++) {
      sctx.beginPath();
      sctx.arc(i * 14, 156, 12 + (i % 4) * 4, 0, Math.PI * 2);
      sctx.fill();
    }
    const t = new THREE.CanvasTexture(sc);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const daySkyTex = makeSkyTex('#4b86c6', '#a8d0f2', '#f7efe0', 'rgba(72, 118, 82, 0.55)', 'rgba(170, 188, 208, 0.45)');
  const eveSkyTex = makeSkyTex('#091326', '#16243d', '#33293e', 'rgba(20, 36, 28, 0.72)', 'rgba(38, 48, 70, 0.65)');
  const skyMat = new THREE.MeshBasicMaterial({ map: daySkyTex, side: THREE.BackSide, depthWrite: false, fog: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(62, 32, 18), skyMat);
  skyDome.position.set(cx, 0, cz);
  archGroup.add(skyDome);

  // Exterior Shafts
  const shaftMat = new THREE.MeshStandardMaterial({ color: '#272f3b', roughness: 0.9 });
  for (const s of plan.shafts || []) {
    const sw = s.x2 - s.x1;
    const sd = s.z2 - s.z1;
    const sx = (s.x1 + s.x2) / 2;
    const sz = (s.z1 + s.z2) / 2;
    addBox(stageGroups[1], sw, 0.35, sd, sx, 0.175, sz, shaftMat, true, true);
    const edge = 0.09;
    addBox(stageGroups[1], sw, CEILING_HEIGHT * 0.45, edge, sx, CEILING_HEIGHT * 0.225, s.z1 + edge / 2, wallExtMat, true, true);
    addBox(stageGroups[1], sw, CEILING_HEIGHT * 0.45, edge, sx, CEILING_HEIGHT * 0.225, s.z2 - edge / 2, wallExtMat, true, true);
  }

  // Entrance landing
  if (plan.entranceLanding) {
    const el = plan.entranceLanding;
    addBox(stageGroups[2], el.x2 - el.x1, 0.02, el.z2 - el.z1, (el.x1 + el.x2) / 2, -0.01, (el.z1 + el.z2) / 2, getKitchenTileMaterial(1, 1), false, true);
  }

  // ---- Stage 2: Finish Room Floors ----
  for (const r of plan.rooms) {
    const rw = r.x2 - r.x1;
    const rd = r.z2 - r.z1;
    let fMat;
    if (r.floor === 'vitrified') fMat = getVitrifiedTileMaterial(Math.max(1, rw / 1.8), Math.max(1, rd / 1.8));
    else if (r.floor === 'wood') fMat = getWoodFloorMaterial(Math.max(1, rw / 2.2), Math.max(1, rd / 2.2));
    else if (r.floor === 'deck_tile') fMat = getDeckTileMaterial(Math.max(1, rw / 1.5), Math.max(1, rd / 1.5));
    else if (r.floor === 'bath_tile') fMat = getBathTileMaterial(Math.max(1, rw / 1.2), Math.max(1, rd / 1.2));
    else fMat = getKitchenTileMaterial(Math.max(1, rw / 1.4), Math.max(1, rd / 1.4));

    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), fMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set((r.x1 + r.x2) / 2, r.openAir ? -0.02 : 0.0, (r.z1 + r.z2) / 2);
    floorMesh.receiveShadow = true;
    floorMesh.userData = { isFloor: true, roomId: r.id };
    stageGroups[2].add(floorMesh);
  }

  // ---- Segmented Walls (Stage 1) + Baseboards / Doors / Windows / Glass (Stage 2) + Curtains (Stage 6) ----
  const buildWallSegment = (wall, s1, s2, y1, y2) => {
    const len = s2 - s1;
    const h = y2 - y1;
    if (len < 0.01 || h < 0.01) return;
    const mat = wall.exterior ? wallExtMat : wallIntMat;
    if (wall.axis === 'x') {
      const t = wall.z2 - wall.z1;
      addBox(stageGroups[1], len, h, t, (s1 + s2) / 2, (y1 + y2) / 2, (wall.z1 + wall.z2) / 2, mat, true, true);
      if (y1 === 0) {
        addBox(stageGroups[2], len, 0.09, t + 0.014, (s1 + s2) / 2, 0.045, (wall.z1 + wall.z2) / 2, baseboardMat, false, true);
      }
    } else {
      // Micro-offset Z walls & baseboards to eliminate perpendicular corner z-fighting
      const t = wall.x2 - wall.x1;
      addBox(stageGroups[1], t, h - 0.003, len, (wall.x1 + wall.x2) / 2, (y1 + y2) / 2 - 0.0015, (s1 + s2) / 2, mat, true, true);
      if (y1 === 0) {
        addBox(stageGroups[2], t + 0.018, 0.086, len, (wall.x1 + wall.x2) / 2, 0.043, (s1 + s2) / 2, baseboardMat, false, true);
      }
    }
  };

  for (const wall of plan.walls) {
    const ops = [...(wall.openings || [])].sort((a, b2) => a.s1 - b2.s1);
    let cursor = wall.s1;
    for (const o of ops) {
      if (o.s1 > cursor) buildWallSegment(wall, cursor, o.s1, 0, CEILING_HEIGHT);
      if (o.y1 > 0) buildWallSegment(wall, o.s1, o.s2, 0, o.y1);
      if (o.y2 < CEILING_HEIGHT) buildWallSegment(wall, o.s1, o.s2, o.y2, CEILING_HEIGHT);

      const span = o.s2 - o.s1;
      const oh = o.y2 - o.y1;
      const smid = (o.s1 + o.s2) / 2;
      const thick = wall.axis === 'x' ? wall.z2 - wall.z1 : wall.x2 - wall.x1;
      const fixedMid = wall.axis === 'x' ? (wall.z1 + wall.z2) / 2 : (wall.x1 + wall.x2) / 2;

      if (o.type === 'window' || o.type === 'ventilator') {
        const g = new THREE.Group();
        if (wall.axis === 'x') g.position.set(smid, (o.y1 + o.y2) / 2, fixedMid);
        else { g.position.set(fixedMid, (o.y1 + o.y2) / 2, smid); g.rotation.y = Math.PI / 2; }
        addBox(g, span, 0.045, thick + 0.03, 0, oh / 2 - 0.022, 0, aluMat, true, false);
        addBox(g, span, 0.055, thick + 0.06, 0, -oh / 2 + 0.022, 0, aluMat, true, true);
        addBox(g, 0.045, oh, thick + 0.03, -span / 2 + 0.022, 0, 0, aluMat, true, false);
        addBox(g, 0.045, oh, thick + 0.03, span / 2 - 0.022, 0, 0, aluMat, true, false);
        if (span > 1.1) addBox(g, 0.03, oh - 0.06, 0.045, 0, 0, 0, aluMat, false, false);
        g.add(new THREE.Mesh(new THREE.PlaneGeometry(span - 0.08, oh - 0.08), glassMat));
        stageGroups[2].add(g);
      } else if (o.type === 'door') {
        const g = new THREE.Group();
        if (wall.axis === 'x') g.position.set(smid, 0, fixedMid);
        else { g.position.set(fixedMid, 0, smid); g.rotation.y = Math.PI / 2; }
        addBox(g, span + 0.06, 0.06, thick + 0.03, 0, oh - 0.02, 0, doorFrameMat, true, true);
        addBox(g, 0.05, oh, thick + 0.03, -span / 2 + 0.015, oh / 2, 0, doorFrameMat, true, true);
        addBox(g, 0.05, oh, thick + 0.03, span / 2 - 0.015, oh / 2, 0, doorFrameMat, true, true);

        const leafPivot = new THREE.Group();
        leafPivot.position.set(-span / 2 + 0.04, 0, 0);
        const leafW = span - 0.08;
        addBox(leafPivot, leafW, oh - 0.04, 0.042, leafW / 2, (oh - 0.04) / 2, 0, o.isMainDoor ? mainDoorMat : doorLeafMat, true, true);
        addBox(leafPivot, 0.12, 0.024, 0.09, leafW - 0.11, 1.0, 0, chromeMat, false, false);
        leafPivot.rotation.y = o.isMainDoor ? -Math.PI * 0.42 : Math.PI * 0.38;
        g.add(leafPivot);
        stageGroups[2].add(g);
      } else if (o.type === 'arch') {
        const g = new THREE.Group();
        if (wall.axis === 'x') g.position.set(smid, 0, fixedMid);
        else { g.position.set(fixedMid, 0, smid); g.rotation.y = Math.PI / 2; }
        addBox(g, span + 0.04, 0.05, thick + 0.03, 0, oh - 0.02, 0, doorFrameMat, false, true);
        addBox(g, 0.04, oh, thick + 0.03, -span / 2 + 0.015, oh / 2, 0, doorFrameMat, false, true);
        addBox(g, 0.04, oh, thick + 0.03, span / 2 - 0.015, oh / 2, 0, doorFrameMat, false, true);
        stageGroups[2].add(g);
      } else if (o.type === 'sliding_deck') {
        const g = new THREE.Group();
        g.position.set(smid, 0, fixedMid);
        addBox(g, span, 0.05, thick + 0.04, 0, 0.025, 0, aluMat, false, true);
        addBox(g, span, 0.07, thick + 0.04, 0, oh - 0.035, 0, aluMat, true, true);
        const panelW = span / 4;
        const positions = [-span / 2 + panelW * 0.5, -span / 2 + panelW * 0.85, span / 2 - panelW * 0.85, span / 2 - panelW * 0.5];
        const zOffs = [-0.03, 0.03, 0.03, -0.03];
        positions.forEach((px, idx) => {
          const pGrp = new THREE.Group();
          pGrp.position.set(px, oh / 2, zOffs[idx]);
          addBox(pGrp, panelW, 0.05, 0.04, 0, oh / 2 - 0.025, 0, aluMat, true, false);
          addBox(pGrp, panelW, 0.05, 0.04, 0, -oh / 2 + 0.025, 0, aluMat, true, false);
          addBox(pGrp, 0.05, oh, 0.04, -panelW / 2 + 0.025, 0, 0, aluMat, true, false);
          addBox(pGrp, 0.05, oh, 0.04, panelW / 2 - 0.025, 0, 0, aluMat, true, false);
          pGrp.add(new THREE.Mesh(new THREE.PlaneGeometry(panelW - 0.09, oh - 0.09), glassMat));
          g.add(pGrp);
          slidingDoorPanels.push(pGrp);
        });
        stageGroups[2].add(g);

        // Sheer floor-to-ceiling curtains in Stage 6 (Decor)
        const cGrp = new THREE.Group();
        cGrp.position.set(smid, 0, fixedMid);
        addBox(cGrp, span + 0.1, 0.025, 0.025, 0, CEILING_HEIGHT - 0.14, -0.22, aluMat, false, false);
        for (const side of [-1, 1]) {
          for (let f = 0; f < 5; f++) {
            const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, CEILING_HEIGHT - 0.2, 8), curtainMat);
            pleat.position.set(side * (span / 2 - 0.12 - f * 0.13), (CEILING_HEIGHT - 0.2) / 2, -0.22 + (f % 2) * 0.035);
            cGrp.add(pleat);
          }
        }
        stageGroups[6].add(cGrp);
      }

      cursor = Math.max(cursor, o.s2);
    }
    if (cursor < wall.s2) buildWallSegment(wall, cursor, wall.s2, 0, CEILING_HEIGHT);
  }

  // ---- Stage 2: Deck Glass Railings (3'6") ----
  if (plan.deckRail) {
    const dr = plan.deckRail;
    const southLen = dr.southX2 - dr.southX1;
    const southCx = (dr.southX1 + dr.southX2) / 2;
    addBox(stageGroups[2], southLen, 0.05, 0.07, southCx, DECK_RAILING_H, dr.southZ, aluMat, true, true);
    addBox(stageGroups[2], southLen, 0.12, 0.08, southCx, 0.04, dr.southZ, wallExtMat, true, true);
    const rg = new THREE.Mesh(new THREE.BoxGeometry(southLen - 0.08, DECK_RAILING_H - 0.14, 0.018), glassMat);
    rg.position.set(southCx, 0.1 + (DECK_RAILING_H - 0.14) / 2, dr.southZ);
    stageGroups[2].add(rg);
    const posts = Math.max(4, Math.round(southLen / 1.15));
    for (let i = 0; i <= posts; i++) {
      addBox(stageGroups[2], 0.045, DECK_RAILING_H, 0.055, dr.southX1 + 0.03 + (southLen - 0.06) * (i / posts), DECK_RAILING_H / 2, dr.southZ, aluMat, true, false);
    }
    const eastLen = dr.eastZ2 - dr.eastZ1;
    addBox(stageGroups[2], 0.07, 0.05, eastLen, dr.eastX, DECK_RAILING_H, (dr.eastZ1 + dr.eastZ2) / 2, aluMat, true, true);
    const eg = new THREE.Mesh(new THREE.BoxGeometry(0.018, DECK_RAILING_H - 0.14, eastLen - 0.08), glassMat);
    eg.position.set(dr.eastX, 0.1 + (DECK_RAILING_H - 0.14) / 2, (dr.eastZ1 + dr.eastZ2) / 2);
    stageGroups[2].add(eg);
  }

  // ---- Stage 3: Woodwork (Kitchen Counters, Upper Cabinets, Walk-In Shelving) ----
  for (const kc of plan.kitchenCounters || []) {
    const w = kc.x2 - kc.x1;
    const d = kc.z2 - kc.z1;
    addBox(stageGroups[3], w - 0.02, kc.h - 0.04, d - 0.02, (kc.x1 + kc.x2) / 2, (kc.h - 0.04) / 2, (kc.z1 + kc.z2) / 2, cabinetWhite, true, true);
    addBox(stageGroups[3], w + 0.01, 0.04, d + 0.01, (kc.x1 + kc.x2) / 2, kc.h - 0.02, (kc.z1 + kc.z2) / 2, graniteMat, true, true);
  }
  if (plan.kitchenSpecs) {
    const uc = plan.kitchenSpecs.upperCab;
    addBox(stageGroups[3], uc.w, uc.h, uc.d, uc.x, uc.y, uc.z, cabinetOak, true, true);

    // Stage 4: Stove, Chimney & Sink
    const st = plan.kitchenSpecs.stove;
    addBox(stageGroups[4], 0.50, 0.025, 0.72, st.x, 0.865, st.z, aluMat, false, true);
    for (const [bx, bz] of [[-0.12, -0.18], [0.12, -0.18], [-0.12, 0.18], [0.12, 0.18]]) {
      const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.022, 16), chromeMat);
      burner.position.set(st.x + bx, 0.885, st.z + bz);
      stageGroups[4].add(burner);
    }
    addBox(stageGroups[4], 0.48, 0.10, 0.78, st.x, 1.62, st.z, aluMat, true, false);
    addBox(stageGroups[4], 0.24, 0.85, 0.24, st.x + 0.1, 2.08, st.z, aluMat, true, false);

    const sk = plan.kitchenSpecs.sink;
    addBox(stageGroups[4], 0.44, 0.02, 0.56, sk.x, 0.855, sk.z, chromeMat, false, true);
    addBox(stageGroups[4], 0.03, 0.24, 0.03, sk.x - 0.18, 0.97, sk.z, chromeMat, false, false);
    addBox(stageGroups[4], 0.16, 0.025, 0.03, sk.x - 0.11, 1.09, sk.z, chromeMat, false, false);
  }

  // Walk-In Wardrobe (if plan has one)
  if (plan.walkIn) {
    const wi = plan.walkIn;
    addBox(stageGroups[3], 0.48, 2.15, (wi.z2 - wi.z1) - 0.08, wi.x2 - 0.26, 1.075, (wi.z1 + wi.z2) / 2, cabinetOak, true, true);
    addBox(stageGroups[3], (wi.x2 - wi.x1) - 0.55, 2.15, 0.46, wi.x1 + 0.53, 1.075, wi.z1 + 0.24, cabinetOak, true, true);
    // Hanging garments in Stage 6 (Decor)
    ['#c9a992', '#52687e', '#e5dfd5', '#8c5346', '#415548'].forEach((col, i) => {
      addBox(stageGroups[6], 0.34, 0.78, 0.08, wi.x2 - 0.34, 1.38, wi.z1 + 0.44 + i * 0.18, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }), false, false);
    });
  }

  // Bathrooms: Vanity woodwork (Stage 3), WC / Basin / Mirror / Shower glass (Stage 4)
  for (const t of plan.toilets || []) {
    const wc = new THREE.Group();
    wc.position.set(t.wc[0], 0, t.wc[1]);
    wc.rotation.y = t.wc[2];
    addBox(wc, 0.38, 0.40, 0.56, 0, 0.20, 0.08, ceramicMat, true, true);
    addBox(wc, 0.38, 0.42, 0.20, 0, 0.54, -0.22, ceramicMat, true, true);
    stageGroups[4].add(wc);

    const vanWood = new THREE.Group();
    vanWood.position.set(t.sink[0], 0, t.sink[1]);
    vanWood.rotation.y = t.sink[2];
    addBox(vanWood, 0.68, 0.26, 0.44, 0, 0.70, 0, cabinetOak, true, true);
    stageGroups[3].add(vanWood);

    const vanFix = new THREE.Group();
    vanFix.position.set(t.sink[0], 0, t.sink[1]);
    vanFix.rotation.y = t.sink[2];
    addBox(vanFix, 0.70, 0.04, 0.46, 0, 0.85, 0, ceramicMat, true, true);
    addBox(vanFix, 0.42, 0.08, 0.30, 0, 0.90, 0.02, ceramicMat, false, true);
    addBox(vanFix, 0.56, 0.72, 0.03, 0, 1.48, -0.20, new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.12, metalness: 0.85 }), false, false);
    const mirGlow = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7d', emissiveIntensity: 0.4 });
    emissiveFixtures.push(mirGlow);
    addBox(vanFix, 0.58, 0.74, 0.015, 0, 1.48, -0.22, mirGlow, false, false);
    stageGroups[4].add(vanFix);

    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.05, 0.92), glassMat);
    sh.position.set(t.shower[0], 1.025, t.shower[1]);
    stageGroups[4].add(sh);
    addBox(stageGroups[4], 0.03, 0.03, 0.92, t.shower[0], 2.05, t.shower[1], chromeMat, false, false);
  }

  // ---- Stage 6: Decorative Woven Area Rug (non-overlapping layers), Natural Plants, Wall Art & Floor Lamp ----
  if (plan.rug) {
    const r = plan.rug;
    addBox(stageGroups[6], r.w + 0.08, 0.006, r.d + 0.08, r.x, 0.004, r.z, new THREE.MeshStandardMaterial({ color: '#8f7d69', roughness: 0.96 }), false, true);
    addBox(stageGroups[6], r.w, 0.008, r.d, r.x, 0.011, r.z, getWovenRugMaterial(), false, true);
  }

  // Helper: Tall potted indoor fiddle-leaf fig / palm
  const addPottedPlant = (px, pz, scale = 1) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.14 * scale, 0.36 * scale, 16), new THREE.MeshStandardMaterial({ color: '#e5dfd5', roughness: 0.72 }));
    pot.position.y = 0.18 * scale;
    pot.castShadow = true;
    pot.receiveShadow = true;
    pg.add(pot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.02, 12), new THREE.MeshStandardMaterial({ color: '#3b2b1e', roughness: 0.98 }));
    soil.position.y = 0.36 * scale;
    pg.add(soil);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * scale, 0.032 * scale, 0.78 * scale, 8), new THREE.MeshStandardMaterial({ color: '#5b4029', roughness: 0.9 }));
    trunk.position.y = 0.72 * scale;
    trunk.castShadow = true;
    pg.add(trunk);
    const leafDark = new THREE.MeshStandardMaterial({ color: '#2f5d38', roughness: 0.78 });
    const leafMid = new THREE.MeshStandardMaterial({ color: '#457947', roughness: 0.78 });
    [[0, 1.18, 0, 0.24], [0.16, 1.04, 0.10, 0.19], [-0.17, 1.08, 0.08, 0.20], [0.10, 1.02, -0.15, 0.18], [-0.12, 0.96, -0.14, 0.17]]
      .forEach(([lx, ly, lz, lr], idx) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(lr * scale, 1), idx % 2 === 0 ? leafDark : leafMid);
        puff.position.set(lx * scale, ly * scale, lz * scale);
        puff.scale.set(1.05, 0.72, 1.0);
        puff.castShadow = true;
        pg.add(puff);
      });
    stageGroups[6].add(pg);
  };

  // Helper: Minimalist framed abstract wall art canvas
  const addWallArt = (ax, ay, az, rotY, w, h, accentHex = '#c89d47') => {
    const ag = new THREE.Group();
    ag.position.set(ax, ay, az);
    ag.rotation.y = rotY;
    addBox(ag, w + 0.06, h + 0.06, 0.03, 0, 0, 0, new THREE.MeshStandardMaterial({ color: '#4f3726', roughness: 0.5 }), false, true);
    const ac = document.createElement('canvas');
    ac.width = 256; ac.height = 192;
    const actx = ac.getContext('2d');
    actx.fillStyle = '#f2ede4'; actx.fillRect(0, 0, 256, 192);
    actx.fillStyle = '#3f5d78'; actx.beginPath(); actx.arc(92, 108, 52, 0, Math.PI * 2); actx.fill();
    actx.fillStyle = accentHex; actx.beginPath(); actx.arc(165, 86, 44, 0, Math.PI * 2); actx.fill();
    actx.fillStyle = '#6d8471'; actx.fillRect(42, 134, 172, 22);
    const atex = new THREE.CanvasTexture(ac);
    atex.colorSpace = THREE.SRGBColorSpace;
    const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: atex, roughness: 0.85 }));
    canvasMesh.position.z = 0.017;
    ag.add(canvasMesh);
    stageGroups[6].add(ag);
  };

  // Stage natural greenery, art & floor lamp in 3BHK / 2BHK
  if (plan.id === '3bhk_unit02') {
    addPottedPlant(10.52, 3.66, 1.05);  // Living / Deck corner fiddle-leaf fig
    addPottedPlant(8.02, -0.35, 0.85);   // Foyer welcome plant
    addPottedPlant(16.12, -2.42, 0.92);  // Master Suite corner plant
    addPottedPlant(4.06, 3.65, 0.85);    // Dining / Deck corner plant
    addWallArt(3.77, 1.62, 2.35, Math.PI / 2, 0.92, 0.68, '#c89d47'); // Dining art
    addWallArt(8.32, 1.58, -0.95, -Math.PI / 2, 0.72, 0.56, '#b67879'); // Foyer art
    addWallArt(16.52, 1.55, -0.82, -Math.PI / 2, 1.15, 0.72, '#3f5d78'); // Master headboard art

    // Warm brass arched floor lamp beside lounge
    const fl = new THREE.Group();
    fl.position.set(10.42, 0, 1.38);
    const flBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.04, 18), new THREE.MeshStandardMaterial({ color: '#d4a657', roughness: 0.28, metalness: 0.85 }));
    flBase.position.y = 0.02;
    fl.add(flBase);
    const flPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 1.62, 10), new THREE.MeshStandardMaterial({ color: '#d4a657', roughness: 0.28, metalness: 0.85 }));
    flPole.position.y = 0.83;
    fl.add(flPole);
    const flShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.26, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#fff5e1', emissive: '#ffbe66', emissiveIntensity: 0.45, side: THREE.DoubleSide, roughness: 0.85 }));
    flShade.position.set(0, 1.62, 0);
    fl.add(flShade);
    emissiveFixtures.push(flShade.material);
    stageGroups[6].add(fl);
  } else {
    addPottedPlant(5.12, 3.35, 0.95);
    addPottedPlant(10.12, -1.15, 0.85);
    addWallArt(0.04, 1.58, 1.45, Math.PI / 2, 0.88, 0.64, '#c89d47');
  }

  // ---- Removable Ceiling Group (Hidden in Dollhouse & 2D Plan; Shown in FPS & Video) ----
  const ceilMat = new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.95, side: THREE.DoubleSide });
  for (const r of plan.rooms) {
    if (r.openAir) continue;
    const cMesh = new THREE.Mesh(new THREE.PlaneGeometry(r.x2 - r.x1, r.z2 - r.z1), ceilMat);
    cMesh.rotation.x = Math.PI / 2;
    cMesh.position.set((r.x1 + r.x2) / 2, CEILING_HEIGHT, (r.z1 + r.z2) / 2);
    cMesh.receiveShadow = true;
    ceilingGroup.add(cMesh);
  }

  if (plan.diningLight) {
    const [dx, dz] = plan.diningLight;
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a657', roughness: 0.28, metalness: 0.85 });
    const pendantGlow = new THREE.MeshStandardMaterial({ color: '#fff8e7', emissive: '#ffcf86', emissiveIntensity: 0.6 });
    emissiveFixtures.push(pendantGlow);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.82, 8), brassMat);
    rod.position.set(dx, CEILING_HEIGHT - 0.41, dz);
    ceilingGroup.add(rod);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 12), brassMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(dx, CEILING_HEIGHT - 0.82, dz);
    ceilingGroup.add(bar);
    for (const ox of [-0.48, 0, 0.48]) {
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), pendantGlow);
      globe.position.set(dx + ox, CEILING_HEIGHT - 0.90, dz);
      ceilingGroup.add(globe);
    }
  }

  const discMat = new THREE.MeshStandardMaterial({ color: '#fff8eb', emissive: '#ffcf80', emissiveIntensity: 0.35 });
  emissiveFixtures.push(discMat);
  for (const lp of plan.eveningLightPoints || []) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16), discMat);
    disc.position.set(lp.pos[0], CEILING_HEIGHT - 0.015, lp.pos[2]);
    ceilingGroup.add(disc);
    const pt = new THREE.PointLight('#ffcf91', 0, lp.dist, 1.4);
    pt.position.set(lp.pos[0], lp.pos[1] - 0.35, lp.pos[2]);
    pt.userData = { targetIntensity: lp.int };
    eveningLights.push(pt);
    stageGroups[6].add(pt);
  }

  ceilingGroup.visible = false;

  return {
    archGroup,
    ceilingGroup,
    stageGroups,
    rawSubFloorGroup,
    skyMat,
    daySkyTex,
    eveSkyTex,
    eveningLights,
    emissiveFixtures,
    slidingDoorPanels,
  };
}
