/**
 * Single Source of Truth for Unit 02 (Building 07, Tower 17) & Compact 2BHK Sample
 * All spatial math, exact imperial/metric conversions, multi-plan room footprints,
 * wall segments & doorway/window openings, furniture catalog dimensions with
 * Stage 1–6 build mappings, Sample Design Presets (1–4), Room Preset Library,
 * color swatches, clearance analysis, and walkthrough tour waypoints.
 */

export const FT = 0.3048;
export const IN = 0.0254;
export const ftIn = (ft, inches = 0) => ft * FT + inches * IN;
export const cm = (val) => val / 100;

export const CEILING_HEIGHT = ftIn(9, 6);   // 9.5 ft / 2.8956 m
export const DOOR_HEIGHT = ftIn(7, 0);      // 7.0 ft / 2.1336 m
export const WINDOW_SILL = ftIn(3, 0);      // 3.0 ft / 0.9144 m
export const WINDOW_TOP = ftIn(7, 6);       // 7.5 ft / 2.2860 m
export const DECK_RAILING_H = ftIn(3, 6);   // 3.5 ft / 1.0668 m
export const EYE_HEIGHT = ftIn(5, 6);       // 5.5 ft / 1.6764 m
export const MIN_CLEARANCE = 0.90;          // 90 cm (~3 ft)
export const WALL_T = 0.14;
export const EXT_WALL_T = 0.17;

export function formatFtIn(meters) {
  const totalInches = Math.round(meters / IN);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  if (feet === 0) return `${inches}"`;
  return `${feet}'${inches}"`;
}

export function formatCm(meters) {
  return `${Math.round(meters * 100)} cm`;
}

export function formatDimsDual(w, d, h) {
  return {
    ft: `${formatFtIn(w)} × ${formatFtIn(d)} × ${formatFtIn(h)}`,
    cm: `${Math.round(w * 100)} × ${Math.round(d * 100)} × ${Math.round(h * 100)} cm`,
  };
}

export function formatAreaDual(w, d) {
  return {
    ft: `${formatFtIn(w)} × ${formatFtIn(d)}`,
    cm: `${Math.round(w * 100)} × ${Math.round(d * 100)} cm`,
  };
}

// ============================================================
// Stage 1–6 Build Timeline Metadata
// ============================================================
export const BUILD_STAGES = [
  { id: 1, short: '1 · Shell', name: 'Structural Shell & Walls', desc: 'Exterior plinth, load-bearing walls, shafts & partitions.' },
  { id: 2, short: '2 · Floors & Glass', name: 'Flooring, Doors & Glazing', desc: 'Vitrified/oak floors, sliding deck doors, windows & glass railings.' },
  { id: 3, short: '3 · Woodwork', name: 'Woodwork & Cabinetry', desc: 'Modular kitchen counters, cabinets, walk-in shelving & bar counters.' },
  { id: 4, short: '4 · Appliances', name: 'Appliances & Sanitaryware', desc: 'Fridge, dishwasher, washer, stove, chimney, WCs & vanity sinks.' },
  { id: 5, short: '5 · Furniture', name: 'Core & Convertible Furniture', desc: 'Beds, Murphy beds, sofas, desks, wardrobes & dining sets.' },
  { id: 6, short: '6 · Decor', name: 'Lighting, Rugs & Decor', desc: 'Area rugs, sheer curtains, planters, pendants & warm LED fixtures.' },
];

// ============================================================
// Curated Material / Color Swatches for Live Editing
// ============================================================
export const COLOR_SWATCHES = [
  { name: 'Default Finish', hex: null },
  { name: 'Warm Oak', hex: '#a8794d' },
  { name: 'Dark Walnut', hex: '#5b3b28' },
  { name: 'Nordic White', hex: '#eeeae2' },
  { name: 'Slate Blue', hex: '#4c657c' },
  { name: 'Sage Green', hex: '#6d8471' },
  { name: 'Dusty Rose', hex: '#b67879' },
  { name: 'Mustard Gold', hex: '#c89d47' },
];

// ============================================================
// Plan 1: 3BHK Apartment (Building 07, Tower 17, Unit 02)
// ============================================================
export const ROOMS = [
  {
    id: 'bedroom1', name: "Bedroom-1 (Kids' Room)", shortName: "Kids' Bed-1",
    x1: 0.0, x2: 3.607, z1: 1.695, z2: 5.505, floor: 'wood', labelPos: [1.8, 0.3, 3.55],
  },
  {
    id: 'bed1_vestibule', name: 'Bed-1 Vestibule', shortName: 'Vestibule',
    x1: 2.584, x2: 3.607, z1: 0.0, z2: 1.695, floor: 'wood', isSubSpace: true,
  },
  {
    id: 'toilet1', name: 'Toilet-1 (Kids)', shortName: 'Toilet-1',
    x1: 0.0, x2: 2.464, z1: 0.0, z2: 1.575, floor: 'bath_tile', labelPos: [1.23, 0.3, 0.79],
  },
  {
    id: 'utility', name: 'Utility Area', shortName: 'Utility',
    x1: 0.0, x2: 1.397, z1: -2.553, z2: -0.140, floor: 'kitchen_tile', labelPos: [0.70, 0.3, -1.35],
  },
  {
    id: 'kitchen', name: 'Kitchen', shortName: 'Kitchen',
    x1: 1.517, x2: 5.429, z1: -2.553, z2: -0.140, floor: 'kitchen_tile', labelPos: [3.47, 0.3, -1.35],
  },
  {
    id: 'living', name: 'Living & Dining Hall', shortName: 'Living & Dining',
    x1: 3.747, x2: 10.884, z1: 0.0, z2: 3.962, floor: 'vitrified', labelPos: [7.31, 0.3, 1.98],
  },
  {
    id: 'deck', name: 'Deck / Balcony', shortName: 'Deck',
    x1: 3.747, x2: 10.884, z1: 4.133, z2: 5.505, floor: 'deck_tile', openAir: true, labelPos: [7.31, 0.3, 4.82],
  },
  {
    id: 'foyer', name: 'Entrance Foyer', shortName: 'Foyer',
    x1: 6.849, x2: 8.348, z1: -1.816, z2: -0.140, floor: 'vitrified', labelPos: [7.60, 0.3, -0.98],
  },
  {
    id: 'toilet3', name: 'Common Toilet-3', shortName: 'Toilet-3',
    x1: 9.608, x2: 12.072, z1: -1.715, z2: -0.140, floor: 'bath_tile', labelPos: [10.84, 0.3, -0.93],
  },
  {
    id: 'passage', name: 'Passage', shortName: 'Passage',
    x1: 10.884, x2: 12.072, z1: 0.0, z2: 1.150, floor: 'vitrified', isSubSpace: true,
  },
  {
    id: 'bedroom3', name: 'Bedroom-3 (Guest / Flex)', shortName: 'Flex Bed-3',
    x1: 11.024, x2: 14.682, z1: 1.290, z2: 4.948, floor: 'wood', labelPos: [12.85, 0.3, 3.12],
  },
  {
    id: 'standing_balcony_b3', name: 'Standing Balcony (Deck Extension)', shortName: 'St. Balcony',
    x1: 10.884, x2: 14.852, z1: 5.088, z2: 5.505, floor: 'deck_tile', openAir: true, labelPos: [12.85, 0.3, 5.30],
  },
  {
    id: 'bedroom2', name: 'Bedroom-2 (Master Suite)', shortName: 'Master Bed-2',
    x1: 12.212, x2: 16.555, z1: -2.812, z2: 1.150, floor: 'wood', labelPos: [14.38, 0.3, -0.83],
  },
  {
    id: 'walkin', name: 'Walk-In Wardrobe', shortName: 'Walk-In',
    x1: 12.212, x2: 13.787, z1: -4.692, z2: -2.812, floor: 'wood', labelPos: [13.00, 0.3, -3.75],
  },
  {
    id: 'toilet2', name: 'Toilet-2 (Master)', shortName: 'Toilet-2',
    x1: 13.939, x2: 16.555, z1: -4.659, z2: -2.932, floor: 'bath_tile', labelPos: [15.25, 0.3, -3.80],
  },
];

export const SHAFTS = [
  { id: 'shaft_north_t1', x1: -0.85, x2: 0.0, z1: 0.05, z2: 1.52 },
  { id: 'shaft_foyer_t3', x1: 8.488, x2: 9.468, z1: -1.715, z2: -0.140 },
  { id: 'shaft_east_t2', x1: 16.725, x2: 17.55, z1: -4.58, z2: -3.00 },
];

export const ENTRANCE_LANDING = { x1: 5.58, x2: 6.72, z1: -1.82, z2: -0.14 };

export const APT_BOUNDS = {
  minX: -0.85, maxX: 17.55, minZ: -4.86, maxZ: 5.68, centerX: 8.35, centerZ: 0.45,
};

export const WALLS = [
  {
    id: 'w_bed1_west', axis: 'z', x1: -0.17, x2: 0.0, s1: 0.0, s2: 5.675, exterior: true,
    openings: [{ s1: 0.55, s2: 1.05, y1: 1.65, y2: 2.20, type: 'ventilator' }],
  },
  {
    id: 'w_bed1_south', axis: 'x', z1: 5.505, z2: 5.675, s1: -0.17, s2: 3.747, exterior: true,
    openings: [
      { s1: 0.45, s2: 1.75, y1: WINDOW_SILL, y2: WINDOW_TOP, type: 'window' },
      { s1: 2.35, s2: 3.30, y1: WINDOW_SILL, y2: WINDOW_TOP, type: 'window' },
    ],
  },
  {
    id: 'w_living_west', axis: 'z', x1: 3.607, x2: 3.747, s1: 0.0, s2: 5.675,
    openings: [
      { s1: 0.25, s2: 1.20, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'in_west_south' },
      { s1: 4.30, s2: 5.30, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'deck_entry' },
    ],
  },
  { id: 'w_t1_south', axis: 'x', z1: 1.575, z2: 1.695, s1: 0.0, s2: 2.584, openings: [] },
  {
    id: 'w_t1_east', axis: 'z', x1: 2.464, x2: 2.584, s1: 0.0, s2: 1.695,
    openings: [{ s1: 0.55, s2: 1.35, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'in_t1' }],
  },
  {
    id: 'w_util_west', axis: 'z', x1: -0.17, x2: 0.0, s1: -2.723, s2: 0.0, exterior: true,
    openings: [{ s1: -2.05, s2: -0.75, y1: WINDOW_SILL + 0.15, y2: WINDOW_TOP, type: 'window' }],
  },
  {
    id: 'w_util_kitchen_north', axis: 'x', z1: -2.723, z2: -2.553, s1: -0.17, s2: 5.599, exterior: true,
    openings: [{ s1: 2.65, s2: 4.15, y1: WINDOW_SILL + 0.15, y2: WINDOW_TOP, type: 'window' }],
  },
  {
    id: 'w_util_kitchen_div', axis: 'z', x1: 1.397, x2: 1.517, s1: -2.553, s2: -0.140,
    openings: [{ s1: -2.28, s2: -1.32, y1: 0, y2: DOOR_HEIGHT, type: 'arch' }],
  },
  { id: 'w_kitchen_east', axis: 'z', x1: 5.429, x2: 5.599, s1: -2.723, s2: 0.0, exterior: true, openings: [] },
  {
    id: 'w_living_north', axis: 'x', z1: -0.140, z2: 0.0, s1: 0.0, s2: 12.212,
    openings: [
      { s1: 3.92, s2: 5.24, y1: 0, y2: DOOR_HEIGHT, type: 'arch' },
      { s1: 6.95, s2: 8.25, y1: 0, y2: DOOR_HEIGHT + 0.15, type: 'arch' },
      { s1: 11.02, s2: 11.82, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'in_t3' },
    ],
  },
  {
    id: 'w_foyer_west', axis: 'z', x1: 6.709, x2: 6.849, s1: -1.986, s2: -0.140, exterior: true,
    openings: [{ s1: -1.55, s2: -0.50, y1: 0, y2: DOOR_HEIGHT, type: 'door', isMainDoor: true, doorSwing: 'main' }],
  },
  { id: 'w_foyer_north', axis: 'x', z1: -1.986, z2: -1.816, s1: 6.709, s2: 8.488, exterior: true, openings: [] },
  { id: 'w_foyer_east', axis: 'z', x1: 8.348, x2: 8.488, s1: -1.986, s2: -0.140, openings: [] },
  { id: 'w_t3_west', axis: 'z', x1: 9.468, x2: 9.608, s1: -1.885, s2: -0.140, openings: [] },
  {
    id: 'w_t3_north', axis: 'x', z1: -1.885, z2: -1.715, s1: 8.488, s2: 12.212, exterior: true,
    openings: [{ s1: 10.35, s2: 11.15, y1: 1.65, y2: 2.20, type: 'ventilator' }],
  },
  {
    id: 'w_living_deck', axis: 'x', z1: 3.962, z2: 4.133, s1: 3.747, s2: 10.884,
    openings: [{ s1: 3.85, s2: 10.78, y1: 0, y2: WINDOW_TOP, type: 'sliding_deck' }],
  },
  { id: 'w_bed3_west', axis: 'z', x1: 10.884, x2: 11.024, s1: 1.150, s2: 5.088, openings: [] },
  {
    id: 'w_bed3_south', axis: 'x', z1: 4.948, z2: 5.088, s1: 10.884, s2: 14.852, exterior: true,
    openings: [{ s1: 11.75, s2: 13.75, y1: 0, y2: WINDOW_TOP, type: 'sliding_deck' }],
  },
  { id: 'w_bed3_east', axis: 'z', x1: 14.682, x2: 14.852, s1: 1.150, s2: 5.088, exterior: true, openings: [] },
  {
    id: 'w_bed3_north', axis: 'x', z1: 1.150, z2: 1.290, s1: 10.884, s2: 16.725,
    openings: [{ s1: 11.12, s2: 12.02, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'in_bed3' }],
  },
  {
    id: 'w_bed2_west', axis: 'z', x1: 12.072, x2: 12.212, s1: -4.862, s2: 1.150,
    openings: [{ s1: 0.12, s2: 1.02, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'in_bed2' }],
  },
  {
    id: 'w_bed2_east', axis: 'z', x1: 16.555, x2: 16.725, s1: -4.829, s2: 1.320, exterior: true,
    openings: [
      { s1: -1.65, s2: 0.15, y1: WINDOW_SILL, y2: WINDOW_TOP, type: 'window' },
      { s1: -4.05, s2: -3.50, y1: 1.65, y2: 2.20, type: 'ventilator' },
    ],
  },
  {
    id: 'w_bed2_north_walkin', axis: 'x', z1: -2.932, z2: -2.812, s1: 12.212, s2: 16.555,
    openings: [{ s1: 12.42, s2: 13.48, y1: 0, y2: DOOR_HEIGHT, type: 'arch' }],
  },
  { id: 'w_walkin_north', axis: 'x', z1: -4.862, z2: -4.692, s1: 12.072, s2: 16.725, exterior: true, openings: [] },
  {
    id: 'w_walkin_t2_div', axis: 'z', x1: 13.787, x2: 13.939, s1: -4.692, s2: -2.812,
    openings: [{ s1: -4.02, s2: -3.18, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'in_t2' }],
  },
];

export const KITCHEN_COUNTERS = [
  { id: 'k_east', x1: 4.829, x2: 5.429, z1: -2.553, z2: -0.140, h: 0.85 },
  { id: 'k_north', x1: 2.320, x2: 4.829, z1: -2.553, z2: -1.953, h: 0.85 },
  { id: 'k_west_sink', x1: 1.517, x2: 2.117, z1: -1.250, z2: -0.140, h: 0.85 },
  { id: 'u_counter', x1: 0.0, x2: 0.60, z1: -2.553, z2: -1.650, h: 0.85 },
];

export const ROOM_PRESETS = {
  full: { pos: [8.3, 18.0, 16.5], target: [8.3, 0.4, 0.5] },
  foyer: { pos: [7.6, 5.8, 1.8], target: [7.6, 0.9, -0.95] },
  living: { pos: [7.3, 8.8, 7.8], target: [7.3, 0.6, 2.0] },
  deck: { pos: [4.2, 3.8, 8.2], target: [7.6, 0.8, 4.7] },
  kitchen: { pos: [3.4, 6.2, 1.8], target: [3.0, 0.7, -1.4] },
  bedroom2: { pos: [14.3, 7.5, 4.6], target: [14.4, 0.5, -1.1] },
  bedroom1: { pos: [1.8, 7.4, 8.9], target: [1.8, 0.7, 3.6] },
  bedroom3: { pos: [12.8, 7.0, 8.4], target: [12.85, 0.6, 3.1] },
};

