/**
 * 3BHK (Tower 17, Unit 02) & 2BHK Apartment — Interactive 3D Walkthrough & Space Planner
 * Full Delta Edition:
 * - Sample Designs Gallery (4 Built-In Presets + User Custom Saved Samples in localStorage + JSON)
 * - Multi-Floor-Plan Engine (3BHK Unit 02 + Compact 2BHK 1,050 sq ft)
 * - Room-Level "Swap Room Sample" presets
 * - Floating Click-to-Select Inspector (W/D/H cm, X/Z m, 0-360° rot, 8 Color Swatches)
 * - 0.1 m Grid Snap, Duplicate (Ctrl+D), Delete (Del/Backspace), Undo/Redo (Ctrl+Z / Ctrl+Y)
 * - Stage 1–6 Step-by-Step Build Timeline with Play Build animation
 * - Preserved: Daylight/Evening, Live Dimensions & <3ft Clearances, 1080p PNG/WebM Export, ESC / Right-Click FPS Exit
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  FLOOR_PLANS, BUILD_STAGES, COLOR_SWATCHES, FURNITURE_CATALOG,
  SAMPLE_PRESETS, ROOM_PRESET_LIBRARY, LIVING_OPTIONS, ROOM_DESIGN_OPTIONS, KIDS_ROOM_ASSIGNMENTS, EYE_HEIGHT,
  buildWallColliders, findRoomAt, getCatalogItem,
  getItemWorldAABB, formatAreaDual, formatDimsDual, computeTightClearances,
} from './layout_math.js?v=10';
import { buildArchitecture } from './architecture.js?v=10';
import { createFurnitureMesh, updateConvertibleAnimations, applyItemColor, applyItemScale } from './furniture.js?v=10';

const STORAGE_KEY = 'b07_t17_custom_samples_v1';
const BEARING_STORAGE_KEY = 'b07_t17_deck_bearing_deg';

// ============================================================
// DOM References
// ============================================================
const canvas = document.getElementById('scene-canvas');
const viewportEl = document.getElementById('viewport-container');
const dimOverlay = document.getElementById('dimension-overlay');
const fpsHud = document.getElementById('fps-hud');
const fpsRoomBadge = document.getElementById('fps-room-indicator');
const recHud = document.getElementById('recording-hud');
const recStageEl = document.getElementById('rec-stage');
const recTimerEl = document.getElementById('rec-timer');
const dropBanner = document.getElementById('drop-banner');
const viewportHint = document.getElementById('viewport-hint');
const toastEl = document.getElementById('toast');
const clearanceSummary = document.getElementById('clearance-summary');
const sidebarEl = document.getElementById('sidebar');
const catalogListEl = document.getElementById('catalog-list');
const convertiblesListEl = document.getElementById('convertibles-list');
const inspectorContentEl = document.getElementById('inspector-content');
const brandPlanTitle = document.getElementById('brand-plan-title');
const brandSampleSub = document.getElementById('brand-sample-sub');
const roomPillsContainer = document.getElementById('room-pills-container');
const roomSwapWrap = document.getElementById('room-swap-wrap');
const roomSwapSelect = document.getElementById('room-swap-select');

// All-Room Options panel refs
const btnLivingOptions = document.getElementById('btn-living-options');
const livingOptionsBar = document.getElementById('living-options-bar');
const loKicker = document.getElementById('lo-kicker');
const loRoomTabs = document.getElementById('lo-room-tabs');
const loPills = document.getElementById('lo-pills');
const loTitle = document.getElementById('lo-title');
const loTag = document.getElementById('lo-tag');
const loSummary = document.getElementById('lo-summary');
const loToggleStorage = document.getElementById('lo-toggle-storage');
const loKidsPills = document.getElementById('lo-kids-pills');
let activeKidsAssignId = 'kids_in_bed1';
let activeOptionsRoomKey = 'living';
const activeOptionByRoom = {
  living: ROOM_DESIGN_OPTIONS.living.options[0].id,
  deck: ROOM_DESIGN_OPTIONS.deck.options[0].id,
  kitchen: ROOM_DESIGN_OPTIONS.kitchen.options[0].id,
  bedroom2: ROOM_DESIGN_OPTIONS.bedroom2.options[0].id,
  bedroom1: ROOM_DESIGN_OPTIONS.bedroom1.options[0].id,
  bedroom3: ROOM_DESIGN_OPTIONS.bedroom3.options[0].id,
};

// Dimensions opt-in popover refs
const dimPopover = document.getElementById('dimensions-popover');
const chkDimRoom = document.getElementById('chk-dim-room');
const chkDimFurn = document.getElementById('chk-dim-furn');
const chkDimSelected = document.getElementById('chk-dim-selected');
const chkDimClearance = document.getElementById('chk-dim-clearance');

// Floating inspector refs
const fiEl = document.getElementById('floating-inspector');
const fiTitle = document.getElementById('fi-title');
const fiRoom = document.getElementById('fi-room');
const fiStage = document.getElementById('fi-stage');
const fiDimsDual = document.getElementById('fi-dims-dual');
const fiW = document.getElementById('fi-w');
const fiD = document.getElementById('fi-d');
const fiH = document.getElementById('fi-h');
const fiX = document.getElementById('fi-x');
const fiZ = document.getElementById('fi-z');
const fiRot = document.getElementById('fi-rot');
const fiRotVal = document.getElementById('fi-rot-val');
const fiSwatches = document.getElementById('fi-swatches');
const fiToggleConv = document.getElementById('fi-toggle-conv');
const fiToggleLock = document.getElementById('fi-toggle-lock');
const btnLockFurniture = document.getElementById('btn-lock-furniture');
const btnPanMode = document.getElementById('btn-pan-mode');
const compassRoseSvg = document.getElementById('compass-rose-svg');
const compassFacingSelect = document.getElementById('compass-facing-select');
const compassRoomDirs = document.getElementById('compass-room-dirs');

// Stage timeline refs
const btnPlayBuild = document.getElementById('btn-play-build');
const stageDescEl = document.getElementById('stage-desc');

// Samples drawer refs
const samplesDrawer = document.getElementById('samples-drawer');
const builtinSamplesGrid = document.getElementById('builtin-samples-grid');
const customSamplesGrid = document.getElementById('custom-samples-grid');
const customSampleNameInput = document.getElementById('custom-sample-name');

// ============================================================
// Renderer, Scene & Cameras
// ============================================================
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#c8d9eb');
scene.fog = new THREE.Fog('#c8d9eb', 34, 72);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const perspCam = new THREE.PerspectiveCamera(48, 16 / 9, 0.15, 110);
const orthoCam = new THREE.OrthographicCamera(-12, 12, 8, -8, 0.1, 100);
orthoCam.up.set(0, 0, -1);

const orbitControls = new OrbitControls(perspCam, canvas);
orbitControls.enableDamping = true;
orbitControls.dampingFactor = 0.07;
orbitControls.maxPolarAngle = Math.PI * 0.485;
orbitControls.minDistance = 1.6;
orbitControls.maxDistance = 42;
orbitControls.enablePan = true;
orbitControls.screenSpacePanning = true;
orbitControls.panSpeed = 1.0;

const planControls = new OrbitControls(orthoCam, canvas);
planControls.enableRotate = false;
planControls.enableDamping = true;
planControls.dampingFactor = 0.1;
planControls.screenSpacePanning = true;
planControls.enablePan = true;
planControls.panSpeed = 1.15;
planControls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
planControls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };

// Lighting Rig
const hemiLight = new THREE.HemisphereLight('#eef5ff', '#8b7e6d', 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fff6e5', 2.25);
sunLight.position.set(4.5, 19.0, 17.5);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 52;
sunLight.shadow.camera.left = -16;
sunLight.shadow.camera.right = 20;
sunLight.shadow.camera.top = 14;
sunLight.shadow.camera.bottom = -14;
sunLight.shadow.bias = -0.0003;
sunLight.shadow.normalBias = 0.03;
sunLight.shadow.radius = 3;
scene.add(sunLight, sunLight.target);

const fillLight = new THREE.DirectionalLight('#c5daf5', 0.55);
fillLight.position.set(18, 12, -10);
scene.add(fillLight);

// Dynamic Architecture + Furniture + Highlights
let activePlan = FLOOR_PLANS['3bhk_unit02'];
let activeSampleId = SAMPLE_PRESETS[0].id;
let activeSampleName = SAMPLE_PRESETS[0].name;
let activeRoomKey = 'full';

let archObj = null;
let wallColliders = [];

const furnitureGroup = new THREE.Group();
furnitureGroup.name = 'Furniture';
scene.add(furnitureGroup);

const clearanceGroup = new THREE.Group();
clearanceGroup.name = 'ClearanceWarnings';
scene.add(clearanceGroup);

const selectionRing = new THREE.Mesh(
  new THREE.RingGeometry(0.1, 0.14, 32),
  new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
);
selectionRing.rotation.x = -Math.PI / 2;
selectionRing.position.y = 0.025;
selectionRing.visible = false;
scene.add(selectionRing);

// ============================================================
// App State
// ============================================================
let viewMode = 'dollhouse';
let isEvening = false;
let showRoomDims = false;
let showFurnDims = false;
let showSelectedDim = true;
let showClearances = false;
let showGuides = false;
let gridSnapEnabled = true;
let furnitureLocked = true; // Locked by default so orbiting never moves furniture accidentally
let panMode = false;
let deckBearingDeg = Number(localStorage.getItem(BEARING_STORAGE_KEY) ?? 180);
if (Number.isNaN(deckBearingDeg)) deckBearingDeg = 180;
let lastCompassDeg = null;
const compassTmpDir = new THREE.Vector3();
let pendingTapId = null;
let downClientX = 0;
let downClientY = 0;
let currentStage = 6;
let buildPlayTimer = null;

let furnitureItems = [];
const meshesById = new Map();
let selectedId = null;
let tightWarnings = [];
let uidCounter = 200;

// Undo / Redo History Stacks
const undoStack = [];
const redoStack = [];
const MAX_HISTORY = 40;

let camLerp = null;

const fpsState = {
  yaw: Math.PI, pitch: -0.05, keys: new Set(),
  pointerLocked: false, wasPointerLocked: false,
  draggingLook: false, lastDragX: 0, lastDragY: 0,
};

let draggingItemId = null;
let dragMoved = false;
let preDragSnapshot = null;
const raycaster = new THREE.Raycaster();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const pointerNDC = new THREE.Vector2();
const dragOffset = new THREE.Vector3();

const tourState = {
  active: false, recorder: null, chunks: [],
  segIndex: 0, segElapsed: 0, totalElapsed: 0,
  startPos: new THREE.Vector3(), startLook: new THREE.Vector3(),
  triggered: new Set(),
};

// ============================================================
// Utilities
// ============================================================
let toastTimer = null;
function showToast(msg, duration = 2600) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), duration);
}

function getActiveCamera() {
  return viewMode === 'plan2d' ? orthoCam : perspCam;
}

function snapVal(v, step = 0.1) {
  return Math.round(v / step) * step;
}

function resizeRenderer(forceW = null, forceH = null) {
  const w = forceW || viewportEl.clientWidth || 1280;
  const h = forceH || viewportEl.clientHeight || 720;
  renderer.setSize(w, h, forceW === null);
  perspCam.aspect = w / h;
  perspCam.updateProjectionMatrix();

  const aspect = w / h;
  const span = activePlan.id === '2bhk_compact' ? 10.6 : 12.6;
  orthoCam.left = (-span * aspect) / 2;
  orthoCam.right = (span * aspect) / 2;
  orthoCam.top = span / 2;
  orthoCam.bottom = -span / 2;
  orthoCam.updateProjectionMatrix();
}

// ============================================================
// Floor Plan Architecture Builder / Switcher
// ============================================================
function switchFloorPlan(planId) {
  const plan = FLOOR_PLANS[planId] || FLOOR_PLANS['3bhk_unit02'];
  activePlan = plan;

  if (archObj) {
    scene.remove(archObj.archGroup);
    scene.remove(archObj.ceilingGroup);
  }
  archObj = buildArchitecture(plan);
  scene.add(archObj.archGroup);
  scene.add(archObj.ceilingGroup);

  wallColliders = buildWallColliders(plan);
  sunLight.target.position.set(plan.bounds.centerX, 0, plan.bounds.centerZ);
  brandPlanTitle.textContent = plan.name;

  // Rebuild room pills for this plan
  roomPillsContainer.innerHTML = '';
  for (const rp of plan.roomPills) {
    const b = document.createElement('button');
    b.className = 'room-pill';
    b.dataset.room = rp.key;
    b.textContent = rp.label;
    b.addEventListener('click', () => jumpToRoomPreset(rp.key));
    roomPillsContainer.appendChild(b);
  }

  // Apply current lighting state to newly built lights/fixtures
  setLighting(isEvening);
  setBuildStage(currentStage, false);

  // Reset camera to full flat
  const full = plan.roomPresets.full;
  perspCam.position.set(...full.pos);
  orbitControls.target.set(...full.target);
  orbitControls.update();
  orthoCam.position.set(plan.bounds.centerX, 26, plan.bounds.centerZ);
  orthoCam.lookAt(plan.bounds.centerX, 0, plan.bounds.centerZ);
  planControls.target.set(plan.bounds.centerX, 0, plan.bounds.centerZ);
  planControls.update();
  resizeRenderer();

  activeRoomKey = 'full';
  updateRoomSwapDropdown();
}

// ============================================================
// Undo / Redo History Stack
// ============================================================
function captureStateSnapshot() {
  return {
    planId: activePlan.id,
    sampleId: activeSampleId,
    sampleName: activeSampleName,
    items: furnitureItems.map((it) => ({ ...it })),
  };
}

function updateHistoryButtons() {
  document.getElementById('btn-undo').disabled = undoStack.length === 0;
  document.getElementById('btn-redo').disabled = redoStack.length === 0;
}

function pushHistory(snapshot = null) {
  undoStack.push(snapshot || captureStateSnapshot());
  if (undoStack.length > MAX_HISTORY) undoStack.shift();
  redoStack.length = 0;
  updateHistoryButtons();
}

function restoreSnapshot(snap) {
  if (!snap) return;
  if (snap.planId !== activePlan.id) {
    switchFloorPlan(snap.planId);
  }
  activeSampleId = snap.sampleId;
  activeSampleName = snap.sampleName;
  brandSampleSub.textContent = activeSampleName;
  loadFurniture(snap.items, false);
  updateHistoryButtons();
}

function undo() {
  if (undoStack.length === 0) return;
  redoStack.push(captureStateSnapshot());
  const prev = undoStack.pop();
  restoreSnapshot(prev);
  showToast('Undid last change');
}

function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(captureStateSnapshot());
  const next = redoStack.pop();
  restoreSnapshot(next);
  showToast('Redid change');
}

// ============================================================
// Furniture Management (Live Editable + Custom Dimensions & Swatches)
// ============================================================
function loadFurniture(sourceList, resetSelection = true) {
  while (furnitureGroup.children.length) furnitureGroup.remove(furnitureGroup.children[0]);
  meshesById.clear();

  furnitureItems = sourceList.map((it) => {
    const spec = getCatalogItem(it.type);
    return {
      ...it,
      buildStage: it.buildStage || spec?.buildStage || 5,
      isOpen: Boolean(it.isOpen),
      animProgress: it.isOpen ? 1 : 0,
    };
  });

  for (const item of furnitureItems) {
    const mesh = createFurnitureMesh(item);
    mesh.visible = item.buildStage <= currentStage;
    meshesById.set(item.id, mesh);
    furnitureGroup.add(mesh);
  }

  if (resetSelection) selectedId = null;
  else if (selectedId && !meshesById.has(selectedId)) selectedId = null;

  updateSelectionVisual();
  refreshClearances();
  renderConvertiblesTab();
  renderInspectorTab();
  syncFloatingInspector();
}

function addFurnitureItem(type, x, z, rotY = 0) {
  const spec = getCatalogItem(type);
  if (!spec) return null;
  pushHistory();
  const sx = gridSnapEnabled ? snapVal(x, 0.1) : x;
  const sz = gridSnapEnabled ? snapVal(z, 0.1) : z;
  const room = findRoomAt(sx, sz, activePlan);
  const newItem = {
    id: `custom_${++uidCounter}`,
    type,
    room: room ? room.id : (activePlan.rooms[0]?.id || 'living'),
    buildStage: spec.buildStage || 5,
    x: sx, z: sz, rotY,
    isOpen: false, animProgress: 0,
    label: spec.name,
  };
  furnitureItems.push(newItem);
  const mesh = createFurnitureMesh(newItem);
  mesh.visible = newItem.buildStage <= currentStage;
  meshesById.set(newItem.id, mesh);
  furnitureGroup.add(mesh);

  // Auto-advance build stage if adding an item mapped above current stage
  if (newItem.buildStage > currentStage) {
    setBuildStage(newItem.buildStage, false);
  }

  selectFurniture(newItem.id);
  refreshClearances();
  renderConvertiblesTab();
  showToast(`Added ${spec.name} (Stage ${newItem.buildStage})`);
  return newItem;
}

function duplicateSelected() {
  if (!selectedId) return;
  const src = furnitureItems.find((i) => i.id === selectedId);
  if (!src) return;
  pushHistory();
  const copy = {
    ...src,
    id: `dup_${++uidCounter}`,
    x: snapVal(src.x + 0.4, 0.1),
    z: snapVal(src.z + 0.4, 0.1),
  };
  furnitureItems.push(copy);
  const mesh = createFurnitureMesh(copy);
  mesh.visible = copy.buildStage <= currentStage;
  meshesById.set(copy.id, mesh);
  furnitureGroup.add(mesh);
  selectFurniture(copy.id);
  refreshClearances();
  renderConvertiblesTab();
  showToast(`Duplicated ${copy.label || getCatalogItem(copy.type)?.name}`);
}

function removeFurnitureItem(id) {
  const idx = furnitureItems.findIndex((i) => i.id === id);
  if (idx === -1) return;
  pushHistory();
  const mesh = meshesById.get(id);
  if (mesh) furnitureGroup.remove(mesh);
  meshesById.delete(id);
  furnitureItems.splice(idx, 1);
  if (selectedId === id) selectedId = null;
  updateSelectionVisual();
  refreshClearances();
  renderConvertiblesTab();
  renderInspectorTab();
  syncFloatingInspector();
  showToast('Item removed (Ctrl+Z to undo)');
}

function selectFurniture(id) {
  selectedId = id;
  updateSelectionVisual();
  renderInspectorTab();
  syncFloatingInspector();
}

function updateSelectionVisual() {
  if (!selectedId || viewMode === 'fps') {
    selectionRing.visible = false;
    updateGuideVisibility();
    return;
  }
  const item = furnitureItems.find((i) => i.id === selectedId);
  if (!item || item.buildStage > currentStage) {
    selectionRing.visible = false;
    return;
  }
  const aabb = getItemWorldAABB(item);
  const rad = Math.max(aabb.maxX - aabb.minX, aabb.maxZ - aabb.minZ) * 0.62;
  selectionRing.position.set(aabb.cx, 0.025, aabb.cz);
  selectionRing.scale.set(rad / 0.12, rad / 0.12, 1);
  selectionRing.visible = true;
  updateGuideVisibility();
}

function updateGuideVisibility() {
  for (const item of furnitureItems) {
    const mesh = meshesById.get(item.id);
    if (!mesh || !mesh.userData.guideMeshes?.length) continue;
    const vis = viewMode !== 'fps' && item.buildStage <= currentStage && (showGuides || item.id === selectedId || item.isOpen);
    mesh.userData.guideMeshes.forEach((gm) => { gm.visible = vis; });
  }
}

function toggleConvertible(id, forceState = null) {
  const item = furnitureItems.find((i) => i.id === id);
  if (!item) return;
  const spec = getCatalogItem(item.type);
  if (!spec || !spec.convertible) return;
  item.isOpen = forceState !== null ? forceState : !item.isOpen;
  renderConvertiblesTab();
  renderInspectorTab();
  syncFloatingInspector();
  showToast(`${item.label || spec.name}: ${item.isOpen ? 'Opening' : 'Folding'}`);
}

// ============================================================
// Floating Click-to-Select Inspector Bindings
// ============================================================
function syncFloatingInspector() {
  if (!selectedId || viewMode === 'fps' || tourState.active) {
    fiEl.classList.add('hidden');
    return;
  }
  const item = furnitureItems.find((i) => i.id === selectedId);
  if (!item) {
    fiEl.classList.add('hidden');
    return;
  }
  const spec = getCatalogItem(item.type);
  const room = activePlan.rooms.find((r) => r.id === item.room);
  const aabb = getItemWorldAABB(item);
  const dual = formatDimsDual(aabb.dims.w, aabb.dims.d, aabb.dims.h);

  fiEl.classList.remove('hidden');
  fiTitle.textContent = item.label || spec.name;
  fiRoom.textContent = room ? room.shortName : item.room;
  fiStage.textContent = `Stage ${item.buildStage}`;
  fiDimsDual.textContent = `${dual.cm}  (${dual.ft})`;

  fiW.value = Math.round((item.customW || spec.w) * 100);
  fiD.value = Math.round((item.customD || spec.d) * 100);
  fiH.value = Math.round((item.customH || spec.h) * 100);
  fiX.value = item.x.toFixed(2);
  fiZ.value = item.z.toFixed(2);
  const deg = (Math.round(((item.rotY || 0) * 180) / Math.PI) % 360 + 360) % 360;
  fiRot.value = deg;
  fiRotVal.textContent = `${deg}°`;
  fiX.disabled = furnitureLocked;
  fiZ.disabled = furnitureLocked;
  fiRot.disabled = furnitureLocked;
  fiToggleLock.textContent = furnitureLocked ? 'Unlock to Move' : 'Lock Position';
  fiToggleLock.classList.toggle('locked', furnitureLocked);
  fiToggleLock.classList.toggle('unlocked', !furnitureLocked);

  if (spec.convertible) {
    fiToggleConv.classList.remove('hidden');
    fiToggleConv.textContent = item.isOpen ? 'Fold / Close' : 'Open / Unfold';
    fiToggleConv.classList.toggle('is-open', item.isOpen);
  } else {
    fiToggleConv.classList.add('hidden');
  }

  // Render color swatches
  fiSwatches.innerHTML = '';
  for (const sw of COLOR_SWATCHES) {
    const b = document.createElement('button');
    b.className = 'swatch-btn' + (sw.hex === null ? ' default-swatch' : '') + ((item.colorHex || null) === sw.hex ? ' active' : '');
    if (sw.hex) b.style.background = sw.hex;
    b.title = sw.name;
    b.addEventListener('click', () => {
      pushHistory();
      item.colorHex = sw.hex;
      applyItemColor(meshesById.get(item.id), sw.hex);
      syncFloatingInspector();
      showToast(`${item.label || spec.name} → ${sw.name}`);
    });
    fiSwatches.appendChild(b);
  }
}

function applyInspectorDimensionEdit() {
  const item = furnitureItems.find((i) => i.id === selectedId);
  if (!item) return;
  const spec = getCatalogItem(item.type);
  pushHistory();
  const wCm = Math.max(15, Math.min(400, Number(fiW.value) || spec.w * 100));
  const dCm = Math.max(10, Math.min(350, Number(fiD.value) || spec.d * 100));
  const hCm = Math.max(15, Math.min(300, Number(fiH.value) || spec.h * 100));
  item.customW = wCm / 100;
  item.customD = dCm / 100;
  item.customH = hCm / 100;
  applyItemScale(meshesById.get(item.id), item);
  updateSelectionVisual();
  refreshClearances();
  syncFloatingInspector();
  renderInspectorTab();
}

[fiW, fiD, fiH].forEach((inp) => inp.addEventListener('change', applyInspectorDimensionEdit));

function setFurnitureLocked(locked, notify = true) {
  furnitureLocked = locked;
  btnLockFurniture.textContent = locked ? '🔒 Locked' : '🔓 Move Mode';
  btnLockFurniture.classList.toggle('locked', locked);
  btnLockFurniture.classList.toggle('unlocked', !locked);
  if (locked && draggingItemId) {
    draggingItemId = null;
    preDragSnapshot = null;
    if (viewMode === 'dollhouse') orbitControls.enabled = true;
    if (viewMode === 'plan2d') planControls.enabled = true;
  }
  if (viewMode !== 'fps') {
    viewportHint.textContent = locked
      ? '🔒 Furniture Locked — drag safely to rotate · Click item to inspect · Press L to unlock'
      : '🔓 Move Mode — drag furniture to reposition (0.1m snap) · Press L to lock';
  }
  syncFloatingInspector();
  if (notify) {
    showToast(locked ? 'Furniture locked — safe to rotate view' : 'Move Mode enabled — drag furniture to reposition');
  }
}

btnLockFurniture.addEventListener('click', () => setFurnitureLocked(!furnitureLocked));
fiToggleLock.addEventListener('click', () => setFurnitureLocked(!furnitureLocked));

[fiX, fiZ].forEach((inp) => inp.addEventListener('change', () => {
  if (furnitureLocked) return;
  const item = furnitureItems.find((i) => i.id === selectedId);
  if (!item) return;
  pushHistory();
  item.x = Number(fiX.value) || 0;
  item.z = Number(fiZ.value) || 0;
  const r = findRoomAt(item.x, item.z, activePlan);
  if (r) item.room = r.id;
  meshesById.get(item.id)?.position.set(item.x, 0, item.z);
  updateSelectionVisual();
  refreshClearances();
  syncFloatingInspector();
  renderInspectorTab();
}));

let rotHistoryPushed = false;
fiRot.addEventListener('pointerdown', () => { rotHistoryPushed = false; });
fiRot.addEventListener('input', () => {
  if (furnitureLocked) return;
  const item = furnitureItems.find((i) => i.id === selectedId);
  if (!item) return;
  if (!rotHistoryPushed) { pushHistory(); rotHistoryPushed = true; }
  const deg = Number(fiRot.value) || 0;
  fiRotVal.textContent = `${deg}°`;
  item.rotY = (deg * Math.PI) / 180;
  const mesh = meshesById.get(item.id);
  if (mesh) mesh.rotation.y = item.rotY;
  updateSelectionVisual();
  refreshClearances();
});

fiToggleConv.addEventListener('click', () => { if (selectedId) toggleConvertible(selectedId); });
document.getElementById('fi-duplicate').addEventListener('click', duplicateSelected);
document.getElementById('fi-delete').addEventListener('click', () => { if (selectedId) removeFurnitureItem(selectedId); });
document.getElementById('fi-close').addEventListener('click', () => selectFurniture(null));

// ============================================================
// Sample Designs Gallery & Custom Saved Samples (localStorage + JSON)
// ============================================================
function getCustomSamples() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveCustomSamplesList(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function buildThumbnailSVG(planId, items) {
  const plan = FLOOR_PLANS[planId] || FLOOR_PLANS['3bhk_unit02'];
  const b = plan.bounds;
  const pad = 0.7;
  const vx = b.minX - pad;
  const vz = b.minZ - pad;
  const vw = (b.maxX - b.minX) + pad * 2;
  const vh = (b.maxZ - b.minZ) + pad * 2;

  const roomRects = plan.rooms.map((r) => {
    const fill = r.floor === 'vitrified' ? '#243447'
      : r.floor === 'wood' ? '#3d2f24'
      : r.floor === 'deck_tile' ? '#1f362d'
      : r.floor === 'bath_tile' ? '#1f2d38'
      : '#2c3036';
    return `<rect x="${r.x1.toFixed(2)}" y="${r.z1.toFixed(2)}" width="${(r.x2 - r.x1).toFixed(2)}" height="${(r.z2 - r.z1).toFixed(2)}" fill="${fill}" stroke="#94a3b8" stroke-width="0.14"/>`;
  }).join('');

  const itemRects = (items || []).map((it) => {
    const box = getItemWorldAABB(it);
    const col = it.buildStage === 4 ? '#38bdf8' : it.buildStage === 3 ? '#f59e0b' : '#cbd5e1';
    return `<rect x="${box.minX.toFixed(2)}" y="${box.minZ.toFixed(2)}" width="${Math.max(0.2, box.maxX - box.minX).toFixed(2)}" height="${Math.max(0.2, box.maxZ - box.minZ).toFixed(2)}" fill="${col}" fill-opacity="0.72" rx="0.06"/>`;
  }).join('');

  return `<svg viewBox="${vx.toFixed(2)} ${vz.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}" preserveAspectRatio="xMidYMid meet">${roomRects}${itemRects}</svg>`;
}

function applySamplePreset(preset) {
  if (!preset) return;
  pushHistory();
  if (preset.planId && preset.planId !== activePlan.id) {
    switchFloorPlan(preset.planId);
  }
  activeSampleId = preset.id;
  activeSampleName = preset.name;
  brandSampleSub.textContent = preset.name;
  loadFurniture(preset.items || []);
  setBuildStage(6, false);
  samplesDrawer.classList.add('hidden');
  jumpToRoomPreset('full', false);
  showToast(`Loaded "${preset.name}" — freely editable!`);
}

function saveCurrentAsCustomSample(downloadJson = true) {
  const rawName = customSampleNameInput.value.trim();
  const list = getCustomSamples();
  const name = rawName || `My Custom ${activePlan.shortName} #${list.length + 1}`;
  const custom = {
    id: `custom_sample_${Date.now()}`,
    name,
    badge: 'Custom Saved',
    sqft: activePlan.sqft,
    planId: activePlan.id,
    savedAt: new Date().toLocaleString(),
    description: `User-customized ${activePlan.shortName} with ${furnitureItems.length} editable items.`,
    items: furnitureItems.map((it) => ({ ...it })),
  };
  list.unshift(custom);
  saveCustomSamplesList(list);
  activeSampleId = custom.id;
  activeSampleName = custom.name;
  brandSampleSub.textContent = custom.name;
  customSampleNameInput.value = '';
  renderSamplesGallery();

  if (downloadJson) {
    const blob = new Blob([JSON.stringify(custom, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/[^a-z0-9_-]+/gi, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }
  showToast(`Saved "${name}" to Sample Gallery!`);
}

function renderSamplesGallery() {
  builtinSamplesGrid.innerHTML = '';
  for (const s of SAMPLE_PRESETS) {
    const card = document.createElement('div');
    card.className = 'sample-card' + (activeSampleId === s.id ? ' active-sample' : '');
    card.innerHTML = `
      <div class="sample-thumb">${buildThumbnailSVG(s.planId, s.items)}</div>
      <div class="sample-card-title">${s.name}</div>
      <div class="sample-badges">
        <span class="sample-badge">${s.badge}</span>
        <span class="sample-badge blue">${s.sqft}</span>
        <span class="sample-badge blue">${s.items.length} items</span>
      </div>
      <div class="sample-card-desc">${s.description}</div>
      <div class="sample-card-actions">
        <button class="action-btn small primary" style="flex:1" data-apply="${s.id}">Apply Sample (Keep Editable)</button>
      </div>
    `;
    card.querySelector('[data-apply]').addEventListener('click', () => applySamplePreset(s));
    builtinSamplesGrid.appendChild(card);
  }

  const customs = getCustomSamples();
  customSamplesGrid.innerHTML = '';
  if (customs.length === 0) {
    customSamplesGrid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">No saved custom samples yet. Modify any layout and click <strong>Save Current as My Custom Sample</strong>.</div>';
    return;
  }
  for (const cs of customs) {
    const card = document.createElement('div');
    card.className = 'sample-card' + (activeSampleId === cs.id ? ' active-sample' : '');
    card.innerHTML = `
      <div class="sample-thumb">${buildThumbnailSVG(cs.planId, cs.items)}</div>
      <div class="sample-card-title">${cs.name}</div>
      <div class="sample-badges">
        <span class="sample-badge">Saved</span>
        <span class="sample-badge blue">${cs.sqft || 'Custom'}</span>
        <span class="sample-badge blue">${(cs.items || []).length} items</span>
      </div>
      <div class="sample-card-desc">${cs.description || ''}<br/><small>${cs.savedAt || ''}</small></div>
      <div class="sample-card-actions">
        <button class="action-btn small primary" style="flex:1" data-apply-c="${cs.id}">Apply</button>
        <button class="action-btn small" data-exp-c="${cs.id}">JSON</button>
        <button class="action-btn small danger" data-del-c="${cs.id}">Del</button>
      </div>
    `;
    card.querySelector('[data-apply-c]').addEventListener('click', () => applySamplePreset(cs));
    card.querySelector('[data-exp-c]').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(cs, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cs.name.replace(/[^a-z0-9_-]+/gi, '_')}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2500);
    });
    card.querySelector('[data-del-c]').addEventListener('click', () => {
      saveCustomSamplesList(getCustomSamples().filter((x) => x.id !== cs.id));
      renderSamplesGallery();
      showToast('Deleted custom sample');
    });
    customSamplesGrid.appendChild(card);
  }
}

// ============================================================
// Room-Level Quick Preset Swap ("Swap Room Sample")
// ============================================================
function updateRoomSwapDropdown() {
  const options = ROOM_PRESET_LIBRARY[activeRoomKey];
  if (!options || !options.length) {
    roomSwapWrap.classList.add('hidden');
  } else {
    roomSwapWrap.classList.remove('hidden');
    roomSwapSelect.innerHTML = `<option value="">Choose preset…</option>` +
      options.map((op) => `<option value="${op.id}">${op.name}</option>`).join('');
  }
  if (activePlan.id !== '3bhk_unit02') {
    livingOptionsBar.classList.add('hidden');
    btnLivingOptions.classList.remove('active');
  }
}

function renderLivingOptionsBar() {
  const group = ROOM_DESIGN_OPTIONS[activeOptionsRoomKey] || ROOM_DESIGN_OPTIONS.living;
  const activeOptId = activeOptionByRoom[activeOptionsRoomKey] || group.options[0].id;
  const opt = group.options.find((o) => o.id === activeOptId) || group.options[0];

  loKicker.textContent = group.title;
  loTitle.textContent = opt.name;
  loTag.textContent = opt.storageTag;
  loSummary.textContent = opt.summary;

  loRoomTabs.innerHTML = '';
  for (const [key, g] of Object.entries(ROOM_DESIGN_OPTIONS)) {
    const t = document.createElement('button');
    t.className = 'lo-room-tab' + (key === activeOptionsRoomKey ? ' active' : '');
    let tabLabel = g.label;
    if (key === 'bedroom3' && activeKidsAssignId === 'kids_in_bed3') tabLabel = "Bed-3 · Kids' (9)";
    if (key === 'bedroom2' && activeKidsAssignId === 'kids_in_bed2') tabLabel = "Master · Kids' (8)";
    t.textContent = tabLabel;
    t.addEventListener('click', () => {
      activeOptionsRoomKey = key;
      renderLivingOptionsBar();
      jumpToRoomPreset(key, true);
    });
    loRoomTabs.appendChild(t);
  }

  loPills.innerHTML = '';
  for (const o of group.options) {
    const b = document.createElement('button');
    const isKidsOpt = o.id.includes('kids') || o.shortTitle.startsWith('Kids');
    b.className = 'lo-pill' + (isKidsOpt ? ' kids-opt' : '') + (o.id === activeOptId ? ' active' : '');
    b.textContent = o.shortTitle;
    b.addEventListener('click', () => {
      activeOptionByRoom[activeOptionsRoomKey] = o.id;
      applyRoomPreset(activeOptionsRoomKey, o.id);
      renderLivingOptionsBar();
      jumpToRoomPreset(activeOptionsRoomKey, true);
    });
    loPills.appendChild(b);
  }

  loKidsPills.innerHTML = '';
  for (const ka of KIDS_ROOM_ASSIGNMENTS) {
    const kb = document.createElement('button');
    kb.className = 'lo-kids-pill' + (ka.id === activeKidsAssignId ? ' active' : '');
    kb.textContent = ka.label;
    kb.title = ka.title;
    kb.addEventListener('click', () => applyKidsRoomAssignment(ka.id));
    loKidsPills.appendChild(kb);
  }
}

function applyKidsRoomAssignment(assignId) {
  const assign = KIDS_ROOM_ASSIGNMENTS.find((k) => k.id === assignId);
  if (!assign) return;
  if (activePlan.id !== '3bhk_unit02') applySamplePreset(SAMPLE_PRESETS[0]);
  pushHistory();
  activeKidsAssignId = assignId;
  let updated = [...furnitureItems];
  for (const [roomId, presetId] of Object.entries(assign.roomPresets)) {
    const p = ROOM_PRESET_LIBRARY[roomId]?.find((x) => x.id === presetId);
    if (!p) continue;
    updated = updated.filter((it) => it.room !== roomId);
    updated.push(...p.items.map((it) => ({ ...it, id: `${it.id}_${++uidCounter}` })));
    activeOptionByRoom[roomId] = presetId;
  }
  loadFurniture(updated, true);
  setBuildStage(Math.max(currentStage, 5), false);
  const focusRoom = assignId === 'kids_in_bed3' ? 'bedroom3' : assignId === 'kids_in_bed2' ? 'bedroom2' : 'bedroom1';
  activeOptionsRoomKey = focusRoom;
  renderLivingOptionsBar();
  jumpToRoomPreset(focusRoom, true);
  showToast(assign.title, 3200);
}

function toggleLivingOptionsBar(forceShow = null) {
  if (activePlan.id !== '3bhk_unit02') {
    applySamplePreset(SAMPLE_PRESETS[0]);
    forceShow = true;
  }
  const shouldShow = forceShow !== null ? forceShow : livingOptionsBar.classList.contains('hidden');
  livingOptionsBar.classList.toggle('hidden', !shouldShow);
  btnLivingOptions.classList.toggle('active', shouldShow);
  if (shouldShow) {
    renderLivingOptionsBar();
    jumpToRoomPreset(activeOptionsRoomKey, true);
  }
}

btnLivingOptions.addEventListener('click', () => toggleLivingOptionsBar());
document.getElementById('lo-close').addEventListener('click', () => toggleLivingOptionsBar(false));
loToggleStorage.addEventListener('click', () => {
  const group = ROOM_DESIGN_OPTIONS[activeOptionsRoomKey] || ROOM_DESIGN_OPTIONS.living;
  const targetRooms = group.rooms || [activeOptionsRoomKey];
  const convs = furnitureItems.filter((it) => targetRooms.includes(it.room) && getCatalogItem(it.type)?.convertible);
  if (!convs.length) {
    showToast('No convertible storage items in this room option');
    return;
  }
  const anyClosed = convs.some((it) => !it.isOpen);
  convs.forEach((it) => { it.isOpen = anyClosed; });
  renderConvertiblesTab();
  renderInspectorTab();
  syncFloatingInspector();
  showToast(anyClosed ? 'Opening hidden room storage…' : 'Closing hidden room storage…');
});

function applyRoomPreset(roomId, presetId) {
  const list = ROOM_PRESET_LIBRARY[roomId];
  const chosen = list?.find((p) => p.id === presetId);
  if (!chosen) return;
  pushHistory();
  const replaceRooms = chosen.rooms || [roomId];
  const kept = furnitureItems.filter((it) => !replaceRooms.includes(it.room));
  const fresh = chosen.items.map((it) => ({ ...it, id: `${it.id}_${++uidCounter}` }));
  loadFurniture([...kept, ...fresh], true);
  setBuildStage(Math.max(currentStage, 5), false);
  showToast(`Applied: ${chosen.name}`);
}

roomSwapSelect.addEventListener('change', () => {
  if (!roomSwapSelect.value) return;
  applyRoomPreset(activeRoomKey, roomSwapSelect.value);
  roomSwapSelect.value = '';
});

// ============================================================
// Stage 1–6 Build Timeline
// ============================================================
function setBuildStage(stage, showNotification = true) {
  currentStage = Math.max(1, Math.min(6, stage));
  const meta = BUILD_STAGES.find((s) => s.id === currentStage);
  stageDescEl.textContent = meta ? meta.desc : '';

  document.querySelectorAll('.stage-pill').forEach((p) => {
    const s = Number(p.dataset.stage);
    p.classList.toggle('active', s === currentStage);
    p.classList.toggle('completed', s < currentStage);
  });

  if (archObj?.stageGroups) {
    for (let s = 1; s <= 6; s++) {
      if (archObj.stageGroups[s]) archObj.stageGroups[s].visible = s <= currentStage;
    }
  }
  // Hide raw concrete sub-floor whenever finish floors (Stage >= 2) are active to prevent z-fighting
  if (archObj?.rawSubFloorGroup) {
    archObj.rawSubFloorGroup.visible = currentStage < 2;
  }

  for (const it of furnitureItems) {
    const m = meshesById.get(it.id);
    if (m) m.visible = (it.buildStage || 5) <= currentStage;
  }

  updateSelectionVisual();
  if (showNotification && meta) showToast(`Stage ${meta.id}: ${meta.name}`, 1800);
}

function stopBuildPlayback() {
  if (buildPlayTimer) {
    clearInterval(buildPlayTimer);
    buildPlayTimer = null;
  }
  btnPlayBuild.classList.remove('playing');
  btnPlayBuild.textContent = '▶ Play Build';
}

function toggleBuildPlayback() {
  if (buildPlayTimer) {
    stopBuildPlayback();
    return;
  }
  setBuildStage(1, false);
  btnPlayBuild.classList.add('playing');
  btnPlayBuild.textContent = '■ Stop';
  let step = 1;
  buildPlayTimer = setInterval(() => {
    step++;
    if (step > 6) {
      stopBuildPlayback();
      showToast('Stage 1–6 build complete!');
      return;
    }
    setBuildStage(step, false);
  }, 1450);
}

// ============================================================
// Clearance Highlighting (< 90 cm / ~3 ft)
// ============================================================
function refreshClearances() {
  while (clearanceGroup.children.length) clearanceGroup.remove(clearanceGroup.children[0]);
  tightWarnings = computeTightClearances(furnitureItems);

  const count = tightWarnings.length;
  clearanceSummary.textContent = count === 0
    ? '✓ All clearances ≥ 3 ft (90 cm)'
    : `⚠ ${count} tight zone${count > 1 ? 's' : ''} < 3 ft (90 cm)`;
  clearanceSummary.classList.toggle('has-warn', count > 0);

  if (!showClearances) return;

  const barMat = new THREE.MeshBasicMaterial({ color: '#f43f5e', transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const capMat = new THREE.MeshBasicMaterial({ color: '#fda4af' });

  for (const w of tightWarnings) {
    const p1 = new THREE.Vector3(...w.p1);
    const p2 = new THREE.Vector3(...w.p2);
    const len = p1.distanceTo(p2);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.03, len), 0.025, 0.08), barMat);
    bar.position.set(mid.x, 0.03, mid.z);
    if (Math.abs(p2.z - p1.z) > Math.abs(p2.x - p1.x)) bar.rotation.y = Math.PI / 2;
    clearanceGroup.add(bar);
    for (const pt of [p1, p2]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 10), capMat);
      cap.position.set(pt.x, 0.035, pt.z);
      clearanceGroup.add(cap);
    }
  }
}

// ============================================================
// Lighting Toggle (Daylight / Warm Evening)
// ============================================================
function setLighting(evening) {
  isEvening = evening;
  const btn = document.getElementById('btn-lighting');
  const label = document.getElementById('lighting-label');
  if (evening) {
    scene.background.set('#0e1726');
    scene.fog.color.set('#0e1726');
    hemiLight.color.set('#334e73');
    hemiLight.groundColor.set('#2a1f16');
    hemiLight.intensity = 0.42;
    sunLight.color.set('#7aa0d8');
    sunLight.intensity = 0.45;
    fillLight.intensity = 0.18;
    renderer.toneMappingExposure = 1.15;
    archObj?.eveningLights.forEach((pt) => { pt.intensity = pt.userData.targetIntensity; });
    archObj?.emissiveFixtures.forEach((mat) => { mat.emissiveIntensity = 1.8; });
    if (archObj?.skyMat) {
      archObj.skyMat.map = archObj.eveSkyTex;
      archObj.skyMat.needsUpdate = true;
    }
    btn.classList.add('active');
    label.textContent = 'Warm Evening';
  } else {
    scene.background.set('#c8d9eb');
    scene.fog.color.set('#c8d9eb');
    hemiLight.color.set('#eef5ff');
    hemiLight.groundColor.set('#8b7e6d');
    hemiLight.intensity = 0.95;
    sunLight.color.set('#fff6e5');
    sunLight.intensity = 2.25;
    fillLight.intensity = 0.55;
    renderer.toneMappingExposure = 1.05;
    archObj?.eveningLights.forEach((pt) => { pt.intensity = 0.0; });
    archObj?.emissiveFixtures.forEach((mat) => { mat.emissiveIntensity = 0.35; });
    if (archObj?.skyMat) {
      archObj.skyMat.map = archObj.daySkyTex;
      archObj.skyMat.needsUpdate = true;
    }
    btn.classList.remove('active');
    label.textContent = 'Daylight';
  }
}

// ============================================================
// Camera Modes & Dual-Shortcut FPS Exit (ESC OR Right-Click)
// ============================================================
function setViewMode(mode) {
  if (mode === viewMode && mode !== 'fps') return;
  if (viewMode === 'fps' && mode !== 'fps') exitFPSCleanup();

  viewMode = mode;
  document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === mode));

  if (mode === 'dollhouse') {
    orbitControls.enabled = true;
    planControls.enabled = false;
    if (archObj) archObj.ceilingGroup.visible = false;
    canvas.classList.remove('fps-active');
    canvas.style.cursor = panMode ? 'grab' : '';
    fpsHud.classList.add('hidden');
    viewportHint.textContent = panMode
      ? '✋ Move Flat Mode — left-drag to pan the diagram · Right-drag to rotate · Press H to switch'
      : (furnitureLocked
        ? '🔒 Furniture Locked — left-drag to rotate · Right-drag (or H) to move flat · Click to inspect'
        : '🔓 Move Furniture Mode — drag items (0.1m snap) · Press L to lock · Press H to move flat');
    updateSelectionVisual();
    syncFloatingInspector();
    jumpToRoomPreset('full', false);
  } else if (mode === 'plan2d') {
    orbitControls.enabled = false;
    planControls.enabled = true;
    if (archObj) archObj.ceilingGroup.visible = false;
    canvas.classList.remove('fps-active');
    canvas.style.cursor = 'grab';
    fpsHud.classList.add('hidden');
    orthoCam.position.set(activePlan.bounds.centerX, 26, activePlan.bounds.centerZ);
    orthoCam.lookAt(activePlan.bounds.centerX, 0, activePlan.bounds.centerZ);
    planControls.target.set(activePlan.bounds.centerX, 0, activePlan.bounds.centerZ);
    planControls.zoom = 1.0;
    orthoCam.updateProjectionMatrix();
    planControls.update();
    showRoomDims = true;
    syncDimensionCheckboxes();
    viewportHint.textContent = '2D Dimensioned Plan View · Drag to pan · Scroll to zoom · Click furniture to edit';
    updateSelectionVisual();
    syncFloatingInspector();
  } else if (mode === 'fps') {
    enterFPS();
  }
}

function enterFPS() {
  camLerp = null;
  stopBuildPlayback();
  orbitControls.enabled = false;
  planControls.enabled = false;
  if (archObj) archObj.ceilingGroup.visible = true;
  selectionRing.visible = false;
  fiEl.classList.add('hidden');
  livingOptionsBar.classList.add('hidden');
  btnLivingOptions.classList.remove('active');
  updateGuideVisibility();
  canvas.classList.add('fps-active');
  fpsHud.classList.remove('hidden');
  viewportHint.textContent = 'Press ESC or Right-Click to exit Walkthrough';

  perspCam.position.set(...activePlan.fpsSpawn);
  fpsState.yaw = activePlan.fpsYaw;
  fpsState.pitch = -0.04;
  fpsState.keys.clear();
  fpsState.wasPointerLocked = false;
  applyFPSCameraRotation();
  tryRequestPointerLock();
  showToast('Walkthrough active — Press ESC or Right-Click to exit');
}

function tryRequestPointerLock() {
  try {
    if (canvas.requestPointerLock) {
      const p = canvas.requestPointerLock();
      if (p && typeof p.catch === 'function') {
        p.catch(() => showToast('Click and drag on scene to look around (ESC / Right-Click to exit)', 3200));
      }
    }
  } catch {
    showToast('Click and drag on scene to look around (ESC / Right-Click to exit)', 3200);
  }
}

function exitFPSCleanup() {
  fpsState.keys.clear();
  fpsState.draggingLook = false;
  fpsState.wasPointerLocked = false;
  if (document.pointerLockElement === canvas) {
    try { document.exitPointerLock(); } catch { /* ignore */ }
  }
  fpsHud.classList.add('hidden');
  canvas.classList.remove('fps-active');
}

