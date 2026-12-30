/**
 * True-to-Scale Furniture Factory & Interactive Convertible Animation Rigs
 * Supports:
 * - All 3BHK & 2BHK furniture pieces + new sample items (dishwasher, hydraulic_queen_bed,
 *   l_study_desk, l_sectional_sofa, deck_swing_chair, deck_bar_counter, kids_play_corner)
 * - Live custom dimension overrides (customW, customD, customH) via inner contentGroup scaling
 * - Live color/material swatch tinting (colorHex) without recreating geometry
 * - Stage 1–6 build metadata (userData.buildStage)
 */
import * as THREE from 'three';
import { getCatalogItem, cm } from './layout_math.js?v=10';
import { getFabricMaterial, getWoodLaminateMaterial, getContactShadowMaterial } from './textures.js?v=10';

function box(parent, w, h, d, x, y, z, mat, cast = true, receive = true, tintable = false) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  if (tintable) m.userData.tintable = true;
  parent.add(m);
  return m;
}

function makeFloorGuide(w, d, zCenter, color = 0x38bdf8) {
  const grp = new THREE.Group();
  grp.position.set(0, 0.018, zCenter);
  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
  );
  fill.rotation.x = -Math.PI / 2;
  grp.add(fill);

  const line = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, d)),
    new THREE.LineDashedMaterial({ color, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.9 })
  );
  line.rotation.x = -Math.PI / 2;
  line.computeLineDistances();
  grp.add(line);
  return grp;
}

export function applyItemColor(mesh, hex) {
  if (!mesh) return;
  mesh.traverse((child) => {
    if (!child.isMesh || !child.userData?.tintable) return;
    if (hex) {
      if (!child.userData.origMat) child.userData.origMat = child.material;
      child.material = child.userData.origMat.clone();
      child.material.map = null;
      child.material.color.set(hex);
      child.material.needsUpdate = true;
    } else if (child.userData.origMat) {
      child.material = child.userData.origMat;
      child.material.needsUpdate = true;
    }
  });
}

export function applyItemScale(mesh, itemState) {
  if (!mesh || !mesh.userData?.contentGroup) return;
  const spec = getCatalogItem(itemState.type);
  if (!spec) return;
  const sx = itemState.customW ? itemState.customW / spec.w : 1;
  const sy = itemState.customH ? itemState.customH / spec.h : 1;
  const sz = itemState.customD ? itemState.customD / spec.d : 1;
  mesh.userData.contentGroup.scale.set(sx, sy, sz);
}