export const TOUR_WAYPOINTS = [
  { stage: "Entrance Foyer (4'11\" × 5'6\")", dur: 2.6, pos: [7.55, EYE_HEIGHT, -1.25], look: [7.55, 1.45, 2.2] },
  { stage: "Living & Dining Hall (23'5\" × 13'0\")", dur: 3.4, pos: [6.80, EYE_HEIGHT, 0.55], look: [5.55, 1.05, 2.25] },
  { stage: 'Living Lounge & Sliding Deck View', dur: 3.2, pos: [6.45, EYE_HEIGHT, 1.95], look: [9.8, 1.05, 2.35] },
  { stage: "Deck / Balcony (23'5\" × 4'6\")", dur: 3.2, pos: [7.15, EYE_HEIGHT, 4.68], look: [5.25, 1.05, 4.82] },
  { stage: "Kitchen & Utility (12'10\" × 7'11\")", dur: 3.2, pos: [4.55, EYE_HEIGHT, -0.35], look: [2.75, 1.05, -1.65] },
  { stage: 'Master Suite Bed-2 — Hydraulic Storage Lift', dur: 4.0, pos: [12.85, EYE_HEIGHT + 0.1, -0.25], look: [15.45, 0.85, -0.82], trigger: { id: 'f_master_bed', isOpen: true } },
  { stage: "Kids' Bed-1 — Daughter's Murphy Bed Opening", dur: 4.2, pos: [2.75, EYE_HEIGHT, 2.45], look: [0.55, 0.95, 3.35], trigger: { id: 'f_murphy_b1', isOpen: true } },
  { stage: 'Bedroom-3 — Queen Murphy & Sofa-Cum-Bed', dur: 4.5, pos: [11.65, EYE_HEIGHT, 2.35], look: [14.20, 0.85, 3.10], trigger: { multi: [{ id: 'f_murphy_b3', isOpen: true }, { id: 'f_sofabed_b3', isOpen: true }] } },
  { stage: 'Full-Flat 3D Dollhouse Overview', dur: 3.8, pos: [8.3, 17.5, 16.0], look: [8.3, 0.4, 0.5], hideCeiling: true },
];

// ============================================================
// Plan 2: Compact 2BHK Apartment Sample (~1,050 sq ft)
// ============================================================
const ROOMS_2BHK = [
  { id: 'foyer_2', name: 'Entrance Foyer', shortName: 'Foyer', x1: 4.20, x2: 5.57, z1: -1.66, z2: -0.14, floor: 'vitrified', labelPos: [4.88, 0.3, -0.90] },
  { id: 'living_2', name: 'Living & Dining Hall', shortName: 'Living & Dining', x1: 0.0, x2: 5.49, z1: 0.0, z2: 3.66, floor: 'vitrified', labelPos: [2.74, 0.3, 1.83] },
  { id: 'deck_2', name: 'Balcony / Deck', shortName: 'Balcony', x1: 0.0, x2: 5.49, z1: 3.82, z2: 5.04, floor: 'deck_tile', openAir: true, labelPos: [2.74, 0.3, 4.43] },
  { id: 'kitchen_2', name: 'Kitchen & Utility', shortName: 'Kitchen', x1: 0.0, x2: 3.05, z1: -2.43, z2: -0.14, floor: 'kitchen_tile', labelPos: [1.52, 0.3, -1.28] },
  { id: 'passage_2', name: 'Passage', shortName: 'Passage', x1: 5.63, x2: 8.00, z1: 0.0, z2: 1.85, floor: 'vitrified', isSubSpace: true },
  { id: 'toilet2_2', name: 'Common Toilet', shortName: 'Toilet-2', x1: 5.71, x2: 8.00, z1: -1.66, z2: -0.14, floor: 'bath_tile', labelPos: [6.85, 0.3, -0.90] },
  { id: 'bed2_2', name: 'Bedroom-2 (Flex / Kids)', shortName: 'Bed-2 Flex', x1: 5.63, x2: 8.98, z1: 1.99, z2: 5.19, floor: 'wood', labelPos: [7.30, 0.3, 3.59] },
  { id: 'master_2', name: 'Master Bedroom-1', shortName: 'Master Bed-1', x1: 8.14, x2: 11.80, z1: -1.52, z2: 1.99, floor: 'wood', labelPos: [9.97, 0.3, 0.24] },
  { id: 'toilet1_2', name: 'Master Toilet', shortName: 'Toilet-1', x1: 9.51, x2: 11.80, z1: -3.18, z2: -1.66, floor: 'bath_tile', labelPos: [10.65, 0.3, -2.42] },
];

const WALLS_2BHK = [
  // Exterior West wall
  { id: 'w2_west', axis: 'z', x1: -0.17, x2: 0.0, s1: -2.60, s2: 3.82, exterior: true, openings: [{ s1: -1.75, s2: -0.65, y1: WINDOW_SILL + 0.15, y2: WINDOW_TOP, type: 'window' }] },
  // Kitchen North wall
  { id: 'w2_k_north', axis: 'x', z1: -2.60, z2: -2.43, s1: -0.17, s2: 3.20, exterior: true, openings: [{ s1: 0.85, s2: 2.05, y1: WINDOW_SILL + 0.15, y2: WINDOW_TOP, type: 'window' }] },
  { id: 'w2_k_east', axis: 'z', x1: 3.05, x2: 3.20, s1: -2.60, s2: -0.14, exterior: true, openings: [] },
  // North Living / Kitchen / Foyer / Toilet-2 line
  {
    id: 'w2_liv_north', axis: 'x', z1: -0.14, z2: 0.0, s1: 0.0, s2: 8.14,
    openings: [
      { s1: 1.65, s2: 2.85, y1: 0, y2: DOOR_HEIGHT, type: 'arch' },
      { s1: 4.30, s2: 5.45, y1: 0, y2: DOOR_HEIGHT + 0.1, type: 'arch' },
      { s1: 5.95, s2: 6.75, y1: 0, y2: DOOR_HEIGHT, type: 'door', doorSwing: 'in_t2' },
    ],
  },
  // Foyer walls
  { id: 'w2_foyer_west', axis: 'z', x1: 4.06, x2: 4.20, s1: -1.83, s2: -0.14, exterior: true, openings: [{ s1: -1.42, s2: -0.45, y1: 0, y2: DOOR_HEIGHT, type: 'door', isMainDoor: true }] },
  { id: 'w2_foyer_north', axis: 'x', z1: -1.83, z2: -1.66, s1: 4.06, s2: 5.71, exterior: true, openings: [] },
  { id: 'w2_foyer_east', axis: 'z', x1: 5.57, x2: 5.71, s1: -1.83, s2: -0.14, openings: [] },
  // Common Toilet-2 North & Master West partition
  { id: 'w2_t2_north', axis: 'x', z1: -1.83, z2: -1.66, s1: 5.71, s2: 9.51, exterior: true, openings: [{ s1: 6.50, s2: 7.20, y1: 1.65, y2: 2.20, type: 'ventilator' }] },
  { id: 'w2_master_west', axis: 'z', x1: 8.00, x2: 8.14, s1: -1.83, s2: 1.99, openings: [{ s1: 0.45, s2: 1.35, y1: 0, y2: DOOR_HEIGHT, type: 'door' }] },
  // Living -> Passage opening
  { id: 'w2_liv_east', axis: 'z', x1: 5.49, x2: 5.63, s1: 0.0, s2: 5.36, openings: [{ s1: 0.25, s2: 1.55, y1: 0, y2: DOOR_HEIGHT + 0.1, type: 'arch' }] },
  // Living -> Balcony sliding glass doors
  { id: 'w2_liv_deck', axis: 'x', z1: 3.66, z2: 3.82, s1: 0.0, s2: 5.49, openings: [{ s1: 0.20, s2: 5.30, y1: 0, y2: WINDOW_TOP, type: 'sliding_deck' }] },
  // Master Bed-1 & Master Toilet
  { id: 'w2_t1_west', axis: 'z', x1: 9.37, x2: 9.51, s1: -3.35, s2: -1.52, exterior: true, openings: [] },
  { id: 'w2_master_north', axis: 'x', z1: -1.66, z2: -1.52, s1: 8.14, s2: 11.97, openings: [{ s1: 9.95, s2: 10.75, y1: 0, y2: DOOR_HEIGHT, type: 'door' }] },
  { id: 'w2_t1_north', axis: 'x', z1: -3.35, z2: -3.18, s1: 9.37, s2: 11.97, exterior: true, openings: [{ s1: 10.30, s2: 11.00, y1: 1.65, y2: 2.20, type: 'ventilator' }] },
  { id: 'w2_master_east', axis: 'z', x1: 11.80, x2: 11.97, s1: -3.35, s2: 2.13, exterior: true, openings: [{ s1: -0.45, s2: 1.15, y1: WINDOW_SILL, y2: WINDOW_TOP, type: 'window' }] },
  // Bed-2 (Flex) North, East, South
  { id: 'w2_bed2_north', axis: 'x', z1: 1.85, z2: 1.99, s1: 5.63, s2: 11.97, openings: [{ s1: 5.85, s2: 6.69, y1: 0, y2: DOOR_HEIGHT, type: 'door' }] },
  { id: 'w2_bed2_east', axis: 'z', x1: 8.98, x2: 9.15, s1: 1.85, s2: 5.36, exterior: true, openings: [] },
  { id: 'w2_bed2_south', axis: 'x', z1: 5.19, z2: 5.36, s1: 5.49, s2: 9.15, exterior: true, openings: [{ s1: 6.45, s2: 8.15, y1: WINDOW_SILL, y2: WINDOW_TOP, type: 'window' }] },
];

export const FLOOR_PLANS = {
  '3bhk_unit02': {
    id: '3bhk_unit02',
    name: '3BHK · Building 07, Tower 17, Unit 02',
    shortName: '3BHK Unit 02',
    sqft: '1,650 sq ft',
    rooms: ROOMS,
    shafts: SHAFTS,
    entranceLanding: ENTRANCE_LANDING,
    walls: WALLS,
    kitchenCounters: KITCHEN_COUNTERS,
    bounds: APT_BOUNDS,
    roomPresets: ROOM_PRESETS,
    tourWaypoints: TOUR_WAYPOINTS,
    fpsSpawn: [7.60, EYE_HEIGHT, -1.05],
    fpsYaw: Math.PI,
    deckRail: { southX1: 3.747, southX2: 14.852, southZ: 5.48, eastX: 14.83, eastZ1: 4.95, eastZ2: 5.505 },
    rug: { x: 9.15, z: 2.25, w: 2.45, d: 2.25 },
    diningLight: [5.15, 2.15],
    walkIn: { x1: 12.212, x2: 13.787, z1: -4.692, z2: -2.812 },
    kitchenSpecs: {
      upperCab: { x: 5.24, y: 1.88, z: -1.34, w: 0.36, h: 0.72, d: 2.32 },
      stove: { x: 5.10, z: -1.32 },
      sink: { x: 1.82, z: -0.72 },
    },
    toilets: [
      { wc: [1.42, 0.36, 0], sink: [1.98, 1.32, Math.PI], shower: [0.92, 0.78] },
      { wc: [15.10, -4.30, 0], sink: [14.55, -3.18, Math.PI], shower: [15.72, -3.80] },
      { wc: [10.65, -1.35, 0], sink: [10.08, -0.40, Math.PI], shower: [10.42, -0.92] },
    ],
    eveningLightPoints: [
      { pos: [5.55, CEILING_HEIGHT - 0.15, 2.05], int: 4.5, dist: 9 },
      { pos: [8.65, CEILING_HEIGHT - 0.15, 1.95], int: 5.5, dist: 10 },
      { pos: [7.60, CEILING_HEIGHT - 0.15, -0.95], int: 2.5, dist: 5 },
      { pos: [3.45, CEILING_HEIGHT - 0.15, -1.35], int: 3.5, dist: 6 },
      { pos: [14.35, CEILING_HEIGHT - 0.15, -0.82], int: 4.2, dist: 8 },
      { pos: [1.80, CEILING_HEIGHT - 0.15, 3.55], int: 4.0, dist: 8 },
      { pos: [12.85, CEILING_HEIGHT - 0.15, 3.12], int: 4.0, dist: 8 },
    ],
    roomPills: [
      { key: 'full', label: 'Full Flat' },
      { key: 'foyer', label: "Foyer (4'11\"×5'6\")" },
      { key: 'living', label: "Living & Dining (23'5\"×13'0\")" },
      { key: 'deck', label: "Deck (23'5\"×4'6\")" },
      { key: 'kitchen', label: 'Kitchen & Utility' },
      { key: 'bedroom2', label: "Master Bed-2 (14'3\"×13'0\")" },
      { key: 'bedroom1', label: "Kids' Bed-1 (11'10\"×12'6\")" },
      { key: 'bedroom3', label: "Flex Bed-3 (12'0\"×12'0\")" },
    ],
  },

  '2bhk_compact': {
    id: '2bhk_compact',
    name: '2BHK Compact Apartment Sample',
    shortName: '2BHK Compact',
    sqft: '1,050 sq ft',
    rooms: ROOMS_2BHK,
    shafts: [{ id: 'shaft2_t', x1: 3.20, x2: 4.06, z1: -1.66, z2: -0.14 }],
    entranceLanding: { x1: 3.20, x2: 4.06, z1: -1.66, z2: -0.14 },
    walls: WALLS_2BHK,
    kitchenCounters: [
      { id: 'k2_north', x1: 0.0, x2: 2.35, z1: -2.43, z2: -1.83, h: 0.85 },
      { id: 'k2_west', x1: 0.0, x2: 0.60, z1: -1.83, z2: -0.14, h: 0.85 },
    ],
    bounds: { minX: -0.25, maxX: 12.05, minZ: -3.40, maxZ: 5.45, centerX: 5.90, centerZ: 1.05 },
    roomPresets: {
      full: { pos: [5.90, 15.2, 13.5], target: [5.90, 0.4, 1.0] },
      living_2: { pos: [2.75, 7.6, 7.4], target: [2.75, 0.6, 1.85] },
      deck_2: { pos: [0.8, 3.4, 7.8], target: [2.9, 0.7, 4.4] },
      kitchen_2: { pos: [1.8, 5.4, 1.6], target: [1.5, 0.7, -1.2] },
      master_2: { pos: [9.9, 6.8, 5.0], target: [9.95, 0.6, 0.2] },
      bed2_2: { pos: [7.3, 6.8, 8.2], target: [7.3, 0.6, 3.55] },
    },
    tourWaypoints: [
      { stage: '2BHK Entrance Foyer', dur: 2.5, pos: [4.88, EYE_HEIGHT, -1.05], look: [4.88, 1.35, 1.9] },
      { stage: 'Living & Dining Hall', dur: 3.4, pos: [4.65, EYE_HEIGHT, 0.85], look: [1.65, 1.0, 2.2] },
      { stage: 'Compact Balcony', dur: 3.0, pos: [2.8, EYE_HEIGHT, 4.42], look: [1.2, 1.0, 4.42] },
      { stage: 'Master Bedroom-1', dur: 3.6, pos: [8.5, EYE_HEIGHT, 1.2], look: [10.7, 0.85, 0.2] },
      { stage: 'Flex Bed-2 — Murphy & Study', dur: 3.8, pos: [6.2, EYE_HEIGHT, 2.6], look: [8.2, 0.9, 3.8] },
      { stage: '2BHK Dollhouse Overview', dur: 3.2, pos: [5.90, 15.2, 13.5], look: [5.90, 0.4, 1.0], hideCeiling: true },
    ],
    fpsSpawn: [4.88, EYE_HEIGHT, -0.95],
    fpsYaw: Math.PI,
    deckRail: { southX1: 0.0, southX2: 5.49, southZ: 5.02, eastX: 5.49, eastZ1: 3.82, eastZ2: 5.04 },
    rug: { x: 4.05, z: 2.25, w: 2.0, d: 1.9 },
    diningLight: [1.15, 1.45],
    walkIn: null,
    kitchenSpecs: {
      upperCab: { x: 1.18, y: 1.88, z: -2.25, w: 2.15, h: 0.72, d: 0.36 },
      stove: { x: 1.45, z: -2.12 },
      sink: { x: 0.32, z: -0.95 },
    },
    toilets: [
      { wc: [7.0, -1.25, 0], sink: [6.25, -0.42, Math.PI], shower: [7.48, -0.90] },
      { wc: [10.75, -2.82, 0], sink: [9.95, -1.94, Math.PI], shower: [11.25, -2.42] },
    ],
    eveningLightPoints: [
      { pos: [2.75, CEILING_HEIGHT - 0.15, 1.85], int: 5.0, dist: 9 },
      { pos: [1.55, CEILING_HEIGHT - 0.15, -1.28], int: 3.2, dist: 6 },
      { pos: [9.95, CEILING_HEIGHT - 0.15, 0.25], int: 4.2, dist: 8 },
      { pos: [7.30, CEILING_HEIGHT - 0.15, 3.60], int: 3.8, dist: 8 },
    ],
    roomPills: [
      { key: 'full', label: 'Full 2BHK' },
      { key: 'living_2', label: "Living & Dining (18'0\"×12'0\")" },
      { key: 'deck_2', label: "Balcony (18'0\"×4'0\")" },
      { key: 'kitchen_2', label: "Kitchen (10'0\"×7'6\")" },
      { key: 'master_2', label: "Master Bed-1 (12'0\"×11'6\")" },
      { key: 'bed2_2', label: "Flex Bed-2 (11'0\"×10'6\")" },
    ],
  },
};