function exitFPSMode() {
  if (viewMode !== 'fps') return;
  exitFPSCleanup();
  setViewMode('dollhouse');
  showToast('Exited Walkthrough mode');
}

function applyFPSCameraRotation() {
  perspCam.quaternion.setFromEuler(new THREE.Euler(fpsState.pitch, fpsState.yaw, 0, 'YXZ'));
}

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  fpsState.pointerLocked = locked;
  if (locked) fpsState.wasPointerLocked = true;
  else if (viewMode === 'fps' && fpsState.wasPointerLocked) exitFPSMode();
});

// Keyboard Shortcuts (ESC, Right-Click fallback, WASD, Ctrl+Z/Y, Ctrl+D, Delete/Backspace)
window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  const typing = ['input', 'textarea', 'select'].includes(tag);

  if (e.key === 'Escape') {
    if (!samplesDrawer.classList.contains('hidden')) { samplesDrawer.classList.add('hidden'); return; }
    if (tourState.active) { stopWalkthroughVideo(); return; }
    if (viewMode === 'fps') { exitFPSMode(); return; }
    if (selectedId) { selectFurniture(null); return; }
  }

  if (viewMode === 'fps') {
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      fpsState.keys.add(k);
      e.preventDefault();
    }
    return;
  }

  if (typing) return;

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    redo();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
    e.preventDefault();
    duplicateSelected();
  } else if (e.key.toLowerCase() === 'l' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    setFurnitureLocked(!furnitureLocked);
  } else if (e.key.toLowerCase() === 'h' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    setPanMode(!panMode);
  } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
    e.preventDefault();
    removeFurnitureItem(selectedId);
  }
});

