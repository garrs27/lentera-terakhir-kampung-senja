// Field size, palette, timings and hotspot geometry for
// "Lentera Terakhir Kampung Senja" — a kampung point-and-click adventure.
// One job: constants only, no logic, no drawing.
export const FIELD_W = 1280;
export const FIELD_H = 720;

// Layout bands: scene 0..600, dialogue 600..652, inventory 652..720.
export const SCENE_H = 600;
export const DIALOGUE_Y = 600;
export const DIALOGUE_H = 52;
export const INVENTORY_Y = 652;
export const INVENTORY_H = 68;

// Walk: Oyen hops to the clicked hotspot in about 0.4 s, never blocks input.
export const WALK_SPEED = 520; // px per second
export const HOP_TIME = 0.4; // seconds for the hop to finish
export const HOP_HEIGHT = 26; // px of bounce at the hop's peak
export const STEP = 1 / 60; // fixed world step, seconds

export const GROUND_WARUNG = 560;
export const GROUND_GARDEN = 540;

// The puzzle chain needs exactly three fireflies in the jar.
export const FIREFLIES_NEEDED = 3;

// Dusk palette: one warm focal point (the lantern) against cool dusk.
export const PALETTE = {
  skyTop: '#2b2350',
  skyMid: '#6b3a6e',
  skyLow: '#e0784a',
  horizon: '#f2a65e',
  roof: '#3a2430',
  wall: '#7a4a3a',
  wallDark: '#5d362c',
  wood: '#8a5a34',
  woodDark: '#6b4225',
  windowGlow: '#ffd27a',
  lanternDark: '#2e2a33',
  lanternLit: '#ffe9a8',
  lanternGlow: '#ffb347',
  bush: '#2f5d33',
  bushDark: '#234627',
  grass: '#3c6b35',
  ground: '#4a3226',
  path: '#8a6a44',
  dialogueBg: '#1d1426',
  dialogueBorder: '#8a6a44',
  inventoryBg: '#241a2e',
  inventorySlot: '#3a2c4a',
  inventoryBorder: '#c9a86a',
  text: '#fff3d6',
  textDim: '#d8c9a8',
  accent: '#ffd27a',
};

// Hotspots: id, scene, rect, verb shown on the cursor, label shown on hover.
// The cover shot must show at least three of these glowing at once.
export const HOTSPOTS = [
  // --- Warung front ---
  { id: 'lantern', scene: 'warung', x: 596, y: 148, w: 88, h: 118, verb: 'Lihat', label: 'Lentera Warung' },
  { id: 'chest', scene: 'warung', x: 288, y: 478, w: 152, h: 92, verb: 'Buka', label: 'Peti Kayu' },
  { id: 'key', scene: 'warung', x: 944, y: 268, w: 62, h: 84, verb: 'Ambil', label: 'Kunci Kuningan' },
  { id: 'burt', scene: 'warung', x: 968, y: 348, w: 116, h: 212, verb: 'Bicara', label: 'Bu RT' },
  { id: 'path', scene: 'warung', x: 1128, y: 398, w: 152, h: 172, verb: 'Pergi', label: 'Jalan ke Kebun' },
  // --- Back garden ---
  { id: 'bush', scene: 'garden', x: 278, y: 258, w: 324, h: 242, verb: 'Tangkap', label: 'Semak Kunang-kunang' },
  { id: 'well', scene: 'garden', x: 778, y: 298, w: 224, h: 222, verb: 'Lihat', label: 'Sumur Tua' },
  { id: 'pathback', scene: 'garden', x: 0, y: 398, w: 142, h: 172, verb: 'Pergi', label: 'Kembali ke Warung' },
];

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

export function hotspotsFor(scene) {
  return HOTSPOTS.filter((h) => h.scene === scene);
}