export function getRoomById(id, plan = FLOOR_PLANS['3bhk_unit02']) {
  return plan.rooms.find((r) => r.id === id) || null;
}

export function findRoomAt(x, z, plan = FLOOR_PLANS['3bhk_unit02']) {
  for (const r of plan.rooms) {
    if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) return r;
  }
  return null;
}

/**
 * Generates solid AABB wall colliders for FPS movement for any floor plan.
 */
export function buildWallColliders(plan = FLOOR_PLANS['3bhk_unit02']) {
  const colliders = [];
  for (const w of plan.walls) {
    const passable = (w.openings || [])
      .filter((o) => o.y1 < 0.25 && (o.type === 'door' || o.type === 'arch' || o.type === 'sliding_deck'))
      .sort((a, b) => a.s1 - b.s1);

    let cursor = w.s1;
    const pushSeg = (a, b) => {
      if (b - a < 0.04) return;
      if (w.axis === 'x') colliders.push({ minX: a, maxX: b, minZ: w.z1, maxZ: w.z2, id: w.id });
      else colliders.push({ minX: w.x1, maxX: w.x2, minZ: a, maxZ: b, id: w.id });
    };

    for (const o of passable) {
      if (o.type === 'sliding_deck') {
        const margin = Math.min(1.55, (o.s2 - o.s1) * 0.22);
        pushSeg(cursor, o.s1 + margin);
        cursor = o.s2 - margin;
      } else {
        pushSeg(cursor, o.s1 + 0.03);
        cursor = Math.max(cursor, o.s2 - 0.03);
      }
    }
    pushSeg(cursor, w.s2);
  }

  if (plan.deckRail) {
    const dr = plan.deckRail;
    colliders.push({ minX: dr.southX1 - 0.1, maxX: dr.southX2 + 0.1, minZ: dr.southZ - 0.05, maxZ: dr.southZ + 0.18, id: 'deck_rail_south' });
    colliders.push({ minX: dr.eastX - 0.05, maxX: dr.eastX + 0.16, minZ: dr.eastZ1 - 0.05, maxZ: dr.eastZ2 + 0.1, id: 'deck_rail_east' });
  }
  return colliders;
}