window.addEventListener('keyup', (e) => fpsState.keys.delete(e.key.toLowerCase()));

window.addEventListener('mousemove', (e) => {
  if (viewMode !== 'fps') return;
  const sens = 0.0024;
  if (fpsState.pointerLocked) {
    fpsState.yaw -= e.movementX * sens;
    fpsState.pitch = Math.max(-1.1, Math.min(1.1, fpsState.pitch - e.movementY * sens));
    applyFPSCameraRotation();
  } else if (fpsState.draggingLook) {
    const dx = e.clientX - fpsState.lastDragX;
    const dy = e.clientY - fpsState.lastDragY;
    fpsState.lastDragX = e.clientX;
    fpsState.lastDragY = e.clientY;
    fpsState.yaw -= dx * sens * 1.4;
    fpsState.pitch = Math.max(-1.1, Math.min(1.1, fpsState.pitch - dy * sens * 1.4));
    applyFPSCameraRotation();
  }
});

canvas.addEventListener('contextmenu', (e) => {
  if (viewMode === 'fps') {
    e.preventDefault();
    exitFPSMode();
  }
});

function isPositionBlocked(x, z, radius = 0.24) {
  for (const c of wallColliders) {
    if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ) return true;
  }
  for (const it of furnitureItems) {
    if ((it.buildStage || 5) > currentStage) continue;
    if (['privacy_curtain', 'dining_chair', 'study_chair', 'railing_planter', 'homework_desk', 'kids_play_corner'].includes(it.type)) continue;
    const b = getItemWorldAABB(it);
    if (x + radius > b.minX && x - radius < b.maxX && z + radius > b.minZ && z - radius < b.maxZ) return true;
  }
  return false;
}