export function createFurnitureMesh(itemState) {
  const spec = getCatalogItem(itemState.type);
  const root = new THREE.Group();
  const content = new THREE.Group();
  root.add(content);
  root.name = `furn_${itemState.id}`;
  root.userData = {
    furnitureId: itemState.id,
    furnitureType: itemState.type,
    buildStage: itemState.buildStage || spec?.buildStage || 5,
    isFurnitureRoot: true,
    contentGroup: content,
    guideMeshes: [],
    applyAnim: null,
  };

  // Shared materials
  const oak = getWoodLaminateMaterial('#a8794d', 0.52);
  const walnut = getWoodLaminateMaterial('#5b3b28', 0.48);
  const birch = getWoodLaminateMaterial('#d8c4a4', 0.55);
  const whiteCab = getWoodLaminateMaterial('#eeeae2', 0.45);
  const slateMetal = new THREE.MeshStandardMaterial({ color: '#2b3340', roughness: 0.35, metalness: 0.78 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#dde3e8', roughness: 0.18, metalness: 0.9 });
  const brass = new THREE.MeshStandardMaterial({ color: '#d4a657', roughness: 0.3, metalness: 0.85 });
  const linenCream = getFabricMaterial('#ebe4d6', 0.92);
  const sofaBeige = getFabricMaterial('#b8ac99', 0.93);
  const sofaSlate = getFabricMaterial('#556575', 0.92);
  const accentBlue = getFabricMaterial('#3f5d78', 0.9);
  const accentSage = getFabricMaterial('#6d8471', 0.9);
  const accentRose = getFabricMaterial('#b67879', 0.9);
  const accentMustard = getFabricMaterial('#c89d47', 0.9);
  const cushionCream = getFabricMaterial('#f4efe6', 0.95);
  const tvScreen = new THREE.MeshStandardMaterial({ color: '#0d1117', roughness: 0.14, metalness: 0.5 });

  switch (itemState.type) {
    case 'dining_table': {
      const { w, d, h } = spec;
      box(content, w, 0.045, d, 0, h - 0.0225, 0, oak, true, true, true);
      box(content, w - 0.18, 0.06, d - 0.18, 0, h - 0.075, 0, walnut);
      [[-w / 2 + 0.12, -d / 2 + 0.12], [w / 2 - 0.12, -d / 2 + 0.12], [-w / 2 + 0.12, d / 2 - 0.12], [w / 2 - 0.12, d / 2 - 0.12]]
        .forEach(([lx, lz]) => box(content, 0.07, h - 0.05, 0.07, lx, (h - 0.05) / 2, lz, walnut));
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.07, 18), whiteCab);
      bowl.position.set(0, h + 0.035, 0);
      content.add(bowl);
      break;
    }

    case 'dining_chair': {
      const { w, d, h } = spec;
      const seatY = 0.45;
      box(content, w, 0.055, d, 0, seatY, 0, sofaBeige, true, true, true);
      box(content, w, h - seatY, 0.05, 0, seatY + (h - seatY) / 2, -d / 2 + 0.025, sofaBeige, true, true, true);
      [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]
        .forEach(([lx, lz]) => box(content, 0.04, seatY - 0.02, 0.04, lx, (seatY - 0.02) / 2, lz, oak));
      break;
    }

    case 'l_sectional_sofa': {
      const { w, d, h } = spec;
      const seatD = 0.90;
      const backZ = -d / 2;
      // Main sofa run
      box(content, w, 0.30, seatD, 0, 0.22, backZ + seatD / 2, sofaSlate, true, true, true);
      box(content, w, h - 0.30, 0.18, 0, 0.30 + (h - 0.30) / 2, backZ + 0.09, sofaSlate, true, true, true);
      box(content, 0.16, 0.62, seatD, -w / 2 + 0.08, 0.31, backZ + seatD / 2, sofaSlate, true, true, true);
      // Right-hand chaise lounge extension to 165 cm depth
      const chaiseW = 0.92;
      const chaiseLen = d - seatD;
      box(content, chaiseW, 0.30, chaiseLen + 0.04, w / 2 - chaiseW / 2, 0.22, backZ + seatD + chaiseLen / 2 - 0.02, sofaSlate, true, true, true);
      box(content, 0.16, 0.62, d, w / 2 - 0.08, 0.31, 0, sofaSlate, true, true, true);
      // Accent pillows
      box(content, 0.42, 0.34, 0.12, -w / 2 + 0.42, 0.56, backZ + 0.28, accentMustard);
      box(content, 0.42, 0.34, 0.12, 0.10, 0.56, backZ + 0.28, cushionCream);
      box(content, 0.42, 0.34, 0.12, w / 2 - 0.42, 0.56, backZ + 0.28, accentSage);
      break;
    }

    case 'sofa_3seater':
    case 'sofa_cum_bed': {
      const isLiving = itemState.type === 'sofa_3seater';
      const { w, d, h, openD, clearanceFront } = spec;
      const fab = isLiving ? sofaBeige : sofaSlate;
      const accent = isLiving ? accentMustard : accentSage;
      const backZ = -d / 2;

      box(content, 0.16, 0.62, d, -w / 2 + 0.08, 0.31, 0, fab, true, true, true);
      box(content, 0.16, 0.62, d, w / 2 - 0.08, 0.31, 0, fab, true, true, true);
      box(content, w - 0.32, 0.24, d - 0.18, 0, 0.12, -0.02, birch);
      box(content, w - 0.44, 0.04, d - 0.30, 0, 0.23, -0.02, walnut, false, true);

      const backPivot = new THREE.Group();
      backPivot.position.set(0, 0.28, backZ + 0.18);
      box(backPivot, w - 0.32, h - 0.30, 0.18, 0, (h - 0.30) / 2, -0.06, fab, true, true, true);
      content.add(backPivot);

      const seatDeck = new THREE.Group();
      const seatD = d - 0.22;
      box(seatDeck, w - 0.32, 0.18, seatD, 0, 0.17, 0.04, birch);
      box(seatDeck, w - 0.34, 0.15, seatD + 0.02, 0, 0.34, 0.04, fab, true, true, true);
      const extraPad = box(seatDeck, w - 0.34, 0.13, openD - d + 0.02, 0, 0.33, -(openD - d) / 2 - seatD / 2 + 0.06, linenCream);
      content.add(seatDeck);

      const p1 = box(content, 0.38, 0.32, 0.11, -w / 2 + 0.42, 0.56, backZ + 0.28, accent);
      const p2 = box(content, 0.38, 0.32, 0.11, w / 2 - 0.42, 0.56, backZ + 0.28, isLiving ? accentBlue : accentMustard);
      p1.rotation.z = 0.12;
      p2.rotation.z = -0.12;

      const bedGuide = makeFloorGuide(w, openD, backZ + openD / 2, 0xf59e0b);
      const clearGuide = makeFloorGuide(w, clearanceFront, backZ + openD + clearanceFront / 2, 0x38bdf8);
      content.add(bedGuide, clearGuide);
      root.userData.guideMeshes.push(bedGuide, clearGuide);

      const pullDist = openD - d;
      root.userData.applyAnim = (t) => {
        seatDeck.position.z = pullDist * t;
        backPivot.rotation.x = -Math.PI * 0.48 * t;
        extraPad.visible = t > 0.08;
        extraPad.scale.z = Math.max(0.05, t);
        p1.position.z = backZ + 0.28 - 0.12 * t;
        p2.position.z = backZ + 0.28 - 0.12 * t;
        p1.position.y = 0.56 - 0.10 * t;
        p2.position.y = 0.56 - 0.10 * t;
      };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    case 'lounge_chair': {
      const { w, d, h } = spec;
      box(content, w, 0.22, d, 0, 0.32, 0, accentBlue, true, true, true);
      box(content, w, h - 0.35, 0.16, 0, 0.35 + (h - 0.35) / 2, -d / 2 + 0.08, accentBlue, true, true, true);
      box(content, 0.12, 0.26, d - 0.08, -w / 2 + 0.06, 0.52, 0.02, accentBlue, true, true, true);
      box(content, 0.12, 0.26, d - 0.08, w / 2 - 0.06, 0.52, 0.02, accentBlue, true, true, true);
      [[-w / 2 + 0.1, -d / 2 + 0.1], [w / 2 - 0.1, -d / 2 + 0.1], [-w / 2 + 0.1, d / 2 - 0.1], [w / 2 - 0.1, d / 2 - 0.1]]
        .forEach(([lx, lz]) => box(content, 0.045, 0.22, 0.045, lx, 0.11, lz, oak));
      break;
    }

    case 'coffee_table': {
      const { w, d, h } = spec;
      box(content, w, 0.04, d, 0, h - 0.02, 0, whiteCab, true, true, true);
      box(content, w - 0.16, 0.025, d - 0.16, 0, 0.16, 0, walnut);
      [[-w / 2 + 0.08, -d / 2 + 0.08], [w / 2 - 0.08, -d / 2 + 0.08], [-w / 2 + 0.08, d / 2 - 0.08], [w / 2 - 0.08, d / 2 - 0.08]]
        .forEach(([lx, lz]) => box(content, 0.035, h - 0.03, 0.035, lx, (h - 0.03) / 2, lz, brass));
      box(content, 0.26, 0.03, 0.19, -0.18, h + 0.015, 0.04, accentBlue);
      box(content, 0.22, 0.025, 0.16, -0.18, h + 0.042, 0.04, accentMustard);
      break;
    }

    case 'lift_coffee_table': {
      const { w, d, h } = spec;
      // Outer walnut storage box base on slim brass legs
      box(content, w, 0.03, d, 0, 0.14, 0, walnut);
      box(content, 0.03, 0.24, d, -w / 2 + 0.015, 0.27, 0, walnut, true, true, true);
      box(content, 0.03, 0.24, d, w / 2 - 0.015, 0.27, 0, walnut, true, true, true);
      box(content, w, 0.24, 0.03, 0, 0.27, -d / 2 + 0.015, walnut, true, true, true);
      box(content, w, 0.24, 0.03, 0, 0.27, d / 2 - 0.015, walnut, true, true, true);
      // Internal storage divider + stowed books/remotes
      box(content, 0.025, 0.20, d - 0.08, 0, 0.25, 0, birch);
      box(content, 0.28, 0.10, 0.22, -0.26, 0.21, 0, accentBlue);
      box(content, 0.24, 0.08, 0.18, 0.26, 0.20, 0.04, accentMustard);
      // 4 slim brass legs
      [[-w / 2 + 0.07, -d / 2 + 0.07], [w / 2 - 0.07, -d / 2 + 0.07], [-w / 2 + 0.07, d / 2 - 0.07], [w / 2 - 0.07, d / 2 - 0.07]]
        .forEach(([lx, lz]) => box(content, 0.03, 0.13, 0.03, lx, 0.065, lz, brass));

      // Hinged lift-top rising smoothly upward & slightly forward
      const liftTop = new THREE.Group();
      liftTop.position.set(0, h - 0.025, 0);
      box(liftTop, w + 0.02, 0.04, d + 0.02, 0, 0, 0, whiteCab, true, true, true);
      box(liftTop, 0.24, 0.025, 0.17, -0.20, 0.032, 0.02, accentSage);
      content.add(liftTop);

      // Twin lift arms
      const arms = [-w / 2 + 0.12, w / 2 - 0.12].map((ax) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.02), slateMetal);
        arm.position.set(ax, 0.34, 0.02);
        arm.visible = false;
        content.add(arm);
        return arm;
      });

      root.userData.applyAnim = (t) => {
        liftTop.position.y = (h - 0.025) + 0.19 * t;
        liftTop.position.z = 0.20 * t;
        arms.forEach((a) => {
          a.visible = t > 0.06;
          a.position.y = 0.32 + 0.12 * t;
          a.position.z = 0.08 * t;
          a.rotation.x = 0.55 * t;
        });
      };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    case 'tv_console': {
      const { w, d, h } = spec;
      box(content, w, h - 0.10, d, 0, 0.10 + (h - 0.10) / 2, 0, walnut, true, true, true);
      for (let i = -3; i <= 3; i++) {
        box(content, 0.012, h - 0.14, 0.02, i * 0.23, 0.10 + (h - 0.10) / 2, d / 2 + 0.005, slateMetal, false, false);
      }
      [[-w / 2 + 0.1, 0], [w / 2 - 0.1, 0], [0, 0]].forEach(([lx]) => box(content, 0.04, 0.10, d - 0.1, lx, 0.05, 0, brass));
      box(content, 1.44, 0.82, 0.04, 0, h + 0.50, -0.08, slateMetal);
      box(content, 1.38, 0.77, 0.015, 0, h + 0.50, -0.055, tvScreen, false, false);
      box(content, 0.34, 0.02, 0.18, 0, h + 0.01, -0.06, slateMetal);
      box(content, 0.08, 0.12, 0.04, 0, h + 0.07, -0.08, slateMetal);
      break;
    }

    case 'tv_storage_wall': {
      const { w, d, h } = spec;
      const ledGlow = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7d', emissiveIntensity: 0.75 });
      // Floating handleless matte-white & oak lower drawer bank
      box(content, w, 0.38, d, 0, 0.31, 0, whiteCab, true, true, true);
      for (let i = -2; i <= 2; i++) {
        box(content, 0.012, 0.34, 0.018, i * 0.44, 0.31, d / 2 + 0.005, slateMetal, false, false);
      }
      // Subtle recessed warm LED plinth glow
      box(content, w - 0.16, 0.025, 0.04, 0, 0.11, d / 2 - 0.06, ledGlow, false, false);
      // Warm slatted walnut backing behind TV
      box(content, w - 0.58, 1.40, 0.04, -0.26, 1.22, -d / 2 + 0.03, oak);
      for (let s = 0; s < 10; s++) {
        box(content, 0.028, 1.38, 0.025, -w / 2 + 0.09 + s * 0.058, 1.22, -d / 2 + 0.06, walnut, false, true);
      }
      // 65" flatscreen TV floating centered over warm panel
      box(content, 1.44, 0.82, 0.045, -0.18, 1.22, -d / 2 + 0.10, slateMetal);
      box(content, 1.38, 0.76, 0.015, -0.18, 1.22, -d / 2 + 0.125, tvScreen, false, false);
      // Tall closed vertical fluted storage tower on right side (+X)
      box(content, 0.54, h - 0.12, d, w / 2 - 0.27, 0.12 + (h - 0.12) / 2, 0, whiteCab, true, true, true);
      box(content, 0.02, h - 0.18, 0.02, w / 2 - 0.53, 0.12 + (h - 0.12) / 2, d / 2 + 0.008, brass, false, false);
      // Handleless overhead push-to-open upper storage cabinets
      box(content, w - 0.56, 0.42, 0.34, -0.28, h - 0.21, -d / 2 + 0.17, whiteCab, true, true, true);
      box(content, w - 0.62, 0.02, 0.025, -0.28, h - 0.43, -d / 2 + 0.30, ledGlow, false, false);
      for (let j = -1; j <= 1; j++) {
        box(content, 0.012, 0.38, 0.018, -0.28 + j * 0.56, h - 0.21, -d / 2 + 0.345, slateMetal, false, false);
      }
      break;
    }

    case 'crockery_tall_unit': {
      const { w, d, h } = spec;
      const ledGlow = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7d', emissiveIntensity: 0.7 });
      const smokedGlass = new THREE.MeshPhysicalMaterial({
        color: '#2e3844', transparent: true, opacity: 0.46, roughness: 0.12, metalness: 0.35,
      });
      // Lower concealed matte-white drawer bank (85 cm tall)
      box(content, w, 0.85, d, 0, 0.425, 0, whiteCab, true, true, true);
      for (const sx of [-w / 6, w / 6]) {
        box(content, 0.012, 0.80, 0.018, sx, 0.425, d / 2 + 0.004, slateMetal, false, false);
      }
      // Warm oak niche countertop
      box(content, w, 0.035, d + 0.01, 0, 0.865, 0.005, oak);
      // Warm illuminated back panel inside middle display niche
      box(content, w - 0.08, 0.58, 0.03, 0, 1.16, -d / 2 + 0.02, oak);
      box(content, 0.04, 0.58, d - 0.02, -w / 2 + 0.02, 1.16, 0, whiteCab, true, true, true);
      box(content, 0.04, 0.58, d - 0.02, w / 2 - 0.02, 1.16, 0, whiteCab, true, true, true);
      box(content, w - 0.16, 0.02, 0.03, 0, 1.43, 0.06, ledGlow, false, false);
      // Minimalist ceramics/carafe decor inside niche
      const vase1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.24, 14), cushionCream);
      vase1.position.set(-0.36, 1.00, 0);
      content.add(vase1);
      const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, 0.20, 14), brass);
      carafe.position.set(0.32, 0.98, 0);
      content.add(carafe);
      // Upper smoked-glass + walnut storage cabinets
      box(content, w, h - 1.45, d - 0.04, 0, 1.45 + (h - 1.45) / 2, -0.02, walnut, true, true, true);
      box(content, w - 0.10, h - 1.55, 0.02, 0, 1.45 + (h - 1.45) / 2, d / 2 - 0.03, smokedGlass, false, false);
      box(content, 0.025, h - 1.50, 0.025, 0, 1.45 + (h - 1.45) / 2, d / 2 - 0.025, brass, false, false);
      break;
    }

    case 'storage_credenza': {
      const { w, d, h } = spec;
      // Clean handleless sideboard on tapered brass legs
      const bodyH = h - 0.18;
      box(content, w, bodyH, d, 0, 0.18 + bodyH / 2, 0, whiteCab, true, true, true);
      box(content, w + 0.01, 0.03, d + 0.01, 0, h - 0.015, 0, oak);
      for (const lx of [-w / 4, 0, w / 4]) {
        box(content, 0.012, bodyH - 0.04, 0.018, lx, 0.18 + bodyH / 2, d / 2 + 0.004, slateMetal, false, false);
      }
      box(content, w - 0.08, 0.018, 0.018, 0, h - 0.06, d / 2 + 0.008, brass, false, false);
      [[-w / 2 + 0.12, -d / 2 + 0.09], [w / 2 - 0.12, -d / 2 + 0.09], [-w / 2 + 0.12, d / 2 - 0.09], [w / 2 - 0.12, d / 2 - 0.09]]
        .forEach(([lx, lz]) => box(content, 0.032, 0.18, 0.032, lx, 0.09, lz, brass));
      // Minimalist decor tray on top
      box(content, 0.34, 0.025, 0.22, -0.35, h + 0.012, 0, walnut);
      break;
    }

    case 'storage_dining_bench': {
      const { w, d, h } = spec;
      const baseH = h - 0.09;
      // Oak hollow storage chest base with 3 internal compartments
      box(content, w, 0.03, d, 0, 0.015, 0, oak);
      box(content, 0.035, baseH, d, -w / 2 + 0.018, baseH / 2, 0, oak, true, true, true);
      box(content, 0.035, baseH, d, w / 2 - 0.018, baseH / 2, 0, oak, true, true, true);
      box(content, w, baseH, 0.035, 0, baseH / 2, -d / 2 + 0.018, oak, true, true, true);
      box(content, w, baseH, 0.035, 0, baseH / 2, d / 2 - 0.018, oak, true, true, true);
      // 3 deep internal compartments with folded blankets / bins
      box(content, 0.025, baseH - 0.03, d - 0.07, -w / 6, baseH / 2, 0, birch);
      box(content, 0.025, baseH - 0.03, d - 0.07, w / 6, baseH / 2, 0, birch);
      box(content, 0.44, 0.18, 0.30, -w / 3, 0.12, 0, accentBlue);
      box(content, 0.44, 0.16, 0.30, 0, 0.11, 0, accentSage);
      box(content, 0.44, 0.18, 0.30, w / 3, 0.12, 0, accentMustard);

      // Hinged cushioned seat lid lifting 55° from back edge
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, baseH, -d / 2 + 0.02);
      box(lidPivot, w, 0.03, d, 0, 0.015, d / 2 - 0.02, birch);
      box(lidPivot, w - 0.02, 0.065, d - 0.02, 0, 0.06, d / 2 - 0.02, sofaBeige, true, true, true);
      content.add(lidPivot);

      root.userData.applyAnim = (t) => {
        lidPivot.rotation.x = -(Math.PI * 0.305) * t; // Opens cleanly ~55°
      };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    case 'outdoor_chair': {
      const { w, d, h } = spec;
      box(content, w, 0.06, d, 0, 0.34, 0, oak, true, true, true);
      box(content, w - 0.06, 0.10, d - 0.08, 0, 0.42, 0.02, cushionCream);
      box(content, w - 0.06, h - 0.40, 0.10, 0, 0.42 + (h - 0.40) / 2, -d / 2 + 0.06, cushionCream);
      box(content, 0.05, 0.25, d, -w / 2 + 0.025, 0.46, 0, oak);
      box(content, 0.05, 0.25, d, w / 2 - 0.025, 0.46, 0, oak);
      [[-w / 2 + 0.04, -d / 2 + 0.04], [w / 2 - 0.04, -d / 2 + 0.04], [-w / 2 + 0.04, d / 2 - 0.04], [w / 2 - 0.04, d / 2 - 0.04]]
        .forEach(([lx, lz]) => box(content, 0.045, 0.34, 0.045, lx, 0.17, lz, oak));
      break;
    }

    case 'outdoor_side_table': {
      const { w, d, h } = spec;
      box(content, w, 0.04, d, 0, h - 0.02, 0, oak, true, true, true);
      [[-w / 2 + 0.05, -d / 2 + 0.05], [w / 2 - 0.05, -d / 2 + 0.05], [-w / 2 + 0.05, d / 2 - 0.05], [w / 2 - 0.05, d / 2 - 0.05]]
        .forEach(([lx, lz]) => box(content, 0.04, h - 0.02, 0.04, lx, (h - 0.02) / 2, lz, oak));
      break;
    }

    case 'deck_swing_chair': {
      const { h } = spec;
      // Steel base ring
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 10, 28), slateMetal);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.set(0, 0.03, 0);
      content.add(baseRing);
      // Curved upright arc pole
      box(content, 0.045, h - 0.25, 0.045, 0, (h - 0.25) / 2, -0.38, slateMetal);
      box(content, 0.045, 0.045, 0.46, 0, h - 0.24, -0.15, slateMetal);
      // Hanging chain
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), chrome);
      chain.position.set(0, h - 0.42, 0.04);
      content.add(chain);
      // Woven rattan egg basket
      const basket = new THREE.Mesh(new THREE.SphereGeometry(0.40, 16, 12, 0, Math.PI * 1.45), oak);
      basket.position.set(0, 0.88, 0.04);
      basket.rotation.y = Math.PI * 0.78;
      basket.scale.set(1.0, 1.25, 0.85);
      basket.castShadow = true;
      basket.userData.tintable = true;
      content.add(basket);
      // Cozy cushion inside
      const cush = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), cushionCream);
      cush.position.set(0, 0.72, 0.05);
      cush.scale.set(1.0, 0.48, 0.85);
      content.add(cush);
      break;
    }

    case 'deck_bar_counter': {
      const { w, d, h } = spec;
      box(content, w, 0.05, d, 0, h - 0.025, 0, oak, true, true, true);
      box(content, w - 0.08, h - 0.06, 0.06, 0, (h - 0.06) / 2, -d / 2 + 0.05, walnut, true, true, true);
      box(content, 0.05, h - 0.05, d - 0.06, -w / 2 + 0.04, (h - 0.05) / 2, 0, slateMetal);
      box(content, 0.05, h - 0.05, d - 0.06, w / 2 - 0.04, (h - 0.05) / 2, 0, slateMetal);
      // 2 Bar stools tucked neatly in front
      [-0.42, 0.42].forEach((sx) => {
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.05, 16), sofaBeige);
        seat.position.set(sx, 0.72, 0.28);
        content.add(seat);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.70, 10), slateMetal);
        leg.position.set(sx, 0.35, 0.28);
        content.add(leg);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.03, 14), slateMetal);
        base.position.set(sx, 0.015, 0.28);
        content.add(base);
      });
      break;
    }

    case 'railing_planter': {
      const { w, d, h } = spec;
      box(content, w, h, d, 0, h / 2, 0, slateMetal, true, true, true);
      const leafMat = new THREE.MeshStandardMaterial({ color: '#3b6e3f', roughness: 0.85 });
      const leafLight = new THREE.MeshStandardMaterial({ color: '#558c4d', roughness: 0.85 });
      for (let i = 0; i < 6; i++) {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + (i % 2) * 0.03, 0), i % 2 === 0 ? leafMat : leafLight);
        bush.position.set(-w / 2 + 0.16 + i * ((w - 0.32) / 5), h + 0.10, (i % 2 - 0.5) * 0.05);
        bush.castShadow = true;
        content.add(bush);
      }
      break;
    }

    case 'refrigerator': {
      const { w, d, h } = spec;
      const steel = new THREE.MeshStandardMaterial({ color: '#b7c0c8', roughness: 0.28, metalness: 0.72 });
      box(content, w, h, d, 0, h / 2, 0, steel, true, true, true);
      box(content, 0.014, h - 0.06, 0.02, 0, h / 2, d / 2 + 0.004, slateMetal, false, false);
      box(content, 0.025, 0.52, 0.04, -0.06, h * 0.58, d / 2 + 0.025, chrome, false, false);
      box(content, 0.025, 0.52, 0.04, 0.06, h * 0.58, d / 2 + 0.025, chrome, false, false);
      break;
    }

    case 'dishwasher': {
      const { w, d, h } = spec;
      const steel = new THREE.MeshStandardMaterial({ color: '#aeb7c0', roughness: 0.30, metalness: 0.74 });
      box(content, w, h, d, 0, h / 2, 0, steel, true, true, true);
      // Top control fascia strip + recessed handle
      box(content, w - 0.02, 0.11, 0.025, 0, h - 0.09, d / 2 + 0.005, slateMetal, false, false);
      box(content, w * 0.68, 0.025, 0.04, 0, h - 0.19, d / 2 + 0.02, chrome, false, false);
      break;
    }

    case 'washing_machine': {
      const { w, d, h } = spec;
      box(content, w, h, d, 0, h / 2, 0, whiteCab, true, true, true);
      box(content, w - 0.06, 0.14, 0.02, 0, h - 0.11, d / 2 + 0.005, slateMetal, false, false);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24), slateMetal);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(0, h * 0.44, d / 2 + 0.01);
      content.add(drum);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 24), new THREE.MeshStandardMaterial({ color: '#2b3e50', roughness: 0.1, metalness: 0.6 }));
      glass.rotation.x = Math.PI / 2;
      glass.position.set(0, h * 0.44, d / 2 + 0.014);
      content.add(glass);
      break;
    }

    case 'washer_dryer_tower': {
      const { w, d, h } = spec;
      box(content, w, h, d, 0, h / 2, 0, whiteCab, true, true, true);
      // Seam dividing lower washer & stacked upper dryer
      box(content, w - 0.02, 0.03, 0.02, 0, h * 0.49, d / 2 + 0.006, slateMetal, false, false);
      for (const cy of [h * 0.24, h * 0.74]) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 22), slateMetal);
        drum.rotation.x = Math.PI / 2; drum.position.set(0, cy, d / 2 + 0.01); content.add(drum);
        const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 22), new THREE.MeshStandardMaterial({ color: '#26384a', roughness: 0.12, metalness: 0.6 }));
        gl.rotation.x = Math.PI / 2; gl.position.set(0, cy, d / 2 + 0.014); content.add(gl);
        box(content, w - 0.08, 0.09, 0.02, 0, cy + 0.27, d / 2 + 0.005, slateMetal, false, false);
      }
      break;
    }

    case 'tall_pantry_unit': {
      const { w, d, h } = spec;
      box(content, w, h, d, 0, h / 2, 0, whiteCab, true, true, true);
      box(content, w + 0.01, 0.04, d + 0.01, 0, h - 0.02, 0, oak);
      box(content, 0.025, 0.56, 0.035, w / 2 - 0.08, h * 0.52, d / 2 + 0.018, brass, false, false);
      box(content, w - 0.04, 0.015, 0.015, 0, h * 0.36, d / 2 + 0.006, slateMetal, false, false);
      break;
    }

    case 'utility_storage_rack': {
      const { w, d, h } = spec;
      box(content, w, h, d, 0, h / 2, 0, whiteCab, true, true, true);
      box(content, 0.012, h - 0.08, 0.018, 0, h / 2, d / 2 + 0.005, slateMetal, false, false);
      box(content, 0.02, 0.42, 0.03, -0.06, h * 0.55, d / 2 + 0.015, brass, false, false);
      box(content, 0.02, 0.42, 0.03, 0.06, h * 0.55, d / 2 + 0.015, brass, false, false);
      break;
    }

    case 'kitchen_breakfast_bar': {
      const { w, d, h } = spec;
      box(content, w, 0.045, d, 0, h - 0.022, 0, oak, true, true, true);
      box(content, 0.05, h - 0.04, d - 0.04, -w / 2 + 0.04, (h - 0.04) / 2, 0, slateMetal);
      box(content, 0.05, h - 0.04, d - 0.04, w / 2 - 0.04, (h - 0.04) / 2, 0, slateMetal);
      [-0.30, 0.30].forEach((sx) => {
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.045, 16), sofaBeige);
        seat.position.set(sx, 0.64, 0.24); content.add(seat);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.62, 10), slateMetal);
        leg.position.set(sx, 0.31, 0.24); content.add(leg);
      });
      break;
    }

    case 'kitchen_prep_island': {
      const { w, d, h } = spec;
      box(content, w, h - 0.08, d - 0.04, 0, 0.04 + (h - 0.08) / 2, 0, whiteCab, true, true, true);
      box(content, w + 0.04, 0.05, d + 0.04, 0, h - 0.025, 0, oak, true, true, true);
      for (const dy of [0.24, 0.50, 0.72]) {
        box(content, w - 0.08, 0.016, 0.018, 0, dy, d / 2 - 0.01, brass, false, false);
      }
      break;
    }

    case 'vanity_dresser': {
      const { w, d, h } = spec;
      const ledGlow = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffcf7d', emissiveIntensity: 0.75 });
      box(content, w, 0.22, d, 0, 0.64, 0, whiteCab, true, true, true);
      box(content, w + 0.02, 0.03, d + 0.02, 0, 0.76, 0, oak);
      [[-w / 2 + 0.08, -d / 2 + 0.06], [w / 2 - 0.08, -d / 2 + 0.06], [-w / 2 + 0.08, d / 2 - 0.06], [w / 2 - 0.08, d / 2 - 0.06]]
        .forEach(([lx, lz]) => box(content, 0.03, 0.54, 0.03, lx, 0.27, lz, brass));
      // Backlit round mirror
      const glowRing = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.015, 24), ledGlow);
      glowRing.rotation.x = Math.PI / 2; glowRing.position.set(0, 1.14, -d / 2 + 0.02); content.add(glowRing);
      const mir = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.022, 24), new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.1, metalness: 0.85 }));
      mir.rotation.x = Math.PI / 2; mir.position.set(0, 1.14, -d / 2 + 0.028); content.add(mir);
      // Upholstered vanity stool
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.42, 16), accentRose);
      st.position.set(0, 0.21, 0.34); content.add(st);
      break;
    }

    case 'foot_storage_bench': {
      const { w, d, h } = spec;
      const baseH = h - 0.08;
      box(content, w, 0.03, d, 0, 0.015, 0, walnut);
      box(content, 0.035, baseH, d, -w / 2 + 0.018, baseH / 2, 0, sofaBeige, true, true, true);
      box(content, 0.035, baseH, d, w / 2 - 0.018, baseH / 2, 0, sofaBeige, true, true, true);
      box(content, w, baseH, 0.035, 0, baseH / 2, -d / 2 + 0.018, sofaBeige, true, true, true);
      box(content, w, baseH, 0.035, 0, baseH / 2, d / 2 - 0.018, sofaBeige, true, true, true);
      // Internal linen compartments
      box(content, 0.025, baseH - 0.03, d - 0.08, 0, baseH / 2, 0, birch);
      box(content, 0.48, 0.15, 0.28, -w / 4, 0.11, 0, linenCream);
      box(content, 0.48, 0.15, 0.28, w / 4, 0.11, 0, accentBlue);
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, baseH, -d / 2 + 0.02);
      box(lidPivot, w, 0.075, d, 0, 0.038, d / 2 - 0.02, sofaBeige, true, true, true);
      content.add(lidPivot);
      root.userData.applyAnim = (t) => { lidPivot.rotation.x = -(Math.PI * 0.305) * t; };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    case 'hydraulic_king_bed':
    case 'hydraulic_queen_bed': {
      const { w, d } = spec;
      const duvetMat = itemState.type === 'hydraulic_queen_bed' ? accentRose : accentBlue;
      box(content, w + 0.12, 1.18, 0.11, 0, 0.59, -d / 2 + 0.055, walnut);
      box(content, w + 0.02, 0.72, 0.06, 0, 0.76, -d / 2 + 0.12, sofaBeige, true, true, true);

      const boxH = 0.28;
      box(content, w, 0.03, d - 0.08, 0, 0.015, 0.04, oak);
      box(content, 0.04, boxH, d - 0.08, -w / 2 + 0.02, boxH / 2, 0.04, oak);
      box(content, 0.04, boxH, d - 0.08, w / 2 - 0.02, boxH / 2, 0.04, oak);
      box(content, w, boxH, 0.04, 0, boxH / 2, d / 2 - 0.02, oak);
      box(content, 0.03, boxH - 0.02, d - 0.16, 0, boxH / 2, 0.04, birch);
      box(content, w - 0.10, boxH - 0.02, 0.03, 0, boxH / 2, 0.04, birch);
      box(content, w * 0.30, 0.16, 0.45, -w * 0.25, 0.12, -0.35, accentBlue);
      box(content, w * 0.30, 0.14, 0.45, w * 0.25, 0.11, -0.35, accentSage);
      box(content, w * 0.32, 0.15, 0.50, -w * 0.24, 0.11, 0.48, linenCream);
      box(content, w * 0.28, 0.16, 0.42, w * 0.24, 0.12, 0.48, accentMustard);

      const liftPivot = new THREE.Group();
      liftPivot.position.set(0, boxH, -d / 2 + 0.14);
      const frameLen = d - 0.18;
      box(liftPivot, w - 0.02, 0.06, frameLen, 0, 0.03, frameLen / 2, birch);
      box(liftPivot, w - 0.06, 0.19, frameLen - 0.06, 0, 0.15, frameLen / 2, linenCream);
      box(liftPivot, w - 0.03, 0.21, frameLen * 0.64, 0, 0.155, frameLen * 0.66, duvetMat, true, true, true);
      box(liftPivot, 0.56, 0.13, 0.36, -w * 0.23, 0.28, 0.26, cushionCream);
      box(liftPivot, 0.56, 0.13, 0.36, w * 0.23, 0.28, 0.26, cushionCream);
      content.add(liftPivot);

      const struts = [-w / 2 + 0.12, w / 2 - 0.12].map((sx) => {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.62, 8), chrome);
        s.position.set(sx, 0.24, 0.10);
        s.visible = false;
        content.add(s);
        return s;
      });

      root.userData.applyAnim = (t) => {
        liftPivot.rotation.x = -(Math.PI / 4) * t;
        struts.forEach((st) => {
          st.visible = t > 0.05;
          st.scale.y = Math.max(0.2, 0.4 + 0.9 * t);
          st.position.y = boxH + 0.34 * t;
          st.rotation.x = 0.25 * t;
        });
      };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    case 'bedside_table': {
      const { w, d, h } = spec;
      box(content, w, h - 0.10, d, 0, 0.10 + (h - 0.10) / 2, 0, oak, true, true, true);
      box(content, w - 0.06, 0.015, 0.02, 0, h * 0.56, d / 2 + 0.005, slateMetal, false, false);
      [[-w / 2 + 0.06, -d / 2 + 0.06], [w / 2 - 0.06, -d / 2 + 0.06], [-w / 2 + 0.06, d / 2 - 0.06], [w / 2 - 0.06, d / 2 - 0.06]]
        .forEach(([lx, lz]) => box(content, 0.035, 0.10, 0.035, lx, 0.05, lz, walnut));
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 14), brass);
      lampBase.position.set(0, h + 0.09, 0);
      content.add(lampBase);
      const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.13, 0.17, 16),
        new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffbe66', emissiveIntensity: 0.45, roughness: 0.8 })
      );
      shade.position.set(0, h + 0.24, 0);
      content.add(shade);
      break;
    }

    case 'murphy_bed_single':
    case 'murphy_bed_queen': {
      const isSingle = itemState.type === 'murphy_bed_single';
      const { w, d, h, openD, clearanceFront } = spec;
      const backZ = -d / 2;
      const cabMat = isSingle ? whiteCab : walnut;
      const duvetMat = isSingle ? accentRose : accentSage;

      box(content, w, h, 0.04, 0, h / 2, backZ + 0.02, cabMat, true, true, true);
      box(content, 0.04, h, d, -w / 2 + 0.02, h / 2, 0, cabMat, true, true, true);
      box(content, 0.04, h, d, w / 2 - 0.02, h / 2, 0, cabMat, true, true, true);
      box(content, w, 0.05, d, 0, h - 0.025, 0, cabMat, true, true, true);
      box(content, w - 0.12, 0.03, 0.18, 0, 1.35, backZ + 0.12, oak, false, true);

      const pivot = new THREE.Group();
      pivot.position.set(0, 0.26, backZ + 0.24);
      const bedLen = openD - 0.22;
      box(pivot, w - 0.10, bedLen, 0.04, 0, bedLen / 2, 0.12, cabMat, true, true, true);
      box(pivot, w * 0.28, 0.025, 0.02, 0, bedLen * 0.56, 0.15, brass, false, false);
      box(pivot, w - 0.12, bedLen - 0.04, 0.06, 0, bedLen / 2, 0.06, birch);
      box(pivot, w - 0.16, bedLen - 0.10, 0.18, 0, bedLen / 2, -0.05, linenCream);
      box(pivot, w - 0.15, bedLen * 0.62, 0.20, 0, bedLen * 0.65, -0.055, duvetMat, true, true, true);
      const pillowCount = isSingle ? 1 : 2;
      for (let p = 0; p < pillowCount; p++) {
        const px = pillowCount === 1 ? 0 : (p === 0 ? -0.34 : 0.34);
        box(pivot, 0.56, 0.34, 0.11, px, 0.28, -0.18, cushionCream);
      }

      const legGrp = new THREE.Group();
      legGrp.position.set(0, bedLen - 0.14, 0.12);
      box(legGrp, w - 0.24, 0.035, 0.26, 0, 0, 0.13, slateMetal);
      box(legGrp, 0.035, 0.035, 0.26, -w / 2 + 0.14, 0, 0.13, slateMetal);
      box(legGrp, 0.035, 0.035, 0.26, w / 2 - 0.14, 0, 0.13, slateMetal);
      pivot.add(legGrp);
      content.add(pivot);

      const bedGuide = makeFloorGuide(w, openD, backZ + openD / 2, 0xf59e0b);
      const clearGuide = makeFloorGuide(w, clearanceFront, backZ + openD + clearanceFront / 2, 0x38bdf8);
      content.add(bedGuide, clearGuide);
      root.userData.guideMeshes.push(bedGuide, clearGuide);

      root.userData.applyAnim = (t) => {
        pivot.rotation.x = (Math.PI / 2) * t;
        legGrp.visible = t > 0.2;
        legGrp.scale.z = Math.max(0.1, t);
      };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    case 'college_desk': {
      const { w, d, h } = spec;
      box(content, w, 0.04, d, 0, h - 0.02, 0, whiteCab, true, true, true);
      box(content, 0.04, h - 0.02, d - 0.06, -w / 2 + 0.02, (h - 0.02) / 2, 0, oak);
      box(content, 0.36, h - 0.02, d - 0.06, w / 2 - 0.18, (h - 0.02) / 2, 0, oak);
      box(content, 0.56, 0.34, 0.03, -0.10, h + 0.28, -0.16, slateMetal);
      box(content, 0.14, 0.10, 0.12, -0.10, h + 0.05, -0.18, slateMetal);
      box(content, w, 0.03, 0.24, 0, 1.48, -d / 2 + 0.12, oak);
      box(content, w, 0.03, 0.24, 0, 1.88, -d / 2 + 0.12, oak);
      const bColors = [accentRose, accentBlue, accentMustard, accentSage];
      for (let i = 0; i < 6; i++) {
        box(content, 0.045, 0.22 + (i % 2) * 0.04, 0.18, -0.45 + i * 0.075, 1.60, -d / 2 + 0.13, bColors[i % 4]);
      }
      break;
    }

    case 'l_study_desk': {
      const { w, d, h } = spec;
      // Primary 140×60 wing
      box(content, w, 0.045, 0.60, 0, h - 0.022, -d / 2 + 0.30, oak, true, true, true);
      // L-return wing along +X side
      box(content, 0.52, 0.045, d - 0.58, w / 2 - 0.26, h - 0.022, 0.30, oak, true, true, true);
      // Steel legs & drawer pedestal
      box(content, 0.04, h - 0.04, 0.52, -w / 2 + 0.06, (h - 0.04) / 2, -d / 2 + 0.30, slateMetal);
      box(content, 0.38, h - 0.04, 0.48, w / 2 - 0.24, (h - 0.04) / 2, d / 2 - 0.28, whiteCab);
      // Dual monitors
      box(content, 0.54, 0.32, 0.03, -0.26, h + 0.26, -d / 2 + 0.14, slateMetal);
      box(content, 0.54, 0.32, 0.03, 0.34, h + 0.26, -d / 2 + 0.14, slateMetal);
      break;
    }

    case 'study_chair': {
      const { w, d, h } = spec;
      box(content, w, 0.06, d, 0, 0.46, 0, accentRose, true, true, true);
      box(content, w - 0.04, h - 0.48, 0.06, 0, 0.48 + (h - 0.48) / 2, -d / 2 + 0.03, accentRose, true, true, true);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 10), chrome);
      stem.position.set(0, 0.23, 0);
      content.add(stem);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 5), slateMetal);
      base.position.set(0, 0.04, 0);
      content.add(base);
      break;
    }

    case 'single_storage_bed': {
      const { w, d } = spec;
      const baseH = 0.28;
      // Oak base box + headboard
      box(content, w, 0.96, 0.08, 0, 0.48, -d / 2 + 0.04, oak);
      box(content, w - 0.06, 0.56, 0.05, 0, 0.64, -d / 2 + 0.09, sofaBeige, true, true, true);
      box(content, w, baseH, d - 0.08, 0, baseH / 2, 0.04, oak);
      // 3 integrated side pull-out storage drawers with brass pulls (visible on both sides via recessed seam)
      for (let i = 0; i < 3; i++) {
        const dz = -0.58 + i * 0.60;
        box(content, 0.025, 0.20, 0.54, w / 2 + 0.005, 0.14, dz, whiteCab, false, true);
        box(content, 0.02, 0.02, 0.14, w / 2 + 0.022, 0.16, dz, brass, false, false);
        box(content, 0.025, 0.20, 0.54, -w / 2 - 0.005, 0.14, dz, whiteCab, false, true);
        box(content, 0.02, 0.02, 0.14, -w / 2 - 0.022, 0.16, dz, brass, false, false);
      }
      // Mattress, duvet & pillow
      box(content, w - 0.06, 0.18, d - 0.14, 0, baseH + 0.09, 0.05, linenCream);
      box(content, w - 0.04, 0.19, (d - 0.14) * 0.64, 0, baseH + 0.095, 0.05 + (d - 0.14) * 0.18, accentSage, true, true, true);
      box(content, w * 0.68, 0.11, 0.34, 0, baseH + 0.22, -d / 2 + 0.28, cushionCream);
      break;
    }

    case 'l_bunk_loft_combo': {
      const { w, d, h } = spec;
      const upperY = 1.18;
      // 1) Upper loft bed along the EAST arm (x: +0.05..+1.00, full z: -1.00..+1.00)
      const ux = w / 2 - 0.475;
      [
        [ux - 0.44, -d / 2 + 0.04], [ux + 0.44, -d / 2 + 0.04],
        [ux - 0.44, d / 2 - 0.04], [ux + 0.44, d / 2 - 0.04],
      ].forEach(([px, pz]) => box(content, 0.065, h, 0.065, px, h / 2, pz, birch));
      box(content, 0.95, 0.06, d, ux, upperY, 0, whiteCab);
      // Safety guard rails on upper loft
      box(content, 0.04, 0.38, d, ux + 0.46, upperY + 0.28, 0, birch);
      box(content, 0.95, 0.38, 0.04, ux, upperY + 0.28, -d / 2 + 0.02, birch);
      box(content, 0.95, 0.38, 0.04, ux, upperY + 0.28, d / 2 - 0.02, birch);
      box(content, 0.04, 0.38, d * 0.60, ux - 0.46, upperY + 0.28, d * 0.20, birch);
      // Upper mattress, blue duvet & pillow
      box(content, 0.88, 0.16, d - 0.10, ux, upperY + 0.11, 0, linenCream);
      box(content, 0.89, 0.17, d * 0.62, ux, upperY + 0.115, d * 0.17, accentBlue, true, true, true);
      box(content, 0.56, 0.10, 0.32, ux, upperY + 0.21, -d / 2 + 0.26, cushionCream);

      // 2) Lower perpendicular single bed along the SOUTH arm (x: -1.00..+1.00, z: +0.05..+1.00)
      const lz = d / 2 - 0.475;
      box(content, w, 0.28, 0.95, 0, 0.14, lz, oak);
      box(content, 0.07, 0.82, 0.95, -w / 2 + 0.035, 0.41, lz, oak);
      box(content, w - 0.10, 0.17, 0.88, 0.02, 0.365, lz, linenCream);
      box(content, (w - 0.10) * 0.64, 0.18, 0.89, -0.34, 0.37, lz, accentRose, true, true, true);
      box(content, 0.32, 0.10, 0.54, w / 2 - 0.28, 0.48, lz, cushionCream);

      // 3) Under-loft storage drawers & toy/book cubbies (North end beneath upper arm)
      box(content, 0.82, 0.88, 0.84, ux - 0.02, 0.44, -d / 2 + 0.46, whiteCab);
      box(content, 0.025, 0.20, 0.36, ux - 0.44, 0.20, -d / 2 + 0.28, accentMustard, false, false);
      box(content, 0.025, 0.20, 0.36, ux - 0.44, 0.20, -d / 2 + 0.68, accentSage, false, false);
      box(content, 0.025, 0.20, 0.36, ux - 0.44, 0.50, -d / 2 + 0.28, accentBlue, false, false);
      box(content, 0.025, 0.20, 0.36, ux - 0.44, 0.50, -d / 2 + 0.68, accentMustard, false, false);

      // 4) Stair-ladder steps on West face of upper loft leading cleanly to upper bunk
      for (let r = 0; r < 4; r++) {
        box(content, 0.22, 0.04, 0.38, ux - 0.54, 0.26 + r * 0.25, -d / 2 + 0.32, oak);
      }
      // 5) Compact study/display shelf wing tucked into the NW void edge
      box(content, 0.86, 0.04, 0.46, -w / 2 + 0.50, 0.72, -d / 2 + 0.32, whiteCab);
      box(content, 0.04, 0.70, 0.42, -w / 2 + 0.10, 0.35, -d / 2 + 0.32, oak);
      box(content, 0.04, 0.70, 0.42, -w / 2 + 0.90, 0.35, -d / 2 + 0.32, oak);
      break;
    }

    case 'loft_bed_son': {
      const { w, d, h } = spec;
      const bedY = 1.06;
      [[-w / 2 + 0.035, -d / 2 + 0.035], [w / 2 - 0.035, -d / 2 + 0.035], [-w / 2 + 0.035, d / 2 - 0.035], [w / 2 - 0.035, d / 2 - 0.035]]
        .forEach(([px, pz]) => box(content, 0.07, h, 0.07, px, h / 2, pz, birch));
      box(content, 0.04, 0.36, d, w / 2 - 0.02, bedY + 0.28, 0, birch);
      box(content, w, 0.36, 0.04, 0, bedY + 0.28, d / 2 - 0.02, birch);
      box(content, w, 0.36, 0.04, 0, bedY + 0.28, -d / 2 + 0.02, birch);
      box(content, 0.04, 0.36, d * 0.62, -w / 2 + 0.02, bedY + 0.28, d * 0.18, birch);
      box(content, w - 0.06, 0.06, d - 0.06, 0, bedY, 0, whiteCab);
      box(content, w - 0.10, 0.16, d - 0.10, 0, bedY + 0.11, 0, linenCream);
      box(content, w - 0.08, 0.17, d * 0.60, 0, bedY + 0.115, d * 0.17, accentBlue, true, true, true);
      box(content, 0.56, 0.10, 0.32, 0, bedY + 0.21, -d / 2 + 0.26, cushionCream);
      for (let r = 0; r < 4; r++) box(content, 0.04, 0.03, 0.42, -w / 2 - 0.03, 0.24 + r * 0.24, -d / 2 + 0.32, oak);
      box(content, w - 0.12, 0.62, 0.48, 0, 0.31, d / 2 - 0.28, whiteCab);
      box(content, 0.42, 0.22, 0.03, -0.22, 0.44, d / 2 - 0.04, accentMustard, false, false);
      box(content, 0.42, 0.22, 0.03, 0.22, 0.44, d / 2 - 0.04, accentSage, false, false);
      box(content, 0.42, 0.22, 0.03, -0.22, 0.18, d / 2 - 0.04, accentBlue, false, false);
      box(content, 0.42, 0.22, 0.03, 0.22, 0.18, d / 2 - 0.04, accentMustard, false, false);
      break;
    }

    case 'homework_desk': {
      const { w, d, h } = spec;
      box(content, w, 0.035, d, 0, h - 0.02, 0, whiteCab, true, true, true);
      box(content, 0.04, h - 0.02, d - 0.04, -w / 2 + 0.02, (h - 0.02) / 2, 0, oak);
      box(content, 0.04, h - 0.02, d - 0.04, w / 2 - 0.02, (h - 0.02) / 2, 0, oak);
      box(content, 0.28, 0.02, 0.22, -0.15, h + 0.01, 0, accentMustard);
      break;
    }

    case 'kids_play_corner': {
      const { w, d, h } = spec;
      // Soft padded play mat
      box(content, w, 0.03, d + 0.25, 0, 0.015, 0.12, accentSage, false, true, true);
      // Low toy cubby cabinet
      box(content, w, h, 0.36, 0, h / 2, -d / 2 + 0.18, birch);
      box(content, 0.28, 0.24, 0.30, -0.34, 0.20, -d / 2 + 0.20, accentMustard);
      box(content, 0.28, 0.24, 0.30, 0, 0.20, -d / 2 + 0.20, accentBlue);
      box(content, 0.28, 0.24, 0.30, 0.34, 0.20, -d / 2 + 0.20, accentRose);
      box(content, 0.28, 0.24, 0.30, -0.34, 0.52, -d / 2 + 0.20, accentBlue);
      box(content, 0.28, 0.24, 0.30, 0.34, 0.52, -d / 2 + 0.20, accentMustard);
      break;
    }

    case 'bookshelf_divider': {
      const { w, d, h } = spec;
      box(content, w, h, 0.035, 0, h / 2, -d / 2 + 0.017, oak, true, true, true);
      box(content, w, h, 0.035, 0, h / 2, d / 2 - 0.017, oak, true, true, true);
      box(content, w, h, 0.03, 0, h / 2, 0, oak);
      for (let s = 0; s <= 4; s++) box(content, w, 0.03, d, 0, 0.05 + s * ((h - 0.08) / 4), 0, oak);
      box(content, w - 0.06, 0.22, 0.30, 0, 0.19, -0.32, accentBlue);
      box(content, w - 0.06, 0.22, 0.30, 0, 0.19, 0.32, accentRose);
      box(content, w - 0.06, 0.20, 0.22, 0, 0.56, 0.28, accentMustard);
      box(content, w - 0.06, 0.22, 0.22, 0, 0.92, -0.28, accentSage);
      break;
    }

    case 'privacy_curtain': {
      const { d, h } = spec;
      box(content, 0.05, 0.04, d + 0.06, 0, h + 0.06, 0, slateMetal, false, false);
      const curtainGrp = new THREE.Group();
      const cMat = new THREE.MeshStandardMaterial({ color: '#f2ece2', transparent: true, opacity: 0.78, roughness: 0.94, side: THREE.DoubleSide });
      for (let i = 0; i < 8; i++) {
        const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, h, 8), cMat);
        pleat.position.set((i % 2 - 0.5) * 0.03, h / 2, -d / 2 + 0.15 + i * ((d - 0.3) / 7));
        pleat.userData.tintable = true;
        curtainGrp.add(pleat);
      }
      content.add(curtainGrp);
      root.userData.applyAnim = (t) => {
        curtainGrp.scale.z = 0.14 + 0.86 * t;
        curtainGrp.position.z = (-d / 2) * (1 - t) * 0.86;
      };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    case 'split_wardrobe': {
      const { w, d, h } = spec;
      box(content, w, h, d, 0, h / 2, 0, whiteCab, true, true, true);
      box(content, 0.02, h - 0.06, 0.03, 0, h / 2, d / 2 + 0.008, walnut, false, false);
      box(content, w / 2 - 0.06, 0.38, 0.025, -w / 4, 0.42, d / 2 + 0.01, accentRose, false, false);
      box(content, 0.05, 0.05, 0.03, -0.14, 0.48, d / 2 + 0.02, brass, false, false);
      box(content, 0.025, 0.48, 0.035, -0.06, h * 0.52, d / 2 + 0.02, slateMetal, false, false);
      box(content, 0.025, 0.48, 0.035, 0.06, h * 0.52, d / 2 + 0.02, slateMetal, false, false);
      box(content, w + 0.02, 0.05, d + 0.02, 0, h + 0.025, 0, oak);
      break;
    }

    case 'drop_leaf_table': {
      const { w, d, h, openD, clearanceFront } = spec;
      const backZ = -d / 2;
      box(content, w, h, d, 0, h / 2, 0, oak, true, true, true);
      const leafPivot = new THREE.Group();
      leafPivot.position.set(0, h - 0.02, backZ + d);
      const leafLen = openD - d;
      box(leafPivot, w, 0.035, leafLen, 0, -leafLen / 2, 0.02, whiteCab, true, true, true);
      const legPivot = new THREE.Group();
      legPivot.position.set(0, -leafLen + 0.08, -0.02);
      box(legPivot, 0.04, h - 0.06, 0.04, -w / 2 + 0.14, 0, -(h - 0.06) / 2, slateMetal);
      box(legPivot, 0.04, h - 0.06, 0.04, w / 2 - 0.14, 0, -(h - 0.06) / 2, slateMetal);
      leafPivot.add(legPivot);
      content.add(leafPivot);

      const stool1 = new THREE.Group();
      box(stool1, 0.34, 0.04, 0.34, 0, 0.44, 0, oak);
      [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]].forEach(([sx, sz]) => box(stool1, 0.04, 0.44, 0.04, sx, 0.22, sz, slateMetal));
      const stool2 = stool1.clone();
      stool1.position.set(-0.30, 0, 0.28);
      stool2.position.set(0.30, 0, 0.28);
      content.add(stool1, stool2);

      const leafGuide = makeFloorGuide(w, openD, backZ + openD / 2, 0xf59e0b);
      const clearGuide = makeFloorGuide(w, clearanceFront, backZ + openD + clearanceFront / 2, 0x38bdf8);
      content.add(leafGuide, clearGuide);
      root.userData.guideMeshes.push(leafGuide, clearGuide);

      root.userData.applyAnim = (t) => {
        leafPivot.rotation.x = -(Math.PI / 2) * t;
        legPivot.visible = t > 0.25;
        stool1.position.z = 0.24 + 0.52 * t;
        stool2.position.z = 0.24 + 0.52 * t;
      };
      root.userData.applyAnim(itemState.isOpen ? 1 : 0);
      break;
    }

    default: {
      box(content, spec?.w || 0.6, spec?.h || 0.6, spec?.d || 0.6, 0, (spec?.h || 0.6) / 2, 0, oak, true, true, true);
    }
  }

  // Subtle ambient-occlusion contact shadow beneath grounded furniture for natural realism
  if (spec && !['privacy_curtain', 'railing_planter'].includes(itemState.type)) {
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(spec.w * 1.18, spec.d * 1.18), getContactShadowMaterial());
    ao.rotation.x = -Math.PI / 2;
    ao.position.y = 0.0025;
    ao.renderOrder = 1;
    content.add(ao);
  }

  root.position.set(itemState.x, 0, itemState.z);
  root.rotation.y = itemState.rotY || 0;
  applyItemScale(root, itemState);
  if (itemState.colorHex) applyItemColor(root, itemState.colorHex);
  return root;
}

export function updateConvertibleAnimations(items, meshesById, dt) {
  let anyChanged = false;
  const speed = 2.1;
  for (const item of items) {
    const spec = getCatalogItem(item.type);
    if (!spec || !spec.convertible) continue;
    const target = item.isOpen ? 1 : 0;
    const prev = item.animProgress ?? target;
    if (Math.abs(target - prev) > 0.001) {
      const step = Math.sign(target - prev) * Math.min(Math.abs(target - prev), dt * speed);
      item.animProgress = prev + step;
      const p = item.animProgress;
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const mesh = meshesById.get(item.id);
      if (mesh && mesh.userData.applyAnim) mesh.userData.applyAnim(eased);
      anyChanged = true;
    }
  }
  return anyChanged;
}

export { cm };