// ============================================================
// Furniture Catalog (Exact Real-World Sizes + Stage 1–6 Mapping)
// ============================================================
export const FURNITURE_CATALOG = [
  // ---- Living & Dining ----
  { type: 'dining_table', name: '6-Seater Dining Table', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 5, w: cm(180), d: cm(90), h: cm(75), note: 'Warm oak top with chamfered solid legs.' },
  { type: 'dining_chair', name: 'Dining Chair', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 5, w: cm(45), d: cm(45), h: cm(85), note: 'Upholstered seat with solid timber frame.' },
  { type: 'sofa_3seater', name: '3-Seater Sofa (Convertible)', category: 'Smart Storage & Convertible', roomHint: 'Living & Dining', buildStage: 5, w: cm(210), d: cm(90), h: cm(85), openW: cm(210), openD: cm(155), openH: cm(45), convertible: true, clearanceFront: cm(100), note: 'Daytime 3-seater; pulls out to sleeper bed with 100 cm front zone.' },
  { type: 'l_sectional_sofa', name: 'L-Shaped Sectional Sofa', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 5, w: cm(260), d: cm(165), h: cm(85), note: 'Generous entertainer sectional with chaise lounge.' },
  { type: 'lounge_chair', name: 'Lounge Chair', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 5, w: cm(75), d: cm(75), h: cm(80), note: 'Sculpted accent armchair with angled oak legs.' },
  { type: 'coffee_table', name: 'Center Coffee Table', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 6, w: cm(110), d: cm(60), h: cm(45), note: 'Low travertine/walnut table with open shelf.' },
  { type: 'lift_coffee_table', name: 'Lift-Top Storage Coffee Table', category: 'Smart Storage & Convertible', roomHint: 'Living & Dining', buildStage: 6, w: cm(110), d: cm(60), h: cm(45), openW: cm(110), openD: cm(60), openH: cm(64), convertible: true, note: 'Smoothly lifts up to reveal hidden storage & laptop work surface.' },
  { type: 'tv_console', name: 'TV Console + 65" Screen', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 4, w: cm(180), d: cm(40), h: cm(50), note: 'Fluted walnut media unit with wall-mounted TV.' },
  { type: 'tv_storage_wall', name: 'Full-Height TV Storage Wall', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 3, w: cm(240), d: cm(42), h: cm(235), note: 'Handleless floating drawers, tall fluted tower, warm lit panel & overhead cabinets.' },
  { type: 'crockery_tall_unit', name: 'Tall Crockery & Bar Storage Unit', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 3, w: cm(150), d: cm(40), h: cm(220), note: 'Concealed lower drawers, warm lit oak niche & smoked-glass upper storage.' },
  { type: 'storage_credenza', name: 'Slim Handleless Storage Credenza', category: 'Living & Dining', roomHint: 'Living & Dining', buildStage: 3, w: cm(150), d: cm(38), h: cm(85), note: 'Sleek sideboard / entry shoe cabinet on slim brass legs.' },
  { type: 'storage_dining_bench', name: 'Lift-Up Storage Bench (180 cm)', category: 'Smart Storage & Convertible', roomHint: 'Living & Dining', buildStage: 5, w: cm(180), d: cm(45), h: cm(48), openW: cm(180), openD: cm(45), openH: cm(92), convertible: true, note: 'Cushioned bench; seat lifts 55° to reveal 3 deep storage compartments.' },

  // ---- Deck / Balcony ----
  { type: 'outdoor_chair', name: 'Outdoor Lounge Chair', category: 'Deck / Balcony', roomHint: 'Deck', buildStage: 5, w: cm(65), d: cm(65), h: cm(80), note: 'Teak frame with weatherproof linen cushions.' },
  { type: 'outdoor_side_table', name: 'Deck Side Table', category: 'Deck / Balcony', roomHint: 'Deck', buildStage: 6, w: cm(50), d: cm(50), h: cm(45), note: 'Compact slatted teak patio table.' },
  { type: 'deck_swing_chair', name: 'Hanging Egg Swing Chair', category: 'Deck / Balcony', roomHint: 'Deck', buildStage: 5, w: cm(110), d: cm(90), h: cm(185), note: 'Rattan lounge swing on powder-coated steel arc stand.' },
  { type: 'deck_bar_counter', name: 'Deck Bar Counter + 2 Stools', category: 'Deck / Balcony', roomHint: 'Deck', buildStage: 3, w: cm(160), d: cm(45), h: cm(105), note: 'Slim balcony entertaining counter with dual bar stools.' },
  { type: 'railing_planter', name: 'Railing Planter Box', category: 'Deck / Balcony', roomHint: 'Deck', buildStage: 6, w: cm(120), d: cm(25), h: cm(30), note: 'Lush ornamental greens mounted along deck glass.' },

  // ---- Kitchen & Utility (Stage 4 Appliances & Stage 3 Storage) ----
  { type: 'refrigerator', name: 'Double-Door Refrigerator', category: 'Kitchen & Utility', roomHint: 'Kitchen', buildStage: 4, w: cm(70), d: cm(70), h: cm(175), note: 'Brushed stainless steel finish.' },
  { type: 'dishwasher', name: 'Built-In Dishwasher', category: 'Kitchen & Utility', roomHint: 'Kitchen', buildStage: 4, w: cm(60), d: cm(60), h: cm(85), note: 'Quiet stainless under-counter dishwasher.' },
  { type: 'washing_machine', name: 'Front-Load Washing Machine', category: 'Kitchen & Utility', roomHint: 'Utility', buildStage: 4, w: cm(60), d: cm(60), h: cm(85), note: 'Fits cleanly beneath utility ledge.' },
  { type: 'washer_dryer_tower', name: 'Stacked Washer-Dryer Tower', category: 'Kitchen & Utility', roomHint: 'Utility', buildStage: 4, w: cm(65), d: cm(65), h: cm(175), note: 'Vertical laundry pair saving floor space in Utility.' },
  { type: 'tall_pantry_unit', name: 'Tall Pull-Out Pantry Unit', category: 'Kitchen & Utility', roomHint: 'Kitchen', buildStage: 3, w: cm(60), d: cm(58), h: cm(210), note: 'Floor-to-ceiling dry grocery & appliance larder.' },
  { type: 'kitchen_breakfast_bar', name: 'Slim Breakfast Bar + 2 Stools', category: 'Kitchen & Utility', roomHint: 'Kitchen', buildStage: 3, w: cm(120), d: cm(40), h: cm(95), note: 'Quick coffee counter with 2 tuck-under oak stools.' },
  { type: 'kitchen_prep_island', name: 'Compact Prep Island Cart', category: 'Kitchen & Utility', roomHint: 'Kitchen', buildStage: 3, w: cm(90), d: cm(50), h: cm(85), note: 'Butcher-block worktop with deep lower spice/pot drawers.' },
  { type: 'utility_storage_rack', name: 'Utility Storage & Broom Cabinet', category: 'Kitchen & Utility', roomHint: 'Utility', buildStage: 3, w: cm(80), d: cm(45), h: cm(185), note: 'Closed detergent shelves, mop bay & basket bins.' },

  // ---- Bedroom-2 Master Suite ----
  { type: 'hydraulic_king_bed', name: 'Hydraulic Lift-Up King Bed', category: 'Smart Storage & Convertible', roomHint: 'Master Bed-2', buildStage: 5, w: cm(180), d: cm(200), h: cm(50), openW: cm(180), openD: cm(200), openH: cm(145), convertible: true, note: 'Lifts at 45° on gas struts to reveal 4 segmented storage compartments.' },
  { type: 'hydraulic_queen_bed', name: 'Hydraulic Storage Queen Bed', category: 'Smart Storage & Convertible', roomHint: 'Suite / Bed-1', buildStage: 5, w: cm(160), d: cm(200), h: cm(50), openW: cm(160), openD: cm(200), openH: cm(140), convertible: true, note: 'Queen lift-up hydraulic storage bed (160×200×50 cm).' },
  { type: 'bedside_table', name: 'Bedside Table', category: 'Bedroom-2 Master Suite', roomHint: 'Master Bed-2', buildStage: 6, w: cm(50), d: cm(40), h: cm(50), note: 'Oak nightstand with warm table lamp.' },
  { type: 'vanity_dresser', name: 'Backlit Vanity Dresser + Stool', category: 'Bedroom-2 Master Suite', roomHint: 'Master Bed-2', buildStage: 3, w: cm(110), d: cm(45), h: cm(145), note: 'Sleek dressing table with drawers, backlit round mirror & upholstered stool.' },
  { type: 'foot_storage_bench', name: 'Lift-Up Foot Storage Bench', category: 'Smart Storage & Convertible', roomHint: 'Master Bed-2', buildStage: 5, w: cm(140), d: cm(45), h: cm(46), openW: cm(140), openD: cm(45), openH: cm(88), convertible: true, note: 'Upholstered ottoman bench; seat lifts 55° for linen & cushion storage.' },

  // ---- Bedroom-1 Kids' Room & Study ----
  { type: 'murphy_bed_single', name: 'Single Murphy Bed (Daughter)', category: 'Smart Storage & Convertible', roomHint: "Kids' Bed-1", buildStage: 5, w: cm(105), d: cm(40), h: cm(215), openW: cm(105), openD: cm(205), openH: cm(50), convertible: true, clearanceFront: cm(60), note: 'Wall-mounted folding bed: 105×40×215 closed → 105×205×50 open.' },
  { type: 'single_storage_bed', name: 'Single Storage Bed (3 Drawers)', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 5, w: cm(95), d: cm(200), h: cm(48), note: 'Full-time single bed (95×200 cm) with 3 deep pull-out under-bed storage drawers.' },
  { type: 'l_bunk_loft_combo', name: 'L-Shaped Bunk & Loft Combo', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 5, w: cm(200), d: cm(200), h: cm(175), note: 'Corner L-shaped upper loft + perpendicular lower single bed with cubbies & drawer stairs.' },
  { type: 'college_desk', name: 'College Study Desk + Shelf', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 5, w: cm(120), d: cm(60), h: cm(75), note: 'Window-side quiet study station with overhead wall bookshelves.' },
  { type: 'l_study_desk', name: 'L-Shaped Study / WFH Desk', category: "Bedroom-1 Kids' Room", roomHint: 'Study / Bed-1', buildStage: 5, w: cm(140), d: cm(110), h: cm(75), note: '140×60 cm primary wing with L-return side station & dual monitor setup.' },
  { type: 'study_chair', name: 'Ergonomic Study Chair', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 5, w: cm(48), d: cm(48), h: cm(85), note: 'Compact swivel study chair.' },
  { type: 'loft_bed_son', name: 'Mid-Sleeper Loft Bed (Son)', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 5, w: cm(100), d: cm(200), h: cm(150), note: 'Integrated pull-out drawers, toy/book cubbies & ladder.' },
  { type: 'homework_desk', name: 'Compact Homework Desk', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 5, w: cm(100), d: cm(55), h: cm(75), note: 'Tucks directly beneath the mid-sleeper loft bed.' },
  { type: 'kids_play_corner', name: 'Kids Play Mat & Toy Cubbies', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Room", buildStage: 6, w: cm(110), d: cm(70), h: cm(75), note: 'Colorful toy storage unit paired with soft activity mat.' },
  { type: 'bookshelf_divider', name: 'Two-Sided Bookshelf Divider', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 3, w: cm(35), d: cm(120), h: cm(150), note: 'Open shelving separating teen & kid zones without blocking light.' },
  { type: 'privacy_curtain', name: 'Retractable Privacy Curtain', category: 'Smart Storage & Convertible', roomHint: "Kids' Bed-1", buildStage: 6, w: cm(14), d: cm(240), h: cm(270), openW: cm(14), openD: cm(240), openH: cm(270), convertible: true, note: 'Ceiling-tracked acoustic-weave divider sliding open/closed.' },
  { type: 'split_wardrobe', name: 'Split Sliding Wardrobe (50/50)', category: "Bedroom-1 Kids' Room", roomHint: "Kids' Bed-1", buildStage: 3, w: cm(210), d: cm(60), h: cm(210), note: 'Shared wall storage with lockable drawers on 17yo side.' },

  // ---- Bedroom-3 Guest / Flex Study ----
  { type: 'murphy_bed_queen', name: 'Queen Murphy Bed (Guest)', category: 'Smart Storage & Convertible', roomHint: 'Flex Bed-3', buildStage: 5, w: cm(165), d: cm(40), h: cm(215), openW: cm(165), openD: cm(205), openH: cm(50), convertible: true, clearanceFront: cm(60), note: 'Wall cabinet 165×40×215 closed → 165×205×50 open bed.' },
  { type: 'sofa_cum_bed', name: 'Convertible Sofa-Cum-Bed', category: 'Smart Storage & Convertible', roomHint: 'Flex Bed-3', buildStage: 5, w: cm(190), d: cm(90), h: cm(85), openW: cm(190), openD: cm(155), openH: cm(45), convertible: true, clearanceFront: cm(100), note: 'Pulls out from 90 cm to 155 cm bed with under-seat storage.' },
  { type: 'drop_leaf_table', name: 'Drop-Leaf Study / Dining Table', category: 'Smart Storage & Convertible', roomHint: 'Flex Bed-3', buildStage: 3, w: cm(120), d: cm(15), h: cm(75), openW: cm(120), openD: cm(80), openH: cm(75), convertible: true, clearanceFront: cm(55), note: 'Folds flat to 15 cm wall strip; opens to 120×80×75 with nesting stools.' },
];

export function getCatalogItem(type) {
  return FURNITURE_CATALOG.find((c) => c.type === type) || null;
}

/**
 * Returns active local dimensions honoring custom overrides & convertible animation.
 */
export function getEffectiveDims(itemState) {
  const spec = getCatalogItem(itemState.type);
  if (!spec) return { w: 0.6, d: 0.6, h: 0.6 };

  const sx = itemState.customW ? itemState.customW / spec.w : 1;
  const sz = itemState.customD ? itemState.customD / spec.d : 1;
  const sy = itemState.customH ? itemState.customH / spec.h : 1;

  const t = itemState.animProgress ?? (itemState.isOpen ? 1 : 0);
  if (!spec.convertible) {
    return { w: spec.w * sx, d: spec.d * sz, h: spec.h * sy };
  }
  if (['hydraulic_king_bed', 'hydraulic_queen_bed', 'storage_dining_bench', 'lift_coffee_table', 'foot_storage_bench'].includes(itemState.type)) {
    return { w: spec.w * sx, d: spec.d * sz, h: (spec.h + (spec.openH - spec.h) * t) * sy };
  }
  if (itemState.type === 'privacy_curtain') {
    return { w: spec.w * sx, d: (cm(38) + (spec.d - cm(38)) * t) * sz, h: spec.h * sy };
  }
  return {
    w: (spec.w + (spec.openW - spec.w) * t) * sx,
    d: (spec.d + (spec.openD - spec.d) * t) * sz,
    h: (spec.h + (spec.openH - spec.h) * t) * sy,
  };
}

export function getItemWorldAABB(itemState) {
  const spec = getCatalogItem(itemState.type);
  const dims = getEffectiveDims(itemState);
  const sz = spec && itemState.customD ? itemState.customD / spec.d : 1;
  const closedD = (spec ? spec.d : dims.d) * sz;

  let localOffsetZ = 0;
  if (
    spec && spec.convertible &&
    !['hydraulic_king_bed', 'hydraulic_queen_bed', 'storage_dining_bench', 'lift_coffee_table', 'foot_storage_bench', 'privacy_curtain'].includes(itemState.type)
  ) {
    localOffsetZ = (dims.d - closedD) / 2;
  }

  const cos = Math.cos(itemState.rotY || 0);
  const sin = Math.sin(itemState.rotY || 0);
  const cx = itemState.x + localOffsetZ * sin;
  const cz = itemState.z + localOffsetZ * cos;

  const halfW = (Math.abs(cos) * dims.w + Math.abs(sin) * dims.d) / 2;
  const halfD = (Math.abs(sin) * dims.w + Math.abs(cos) * dims.d) / 2;

  return { minX: cx - halfW, maxX: cx + halfW, minZ: cz - halfD, maxZ: cz + halfD, minY: 0, maxY: dims.h, cx, cz, dims };
}

// ============================================================
// Default Furniture (Sample 1 — Smart Space-Saver Family 3BHK)
// ============================================================
export const DEFAULT_FURNITURE = [
  // Living & Dining (TV flush on East solid wall; South Deck path 100% open)
  { id: 'f_dining_tbl', type: 'dining_table', room: 'living', x: 5.15, z: 2.15, rotY: 0 },
  { id: 'f_dchair_1', type: 'dining_chair', room: 'living', x: 4.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
  { id: 'f_dchair_2', type: 'dining_chair', room: 'living', x: 5.15, z: 1.56, rotY: 0, parentGroup: 'dining' },
  { id: 'f_dchair_3', type: 'dining_chair', room: 'living', x: 5.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
  { id: 'f_dchair_4', type: 'dining_chair', room: 'living', x: 4.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
  { id: 'f_dchair_5', type: 'dining_chair', room: 'living', x: 5.15, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
  { id: 'f_dchair_6', type: 'dining_chair', room: 'living', x: 5.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
  { id: 'f_sofa_living', type: 'sofa_3seater', room: 'living', x: 7.62, z: 2.02, rotY: Math.PI / 2, isOpen: false, label: 'Living 3-Seater Sofa-Bed' },
  { id: 'f_coffee_tbl', type: 'coffee_table', room: 'living', x: 9.05, z: 2.25, rotY: Math.PI / 2 },
  { id: 'f_lounge_1', type: 'lounge_chair', room: 'living', x: 8.65, z: 0.55, rotY: 0.22, parentGroup: 'lounge_pair' },
  { id: 'f_lounge_2', type: 'lounge_chair', room: 'living', x: 9.75, z: 0.55, rotY: -0.32, parentGroup: 'lounge_pair' },
  { id: 'f_tv_console', type: 'tv_console', room: 'living', x: 10.66, z: 2.50, rotY: -Math.PI / 2 },

  // Deck
  { id: 'f_deck_ch1', type: 'outdoor_chair', room: 'deck', x: 6.10, z: 4.80, rotY: Math.PI * 0.35 },
  { id: 'f_deck_tbl', type: 'outdoor_side_table', room: 'deck', x: 6.95, z: 4.85, rotY: 0 },
  { id: 'f_deck_ch2', type: 'outdoor_chair', room: 'deck', x: 7.80, z: 4.80, rotY: -Math.PI * 0.35 },
  { id: 'f_planter_1', type: 'railing_planter', room: 'deck', x: 5.15, z: 5.34, rotY: 0 },
  { id: 'f_planter_2', type: 'railing_planter', room: 'deck', x: 9.05, z: 5.34, rotY: 0 },
  { id: 'f_planter_3', type: 'railing_planter', room: 'deck', x: 10.22, z: 5.34, rotY: 0 },

  // Kitchen & Utility (Fridge, Dishwasher, Washing Machine)
  { id: 'f_fridge', type: 'refrigerator', room: 'kitchen', x: 3.25, z: -0.52, rotY: Math.PI },
  { id: 'f_dishwasher', type: 'dishwasher', room: 'kitchen', x: 2.50, z: -0.52, rotY: Math.PI },
  { id: 'f_washer', type: 'washing_machine', room: 'utility', x: 0.35, z: -0.95, rotY: Math.PI / 2 },

  // Master Suite Bed-2
  { id: 'f_master_bed', type: 'hydraulic_king_bed', room: 'bedroom2', x: 15.50, z: -0.82, rotY: -Math.PI / 2, isOpen: false, label: 'Master Hydraulic King Bed' },
  { id: 'f_master_ns1', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: -2.02, rotY: -Math.PI / 2 },
  { id: 'f_master_ns2', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: 0.38, rotY: -Math.PI / 2 },

  // Combined Kids' Bedroom-1 (SE Deck Door x: 2.55..3.61, z: 4.25..5.50 kept 100% clear)
  { id: 'f_wardrobe_b1', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0, label: 'Split Wardrobe (50/50)' },
  { id: 'f_loft_son', type: 'loft_bed_son', room: 'bedroom1', x: 0.52, z: 3.50, rotY: Math.PI, label: "Son's Mid-Sleeper Loft" },
  { id: 'f_hw_desk', type: 'homework_desk', room: 'bedroom1', x: 0.52, z: 3.50, rotY: Math.PI / 2, parentGroup: 'loft_bed_son' },
  { id: 'f_murphy_b1', type: 'murphy_bed_single', room: 'bedroom1', x: 3.39, z: 3.28, rotY: -Math.PI / 2, isOpen: false, label: "Daughter's Murphy Bed" },
  { id: 'f_college_desk', type: 'college_desk', room: 'bedroom1', x: 1.28, z: 5.18, rotY: Math.PI },
  { id: 'f_study_chair', type: 'study_chair', room: 'bedroom1', x: 1.28, z: 4.62, rotY: 0, parentGroup: 'college_desk' },
  { id: 'f_divider_b1', type: 'bookshelf_divider', room: 'bedroom1', x: 2.10, z: 4.78, rotY: 0 },
  { id: 'f_curtain_b1', type: 'privacy_curtain', room: 'bedroom1', x: 2.10, z: 3.55, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },

  // Flex Bedroom-3
  { id: 'f_murphy_b3', type: 'murphy_bed_queen', room: 'bedroom3', x: 14.47, z: 3.55, rotY: -Math.PI / 2, isOpen: false, label: 'Bed-3 Queen Murphy Bed' },
  { id: 'f_sofabed_b3', type: 'sofa_cum_bed', room: 'bedroom3', x: 13.38, z: 1.75, rotY: 0, isOpen: false, label: 'Bed-3 Sofa-Cum-Bed' },
  { id: 'f_dropleaf_b3', type: 'drop_leaf_table', room: 'bedroom3', x: 11.11, z: 3.30, rotY: Math.PI / 2, isOpen: false, label: 'Drop-Leaf Study Table' },
];

// Helpers to build alternate full-flat samples cleanly from DEFAULT_FURNITURE
const cloneItems = (list) => list.map((x) => ({ ...x }));
const withoutRooms = (list, roomIds) => list.filter((x) => !roomIds.includes(x.room));

const BED1_TEEN_SUITE = [
  { id: 's2_b1_wardrobe', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0, label: "Daughter's Wardrobe" },
  { id: 's2_b1_bed', type: 'hydraulic_queen_bed', room: 'bedroom1', x: 1.04, z: 3.22, rotY: Math.PI / 2, isOpen: false, label: "Daughter's Hydraulic Queen Bed" },
  { id: 's2_b1_ns', type: 'bedside_table', room: 'bedroom1', x: 0.28, z: 4.30, rotY: Math.PI / 2 },
  { id: 's2_b1_desk', type: 'l_study_desk', room: 'bedroom1', x: 1.55, z: 4.92, rotY: Math.PI, label: 'L-Shaped Study Desk (140×60)' },
  { id: 's2_b1_chair', type: 'study_chair', room: 'bedroom1', x: 2.30, z: 4.10, rotY: 0, parentGroup: 's2_desk' },
];

const BED3_SON_ROOM = [
  { id: 's2_b3_wardrobe', type: 'split_wardrobe', room: 'bedroom3', x: 13.55, z: 1.60, rotY: 0, label: "Son's Wardrobe" },
  { id: 's2_b3_sofabed', type: 'sofa_cum_bed', room: 'bedroom3', x: 14.20, z: 3.35, rotY: -Math.PI / 2, isOpen: false, label: "Son's Convertible Sofa-Cum-Bed" },
  { id: 's2_b3_desk', type: 'college_desk', room: 'bedroom3', x: 11.34, z: 2.85, rotY: Math.PI / 2, label: "Son's Study Station" },
  { id: 's2_b3_chair', type: 'study_chair', room: 'bedroom3', x: 11.96, z: 2.85, rotY: -Math.PI / 2, parentGroup: 's2_b3_desk' },
  { id: 's2_b3_play', type: 'kids_play_corner', room: 'bedroom3', x: 11.39, z: 4.22, rotY: Math.PI / 2, label: 'Play & Toy Corner' },
];

const BED3_WFH_OFFICE = [
  { id: 's3_b3_murphy', type: 'murphy_bed_queen', room: 'bedroom3', x: 14.47, z: 3.55, rotY: -Math.PI / 2, isOpen: false, label: 'WFH Guest Murphy Bed' },
  { id: 's3_b3_dropleaf', type: 'drop_leaf_table', room: 'bedroom3', x: 11.11, z: 3.15, rotY: Math.PI / 2, isOpen: true, label: 'Wall-Drop Study Desk' },
  { id: 's3_b3_exec', type: 'l_study_desk', room: 'bedroom3', x: 13.10, z: 1.92, rotY: 0, label: 'Executive L-Desk' },
  { id: 's3_b3_ch1', type: 'study_chair', room: 'bedroom3', x: 13.05, z: 2.68, rotY: Math.PI },
  { id: 's3_b3_ch2', type: 'study_chair', room: 'bedroom3', x: 11.88, z: 3.15, rotY: -Math.PI / 2 },
];

const LIVING_ENTERTAINER = [
  { id: 's3_dining_tbl', type: 'dining_table', room: 'living', x: 5.15, z: 2.15, rotY: 0 },
  { id: 's3_dc1', type: 'dining_chair', room: 'living', x: 4.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
  { id: 's3_dc2', type: 'dining_chair', room: 'living', x: 5.15, z: 1.56, rotY: 0, parentGroup: 'dining' },
  { id: 's3_dc3', type: 'dining_chair', room: 'living', x: 5.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
  { id: 's3_dc4', type: 'dining_chair', room: 'living', x: 4.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
  { id: 's3_dc5', type: 'dining_chair', room: 'living', x: 5.15, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
  { id: 's3_dc6', type: 'dining_chair', room: 'living', x: 5.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
  { id: 's3_sectional', type: 'l_sectional_sofa', room: 'living', x: 8.10, z: 2.18, rotY: Math.PI / 2, label: 'L-Shaped Sectional (260×165)' },
  { id: 's3_coffee', type: 'coffee_table', room: 'living', x: 9.40, z: 2.58, rotY: Math.PI / 2 },
  { id: 's3_tv', type: 'tv_console', room: 'living', x: 10.66, z: 2.40, rotY: -Math.PI / 2 },
];

const DECK_GREEN_LOUNGE = [
  { id: 's3_swing', type: 'deck_swing_chair', room: 'deck', x: 5.45, z: 4.78, rotY: 0, label: 'Green Lounge Swing Chair' },
  { id: 's3_bar', type: 'deck_bar_counter', room: 'deck', x: 8.20, z: 5.05, rotY: Math.PI, label: 'Deck Bar Counter + Stools' },
  { id: 's3_p1', type: 'railing_planter', room: 'deck', x: 5.15, z: 5.34, rotY: 0 },
  { id: 's3_p2', type: 'railing_planter', room: 'deck', x: 6.75, z: 5.34, rotY: 0 },
  { id: 's3_p3', type: 'railing_planter', room: 'deck', x: 9.75, z: 5.34, rotY: 0 },
];

const SAMPLE_4_2BHK_ITEMS = [
  // Living & Dining (0..5.49, 0..3.66 — TV on East solid wall, Balcony path open)
  { id: 'b2_dining', type: 'dining_table', room: 'living_2', x: 1.15, z: 1.63, rotY: Math.PI / 2 },
  { id: 'b2_dc1', type: 'dining_chair', room: 'living_2', x: 0.60, z: 1.13, rotY: Math.PI / 2, parentGroup: 'dining' },
  { id: 'b2_dc2', type: 'dining_chair', room: 'living_2', x: 0.60, z: 1.63, rotY: Math.PI / 2, parentGroup: 'dining' },
  { id: 'b2_dc3', type: 'dining_chair', room: 'living_2', x: 0.60, z: 2.13, rotY: Math.PI / 2, parentGroup: 'dining' },
  { id: 'b2_dc4', type: 'dining_chair', room: 'living_2', x: 1.70, z: 1.13, rotY: -Math.PI / 2, parentGroup: 'dining' },
  { id: 'b2_dc5', type: 'dining_chair', room: 'living_2', x: 1.70, z: 2.13, rotY: -Math.PI / 2, parentGroup: 'dining' },
  { id: 'b2_sofa', type: 'sofa_3seater', room: 'living_2', x: 3.05, z: 2.15, rotY: Math.PI / 2, isOpen: false },
  { id: 'b2_coffee', type: 'coffee_table', room: 'living_2', x: 4.18, z: 2.15, rotY: Math.PI / 2 },
  { id: 'b2_lounge', type: 'lounge_chair', room: 'living_2', x: 3.55, z: 0.62, rotY: 0.25 },
  { id: 'b2_tv', type: 'tv_console', room: 'living_2', x: 5.26, z: 2.55, rotY: -Math.PI / 2 },
  // Balcony
  { id: 'b2_out1', type: 'outdoor_chair', room: 'deck_2', x: 1.85, z: 4.42, rotY: Math.PI * 0.35 },
  { id: 'b2_outtbl', type: 'outdoor_side_table', room: 'deck_2', x: 2.75, z: 4.45, rotY: 0 },
  { id: 'b2_out2', type: 'outdoor_chair', room: 'deck_2', x: 3.65, z: 4.42, rotY: -Math.PI * 0.35 },
  { id: 'b2_pl1', type: 'railing_planter', room: 'deck_2', x: 0.68, z: 4.88, rotY: 0 },
  { id: 'b2_pl2', type: 'railing_planter', room: 'deck_2', x: 4.78, z: 4.88, rotY: 0 },
  // Kitchen
  { id: 'b2_fridge', type: 'refrigerator', room: 'kitchen_2', x: 2.65, z: -2.02, rotY: 0 },
  { id: 'b2_dish', type: 'dishwasher', room: 'kitchen_2', x: 0.92, z: -0.52, rotY: Math.PI },
  { id: 'b2_wash', type: 'washing_machine', room: 'kitchen_2', x: 0.38, z: -1.62, rotY: Math.PI / 2 },
  // Master Bed-1
  { id: 'b2_master_bed', type: 'hydraulic_queen_bed', room: 'master_2', x: 10.72, z: 0.32, rotY: -Math.PI / 2, isOpen: false },
  { id: 'b2_master_ns1', type: 'bedside_table', room: 'master_2', x: 11.52, z: -0.78, rotY: -Math.PI / 2 },
  { id: 'b2_master_ns2', type: 'bedside_table', room: 'master_2', x: 11.52, z: 1.42, rotY: -Math.PI / 2 },
  // Flex Bed-2
  { id: 'b2_murphy', type: 'murphy_bed_queen', room: 'bed2_2', x: 8.76, z: 3.65, rotY: -Math.PI / 2, isOpen: false },
  { id: 'b2_dropleaf', type: 'drop_leaf_table', room: 'bed2_2', x: 5.72, z: 3.85, rotY: Math.PI / 2, isOpen: false },
  { id: 'b2_ward', type: 'split_wardrobe', room: 'bed2_2', x: 7.82, z: 2.30, rotY: 0 },
];

// ============================================================
// Sample Designs Gallery (4 Complete Built-In Editable Presets)
// ============================================================
export const SAMPLE_PRESETS = [
  {
    id: 'sample_1_family_3bhk',
    name: 'Sample 1 — Smart Space-Saver Family 3BHK',
    badge: 'Default · 3BHK',
    sqft: '1,650 sq ft',
    planId: '3bhk_unit02',
    description: "Tower 17 Unit 02 with combined kids' Bedroom-1 (17yo Murphy bed + 8yo loft + bookshelf/curtain divider), Guest Sofa-Cum-Bed in Bed-3, Fridge, Dishwasher & Washer.",
    items: cloneItems(DEFAULT_FURNITURE),
  },
  {
    id: 'sample_2_separate_kids',
    name: "Sample 2 — Separate Kids' Suites + Guest Hybrid",
    badge: 'Hybrid · 3BHK',
    sqft: '1,650 sq ft',
    planId: '3bhk_unit02',
    description: '17yo daughter gets Bedroom-1 with Hydraulic Queen Bed (160×200) + L-shaped study desk (140×60). 8yo son moves to Bed-3 with Convertible Sofa-Cum-Bed + play corner.',
    items: [
      ...withoutRooms(cloneItems(DEFAULT_FURNITURE), ['bedroom1', 'bedroom3']),
      ...cloneItems(BED1_TEEN_SUITE),
      ...cloneItems(BED3_SON_ROOM),
    ],
  },
  {
    id: 'sample_3_wfh_entertainer',
    name: 'Sample 3 — WFH Executive + Entertainer 3BHK',
    badge: 'Entertainer · 3BHK',
    sqft: '1,650 sq ft',
    planId: '3bhk_unit02',
    description: 'Dual WFH office in Bed-3 with Queen Murphy bed + Wall-Drop desk, L-sectional sofa (260×165) in Living, and green lounge Deck with swing chair + bar counter.',
    items: [
      ...withoutRooms(cloneItems(DEFAULT_FURNITURE), ['bedroom3', 'living', 'deck']),
      ...cloneItems(LIVING_ENTERTAINER),
      ...cloneItems(DECK_GREEN_LOUNGE),
      ...cloneItems(BED3_WFH_OFFICE),
    ],
  },
  {
    id: 'sample_4_compact_2bhk',
    name: 'Sample 4 — Compact 2BHK Apartment Sample',
    badge: '2BHK Floor Plan',
    sqft: '1,050 sq ft',
    planId: '2bhk_compact',
    description: 'Second built-in floor plan (2BHK, ~1,050 sq ft) with Master Hydraulic Queen Bed, Flex Murphy Bed + Drop-Leaf desk, full appliances & Stage 1–6 build support.',
    items: cloneItems(SAMPLE_4_2BHK_ITEMS),
  },
];

// ============================================================
// Room-Level Quick Presets ("Swap Room Sample")
// ============================================================
// ============================================================
// 5 Curated High-Storage, Neat & Spacious Living Room Options (3BHK)
// All TV & tall storage units sit on solid walls — Deck doors stay 100% open.
// ============================================================
export const LIVING_OPTIONS = [
  {
    id: 'liv_opt1_minimal_storage',
    shortTitle: 'Opt 1 · TV Wall',
    name: 'Full-Height TV Wall + Tall Crockery Unit',
    storageTag: 'High Storage · Airy Minimalist',
    summary: 'Floor-to-ceiling East TV storage wall + North tall crockery unit between Kitchen & Foyer, with lift-top coffee table & convertible sofa-bed.',
    items: [
      { id: 'lo1_din', type: 'dining_table', room: 'living', x: 5.15, z: 2.15, rotY: 0 },
      { id: 'lo1_c1', type: 'dining_chair', room: 'living', x: 4.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
      { id: 'lo1_c2', type: 'dining_chair', room: 'living', x: 5.15, z: 1.56, rotY: 0, parentGroup: 'dining' },
      { id: 'lo1_c3', type: 'dining_chair', room: 'living', x: 5.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
      { id: 'lo1_c4', type: 'dining_chair', room: 'living', x: 4.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo1_c5', type: 'dining_chair', room: 'living', x: 5.15, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo1_c6', type: 'dining_chair', room: 'living', x: 5.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo1_crock', type: 'crockery_tall_unit', room: 'living', x: 6.10, z: 0.21, rotY: 0, label: 'Tall Crockery & Bar Unit' },
      { id: 'lo1_sofa', type: 'sofa_3seater', room: 'living', x: 7.62, z: 2.02, rotY: Math.PI / 2, isOpen: false, label: 'Convertible 3-Seater Sofa-Bed' },
      { id: 'lo1_coffee', type: 'lift_coffee_table', room: 'living', x: 9.05, z: 2.25, rotY: Math.PI / 2, isOpen: false, label: 'Lift-Top Storage Coffee Table' },
      { id: 'lo1_lounge', type: 'lounge_chair', room: 'living', x: 9.25, z: 0.56, rotY: -0.15 },
      { id: 'lo1_tvwall', type: 'tv_storage_wall', room: 'living', x: 10.66, z: 2.38, rotY: -Math.PI / 2, label: 'Full-Height TV Storage Wall' },
    ],
  },
  {
    id: 'liv_opt2_bench_sectional',
    shortTitle: 'Opt 2 · Bench Flow',
    name: 'Wall Dining Bench + L-Sectional Storage',
    storageTag: 'Max Storage · 1.7m Center Walk',
    summary: 'Built-in lift-up storage dining bench flush on West wall frees a huge 1.7 m center aisle from Foyer to Deck, paired with entry credenza & full TV wall.',
    items: [
      { id: 'lo2_bench', type: 'storage_dining_bench', room: 'living', x: 3.98, z: 2.40, rotY: Math.PI / 2, isOpen: false, label: 'Lift-Up Dining Storage Bench' },
      { id: 'lo2_din', type: 'dining_table', room: 'living', x: 4.78, z: 2.40, rotY: Math.PI / 2 },
      { id: 'lo2_c1', type: 'dining_chair', room: 'living', x: 5.38, z: 1.90, rotY: -Math.PI / 2, parentGroup: 'dining' },
      { id: 'lo2_c2', type: 'dining_chair', room: 'living', x: 5.38, z: 2.40, rotY: -Math.PI / 2, parentGroup: 'dining' },
      { id: 'lo2_c3', type: 'dining_chair', room: 'living', x: 5.38, z: 2.90, rotY: -Math.PI / 2, parentGroup: 'dining' },
      { id: 'lo2_cred', type: 'storage_credenza', room: 'living', x: 6.10, z: 0.20, rotY: 0, label: 'Entry Shoe & Storage Credenza' },
      { id: 'lo2_sec', type: 'l_sectional_sofa', room: 'living', x: 8.15, z: 2.15, rotY: Math.PI / 2, label: 'L-Shaped Sectional (260×165)' },
      { id: 'lo2_coffee', type: 'lift_coffee_table', room: 'living', x: 9.48, z: 2.60, rotY: Math.PI / 2, isOpen: false, label: 'Lift-Top Storage Coffee Table' },
      { id: 'lo2_tvwall', type: 'tv_storage_wall', room: 'living', x: 10.66, z: 2.38, rotY: -Math.PI / 2, label: 'Full-Height TV Storage Wall' },
    ],
  },
  {
    id: 'liv_opt3_credenza_divider',
    shortTitle: 'Opt 3 · Credenza',
    name: 'Back-of-Sofa Credenza + Display Niche',
    storageTag: '4 Storage Zones · Hotel-Clean',
    summary: 'Slim handleless credenza behind the sofa neatly zones dining from lounge without visual clutter, plus North entry credenza, tall NE crockery & TV wall.',
    items: [
      { id: 'lo3_din', type: 'dining_table', room: 'living', x: 5.00, z: 2.25, rotY: 0 },
      { id: 'lo3_c1', type: 'dining_chair', room: 'living', x: 4.50, z: 1.66, rotY: 0, parentGroup: 'dining' },
      { id: 'lo3_c2', type: 'dining_chair', room: 'living', x: 5.00, z: 1.66, rotY: 0, parentGroup: 'dining' },
      { id: 'lo3_c3', type: 'dining_chair', room: 'living', x: 5.50, z: 1.66, rotY: 0, parentGroup: 'dining' },
      { id: 'lo3_c4', type: 'dining_chair', room: 'living', x: 4.50, z: 2.84, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo3_c5', type: 'dining_chair', room: 'living', x: 5.00, z: 2.84, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo3_c6', type: 'dining_chair', room: 'living', x: 5.50, z: 2.84, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo3_entry', type: 'storage_credenza', room: 'living', x: 6.10, z: 0.20, rotY: 0, label: 'Entry Storage Credenza' },
      { id: 'lo3_divcred', type: 'storage_credenza', room: 'living', x: 7.12, z: 2.02, rotY: -Math.PI / 2, label: 'Back-of-Sofa Credenza' },
      { id: 'lo3_sofa', type: 'sofa_3seater', room: 'living', x: 7.77, z: 2.02, rotY: Math.PI / 2, isOpen: false, label: 'Convertible 3-Seater Sofa-Bed' },
      { id: 'lo3_coffee', type: 'lift_coffee_table', room: 'living', x: 9.15, z: 2.30, rotY: Math.PI / 2, isOpen: false, label: 'Lift-Top Storage Coffee Table' },
      { id: 'lo3_crock', type: 'crockery_tall_unit', room: 'living', x: 9.15, z: 0.21, rotY: 0, label: 'NE Crockery & Linen Tall Unit' },
      { id: 'lo3_tvwall', type: 'tv_storage_wall', room: 'living', x: 10.66, z: 2.38, rotY: -Math.PI / 2, label: 'Full-Height TV Storage Wall' },
    ],
  },
  {
    id: 'liv_opt4_west_storage_wall',
    shortTitle: 'Opt 4 · Open Airy',
    name: 'West Tall Storage Niche + Open Lounge',
    storageTag: 'Most Open Floor · Sleek & Calm',
    summary: 'Tall pantry/crockery unit anchored on West wall + low TV console keep sightlines airy and open to the Deck while hiding dining & entry clutter.',
    items: [
      { id: 'lo4_crock', type: 'crockery_tall_unit', room: 'living', x: 3.96, z: 2.40, rotY: Math.PI / 2, label: 'West Wall Crockery & Pantry' },
      { id: 'lo4_din', type: 'dining_table', room: 'living', x: 5.55, z: 2.35, rotY: Math.PI / 2 },
      { id: 'lo4_c1', type: 'dining_chair', room: 'living', x: 4.95, z: 1.95, rotY: Math.PI / 2, parentGroup: 'dining' },
      { id: 'lo4_c2', type: 'dining_chair', room: 'living', x: 4.95, z: 2.75, rotY: Math.PI / 2, parentGroup: 'dining' },
      { id: 'lo4_c3', type: 'dining_chair', room: 'living', x: 6.15, z: 1.95, rotY: -Math.PI / 2, parentGroup: 'dining' },
      { id: 'lo4_c4', type: 'dining_chair', room: 'living', x: 6.15, z: 2.75, rotY: -Math.PI / 2, parentGroup: 'dining' },
      { id: 'lo4_cred', type: 'storage_credenza', room: 'living', x: 6.10, z: 0.20, rotY: 0, label: 'Entry Shoe & Storage Credenza' },
      { id: 'lo4_sofa', type: 'sofa_3seater', room: 'living', x: 7.72, z: 2.02, rotY: Math.PI / 2, isOpen: false, label: 'Convertible 3-Seater Sofa-Bed' },
      { id: 'lo4_coffee', type: 'lift_coffee_table', room: 'living', x: 9.10, z: 2.25, rotY: Math.PI / 2, isOpen: false, label: 'Lift-Top Storage Coffee Table' },
      { id: 'lo4_l1', type: 'lounge_chair', room: 'living', x: 8.65, z: 0.56, rotY: 0.22, parentGroup: 'lounge_pair' },
      { id: 'lo4_l2', type: 'lounge_chair', room: 'living', x: 9.75, z: 0.56, rotY: -0.32, parentGroup: 'lounge_pair' },
      { id: 'lo4_tv', type: 'tv_console', room: 'living', x: 10.66, z: 2.50, rotY: -Math.PI / 2, label: 'Sleek Low TV Console' },
    ],
  },
  {
    id: 'liv_opt5_reading_bench_lounge',
    shortTitle: 'Opt 5 · Reading Bench',
    name: 'North Storage Bench + L-Sectional Lounge',
    storageTag: 'Cozy Family · Blanket & Toy Bench',
    summary: 'Tucked NE lift-up storage bench doubles as extra guest seating & blanket/toy chest, paired with tall crockery unit, L-sectional & full-height TV wall.',
    items: [
      { id: 'lo5_din', type: 'dining_table', room: 'living', x: 5.15, z: 2.15, rotY: 0 },
      { id: 'lo5_c1', type: 'dining_chair', room: 'living', x: 4.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
      { id: 'lo5_c2', type: 'dining_chair', room: 'living', x: 5.15, z: 1.56, rotY: 0, parentGroup: 'dining' },
      { id: 'lo5_c3', type: 'dining_chair', room: 'living', x: 5.65, z: 1.56, rotY: 0, parentGroup: 'dining' },
      { id: 'lo5_c4', type: 'dining_chair', room: 'living', x: 4.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo5_c5', type: 'dining_chair', room: 'living', x: 5.15, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo5_c6', type: 'dining_chair', room: 'living', x: 5.65, z: 2.74, rotY: Math.PI, parentGroup: 'dining' },
      { id: 'lo5_crock', type: 'crockery_tall_unit', room: 'living', x: 6.10, z: 0.21, rotY: 0, label: 'Tall Crockery & Bar Unit' },
      { id: 'lo5_bench', type: 'storage_dining_bench', room: 'living', x: 9.25, z: 0.23, rotY: 0, isOpen: false, label: 'NE Reading & Blanket Bench' },
      { id: 'lo5_sec', type: 'l_sectional_sofa', room: 'living', x: 8.10, z: 2.15, rotY: Math.PI / 2, label: 'L-Shaped Sectional (260×165)' },
      { id: 'lo5_coffee', type: 'lift_coffee_table', room: 'living', x: 9.45, z: 2.60, rotY: Math.PI / 2, isOpen: false, label: 'Lift-Top Storage Coffee Table' },
      { id: 'lo5_tvwall', type: 'tv_storage_wall', room: 'living', x: 10.66, z: 2.38, rotY: -Math.PI / 2, label: 'Full-Height TV Storage Wall' },
    ],
  },
];

// ============================================================
// All-Room Design Options (3BHK Unit 02 — 24 Curated Options across 6 Zones)
// ============================================================
export const ROOM_DESIGN_OPTIONS = {
  living: {
    label: 'Living (5)',
    title: "LIVING & DINING · 23'5\" × 13'0\"",
    rooms: ['living'],
    options: LIVING_OPTIONS,
  },
  deck: {
    label: 'Deck (4)',
    title: "DECK / BALCONY · 23'5\" × 4'6\"",
    rooms: ['deck'],
    options: [
      {
        id: 'deck_opt1_bistro',
        shortTitle: 'Opt 1 · Bistro',
        name: 'Classic Teak Tea & Bistro Patio',
        storageTag: 'Open Breeze · 2 Loungers',
        summary: 'Pair of slatted teak lounge chairs with side table & 3 railing planters leaving the entire 23\'5" deck open and breezy.',
        items: DEFAULT_FURNITURE.filter((x) => x.room === 'deck'),
      },
      {
        id: 'deck_opt2_swing_bar',
        shortTitle: 'Opt 2 · Swing & Bar',
        name: 'Green Lounge — Egg Swing + Bar Counter',
        storageTag: 'Entertainer · Dual Stools',
        summary: 'Hanging rattan egg swing chair on West side, slim deck bar counter with 2 stools on East, and lush railing planters.',
        items: DECK_GREEN_LOUNGE,
      },
      {
        id: 'deck_opt3_bench_garden',
        shortTitle: 'Opt 3 · Bench Garden',
        name: 'Storage Bench Garden Lounge',
        storageTag: 'Hidden Cushion Chest · Green',
        summary: 'Lift-up weatherproof storage bench for cushions & gardening tools paired with an outdoor lounge chair, side table & 4 planters.',
        items: [
          { id: 'dg_bench', type: 'storage_dining_bench', room: 'deck', x: 5.55, z: 4.92, rotY: Math.PI, isOpen: false, label: 'Balcony Storage Bench' },
          { id: 'dg_tbl', type: 'outdoor_side_table', room: 'deck', x: 7.05, z: 4.82, rotY: 0 },
          { id: 'dg_ch', type: 'outdoor_chair', room: 'deck', x: 7.95, z: 4.78, rotY: -Math.PI * 0.4 },
          { id: 'dg_p1', type: 'railing_planter', room: 'deck', x: 5.15, z: 5.34, rotY: 0 },
          { id: 'dg_p2', type: 'railing_planter', room: 'deck', x: 6.45, z: 5.34, rotY: 0 },
          { id: 'dg_p3', type: 'railing_planter', room: 'deck', x: 9.05, z: 5.34, rotY: 0 },
          { id: 'dg_p4', type: 'railing_planter', room: 'deck', x: 10.22, z: 5.34, rotY: 0 },
        ],
      },
      {
        id: 'deck_opt4_resort',
        shortTitle: 'Opt 4 · Resort',
        name: 'Resort Swing + Twin Loungers',
        storageTag: 'Relaxed Family · Max Seating',
        summary: 'Hanging egg swing paired with two angled teak lounge chairs, coffee side table, and continuous greenery along the glass rail.',
        items: [
          { id: 'dr_sw', type: 'deck_swing_chair', room: 'deck', x: 5.20, z: 4.78, rotY: 0 },
          { id: 'dr_c1', type: 'outdoor_chair', room: 'deck', x: 7.05, z: 4.78, rotY: Math.PI * 0.35 },
          { id: 'dr_tbl', type: 'outdoor_side_table', room: 'deck', x: 7.95, z: 4.82, rotY: 0 },
          { id: 'dr_c2', type: 'outdoor_chair', room: 'deck', x: 8.85, z: 4.78, rotY: -Math.PI * 0.35 },
          { id: 'dr_p1', type: 'railing_planter', room: 'deck', x: 5.15, z: 5.34, rotY: 0 },
          { id: 'dr_p2', type: 'railing_planter', room: 'deck', x: 6.55, z: 5.34, rotY: 0 },
          { id: 'dr_p3', type: 'railing_planter', room: 'deck', x: 8.65, z: 5.34, rotY: 0 },
          { id: 'dr_p4', type: 'railing_planter', room: 'deck', x: 10.22, z: 5.34, rotY: 0 },
        ],
      },
    ],
  },
  kitchen: {
    label: 'Kitchen (3)',
    title: "KITCHEN & UTILITY · 12'10\" + 4'7\" × 7'11\"",
    rooms: ['kitchen', 'utility'],
    options: [
      {
        id: 'kit_opt1_family',
        shortTitle: 'Opt 1 · Pantry',
        name: 'Family Full-Appliance + Tall Pantry',
        storageTag: 'Max Dry Storage · Full Laundry',
        summary: 'Fridge, Dishwasher, and floor-to-ceiling Tall Pantry Unit in Kitchen + Washing Machine and closed Utility Storage Cabinet.',
        items: [
          { id: 'k1_dish', type: 'dishwasher', room: 'kitchen', x: 2.42, z: -0.46, rotY: Math.PI },
          { id: 'k1_fridge', type: 'refrigerator', room: 'kitchen', x: 3.08, z: -0.50, rotY: Math.PI },
          { id: 'k1_pantry', type: 'tall_pantry_unit', room: 'kitchen', x: 3.68, z: -0.45, rotY: Math.PI, customW: 0.48, label: 'Tall Pull-Out Pantry' },
          { id: 'k1_wash', type: 'washing_machine', room: 'utility', x: 0.35, z: -0.95, rotY: Math.PI / 2 },
          { id: 'k1_urack', type: 'utility_storage_rack', room: 'utility', x: 0.96, z: -0.38, rotY: Math.PI, label: 'Utility Broom & Storage Rack' },
        ],
      },
      {
        id: 'kit_opt2_breakfast',
        shortTitle: 'Opt 2 · Bar',
        name: 'Breakfast Bar + Stacked Laundry Tower',
        storageTag: 'Quick Dining · Vertical Utility',
        summary: 'Slim breakfast counter with 2 tuck-under stools along the North-West window wall + vertical Washer-Dryer Tower freeing Utility floor space.',
        items: [
          { id: 'k2_fridge', type: 'refrigerator', room: 'kitchen', x: 3.30, z: -0.52, rotY: Math.PI },
          { id: 'k2_dish', type: 'dishwasher', room: 'kitchen', x: 2.52, z: -0.48, rotY: Math.PI },
          { id: 'k2_bar', type: 'kitchen_breakfast_bar', room: 'kitchen', x: 3.25, z: -1.62, rotY: 0, label: 'Breakfast Bar + 2 Stools' },
          { id: 'k2_tower', type: 'washer_dryer_tower', room: 'utility', x: 1.03, z: -0.48, rotY: Math.PI, label: 'Stacked Washer-Dryer Tower' },
          { id: 'k2_urack', type: 'utility_storage_rack', room: 'utility', x: 0.34, z: -0.38, rotY: Math.PI, customW: 0.62 },
        ],
      },
      {
        id: 'kit_opt3_chef_island',
        shortTitle: 'Opt 3 · Prep Island',
        name: "Chef's Prep Island + Tall Pantry",
        storageTag: 'Extra Counter + Deep Drawers',
        summary: 'Compact butcher-block prep island with deep lower drawers centered cleanly between stove & sink, paired with tall pantry & laundry.',
        items: [
          { id: 'k3_dish', type: 'dishwasher', room: 'kitchen', x: 2.42, z: -0.46, rotY: Math.PI },
          { id: 'k3_fridge', type: 'refrigerator', room: 'kitchen', x: 3.08, z: -0.50, rotY: Math.PI },
          { id: 'k3_pantry', type: 'tall_pantry_unit', room: 'kitchen', x: 3.68, z: -0.45, rotY: Math.PI, customW: 0.48 },
          { id: 'k3_island', type: 'kitchen_prep_island', room: 'kitchen', x: 3.45, z: -1.35, rotY: 0, label: 'Prep Island + Drawers' },
          { id: 'k3_wash', type: 'washing_machine', room: 'utility', x: 0.35, z: -0.95, rotY: Math.PI / 2 },
          { id: 'k3_urack', type: 'utility_storage_rack', room: 'utility', x: 0.96, z: -0.38, rotY: Math.PI },
        ],
      },
    ],
  },
  bedroom2: {
    label: 'Master (8)',
    title: "MASTER SUITE BED-2 · 14'3\" × 13'0\"",
    rooms: ['bedroom2'],
    options: [
      {
        id: 'b2_opt1_minimal',
        shortTitle: 'Opt 1 · Calm',
        name: 'Hydraulic King + Handleless Credenza',
        storageTag: 'Under-Bed + West Sideboard',
        summary: 'Clean serene master suite: 45° hydraulic lift-up King bed, twin bedside tables, and slim handleless storage credenza on West solid wall.',
        items: [
          { id: 'm1_bed', type: 'hydraulic_king_bed', room: 'bedroom2', x: 15.50, z: -0.82, rotY: -Math.PI / 2, isOpen: false, label: 'Master Hydraulic King Bed' },
          { id: 'm1_ns1', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: -2.02, rotY: -Math.PI / 2 },
          { id: 'm1_ns2', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: 0.38, rotY: -Math.PI / 2 },
          { id: 'm1_cred', type: 'storage_credenza', room: 'bedroom2', x: 12.42, z: -1.10, rotY: Math.PI / 2, label: 'Master Linen Credenza' },
        ],
      },
      {
        id: 'b2_opt2_lounge',
        shortTitle: 'Opt 2 · Lounge',
        name: 'Reading Lounge + Lift-Up Foot Bench',
        storageTag: 'Bed + Ottoman Linen Chest',
        summary: 'Adds a lift-up upholstered ottoman storage bench at the foot of the King bed plus a cozy reading armchair & side table.',
        items: [
          { id: 'm2_bed', type: 'hydraulic_king_bed', room: 'bedroom2', x: 15.50, z: -0.82, rotY: -Math.PI / 2, isOpen: false, label: 'Master Hydraulic King Bed' },
          { id: 'm2_ns1', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: -2.02, rotY: -Math.PI / 2 },
          { id: 'm2_ns2', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: 0.38, rotY: -Math.PI / 2 },
          { id: 'm2_bench', type: 'foot_storage_bench', room: 'bedroom2', x: 14.12, z: -0.82, rotY: -Math.PI / 2, isOpen: false, label: 'Lift-Up Foot Storage Bench' },
          { id: 'm2_ch', type: 'lounge_chair', room: 'bedroom2', x: 14.25, z: -2.28, rotY: 0.35 },
          { id: 'm2_tbl', type: 'outdoor_side_table', room: 'bedroom2', x: 15.05, z: -2.35, rotY: 0 },
        ],
      },
      {
        id: 'b2_opt3_wfh',
        shortTitle: 'Opt 3 · WFH',
        name: 'Master Study Corner + Storage Credenza',
        storageTag: 'Quiet WFH + Under-Bed Storage',
        summary: 'Compact study desk & ergonomic chair tucked cleanly on the North wall plus slim West storage credenza and King hydraulic bed.',
        items: [
          { id: 'm3_bed', type: 'hydraulic_king_bed', room: 'bedroom2', x: 15.50, z: -0.82, rotY: -Math.PI / 2, isOpen: false, label: 'Master Hydraulic King Bed' },
          { id: 'm3_ns1', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: -2.02, rotY: -Math.PI / 2 },
          { id: 'm3_ns2', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: 0.38, rotY: -Math.PI / 2 },
          { id: 'm3_desk', type: 'college_desk', room: 'bedroom2', x: 14.25, z: -2.50, rotY: 0, label: 'Master WFH Desk' },
          { id: 'm3_chair', type: 'study_chair', room: 'bedroom2', x: 14.15, z: -1.94, rotY: Math.PI, parentGroup: 'college_desk' },
          { id: 'm3_cred', type: 'storage_credenza', room: 'bedroom2', x: 12.42, z: -1.10, rotY: Math.PI / 2 },
        ],
      },
      {
        id: 'b2_opt4_hotel',
        shortTitle: 'Opt 4 · Hotel TV',
        name: 'Luxury TV Wall + Backlit Vanity Suite',
        storageTag: 'Full-Height TV + Vanity + Bench',
        summary: '5-star hotel suite feel: full-height TV storage wall facing the King bed, backlit North-wall vanity dresser, and lift-up foot storage bench.',
        items: [
          { id: 'm4_bed', type: 'hydraulic_king_bed', room: 'bedroom2', x: 15.50, z: -0.82, rotY: -Math.PI / 2, isOpen: false, label: 'Master Hydraulic King Bed' },
          { id: 'm4_ns1', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: -2.02, rotY: -Math.PI / 2 },
          { id: 'm4_ns2', type: 'bedside_table', room: 'bedroom2', x: 16.30, z: 0.38, rotY: -Math.PI / 2 },
          { id: 'm4_tv', type: 'tv_storage_wall', room: 'bedroom2', x: 12.44, z: -1.00, rotY: Math.PI / 2, customW: 1.90, label: 'Master TV Storage Wall' },
          { id: 'm4_van', type: 'vanity_dresser', room: 'bedroom2', x: 14.52, z: -2.56, rotY: 0, label: 'Backlit Vanity Dresser' },
          { id: 'm4_bench', type: 'foot_storage_bench', room: 'bedroom2', x: 14.12, z: -0.82, rotY: -Math.PI / 2, isOpen: false },
        ],
      },
      {
        id: 'b2_opt5_combined_kids',
        shortTitle: 'Kids · Zoned',
        name: "Spacious Kids' Room (17yo + 8yo in Master)",
        storageTag: 'Largest Kids Suite + Walk-In',
        summary: 'Moves both kids into the largest 14\'3" × 13\'0" bedroom (+ Walk-In!): 17yo Murphy bed & window desk on East, 8yo Loft + Play Corner on West, divided by bookshelf & curtain.',
        items: [
          { id: 'b2k_ward', type: 'split_wardrobe', room: 'bedroom2', x: 14.95, z: -2.48, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b2k_murphy', type: 'murphy_bed_single', room: 'bedroom2', x: 15.65, z: 0.92, rotY: Math.PI, isOpen: false, label: "Daughter's Murphy Bed" },
          { id: 'b2k_desk', type: 'college_desk', room: 'bedroom2', x: 16.22, z: -0.75, rotY: -Math.PI / 2, label: 'Window Study Desk' },
          { id: 'b2k_ch', type: 'study_chair', room: 'bedroom2', x: 15.62, z: -0.75, rotY: Math.PI / 2, parentGroup: 'college_desk' },
          { id: 'b2k_loft', type: 'loft_bed_son', room: 'bedroom2', x: 12.74, z: -0.90, rotY: 0, label: "Son's Mid-Sleeper Loft" },
          { id: 'b2k_hw', type: 'homework_desk', room: 'bedroom2', x: 12.74, z: -0.90, rotY: Math.PI / 2, parentGroup: 'loft_bed_son' },
          { id: 'b2k_play', type: 'kids_play_corner', room: 'bedroom2', x: 13.95, z: 0.76, rotY: Math.PI, label: "Son's Play & Toy Corner" },
          { id: 'b2k_div', type: 'bookshelf_divider', room: 'bedroom2', x: 14.38, z: -0.25, rotY: 0 },
          { id: 'b2k_curt', type: 'privacy_curtain', room: 'bedroom2', x: 14.38, z: -0.35, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },
        ],
      },
      {
        id: 'b2_kids_side_by_side',
        shortTitle: 'Kids · Side-by-Side',
        name: "Master Side-by-Side Storage Beds + Twin Desks",
        storageTag: '6 Drawers + Walk-In · Zero Folding',
        summary: 'Two permanent single storage beds on opposite walls in the 14\'3" × 13\'0" suite, separated by a central bookshelf & privacy curtain, with dedicated study desks for both kids.',
        items: [
          { id: 'b2s_ward', type: 'split_wardrobe', room: 'bedroom2', x: 15.10, z: -2.48, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b2s_b1', type: 'single_storage_bed', room: 'bedroom2', x: 16.02, z: -1.03, rotY: 0, label: "Daughter's Storage Bed" },
          { id: 'b2s_b2', type: 'single_storage_bed', room: 'bedroom2', x: 12.74, z: -0.90, rotY: 0, label: "Son's Storage Bed" },
          { id: 'b2s_div', type: 'bookshelf_divider', room: 'bedroom2', x: 14.38, z: -0.85, rotY: 0 },
          { id: 'b2s_curt', type: 'privacy_curtain', room: 'bedroom2', x: 14.38, z: -0.85, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },
          { id: 'b2s_d1', type: 'college_desk', room: 'bedroom2', x: 15.72, z: 0.82, rotY: Math.PI, label: "Daughter's Study Desk" },
          { id: 'b2s_c1', type: 'study_chair', room: 'bedroom2', x: 15.72, z: 0.25, rotY: 0, parentGroup: 'college_desk' },
          { id: 'b2s_d2', type: 'homework_desk', room: 'bedroom2', x: 13.78, z: 0.84, rotY: Math.PI, label: "Son's Homework Desk" },
          { id: 'b2s_c2', type: 'study_chair', room: 'bedroom2', x: 13.78, z: 0.28, rotY: 0, parentGroup: 'homework_desk' },
        ],
      },
      {
        id: 'b2_kids_l_bunk',
        shortTitle: 'Kids · L-Bunk',
        name: "Master Corner L-Bunk + Study & Play",
        storageTag: 'Huge Play Floor + Walk-In',
        summary: 'Compact L-shaped bunk & loft combo in the spacious Master suite opens up a generous play floor, East window study desk & West toy corner.',
        items: [
          { id: 'b2l_ward', type: 'split_wardrobe', room: 'bedroom2', x: 15.10, z: -2.48, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b2l_bunk', type: 'l_bunk_loft_combo', room: 'bedroom2', x: 14.33, z: 0.08, rotY: Math.PI, label: 'L-Shaped Bunk & Loft' },
          { id: 'b2l_desk', type: 'college_desk', room: 'bedroom2', x: 16.22, z: -0.75, rotY: -Math.PI / 2, label: "Daughter's Window Desk" },
          { id: 'b2l_ch', type: 'study_chair', room: 'bedroom2', x: 15.62, z: -0.75, rotY: Math.PI / 2, parentGroup: 'college_desk' },
          { id: 'b2l_play', type: 'kids_play_corner', room: 'bedroom2', x: 12.68, z: -1.00, rotY: Math.PI / 2, label: "Son's Play & Toy Corner" },
        ],
      },
      {
        id: 'b2_kids_best_overall',
        shortTitle: 'Kids · Best Overall',
        name: "Master Bed + Loft + Twin Desks + Partition",
        storageTag: 'Best Spacious Kids Suite',
        summary: "Top Master-suite layout for a 17yo + 8yo: Daughter's full-time storage bed & study desk on East, Son's loft with tucked homework desk & play mat on West, Walk-In & doors 100% clear.",
        items: [
          { id: 'b2o_ward', type: 'split_wardrobe', room: 'bedroom2', x: 15.10, z: -2.48, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b2o_b1', type: 'single_storage_bed', room: 'bedroom2', x: 16.02, z: -1.03, rotY: 0, label: "Daughter's Full-Time Bed" },
          { id: 'b2o_d1', type: 'college_desk', room: 'bedroom2', x: 15.72, z: 0.82, rotY: Math.PI, label: "Daughter's Study Desk" },
          { id: 'b2o_c1', type: 'study_chair', room: 'bedroom2', x: 15.72, z: 0.25, rotY: 0, parentGroup: 'college_desk' },
          { id: 'b2o_loft', type: 'loft_bed_son', room: 'bedroom2', x: 12.74, z: -0.90, rotY: Math.PI, label: "Son's Mid-Sleeper Loft" },
          { id: 'b2o_hw', type: 'homework_desk', room: 'bedroom2', x: 12.74, z: -0.90, rotY: Math.PI / 2, parentGroup: 'loft_bed_son' },
          { id: 'b2o_div', type: 'bookshelf_divider', room: 'bedroom2', x: 14.38, z: -0.55, rotY: 0 },
          { id: 'b2o_curt', type: 'privacy_curtain', room: 'bedroom2', x: 14.38, z: -0.65, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },
          { id: 'b2o_play', type: 'kids_play_corner', room: 'bedroom2', x: 13.78, z: 0.76, rotY: Math.PI, label: "Son's Play Corner" },
        ],
      },
    ],
  },
  bedroom1: {
    label: "Kids' (8)",
    title: "KIDS' BEDROOM-1 · 11'10\" × 12'6\"",
    rooms: ['bedroom1'],
    options: [
      {
        id: 'b1_combined_kids',
        shortTitle: 'Opt 1 · Zoned',
        name: "Combined Kids' Zoned Room (Default)",
        storageTag: '17yo Murphy + 8yo Loft + 50/50',
        summary: 'Daughter gets folding Murphy bed + college desk by the window; son gets mid-sleeper loft + drawers; split by bookshelf & privacy curtain.',
        items: DEFAULT_FURNITURE.filter((x) => x.room === 'bedroom1'),
      },
      {
        id: 'b1_teen_suite',
        shortTitle: 'Opt 2 · Teen Suite',
        name: '17yo Private Study Suite',
        storageTag: 'Hydraulic Queen + L-Desk',
        summary: 'Gives the 17-year-old a private suite with Hydraulic Queen Bed (160×200), L-shaped dual-monitor desk (140×60) & full wardrobe.',
        items: BED1_TEEN_SUITE,
      },
      {
        id: 'b1_opt3_twin_murphy',
        shortTitle: 'Opt 3 · Twin Murphy',
        name: 'Twin Folding Murphy Studio (Max Floor)',
        storageTag: '2 Murphy Beds · Open Play Center',
        summary: 'Two wall-mounted Single Murphy beds fold completely away during the day, opening a massive clutter-free center floor + shared study desk — Deck Door stays 100% clear.',
        items: [
          { id: 'b1t_w', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0 },
          { id: 'b1t_m1', type: 'murphy_bed_single', room: 'bedroom1', x: 0.21, z: 3.35, rotY: Math.PI / 2, isOpen: false, label: "Daughter's Murphy Bed" },
          { id: 'b1t_m2', type: 'murphy_bed_single', room: 'bedroom1', x: 3.39, z: 3.35, rotY: -Math.PI / 2, isOpen: false, label: "Son's Murphy Bed" },
          { id: 'b1t_desk', type: 'college_desk', room: 'bedroom1', x: 0.78, z: 5.18, rotY: Math.PI, label: 'Shared Window Study Desk' },
          { id: 'b1t_ch', type: 'study_chair', room: 'bedroom1', x: 0.78, z: 4.62, rotY: 0, parentGroup: 'college_desk' },
          { id: 'b1t_play', type: 'kids_play_corner', room: 'bedroom1', x: 2.02, z: 5.12, rotY: Math.PI },
        ],
      },
      {
        id: 'b1_opt4_loft_sofa',
        shortTitle: 'Opt 4 · Loft + Sofa',
        name: 'Loft + Convertible Sofa Lounge',
        storageTag: 'Daytime Hangout · 2 Beds',
        summary: "Combines son's mid-sleeper loft bed on the solid West wall with a daytime convertible sofa-cum-bed under the South window and East study desk — Deck Door stays 100% clear.",
        items: [
          { id: 'b1l_w', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0 },
          { id: 'b1l_loft', type: 'loft_bed_son', room: 'bedroom1', x: 0.52, z: 3.50, rotY: Math.PI },
          { id: 'b1l_hw', type: 'homework_desk', room: 'bedroom1', x: 0.52, z: 3.50, rotY: Math.PI / 2, parentGroup: 'loft_bed_son' },
          { id: 'b1l_sofa', type: 'sofa_cum_bed', room: 'bedroom1', x: 1.48, z: 5.02, rotY: Math.PI, isOpen: false, label: "Daughter's Sofa-Cum-Bed" },
          { id: 'b1l_desk', type: 'college_desk', room: 'bedroom1', x: 3.28, z: 3.30, rotY: -Math.PI / 2 },
          { id: 'b1l_ch', type: 'study_chair', room: 'bedroom1', x: 2.66, z: 3.30, rotY: Math.PI / 2, parentGroup: 'college_desk' },
        ],
      },
      {
        id: 'b1_opt5_side_by_side',
        shortTitle: 'Opt 5 · Side-by-Side',
        name: 'Side-by-Side Storage Beds + Partition + Study Wall',
        storageTag: 'Balanced Symmetry · 6 Under-Bed Drawers',
        summary: 'Two parallel permanent single storage beds with headboards on the solid West wall, separated by an E–W bookshelf & privacy curtain, plus East-wall study station — keeps window & SE Deck Door 100% open.',
        items: [
          { id: 'b1s_w', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b1s_b1', type: 'single_storage_bed', room: 'bedroom1', x: 1.02, z: 4.98, rotY: Math.PI / 2, label: "Daughter's Storage Bed" },
          { id: 'b1s_b2', type: 'single_storage_bed', room: 'bedroom1', x: 1.02, z: 2.95, rotY: Math.PI / 2, label: "Son's Storage Bed" },
          { id: 'b1s_div', type: 'bookshelf_divider', room: 'bedroom1', x: 0.95, z: 3.96, rotY: Math.PI / 2, label: 'Center Bookshelf Partition' },
          { id: 'b1s_curt', type: 'privacy_curtain', room: 'bedroom1', x: 1.25, z: 3.96, rotY: Math.PI / 2, isOpen: true, label: 'Retractable Privacy Curtain' },
          { id: 'b1s_d1', type: 'college_desk', room: 'bedroom1', x: 3.28, z: 3.32, rotY: -Math.PI / 2, label: 'East Wall Study Station' },
          { id: 'b1s_c1', type: 'study_chair', room: 'bedroom1', x: 2.66, z: 3.32, rotY: Math.PI / 2, parentGroup: 'college_desk' },
        ],
      },
      {
        id: 'b1_opt6_l_bunk',
        shortTitle: 'Opt 6 · L-Bunk',
        name: 'Corner L-Shaped Bunk & Loft (Max Open Center)',
        storageTag: 'Biggest Play Zone · Corner Sleep Pod',
        summary: 'Tucks the L-bunk combo (200×200 cm) cleanly into the NW–West corner with window study desk on South wall & toy corner on East wall, keeping both the South window and SE Deck Door wide open.',
        items: [
          { id: 'b1b_w', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b1b_l', type: 'l_bunk_loft_combo', room: 'bedroom1', x: 1.02, z: 3.36, rotY: Math.PI / 2, label: 'Corner L-Shaped Bunk & Loft' },
          { id: 'b1b_desk', type: 'college_desk', room: 'bedroom1', x: 1.02, z: 5.18, rotY: Math.PI, label: "Daughter's Window Desk" },
          { id: 'b1b_ch', type: 'study_chair', room: 'bedroom1', x: 1.02, z: 4.62, rotY: 0, parentGroup: 'college_desk' },
          { id: 'b1b_play', type: 'kids_play_corner', room: 'bedroom1', x: 3.22, z: 3.32, rotY: -Math.PI / 2, label: "Son's Play & Toy Corner" },
        ],
      },
      {
        id: 'b1_opt7_bed_loft_desks',
        shortTitle: 'Opt 7 · Best Overall',
        name: 'Regular Bed + Loft + Twin Desks + Partition (Recommended)',
        storageTag: 'Best Balance · Zero Daily Folding',
        summary: "Our #1 pick for a 17yo + 8yo: Son's mid-sleeper loft with tucked homework desk sits on the solid West wall, Daughter gets a full-time storage bed under the South window + East-wall study desk, zoned by bookshelf & curtain with SE Deck Door 100% clear.",
        items: [
          { id: 'b1o_w', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b1o_loft', type: 'loft_bed_son', room: 'bedroom1', x: 0.52, z: 3.45, rotY: Math.PI, label: "Son's Mid-Sleeper Loft" },
          { id: 'b1o_hw', type: 'homework_desk', room: 'bedroom1', x: 0.52, z: 3.45, rotY: Math.PI / 2, parentGroup: 'loft_bed_son' },
          { id: 'b1o_b1', type: 'single_storage_bed', room: 'bedroom1', x: 1.48, z: 5.00, rotY: Math.PI / 2, label: "Daughter's Full-Time Bed" },
          { id: 'b1o_d1', type: 'college_desk', room: 'bedroom1', x: 3.28, z: 3.30, rotY: -Math.PI / 2, label: "Daughter's Study Desk" },
          { id: 'b1o_c1', type: 'study_chair', room: 'bedroom1', x: 2.66, z: 3.30, rotY: Math.PI / 2, parentGroup: 'college_desk' },
          { id: 'b1o_div', type: 'bookshelf_divider', room: 'bedroom1', x: 1.82, z: 3.40, rotY: 0, label: 'Two-Sided Privacy Bookshelf' },
          { id: 'b1o_curt', type: 'privacy_curtain', room: 'bedroom1', x: 1.82, z: 3.55, rotY: 0, isOpen: true, label: 'Retractable Privacy Curtain' },
        ],
      },
      {
        id: 'b1_opt8_teen_pod',
        shortTitle: 'Opt 8 · Study Pod',
        name: 'Board-Exam Study Pod (L-Desk + Murphy + Sofa-Bed)',
        storageTag: 'Exam-Focus · Dual-Mode Lounge',
        summary: 'Maximizes focus for the 17yo with a 140×60 L-shaped dual-monitor desk & folding Murphy bed on the West side, paired with a convertible sofa-cum-bed on East & play mat clear of SE Deck Door.',
        items: [
          { id: 'b1p_w', type: 'split_wardrobe', room: 'bedroom1', x: 1.15, z: 2.00, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b1p_m', type: 'murphy_bed_single', room: 'bedroom1', x: 0.22, z: 3.05, rotY: Math.PI / 2, isOpen: false, label: "Daughter's Murphy Bed" },
          { id: 'b1p_desk', type: 'l_study_desk', room: 'bedroom1', x: 0.74, z: 4.92, rotY: Math.PI, label: '17yo L-Shaped Exam Desk' },
          { id: 'b1p_ch', type: 'study_chair', room: 'bedroom1', x: 0.92, z: 4.08, rotY: 0, parentGroup: 'l_study_desk' },
          { id: 'b1p_sofa', type: 'sofa_cum_bed', room: 'bedroom1', x: 3.12, z: 3.28, rotY: -Math.PI / 2, isOpen: false, label: "Son's Convertible Sofa-Bed" },
          { id: 'b1p_play', type: 'kids_play_corner', room: 'bedroom1', x: 2.02, z: 5.12, rotY: Math.PI, label: "Son's Toy & Reading Nook" },
          { id: 'b1p_div', type: 'bookshelf_divider', room: 'bedroom1', x: 1.88, z: 3.45, rotY: 0 },
          { id: 'b1p_curt', type: 'privacy_curtain', room: 'bedroom1', x: 1.88, z: 3.45, rotY: 0, isOpen: true, label: 'Privacy Curtain Divider' },
        ],
      },
    ],
  },
  bedroom3: {
    label: 'Bed-3 (9)',
    title: "FLEX BEDROOM-3 · 12'0\" × 12'0\"",
    rooms: ['bedroom3'],
    options: [
      {
        id: 'b3_guest_flex',
        shortTitle: 'Opt 1 · Flex',
        name: 'Guest Murphy + Sofa-Cum-Bed',
        storageTag: '2 Folding Beds + Drop-Leaf',
        summary: 'Versatile multi-purpose room: Queen Murphy bed, daytime sofa-cum-bed with 100 cm front zone, and fold-flat drop-leaf study table.',
        items: DEFAULT_FURNITURE.filter((x) => x.room === 'bedroom3'),
      },
      {
        id: 'b3_wfh_office',
        shortTitle: 'Opt 2 · WFH',
        name: 'Dual WFH Office + Murphy Bed',
        storageTag: 'Executive L-Desk + Drop Desk',
        summary: 'Work-from-home powerhouse with L-shaped executive desk, wall-drop study desk & 2 chairs, plus hidden Queen Murphy guest bed.',
        items: BED3_WFH_OFFICE,
      },
      {
        id: 'b3_son_play',
        shortTitle: 'Opt 3 · Son Room',
        name: "8yo Son's Suite + Play Corner",
        storageTag: 'Sofa-Bed + Toy Cubbies + Desk',
        summary: 'Dedicated playful & tidy kids room with convertible sofa-cum-bed, soft play mat with colorful toy cubbies, study desk & wardrobe.',
        items: BED3_SON_ROOM,
      },
      {
        id: 'b3_opt4_guest_suite',
        shortTitle: 'Opt 4 · Suite',
        name: 'Permanent Parents / Guest Suite',
        storageTag: 'Hydraulic Queen + Wardrobe + TV',
        summary: 'Ready-to-live bedroom with Hydraulic Storage Queen Bed (160×200), twin nightstands, full sliding wardrobe & sleek low TV console.',
        items: [
          { id: 'b3g_bed', type: 'hydraulic_queen_bed', room: 'bedroom3', x: 13.62, z: 3.25, rotY: -Math.PI / 2, isOpen: false, label: 'Guest Hydraulic Queen Bed' },
          { id: 'b3g_ns1', type: 'bedside_table', room: 'bedroom3', x: 14.42, z: 2.15, rotY: -Math.PI / 2 },
          { id: 'b3g_ns2', type: 'bedside_table', room: 'bedroom3', x: 14.42, z: 4.35, rotY: -Math.PI / 2 },
          { id: 'b3g_ward', type: 'split_wardrobe', room: 'bedroom3', x: 13.38, z: 1.60, rotY: 0 },
          { id: 'b3g_tv', type: 'tv_console', room: 'bedroom3', x: 11.24, z: 3.25, rotY: Math.PI / 2 },
        ],
      },
      {
        id: 'b3_opt5_combined_kids',
        shortTitle: 'Kids · Zoned',
        name: "Combined Kids' Room (in Flex Bed-3)",
        storageTag: 'Standing Balcony · 17yo + 8yo',
        summary: 'Moves both kids into Flex Bed-3 with standing balcony access: 17yo Murphy bed + study desk (West), 8yo Loft + homework desk (East), divider & curtain — balcony door stays clear!',
        items: [
          { id: 'b3k_ward', type: 'split_wardrobe', room: 'bedroom3', x: 13.55, z: 1.60, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b3k_murphy', type: 'murphy_bed_single', room: 'bedroom3', x: 11.24, z: 2.68, rotY: Math.PI / 2, isOpen: false, label: "Daughter's Murphy Bed" },
          { id: 'b3k_desk', type: 'college_desk', room: 'bedroom3', x: 11.34, z: 3.85, rotY: Math.PI / 2, label: 'Study Desk (Balcony Light)' },
          { id: 'b3k_ch', type: 'study_chair', room: 'bedroom3', x: 11.98, z: 3.85, rotY: -Math.PI / 2, parentGroup: 'college_desk' },
          { id: 'b3k_loft', type: 'loft_bed_son', room: 'bedroom3', x: 14.16, z: 3.45, rotY: 0, label: "Son's Mid-Sleeper Loft" },
          { id: 'b3k_hw', type: 'homework_desk', room: 'bedroom3', x: 14.16, z: 3.45, rotY: -Math.PI / 2, parentGroup: 'loft_bed_son' },
          { id: 'b3k_div', type: 'bookshelf_divider', room: 'bedroom3', x: 12.82, z: 3.35, rotY: 0 },
          { id: 'b3k_curt', type: 'privacy_curtain', room: 'bedroom3', x: 12.82, z: 3.20, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },
        ],
      },
      {
        id: 'b3_kids_side_by_side',
        shortTitle: 'Kids · Side-by-Side',
        name: "Bed-3 Side-by-Side Storage Beds + Partition + Desk",
        storageTag: '6 Drawers · Balcony Clear',
        summary: 'Two permanent single storage beds along opposite walls in Flex Bed-3, divided by bookshelf & privacy curtain with East study desk — Standing Balcony door stays 100% clear.',
        items: [
          { id: 'b3s_ward', type: 'split_wardrobe', room: 'bedroom3', x: 13.55, z: 1.60, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b3s_b1', type: 'single_storage_bed', room: 'bedroom3', x: 11.51, z: 3.12, rotY: 0, label: "Daughter's Storage Bed" },
          { id: 'b3s_b2', type: 'single_storage_bed', room: 'bedroom3', x: 14.19, z: 3.92, rotY: 0, label: "Son's Storage Bed" },
          { id: 'b3s_div', type: 'bookshelf_divider', room: 'bedroom3', x: 12.85, z: 3.35, rotY: 0 },
          { id: 'b3s_curt', type: 'privacy_curtain', room: 'bedroom3', x: 12.85, z: 3.15, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },
          { id: 'b3s_desk', type: 'homework_desk', room: 'bedroom3', x: 14.38, z: 2.41, rotY: -Math.PI / 2, label: 'East Study Desk' },
          { id: 'b3s_ch', type: 'study_chair', room: 'bedroom3', x: 13.84, z: 2.41, rotY: Math.PI / 2, parentGroup: 'homework_desk' },
        ],
      },
      {
        id: 'b3_kids_l_bunk',
        shortTitle: 'Kids · L-Bunk',
        name: "Bed-3 Corner L-Bunk + Study & Play",
        storageTag: 'Max Open Balcony Floor',
        summary: 'Tucks both beds into an East corner L-bunk combo, leaving wide open central floor space leading out to the Standing Balcony, plus West study desk & toy corner.',
        items: [
          { id: 'b3l_ward', type: 'split_wardrobe', room: 'bedroom3', x: 13.55, z: 1.60, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b3l_bunk', type: 'l_bunk_loft_combo', room: 'bedroom3', x: 13.65, z: 3.05, rotY: 0, label: 'Corner L-Shaped Bunk & Loft' },
          { id: 'b3l_desk', type: 'college_desk', room: 'bedroom3', x: 11.34, z: 2.85, rotY: Math.PI / 2, label: "Daughter's Study Desk" },
          { id: 'b3l_ch', type: 'study_chair', room: 'bedroom3', x: 11.96, z: 2.85, rotY: -Math.PI / 2, parentGroup: 'college_desk' },
          { id: 'b3l_play', type: 'kids_play_corner', room: 'bedroom3', x: 11.39, z: 4.22, rotY: Math.PI / 2, label: "Son's Play & Toy Corner" },
        ],
      },
      {
        id: 'b3_kids_best_overall',
        shortTitle: 'Kids · Best Overall',
        name: "Bed-3 Regular Bed + Loft + Twin Desks (Recommended)",
        storageTag: 'Zero Folding · Balcony Clear',
        summary: "Our #1 pick for kids in Flex Bed-3: Son's mid-sleeper loft + tucked homework desk on West, Daughter's full-time storage bed + East study desk, bookshelf & curtain divider, Standing Balcony wide open.",
        items: [
          { id: 'b3o_ward', type: 'split_wardrobe', room: 'bedroom3', x: 13.55, z: 1.60, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b3o_loft', type: 'loft_bed_son', room: 'bedroom3', x: 11.54, z: 3.12, rotY: Math.PI, label: "Son's Mid-Sleeper Loft" },
          { id: 'b3o_hw', type: 'homework_desk', room: 'bedroom3', x: 11.54, z: 3.12, rotY: Math.PI / 2, parentGroup: 'loft_bed_son' },
          { id: 'b3o_b1', type: 'single_storage_bed', room: 'bedroom3', x: 14.19, z: 3.92, rotY: 0, label: "Daughter's Full-Time Bed" },
          { id: 'b3o_d1', type: 'homework_desk', room: 'bedroom3', x: 14.38, z: 2.41, rotY: -Math.PI / 2, label: "Daughter's Study Desk" },
          { id: 'b3o_c1', type: 'study_chair', room: 'bedroom3', x: 13.84, z: 2.41, rotY: Math.PI / 2, parentGroup: 'homework_desk' },
          { id: 'b3o_div', type: 'bookshelf_divider', room: 'bedroom3', x: 12.85, z: 3.35, rotY: 0 },
          { id: 'b3o_curt', type: 'privacy_curtain', room: 'bedroom3', x: 12.85, z: 3.15, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },
        ],
      },
      {
        id: 'b3_kids_study_pod',
        shortTitle: 'Kids · Study Pod',
        name: "Bed-3 Exam Study Pod (L-Desk + Murphy + Sofa-Bed)",
        storageTag: 'Dual-Mode Teen & Kid Lounge',
        summary: 'Exam-focused Bed-3 layout: 140×60 L-shaped study desk & folding Murphy bed on East, convertible sofa-cum-bed on West, bookshelf & privacy curtain with balcony door completely clear.',
        items: [
          { id: 'b3p_ward', type: 'split_wardrobe', room: 'bedroom3', x: 13.55, z: 1.60, rotY: 0, label: 'Shared 50/50 Wardrobe' },
          { id: 'b3p_sofa', type: 'sofa_cum_bed', room: 'bedroom3', x: 11.49, z: 3.12, rotY: Math.PI / 2, isOpen: false, label: "Son's Convertible Sofa-Bed" },
          { id: 'b3p_desk', type: 'l_study_desk', room: 'bedroom3', x: 14.10, z: 2.66, rotY: -Math.PI / 2, label: '17yo L-Shaped Exam Desk' },
          { id: 'b3p_ch', type: 'study_chair', room: 'bedroom3', x: 13.26, z: 2.66, rotY: Math.PI / 2, parentGroup: 'l_study_desk' },
          { id: 'b3p_m', type: 'murphy_bed_single', room: 'bedroom3', x: 14.47, z: 4.18, rotY: -Math.PI / 2, isOpen: false, label: "Daughter's Murphy Bed" },
          { id: 'b3p_div', type: 'bookshelf_divider', room: 'bedroom3', x: 12.60, z: 3.35, rotY: 0 },
          { id: 'b3p_curt', type: 'privacy_curtain', room: 'bedroom3', x: 12.60, z: 3.15, rotY: 0, isOpen: true, label: 'Kids Privacy Curtain' },
        ],
      },
    ],
  },
};

// One-click assignment to move the Combined Kids' Room between Bed-1, Flex Bed-3, and Master Bed-2
export const KIDS_ROOM_ASSIGNMENTS = [
  {
    id: 'kids_in_bed1',
    label: 'Bed-1',
    title: 'Kids in Bed-1 (Default) · Master in Bed-2 · Flex in Bed-3',
    roomPresets: {
      bedroom1: 'b1_combined_kids',
      bedroom2: 'b2_opt1_minimal',
      bedroom3: 'b3_guest_flex',
    },
  },
  {
    id: 'kids_in_bed3',
    label: 'Flex Bed-3',
    title: 'Kids in Flex Bed-3 (Standing Balcony) · Master in Bed-2 · Flex Study in Bed-1',
    roomPresets: {
      bedroom3: 'b3_kids_best_overall',
      bedroom2: 'b2_opt1_minimal',
      bedroom1: 'b1_teen_suite',
    },
  },
  {
    id: 'kids_in_bed2',
    label: 'Master Bed-2',
    title: 'Kids in Spacious Master Bed-2 (+ Walk-In) · Parents Suite in Bed-1 · Flex in Bed-3',
    roomPresets: {
      bedroom2: 'b2_kids_best_overall',
      bedroom1: 'b1_teen_suite',
      bedroom3: 'b3_guest_flex',
    },
  },
];

export const ROOM_PRESET_LIBRARY = {
  bedroom1: ROOM_DESIGN_OPTIONS.bedroom1.options.map((o) => ({ id: o.id, name: `${o.shortTitle} — ${o.name}`, items: o.items, rooms: ['bedroom1'] })),
  bedroom2: ROOM_DESIGN_OPTIONS.bedroom2.options.map((o) => ({ id: o.id, name: `${o.shortTitle} — ${o.name}`, items: o.items, rooms: ['bedroom2'] })),
  bedroom3: ROOM_DESIGN_OPTIONS.bedroom3.options.map((o) => ({ id: o.id, name: `${o.shortTitle} — ${o.name}`, items: o.items, rooms: ['bedroom3'] })),
  living: [
    ...LIVING_OPTIONS.map((o) => ({ id: o.id, name: `${o.shortTitle} — ${o.name}`, items: o.items, rooms: ['living'] })),
    { id: 'liv_formal', name: 'Classic Formal (3-Seater + 2 Lounge)', items: DEFAULT_FURNITURE.filter((x) => x.room === 'living'), rooms: ['living'] },
    { id: 'liv_family_l', name: 'Classic Entertainer (L-Sectional 260×165)', items: LIVING_ENTERTAINER, rooms: ['living'] },
  ],
  deck: ROOM_DESIGN_OPTIONS.deck.options.map((o) => ({ id: o.id, name: `${o.shortTitle} — ${o.name}`, items: o.items, rooms: ['deck'] })),
  kitchen: ROOM_DESIGN_OPTIONS.kitchen.options.map((o) => ({ id: o.id, name: `${o.shortTitle} — ${o.name}`, items: o.items, rooms: ['kitchen', 'utility'] })),
  // 2BHK room swaps
  bed2_2: [
    {
      id: 'b22_guest_office',
      name: 'Guest Murphy + Drop-Leaf',
      items: SAMPLE_4_2BHK_ITEMS.filter((x) => x.room === 'bed2_2'),
    },
    {
      id: 'b22_kids_play',
      name: "Kids' Sofa-Bed + Play Corner",
      items: [
        { id: 'b22_sb', type: 'sofa_cum_bed', room: 'bed2_2', x: 7.35, z: 2.45, rotY: 0, isOpen: false },
        { id: 'b22_play', type: 'kids_play_corner', room: 'bed2_2', x: 8.10, z: 4.55, rotY: Math.PI },
        { id: 'b22_dk', type: 'college_desk', room: 'bed2_2', x: 6.35, z: 4.78, rotY: Math.PI },
      ],
    },
  ],
  living_2: [
    {
      id: 'l2_classic',
      name: 'Compact 3-Seater Living',
      items: SAMPLE_4_2BHK_ITEMS.filter((x) => x.room === 'living_2'),
    },
    {
      id: 'l2_sectional',
      name: 'Cozy L-Sectional Lounge',
      items: [
        { id: 'l2s_din', type: 'dining_table', room: 'living_2', x: 1.15, z: 1.45, rotY: Math.PI / 2 },
        { id: 'l2s_c1', type: 'dining_chair', room: 'living_2', x: 0.60, z: 0.95, rotY: Math.PI / 2, parentGroup: 'dining' },
        { id: 'l2s_c2', type: 'dining_chair', room: 'living_2', x: 0.60, z: 1.95, rotY: Math.PI / 2, parentGroup: 'dining' },
        { id: 'l2s_c3', type: 'dining_chair', room: 'living_2', x: 1.70, z: 1.45, rotY: -Math.PI / 2, parentGroup: 'dining' },
        { id: 'l2s_sec', type: 'l_sectional_sofa', room: 'living_2', x: 3.30, z: 2.10, rotY: Math.PI / 2 },
        { id: 'l2s_tv', type: 'tv_console', room: 'living_2', x: 5.26, z: 2.55, rotY: -Math.PI / 2 },
      ],
    },
  ],
  deck_2: [
    {
      id: 'd2_bistro',
      name: 'Balcony Bistro Pair',
      items: SAMPLE_4_2BHK_ITEMS.filter((x) => x.room === 'deck_2'),
    },
    {
      id: 'd2_swing',
      name: 'Swing Chair Retreat',
      items: [
        { id: 'd2s_sw', type: 'deck_swing_chair', room: 'deck_2', x: 1.65, z: 4.42, rotY: Math.PI * 0.3 },
        { id: 'd2s_bar', type: 'deck_bar_counter', room: 'deck_2', x: 3.95, z: 4.68, rotY: Math.PI },
      ],
    },
  ],
};

// ============================================================
// Clearance Analyzer (< 90 cm / ~3 ft walking clearance)
// ============================================================
export function computeTightClearances(furnitureItems) {
  const warnings = [];
  const boxes = furnitureItems
    .filter((it) => !['privacy_curtain', 'railing_planter', 'bedside_table', 'dishwasher'].includes(it.type))
    .map((it) => ({ item: it, box: getItemWorldAABB(it) }));

  const isIgnoredPair = (a, b) => {
    if (a.parentGroup && a.parentGroup === b.parentGroup) return true;
    const pairs = [
      ['dining_table', 'dining_chair'],
      ['dining_table', 'storage_dining_bench'],
      ['loft_bed_son', 'homework_desk'],
      ['college_desk', 'study_chair'],
      ['l_study_desk', 'study_chair'],
      ['sofa_3seater', 'coffee_table'],
      ['sofa_3seater', 'lift_coffee_table'],
      ['sofa_3seater', 'storage_credenza'],
      ['l_sectional_sofa', 'coffee_table'],
      ['l_sectional_sofa', 'lift_coffee_table'],
      ['coffee_table', 'lounge_chair'],
      ['lift_coffee_table', 'lounge_chair'],
      ['outdoor_chair', 'outdoor_side_table'],
      ['hydraulic_king_bed', 'foot_storage_bench'],
      ['hydraulic_queen_bed', 'foot_storage_bench'],
      ['refrigerator', 'tall_pantry_unit'],
      ['refrigerator', 'dishwasher'],
    ];
    for (const [t1, t2] of pairs) {
      if ((a.type === t1 && b.type === t2) || (a.type === t2 && b.type === t1)) return true;
    }
    return false;
  };

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const A = boxes[i];
      const B = boxes[j];
      if (A.item.room !== B.item.room) continue;
      if (isIgnoredPair(A.item, B.item)) continue;

      const overlapZ = Math.min(A.box.maxZ, B.box.maxZ) - Math.max(A.box.minZ, B.box.minZ);
      const overlapX = Math.min(A.box.maxX, B.box.maxX) - Math.max(A.box.minX, B.box.minX);

      if (overlapZ > 0.25) {
        const gap = Math.max(B.box.minX - A.box.maxX, A.box.minX - B.box.maxX);
        if (gap > 0.08 && gap < MIN_CLEARANCE) {
          const midZ = (Math.max(A.box.minZ, B.box.minZ) + Math.min(A.box.maxZ, B.box.maxZ)) / 2;
          const xStart = A.box.maxX < B.box.minX ? A.box.maxX : B.box.maxX;
          const xEnd = A.box.maxX < B.box.minX ? B.box.minX : A.box.minX;
          warnings.push({
            id: `${A.item.id}_${B.item.id}_x`, room: A.item.room, aId: A.item.id, bId: B.item.id, gap,
            p1: [xStart, 0.04, midZ], p2: [xEnd, 0.04, midZ], label: `${formatCm(gap)} (${formatFtIn(gap)})`,
          });
        }
      }

      if (overlapX > 0.25) {
        const gap = Math.max(B.box.minZ - A.box.maxZ, A.box.minZ - B.box.maxZ);
        if (gap > 0.08 && gap < MIN_CLEARANCE) {
          const midX = (Math.max(A.box.minX, B.box.minX) + Math.min(A.box.maxX, B.box.maxX)) / 2;
          const zStart = A.box.maxZ < B.box.minZ ? A.box.maxZ : B.box.maxZ;
          const zEnd = A.box.maxZ < B.box.minZ ? B.box.minZ : A.box.minZ;
          warnings.push({
            id: `${A.item.id}_${B.item.id}_z`, room: A.item.room, aId: A.item.id, bId: B.item.id, gap,
            p1: [midX, 0.04, zStart], p2: [midX, 0.04, zEnd], label: `${formatCm(gap)} (${formatFtIn(gap)})`,
          });
        }
      }
    }
  }
  return warnings;
}