function updateFPS(dt) {
  if (viewMode !== 'fps') return;
  const speed = 3.0 * dt;
  const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, fpsState.yaw, 0));
  const right = new THREE.Vector3(1, 0, 0).applyEuler(new THREE.Euler(0, fpsState.yaw, 0));
  const move = new THREE.Vector3();
  if (fpsState.keys.has('w') || fpsState.keys.has('arrowup')) move.add(forward);
  if (fpsState.keys.has('s') || fpsState.keys.has('arrowdown')) move.sub(forward);
  if (fpsState.keys.has('d') || fpsState.keys.has('arrowright')) move.add(right);
  if (fpsState.keys.has('a') || fpsState.keys.has('arrowleft')) move.sub(right);
  if (move.lengthSq() > 0) {
    move.normalize().multiplyScalar(speed);
    const nx = perspCam.position.x + move.x;
    const nz = perspCam.position.z + move.z;
    if (!isPositionBlocked(nx, perspCam.position.z)) perspCam.position.x = nx;
    if (!isPositionBlocked(perspCam.position.x, nz)) perspCam.position.z = nz;
  }
  perspCam.position.y = EYE_HEIGHT;
  const curRoom = findRoomAt(perspCam.position.x, perspCam.position.z, activePlan);
  fpsRoomBadge.textContent = curRoom ? curRoom.name : 'Entrance Lobby';
}

// ============================================================
// Quick Room Jump Presets
// ============================================================
function jumpToRoomPreset(roomKey, switchDollhouse = true) {
  const preset = activePlan.roomPresets[roomKey] || activePlan.roomPresets.full;
  activeRoomKey = roomKey;
  document.querySelectorAll('.room-pill').forEach((p) => p.classList.toggle('active', p.dataset.room === roomKey));
  updateRoomSwapDropdown();
  if (ROOM_DESIGN_OPTIONS[roomKey] && activePlan.id === '3bhk_unit02') {
    activeOptionsRoomKey = roomKey;
    if (!livingOptionsBar.classList.contains('hidden')) renderLivingOptionsBar();
  }

  if (switchDollhouse && viewMode === 'fps') setViewMode('dollhouse');
  if (viewMode === 'plan2d') {
    planControls.target.set(preset.target[0], 0, preset.target[2]);
    orthoCam.position.set(preset.target[0], 26, preset.target[2]);
    planControls.zoom = roomKey === 'full' ? 1.0 : 2.1;
    orthoCam.updateProjectionMatrix();
    planControls.update();
    return;
  }
  camLerp = {
    t: 0, dur: 0.65,
    fromPos: perspCam.position.clone(),
    toPos: new THREE.Vector3(...preset.pos),
    fromTarget: orbitControls.target.clone(),
    toTarget: new THREE.Vector3(...preset.target),
  };
}

// ============================================================
// Furniture Selection & Drag-and-Drop (with 0.1 m Grid Snap)
// ============================================================
function updatePointerNDC(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
}

function getFloorHit(clientX, clientY) {
  updatePointerNDC(clientX, clientY);
  raycaster.setFromCamera(pointerNDC, getActiveCamera());
  const hit = new THREE.Vector3();
  return raycaster.ray.intersectPlane(floorPlane, hit) ? hit : null;
}

function pickFurnitureRoot(clientX, clientY) {
  updatePointerNDC(clientX, clientY);
  raycaster.setFromCamera(pointerNDC, getActiveCamera());
  const hits = raycaster.intersectObjects(furnitureGroup.children.filter((c) => c.visible), true);
  for (const h of hits) {
    let cur = h.object;
    while (cur && !cur.userData?.isFurnitureRoot) cur = cur.parent;
    if (cur && cur.userData?.furnitureId) return cur;
  }
  return null;
}

canvas.addEventListener('pointerdown', (e) => {
  if (viewMode === 'fps') {
    if (e.button === 2) { e.preventDefault(); exitFPSMode(); return; }
    if (e.button === 0 && !fpsState.pointerLocked) {
      fpsState.draggingLook = true;
      fpsState.lastDragX = e.clientX;
      fpsState.lastDragY = e.clientY;
      tryRequestPointerLock();
    }
    return;
  }
  if (e.button !== 0 || tourState.active) return;

  const picked = pickFurnitureRoot(e.clientX, e.clientY);
  downClientX = e.clientX;
  downClientY = e.clientY;

  if (furnitureLocked) {
    // Keep orbit/pan 100% active so rotating NEVER moves furniture; select on clean tap (< 6px)
    pendingTapId = picked ? picked.userData.furnitureId : '__empty__';
    return;
  }

  if (picked) {
    const id = picked.userData.furnitureId;
    selectFurniture(id);
    const floorPt = getFloorHit(e.clientX, e.clientY);
    if (floorPt) {
      draggingItemId = id;
      dragMoved = false;
      preDragSnapshot = captureStateSnapshot();
      dragOffset.set(picked.position.x - floorPt.x, 0, picked.position.z - floorPt.z);
      orbitControls.enabled = false;
      planControls.enabled = false;
    }
  } else {
    selectFurniture(null);
  }
});

window.addEventListener('pointermove', (e) => {
  if (furnitureLocked || !draggingItemId || viewMode === 'fps') return;
  const floorPt = getFloorHit(e.clientX, e.clientY);
  if (!floorPt) return;
  const item = furnitureItems.find((i) => i.id === draggingItemId);
  const mesh = meshesById.get(draggingItemId);
  if (!item || !mesh) return;

  let nx = Math.max(activePlan.bounds.minX + 0.25, Math.min(activePlan.bounds.maxX - 0.25, floorPt.x + dragOffset.x));
  let nz = Math.max(activePlan.bounds.minZ + 0.25, Math.min(activePlan.bounds.maxZ - 0.25, floorPt.z + dragOffset.z));
  if (gridSnapEnabled && !e.shiftKey) {
    nx = snapVal(nx, 0.1);
    nz = snapVal(nz, 0.1);
  }
  if (Math.abs(nx - item.x) > 0.001 || Math.abs(nz - item.z) > 0.001) dragMoved = true;
  item.x = nx;
  item.z = nz;
  const r = findRoomAt(item.x, item.z, activePlan);
  if (r) item.room = r.id;
  mesh.position.set(item.x, 0, item.z);
  updateSelectionVisual();
  refreshClearances();
  syncFloatingInspector();
});

window.addEventListener('pointerup', (e) => {
  if (fpsState.draggingLook) fpsState.draggingLook = false;
  if (pendingTapId) {
    const dist = Math.hypot(e.clientX - downClientX, e.clientY - downClientY);
    if (dist < 6) {
      selectFurniture(pendingTapId === '__empty__' ? null : pendingTapId);
    }
    pendingTapId = null;
  }
  if (draggingItemId) {
    if (dragMoved && preDragSnapshot) pushHistory(preDragSnapshot);
    draggingItemId = null;
    preDragSnapshot = null;
    if (viewMode === 'dollhouse') orbitControls.enabled = true;
    if (viewMode === 'plan2d') planControls.enabled = true;
    renderInspectorTab();
    syncFloatingInspector();
  }
});

// HTML5 Drag & Drop from Catalog Cards
viewportEl.addEventListener('dragover', (e) => {
  e.preventDefault();
  viewportEl.classList.add('drag-over');
  dropBanner.classList.remove('hidden');
});
viewportEl.addEventListener('dragleave', () => {
  viewportEl.classList.remove('drag-over');
  dropBanner.classList.add('hidden');
});
viewportEl.addEventListener('drop', (e) => {
  e.preventDefault();
  viewportEl.classList.remove('drag-over');
  dropBanner.classList.add('hidden');
  const type = e.dataTransfer.getData('text/plain');
  if (!type) return;
  const pt = getFloorHit(e.clientX, e.clientY);
  if (pt) addFurnitureItem(type, pt.x, pt.z, 0);
});

// ============================================================
// Live Projected Dimension Labels (Rooms, Items, Tight Warnings)
// ============================================================
// Persistent DOM label pool (eliminates blinking caused by 60fps innerHTML recreation)
const labelPool = new Map();
const projVec = new THREE.Vector3();

function upsertLabel(key, className, content, x, y) {
  let el = labelPool.get(key);
  if (!el) {
    el = document.createElement('div');
    el.className = `dim-label ${className}`;
    dimOverlay.appendChild(el);
    labelPool.set(key, el);
  } else if (el.dataset.cls !== className) {
    el.className = `dim-label ${className}`;
  }
  el.dataset.cls = className;
  if (el.dataset.txt !== content) {
    el.innerHTML = content;
    el.dataset.txt = content;
  }
  el.style.display = 'block';
  el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
}

function syncDimensionCheckboxes() {
  chkDimRoom.checked = showRoomDims;
  chkDimFurn.checked = showFurnDims;
  chkDimSelected.checked = showSelectedDim;
  chkDimClearance.checked = showClearances;
  const anyOn = showRoomDims || showFurnDims || showClearances;
  document.getElementById('btn-dimensions').classList.toggle('active', anyOn);
}

function updateDimensionOverlay() {
  const wantAny = showRoomDims || showFurnDims || (showSelectedDim && selectedId) || showClearances;
  if (!wantAny || viewMode === 'fps' || tourState.active) {
    if (dimOverlay.style.display !== 'none') dimOverlay.style.display = 'none';
    return;
  }
  if (dimOverlay.style.display === 'none') dimOverlay.style.display = 'block';

  const cam = getActiveCamera();
  const w = viewportEl.clientWidth;
  const h = viewportEl.clientHeight;
  const seen = new Set();

  const toScreen = (x, y, z) => {
    projVec.set(x, y, z).project(cam);
    if (projVec.z < -1 || projVec.z > 1) return null;
    return [(projVec.x * 0.5 + 0.5) * w, (-projVec.y * 0.5 + 0.5) * h];
  };

  if (showRoomDims) {
    for (const r of activePlan.rooms) {
      if (r.isSubSpace || !r.labelPos) continue;
      const sc = toScreen(r.labelPos[0], r.labelPos[1] + 0.15, r.labelPos[2]);
      if (!sc || sc[0] < -40 || sc[0] > w + 40 || sc[1] < -20 || sc[1] > h + 20) continue;
      const dims = formatAreaDual(r.x2 - r.x1, r.z2 - r.z1);
      const key = `r_${r.id}`;
      seen.add(key);
      upsertLabel(key, 'dim-label-room', `<strong>${r.shortName}</strong><span>${dims.ft} · ${dims.cm}</span>`, sc[0], sc[1]);
    }
  }

  if (showFurnDims || (showSelectedDim && selectedId)) {
    for (const it of furnitureItems) {
      if ((it.buildStage || 5) > currentStage) continue;
      const isSelected = it.id === selectedId;
      if (!showFurnDims && !(showSelectedDim && isSelected)) continue;
      const aabb = getItemWorldAABB(it);
      const sc = toScreen(aabb.cx, aabb.maxY + 0.22, aabb.cz);
      if (!sc || sc[0] < 0 || sc[0] > w || sc[1] < 0 || sc[1] > h) continue;
      const d = formatDimsDual(aabb.dims.w, aabb.dims.d, aabb.dims.h);
      const spec = getCatalogItem(it.type);
      const key = `i_${it.id}`;
      seen.add(key);
      upsertLabel(key, 'dim-label-item', `${isSelected ? `${spec.name}<br/>` : ''}${d.cm} (${d.ft})`, sc[0], sc[1]);
    }
  }

  if (showClearances && currentStage >= 5) {
    for (const warn of tightWarnings) {
      const mx = (warn.p1[0] + warn.p2[0]) / 2;
      const mz = (warn.p1[2] + warn.p2[2]) / 2;
      const sc = toScreen(mx, 0.16, mz);
      if (!sc || sc[0] < 0 || sc[0] > w || sc[1] < 0 || sc[1] > h) continue;
      const key = `w_${warn.id}`;
      seen.add(key);
      upsertLabel(key, 'dim-label-warn', `⚠ ${warn.label}`, sc[0], sc[1]);
    }
  }

  for (const [key, el] of labelPool.entries()) {
    if (!seen.has(key)) el.style.display = 'none';
  }
}

// ============================================================
// Sidebar UI Rendering (Catalog, Smart Storage, Inspector)
// ============================================================
function renderCatalogTab() {
  const groups = new Map();
  for (const item of FURNITURE_CATALOG) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  catalogListEl.innerHTML = '';
  for (const [cat, items] of groups.entries()) {
    const title = document.createElement('div');
    title.className = 'cat-group-title';
    title.textContent = cat;
    catalogListEl.appendChild(title);

    for (const item of items) {
      const card = document.createElement('div');
      card.className = 'catalog-card';
      card.draggable = true;
      card.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', item.type));

      const dual = formatDimsDual(item.w, item.d, item.h);
      const openNote = item.convertible && item.openD !== item.d
        ? `<div class="dims-alt">Open: ${Math.round((item.openW || item.w) * 100)} × ${Math.round((item.openD || item.d) * 100)} × ${Math.round((item.openH || item.h) * 100)} cm</div>`
        : '';

      card.innerHTML = `
        <div class="card-top">
          <div>
            <div class="card-title">${item.name}</div>
            <div class="card-room">${item.roomHint} · <span class="stage-chip">S${item.buildStage}</span></div>
          </div>
          <button class="action-btn small primary" data-add="${item.type}">+ Add</button>
        </div>
        <div class="card-dims">${dual.cm} <span class="dims-alt">(${dual.ft})</span>${openNote}</div>
        <div class="card-note">${item.note}</div>
      `;
      card.querySelector('[data-add]').addEventListener('click', () => {
        const tgt = viewMode === 'plan2d' ? planControls.target : orbitControls.target;
        addFurnitureItem(item.type, tgt.x, tgt.z, 0);
      });
      catalogListEl.appendChild(card);
    }
  }
}

function renderConvertiblesTab() {
  const convs = furnitureItems.filter((it) => getCatalogItem(it.type)?.convertible);
  convertiblesListEl.innerHTML = '';
  if (!convs.length) {
    convertiblesListEl.innerHTML = '<div class="empty-state">No convertible furniture in this layout.</div>';
    return;
  }
  for (const it of convs) {
    const spec = getCatalogItem(it.type);
    const room = activePlan.rooms.find((r) => r.id === it.room);
    const card = document.createElement('div');
    card.className = 'conv-card';
    const dClosed = `${Math.round(spec.w * 100)}×${Math.round(spec.d * 100)}×${Math.round(spec.h * 100)} cm`;
    const dOpen = `${Math.round((spec.openW || spec.w) * 100)}×${Math.round((spec.openD || spec.d) * 100)}×${Math.round((spec.openH || spec.h) * 100)} cm`;

    card.innerHTML = `
      <div class="card-top">
        <div>
          <div class="card-title">${it.label || spec.name}</div>
          <div class="card-room">${room ? room.shortName : it.room}</div>
        </div>
        <button class="action-btn small" data-focus="${it.id}">Focus</button>
      </div>
      <div class="card-dims">${it.isOpen ? 'Status: OPEN' : 'Status: FOLDED'} · ${dClosed} → ${dOpen}</div>
      <div class="conv-actions">
        <button class="action-btn small primary ${it.isOpen ? 'is-open' : ''}" data-toggle="${it.id}">
          ${it.isOpen ? 'Fold / Close' : 'Open / Unfold'}
        </button>
      </div>
    `;
    card.querySelector('[data-toggle]').addEventListener('click', () => toggleConvertible(it.id));
    card.querySelector('[data-focus]').addEventListener('click', () => {
      selectFurniture(it.id);
      if (it.room && activePlan.roomPresets[it.room]) jumpToRoomPreset(it.room);
    });
    convertiblesListEl.appendChild(card);
  }
}

function renderInspectorTab() {
  if (!selectedId) {
    inspectorContentEl.innerHTML = '<div class="empty-state">Click any piece of furniture in the 3D view to edit dimensions, color swatch, rotation, duplicate, or swap room sample.</div>';
    return;
  }
  const item = furnitureItems.find((i) => i.id === selectedId);
  if (!item) return;
  const spec = getCatalogItem(item.type);
  const aabb = getItemWorldAABB(item);
  const dual = formatDimsDual(aabb.dims.w, aabb.dims.d, aabb.dims.h);
  const room = activePlan.rooms.find((r) => r.id === item.room);
  const itemWarns = tightWarnings.filter((w) => w.aId === item.id || w.bId === item.id);
  const roomPresets = ROOM_PRESET_LIBRARY[item.room] || [];

  inspectorContentEl.innerHTML = `
    <div class="inspector-box">
      <div class="insp-title">${item.label || spec.name}</div>
      <div class="insp-grid">
        <span class="insp-key">Room</span><span class="insp-val">${room ? room.shortName : item.room}</span>
        <span class="insp-key">Build Stage</span><span class="insp-val">Stage ${item.buildStage}</span>
        <span class="insp-key">Size (cm)</span><span class="insp-val">${dual.cm}</span>
        <span class="insp-key">Size (ft'in")</span><span class="insp-val">${dual.ft}</span>
        <span class="insp-key">Pos (X, Z)</span><span class="insp-val">${item.x.toFixed(2)} m, ${item.z.toFixed(2)} m</span>
        <span class="insp-key">Rotation</span><span class="insp-val">${(Math.round(((item.rotY || 0) * 180) / Math.PI) % 360 + 360) % 360}°</span>
      </div>
      <div class="card-note">${spec.note}</div>
      <div class="insp-btn-row">
        <button class="action-btn small" id="insp-dup">Duplicate</button>
        ${spec.convertible ? `<button class="action-btn small primary ${item.isOpen ? 'is-open' : ''}" id="insp-toggle-conv">${item.isOpen ? 'Fold' : 'Open'}</button>` : ''}
        <button class="action-btn small danger" id="insp-delete">Delete</button>
      </div>
      ${roomPresets.length ? `
        <div style="margin-top:4px">
          <div class="insp-key" style="margin-bottom:3px">Swap Room Sample (${room?.shortName || item.room}):</div>
          <select id="insp-room-swap" class="room-swap-select" style="width:100%">
            <option value="">Choose room preset…</option>
            ${roomPresets.map((rp) => `<option value="${rp.id}">${rp.name}</option>`).join('')}
          </select>
        </div>` : ''}
      ${itemWarns.length
        ? `<div class="warn-list"><strong>Tight Clearance (&lt; 90 cm / 3 ft):</strong>${itemWarns.map((w) => `<span>• ${w.label}</span>`).join('')}</div>`
        : '<div class="ok-box">✓ Clear walking space around this item.</div>'}
    </div>
  `;

  document.getElementById('insp-dup').addEventListener('click', duplicateSelected);
  if (spec.convertible) document.getElementById('insp-toggle-conv').addEventListener('click', () => toggleConvertible(item.id));
  document.getElementById('insp-delete').addEventListener('click', () => removeFurnitureItem(item.id));
  const swapSel = document.getElementById('insp-room-swap');
  if (swapSel) {
    swapSel.addEventListener('change', () => {
      if (swapSel.value) applyRoomPreset(item.room, swapSel.value);
    });
  }
}

// ============================================================
// Exports: 1080p PNG Photo & 1080p WebM Video Tour
// ============================================================
function capturePhoto1080p() {
  const prevW = viewportEl.clientWidth;
  const prevH = viewportEl.clientHeight;
  const prevRatio = renderer.getPixelRatio();
  const prevSelVis = selectionRing.visible;
  const prevClearVis = clearanceGroup.visible;
  const prevGuides = showGuides;

  // Hide planner UI rings, red warning bars & dashed guides for a clean, natural photo
  selectionRing.visible = false;
  clearanceGroup.visible = false;
  showGuides = false;
  updateGuideVisibility();

  renderer.setPixelRatio(1);
  resizeRenderer(1920, 1080);
  renderer.render(scene, getActiveCamera());
  const dataURL = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataURL;
  link.download = `${activePlan.shortName.replace(/\s+/g, '-')}-Natural-Render-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Restore interactive overlays cleanly
  selectionRing.visible = prevSelVis;
  clearanceGroup.visible = prevClearVis;
  showGuides = prevGuides;
  updateGuideVisibility();
  renderer.setPixelRatio(prevRatio);
  resizeRenderer(prevW, prevH);
  showToast('Downloaded clean 1920×1080 natural PNG render!');
}

function startWalkthroughVideo() {
  if (tourState.active) { stopWalkthroughVideo(); return; }
  if (viewMode === 'fps') exitFPSCleanup();
  stopBuildPlayback();
  setBuildStage(6, false);

  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
    showToast('MediaRecorder is unavailable in this browser.', 3500);
    return;
  }
  let mimeType = 'video/webm;codecs=vp9';
  if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = 'video/webm;codecs=vp8';
  if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = 'video/webm';

  ['f_master_bed', 'f_murphy_b1', 'f_murphy_b3', 'f_sofabed_b3'].forEach((id) => {
    const it = furnitureItems.find((i) => i.id === id);
    if (it) {
      it.isOpen = false; it.animProgress = 0;
      const m = meshesById.get(id);
      if (m?.userData?.applyAnim) m.userData.applyAnim(0);
    }
  });

  renderer.setPixelRatio(1);
  resizeRenderer(1920, 1080);

  const wps = activePlan.tourWaypoints;
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  tourState.chunks = [];
  recorder.ondataavailable = (ev) => { if (ev.data?.size > 0) tourState.chunks.push(ev.data); };
  recorder.onstop = () => {
    const blob = new Blob(tourState.chunks, { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePlan.shortName.replace(/\s+/g, '-')}-Walkthrough-${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('Downloaded 1080p WebM Walkthrough Video!');
  };

  recorder.start(250);
  tourState.recorder = recorder;
  tourState.active = true;
  tourState.segIndex = 0;
  tourState.segElapsed = 0;
  tourState.totalElapsed = 0;
  tourState.triggered.clear();
  tourState.startPos.set(...wps[0].pos);
  tourState.startLook.set(...wps[0].look);

  orbitControls.enabled = false;
  planControls.enabled = false;
  if (archObj) archObj.ceilingGroup.visible = true;
  selectionRing.visible = false;
  clearanceGroup.visible = false;
  fiEl.classList.add('hidden');
  livingOptionsBar.classList.add('hidden');
  btnLivingOptions.classList.remove('active');
  showGuides = false;
  updateGuideVisibility();
  viewMode = 'dollhouse';
  perspCam.position.copy(tourState.startPos);
  perspCam.lookAt(tourState.startLook);

  recHud.classList.remove('hidden');
  document.getElementById('btn-render-video').classList.add('recording');
  document.getElementById('btn-render-video').textContent = 'Recording…';
  recStageEl.textContent = wps[0].stage;
  showToast('Recording 1080p WebM tour…');
}

function stopWalkthroughVideo() {
  if (!tourState.active) return;
  tourState.active = false;
  if (tourState.recorder && tourState.recorder.state !== 'inactive') tourState.recorder.stop();
  recHud.classList.add('hidden');
  const btn = document.getElementById('btn-render-video');
  btn.classList.remove('recording');
  btn.textContent = 'Render Video';
  if (archObj) archObj.ceilingGroup.visible = false;
  clearanceGroup.visible = true;
  showGuides = document.getElementById('chk-guides').checked;
  updateGuideVisibility();
  orbitControls.enabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  resizeRenderer();
  orbitControls.update();
}

function updateTour(dt) {
  if (!tourState.active) return;
  tourState.segElapsed += dt;
  tourState.totalElapsed += dt;
  const mins = String(Math.floor(tourState.totalElapsed / 60)).padStart(2, '0');
  const secs = String(Math.floor(tourState.totalElapsed % 60)).padStart(2, '0');
  recTimerEl.textContent = `${mins}:${secs}`;

  const wp = activePlan.tourWaypoints[tourState.segIndex];
  if (!wp) { stopWalkthroughVideo(); return; }
  recStageEl.textContent = wp.stage;
  if (archObj) archObj.ceilingGroup.visible = !wp.hideCeiling;

  if (wp.trigger && !tourState.triggered.has(tourState.segIndex) && tourState.segElapsed > 0.65) {
    tourState.triggered.add(tourState.segIndex);
    if (wp.trigger.multi) wp.trigger.multi.forEach((tr) => toggleConvertible(tr.id, tr.isOpen));
    else toggleConvertible(wp.trigger.id, wp.trigger.isOpen);
  }

  const rawT = Math.min(1, tourState.segElapsed / wp.dur);
  const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
  const targetPos = new THREE.Vector3(...wp.pos);
  const targetLook = new THREE.Vector3(...wp.look);
  perspCam.position.lerpVectors(tourState.startPos, targetPos, t);
  perspCam.lookAt(new THREE.Vector3().lerpVectors(tourState.startLook, targetLook, t));

  if (tourState.segElapsed >= wp.dur) {
    tourState.startPos.copy(targetPos);
    tourState.startLook.copy(targetLook);
    tourState.segIndex++;
    tourState.segElapsed = 0;
    if (tourState.segIndex >= activePlan.tourWaypoints.length) stopWalkthroughVideo();
  }
}

// ============================================================
// Wire UI Event Listeners
// ============================================================
document.getElementById('btn-open-samples').addEventListener('click', () => {
  renderSamplesGallery();
  samplesDrawer.classList.remove('hidden');
});
document.getElementById('btn-close-samples').addEventListener('click', () => samplesDrawer.classList.add('hidden'));
samplesDrawer.addEventListener('click', (e) => {
  if (e.target === samplesDrawer) samplesDrawer.classList.add('hidden');
});
document.getElementById('btn-save-custom-sample').addEventListener('click', () => saveCurrentAsCustomSample(true));
document.getElementById('btn-save-sample-top').addEventListener('click', () => saveCurrentAsCustomSample(true));
document.getElementById('btn-save-sample-insp').addEventListener('click', () => saveCurrentAsCustomSample(true));

document.getElementById('import-sample-file').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || !Array.isArray(parsed.items)) throw new Error('Invalid sample JSON');
      const list = getCustomSamples();
      parsed.id = `imported_${Date.now()}`;
      parsed.savedAt = new Date().toLocaleString();
      list.unshift(parsed);
      saveCustomSamplesList(list);
      applySamplePreset(parsed);
      renderSamplesGallery();
    } catch {
      showToast('Could not import sample JSON — invalid format.', 3000);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

document.getElementById('btn-undo').addEventListener('click', undo);
document.getElementById('btn-redo').addEventListener('click', redo);

document.getElementById('btn-view-dollhouse').addEventListener('click', () => setViewMode('dollhouse'));
document.getElementById('btn-view-plan2d').addEventListener('click', () => setViewMode('plan2d'));
document.getElementById('btn-view-fps').addEventListener('click', () => setViewMode('fps'));
document.getElementById('btn-lighting').addEventListener('click', () => setLighting(!isEvening));
btnPanMode.addEventListener('click', () => setPanMode(!panMode));
compassFacingSelect.addEventListener('change', (e) => applyDeckBearing(Number(e.target.value), true));
document.getElementById('btn-dimensions').addEventListener('click', (e) => {
  e.stopPropagation();
  dimPopover.classList.toggle('hidden');
});
dimPopover.addEventListener('click', (e) => e.stopPropagation());
window.addEventListener('click', () => dimPopover.classList.add('hidden'));

chkDimRoom.addEventListener('change', () => { showRoomDims = chkDimRoom.checked; syncDimensionCheckboxes(); });
chkDimFurn.addEventListener('change', () => { showFurnDims = chkDimFurn.checked; syncDimensionCheckboxes(); });
chkDimSelected.addEventListener('change', () => { showSelectedDim = chkDimSelected.checked; syncDimensionCheckboxes(); });
chkDimClearance.addEventListener('change', () => { showClearances = chkDimClearance.checked; syncDimensionCheckboxes(); refreshClearances(); });
clearanceSummary.addEventListener('click', () => { showClearances = !showClearances; syncDimensionCheckboxes(); refreshClearances(); showToast(showClearances ? 'Showing tight clearances (< 3 ft)' : 'Tight clearances hidden'); });

document.getElementById('btn-dim-all').addEventListener('click', () => {
  showRoomDims = true; showFurnDims = true; showSelectedDim = true; showClearances = true;
  syncDimensionCheckboxes(); refreshClearances();
});
document.getElementById('btn-dim-clean').addEventListener('click', () => {
  showRoomDims = false; showFurnDims = false; showSelectedDim = true; showClearances = false;
  syncDimensionCheckboxes(); refreshClearances();
  dimPopover.classList.add('hidden');
});
document.getElementById('btn-render-photo').addEventListener('click', capturePhoto1080p);
document.getElementById('btn-render-video').addEventListener('click', startWalkthroughVideo);
document.getElementById('btn-stop-recording').addEventListener('click', stopWalkthroughVideo);
document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
  sidebarEl.classList.toggle('collapsed');
  setTimeout(() => resizeRenderer(), 220);
});

document.getElementById('chk-grid-snap').addEventListener('change', (e) => {
  gridSnapEnabled = e.target.checked;
});

document.querySelectorAll('.stage-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    stopBuildPlayback();
    setBuildStage(Number(btn.dataset.stage), true);
  });
});
btnPlayBuild.addEventListener('click', toggleBuildPlayback);

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
  });
});

document.getElementById('btn-open-all-conv').addEventListener('click', () => {
  furnitureItems.forEach((it) => { if (getCatalogItem(it.type)?.convertible) it.isOpen = true; });
  renderConvertiblesTab();
  renderInspectorTab();
  syncFloatingInspector();
  showToast('Opening all smart convertible furniture…');
});
document.getElementById('btn-fold-all-conv').addEventListener('click', () => {
  furnitureItems.forEach((it) => { if (getCatalogItem(it.type)?.convertible) it.isOpen = false; });
  renderConvertiblesTab();
  renderInspectorTab();
  syncFloatingInspector();
  showToast('Folding all smart convertible furniture…');
});
document.getElementById('chk-guides').addEventListener('change', (e) => {
  showGuides = e.target.checked;
  updateGuideVisibility();
});
document.getElementById('btn-reset-layout').addEventListener('click', () => {
  const builtin = SAMPLE_PRESETS.find((s) => s.id === activeSampleId) || SAMPLE_PRESETS[0];
  applySamplePreset(builtin);
});

window.addEventListener('resize', () => { if (!tourState.active) resizeRenderer(); });

function bearingToCard(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function setPanMode(enabled, notify = true) {
  panMode = Boolean(enabled);
  orbitControls.mouseButtons = panMode
    ? { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }
    : { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  orbitControls.touches = panMode
    ? { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN }
    : { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  btnPanMode.classList.toggle('active', panMode);
  btnPanMode.textContent = panMode ? '✋ Moving Flat' : '✋ Move Flat';
  if (viewMode === 'dollhouse') {
    canvas.style.cursor = panMode ? 'grab' : '';
    viewportHint.textContent = panMode
      ? '✋ Move Flat Mode — left-drag to pan the diagram · Right-drag to rotate · Press H to switch'
      : (furnitureLocked
        ? '🔒 Furniture Locked — left-drag to rotate · Right-drag (or H) to move flat · Click to inspect'
        : '🔓 Move Furniture Mode — drag items (0.1m snap) · Press L to lock · Press H to move flat');
  }
  if (notify) showToast(panMode ? 'Move Flat ON — drag to pan the diagram' : 'Rotate Mode ON — right-drag to pan');
}

function applyDeckBearing(deg, save = true) {
  deckBearingDeg = ((Number(deg) % 360) + 360) % 360;
  if (compassFacingSelect) compassFacingSelect.value = String(deckBearingDeg);
  if (save) localStorage.setItem(BEARING_STORAGE_KEY, String(deckBearingDeg));
  const offset = deckBearingDeg - 180;
  if (compassRoomDirs) {
    compassRoomDirs.innerHTML =
      `Deck: ${bearingToCard(180 + offset)} · Entry: ${bearingToCard(0 + offset)} · Kit: ${bearingToCard(315 + offset)}<br>` +
      `Bed-1: ${bearingToCard(225 + offset)} · Bed-2: ${bearingToCard(45 + offset)} · Bed-3: ${bearingToCard(135 + offset)}`;
  }
  // Rotate daylight sun around plan center so real SE sun (135°) follows chosen orientation
  const sunRad = ((135 - offset) * Math.PI) / 180;
  const cx = activePlan?.bounds?.centerX ?? 8.3;
  const cz = activePlan?.bounds?.centerZ ?? 0.5;
  const r = 17.5;
  sunLight.position.set(cx + Math.sin(sunRad) * r, 19.0, cz - Math.cos(sunRad) * r);
  sunLight.target.position.set(cx, 0, cz);
  lastCompassDeg = null;
  updateCompassRose();
}

function updateCompassRose() {
  if (!compassRoseSvg) return;
  let roseDeg = 180 - deckBearingDeg;
  if (viewMode !== 'plan2d') {
    perspCam.getWorldDirection(compassTmpDir);
    const camAzDeg = (Math.atan2(compassTmpDir.x, -compassTmpDir.z) * 180) / Math.PI;
    roseDeg = 180 - deckBearingDeg - camAzDeg;
  }
  if (lastCompassDeg === null || Math.abs(roseDeg - lastCompassDeg) > 0.2) {
    compassRoseSvg.style.transform = `rotate(${roseDeg.toFixed(1)}deg)`;
    lastCompassDeg = roseDeg;
  }
}

// ============================================================
// Initialize & Animation Loop
// ============================================================
switchFloorPlan('3bhk_unit02');
loadFurniture(SAMPLE_PRESETS[0].items);
renderCatalogTab();
setLighting(false);
setBuildStage(6, false);
syncDimensionCheckboxes();
setFurnitureLocked(true, false);
setPanMode(false, false);
applyDeckBearing(deckBearingDeg, false);
updateHistoryButtons();
renderLivingOptionsBar();
livingOptionsBar.classList.remove('hidden');
btnLivingOptions.classList.add('active');

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  const animChanged = updateConvertibleAnimations(furnitureItems, meshesById, dt);
  if (animChanged) {
    refreshClearances();
    if (selectedId) {
      updateSelectionVisual();
      syncFloatingInspector();
    }
  }

  if (camLerp && !tourState.active && viewMode !== 'fps') {
    camLerp.t += dt;
    const p = Math.min(1, camLerp.t / camLerp.dur);
    const e = 1 - Math.pow(1 - p, 3);
    perspCam.position.lerpVectors(camLerp.fromPos, camLerp.toPos, e);
    orbitControls.target.lerpVectors(camLerp.fromTarget, camLerp.toTarget, e);
    if (p >= 1) camLerp = null;
  }

  if (tourState.active) updateTour(dt);
  else if (viewMode === 'fps') updateFPS(dt);
  else if (viewMode === 'plan2d') planControls.update();
  else orbitControls.update();

  renderer.render(scene, getActiveCamera());
  updateDimensionOverlay();
  updateCompassRose();
}
animate();

// Debug / Automated Verification Handle
window.__app = {
  setViewMode,
  setLighting,
  jumpToRoomPreset,
  toggleConvertible,
  applySamplePreset: (id) => applySamplePreset(SAMPLE_PRESETS.find((s) => s.id === id) || getCustomSamples().find((s) => s.id === id)),
  applyRoomPreset,
  toggleLivingOptionsBar,
  setBuildStage,
  setFurnitureLocked,
  isFurnitureLocked: () => furnitureLocked,
  selectFurniture,
  duplicateSelected,
  saveCustomSample: () => saveCurrentAsCustomSample(false),
  undo,
  redo,
  getFurnitureCount: () => furnitureItems.length,
  getActivePlanId: () => activePlan.id,
  getActiveSampleId: () => activeSampleId,
  getBuildStage: () => currentStage,
  getViewMode: () => viewMode,
  getUndoCount: () => undoStack.length,
  getTightWarningCount: () => tightWarnings.length,
  getWallColliderCount: () => wallColliders.length,
};
