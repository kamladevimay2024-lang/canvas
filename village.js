const FARM_GRID = 36, FARM_TILE = 52, FARM_SIZE = FARM_GRID * FARM_TILE;
const PLOT_MIN_X = 6, PLOT_MAX_X = 17, PLOT_MIN_Y = 8, PLOT_MAX_Y = 19;
const CROPS = {
  turnip: { name: 'Turnip', cost: 5, sell: 11, growMs: 20000, icon: '🥬', color: 0x4ade80 },
  strawberry: { name: 'Berry', cost: 14, sell: 29, growMs: 42000, icon: '🍓', color: 0xf43f5e },
  sunflower: { name: 'Flower', cost: 26, sell: 54, growMs: 70000, icon: '🌻', color: 0xfacc15 }
};
const SHOP_GIFTS = {
  bouquet: { name: 'Flower Bouquet', price: 35, icon: '💐', desc: 'Classic romance gift' },
  chocolate: { name: 'चॉकलेट', price: 40, icon: '🍫', desc: 'Sweet treat for two' },
  cake: { name: 'Cake', price: 55, icon: '🎂', desc: 'Celebrate a moment' },
  plushie: { name: 'Plushie', price: 70, icon: '🧸', desc: 'Cozy keepsake' },
  dress: { name: 'Dress', price: 85, icon: '👗', desc: 'Wearable outfit or gift' },
  ring: { name: 'Ring', price: 140, icon: '💍', desc: 'Forever gift' }
};
const SHOP_FOOD = {
  bread: { name: 'Village Bread', price: 4, stamina: 35, icon: '🍞', desc: '+35 Stamina' },
  chai: { name: 'Masala Chai', price: 7, stamina: 60, icon: '☕', desc: '+60 Stamina' },
  thali: { name: 'Royal Thali', price: 12, stamina: 100, icon: '🍛', desc: 'Full 100 Stamina' }
};
const FARM_TOOL_ICONS = { hoe: '⛏️', turnip: '🌱', strawberry: '🍓', sunflower: '🌻', water: '💧', harvest: '🧺', lantern: '🏮' };
const OUTFIT_COLORS = [0x2563eb, 0xdc2626, 0x16a34a, 0x9333ea];

const VILLAGE_HOUSES = [
  { tx: 2, ty: 2, w: 3, h: 2, roof: 0xb91c1c, wall: 0xf8fafc },
  { tx: 8, ty: 2, w: 3, h: 2, roof: 0x0f766e, wall: 0xfef3c7 },
  { tx: 20, ty: 2, w: 3, h: 2, roof: 0x1d4ed8, wall: 0xf1f5f9 },
  { tx: 2, ty: 11, w: 3, h: 2, roof: 0x7c2d12, wall: 0xfde68a },
  { tx: 2, ty: 22, w: 3, h: 2, roof: 0x047857, wall: 0xecfdf5 },
  { tx: 10, ty: 22, w: 3, h: 2, roof: 0x6d28d9, wall: 0xf3e8ff },
  { tx: 20, ty: 22, w: 3, h: 2, roof: 0x9a3412, wall: 0xffedd5 },
  { tx: 31, ty: 6, w: 3, h: 2, roof: 0xbe123c, wall: 0xffe4e6 },
  { tx: 31, ty: 26, w: 3, h: 2, roof: 0x0369a1, wall: 0xe0f2fe }
];
const VILLAGE_SHOPS = [
  { id: 'gifts', name: 'GIFT SHOP', icon: '🎁', tx: 14, ty: 2, w: 4, h: 2, roof: 0xb83b5e, doorX: 16 },
  { id: 'food', name: 'FOOD SHOP', icon: '🍞', tx: 20, ty: 14, w: 3, h: 2, roof: 0x1d6fa5, doorX: 21.5 }
];
const MARKET_STALL = { tx: 15, ty: 4 };
const POND_RECT = { tx: 20, ty: 10, w: 3, h: 3 };
const RIVER_MIN_TX = 26, RIVER_MAX_TX = 27, BRIDGE_MIN_TY = 13, BRIDGE_MAX_TY = 15;
const VILLAGE_TREES = [
  [1,1],[6,1],[12,1],[19,1],[24,1],[30,1],[34,1],
  [1,7],[24,7],[34,14],[1,18],[24,19],[1,28],[16,28],[24,31],[34,33],[6,34],[14,34],[22,34]
];

window.farmActive = false;
window.farmRemotePlayers = {};
window.farmTiles = {};
window.farmWearingDress = false;

let farmRAF = null, farmLastTime = 0, farmLastSync = 0;
let farmTool = 'hoe', farmGold = 10, farmStamina = 100;
let giftBag = {}, foodBag = {}, receivedGifts = [], sentGifts = {}, shopTab = 'gifts';
let farmPlayer = { x: 11.5 * FARM_TILE, y: 14 * FARM_TILE, angle: -Math.PI / 2, paletteIdx: 0, walkPhase: 0, moving: false };

let farmJoystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 54, dx: 0, dy: 0 };
let camOrbit = { active: false, pointerId: null, lastX: 0, lastY: 0, yaw: 0.35, pitch: 0.68, dist: 310 };

const AI_NPCS = [
  { id: 'aarav', name: 'Aarav', x: 12 * FARM_TILE, y: 7 * FARM_TILE, homeX: 12 * FARM_TILE, homeY: 7 * FARM_TILE, tx: 14 * FARM_TILE, ty: 7 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 2, lines: ['Drag the right side to orbit camera!', 'Cross the wooden bridge east.', 'Cows graze near the south meadow.'] },
  { id: 'meera', name: 'Meera', x: 16 * FARM_TILE, y: 5 * FARM_TILE, homeX: 16 * FARM_TILE, homeY: 5 * FARM_TILE, tx: 13 * FARM_TILE, ty: 6 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 3, lines: ['Walk up to the Gift Shop door!', 'Watered crops grow fastest.', 'Lanterns light up the night.'] },
  { id: 'kabir', name: 'Kabir', x: 21 * FARM_TILE, y: 17 * FARM_TILE, homeX: 21 * FARM_TILE, homeY: 17 * FARM_TILE, tx: 19 * FARM_TILE, ty: 17 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 1, lines: ['Food Shop door is right here!', 'Chai restores +60 stamina.', 'Royal Thali refills to 100.'] },
  { id: 'diya', name: 'Diya', x: 30 * FARM_TILE, y: 14 * FARM_TILE, homeX: 30 * FARM_TILE, homeY: 14 * FARM_TILE, tx: 32 * FARM_TILE, ty: 16 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 0, lines: ['Nice view across the river!', 'More cottages on this bank.', 'Watch the mini-map for friends.'] }
];

const FARM_ANIMALS = [
  { kind: 'cow', icon: '🐄', color: 0xf8fafc, x: 8 * FARM_TILE, y: 26 * FARM_TILE, hx: 8 * FARM_TILE, hy: 26 * FARM_TILE, tx: 11 * FARM_TILE, ty: 26 * FARM_TILE, pauseAt: 0, bob: 0, sound: 'Moo!' },
  { kind: 'cow', icon: '🐄', color: 0xd6d3d1, x: 15 * FARM_TILE, y: 26 * FARM_TILE, hx: 15 * FARM_TILE, hy: 26 * FARM_TILE, tx: 18 * FARM_TILE, ty: 27 * FARM_TILE, pauseAt: 0, bob: 1.2, sound: 'Moo!' },
  { kind: 'sheep', icon: '🐑', color: 0xfef3c7, x: 30 * FARM_TILE, y: 11 * FARM_TILE, hx: 30 * FARM_TILE, hy: 11 * FARM_TILE, tx: 32 * FARM_TILE, ty: 12 * FARM_TILE, pauseAt: 0, bob: 2.1, sound: 'Baa!' },
  { kind: 'sheep', icon: '🐑', color: 0xf1f5f9, x: 31 * FARM_TILE, y: 22 * FARM_TILE, hx: 31 * FARM_TILE, hy: 22 * FARM_TILE, tx: 29 * FARM_TILE, ty: 23 * FARM_TILE, pauseAt: 0, bob: 0.7, sound: 'Baa!' },
  { kind: 'chicken', icon: '🐔', color: 0xfde047, x: 19 * FARM_TILE, y: 7 * FARM_TILE, hx: 19 * FARM_TILE, hy: 7 * FARM_TILE, tx: 22 * FARM_TILE, ty: 7 * FARM_TILE, pauseAt: 0, bob: 3.0, sound: 'Cluck!' },
  { kind: 'chicken', icon: '🐔', color: 0xfba94c, x: 23 * FARM_TILE, y: 20 * FARM_TILE, hx: 23 * FARM_TILE, hy: 20 * FARM_TILE, tx: 21 * FARM_TILE, ty: 21 * FARM_TILE, pauseAt: 0, bob: 1.8, sound: 'Cluck!' }
];

const shopOverlay = document.getElementById('shopOverlay');
const shopList = document.getElementById('shopList');
const shopGoldEl = document.getElementById('shopGold');
const shopStaminaEl = document.getElementById('shopStamina');
const giftBadgeEl = document.getElementById('giftBadge');
const staminaFillEl = document.getElementById('staminaFill');
const staminaTextEl = document.getElementById('staminaText');
const farmZoneEl = document.getElementById('farmZone');
const farmGoldEl = document.getElementById('farmGold');
const farmActionBtn = document.getElementById('farmActionBtn');
const btnOpenShopEl = document.getElementById('btnOpenShop');
let prevShopBtnDisplay = '';

// Three.js state
let threeLoading = null;
let tRenderer = null, tScene = null, tCamera = null, tSun = null, tAmbient = null, tRiverMesh = null;
let tPlayerRig = null, tRemoteRigs = {}, tNpcRigs = {}, tAnimalMeshes = [], tTileMeshes = {}, tLanternLights = [];
let tTargetBox = null;
let tCanvasEl = null, tHudCanvas = null, tHudCtx = null;
const WORLD_OFFSET = FARM_SIZE / 2;

function to3D(x, y) { return { wx: x - WORLD_OFFSET, wz: y - WORLD_OFFSET }; }

function loadThreeJS() {
  if (window.THREE) return Promise.resolve();
  if (threeLoading) return threeLoading;
  threeLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return threeLoading;
}

function makeGrassTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#4d8b3b'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    g.fillStyle = Math.random() > 0.5 ? 'rgba(134,239,172,0.16)' : 'rgba(20,83,45,0.22)';
    g.fillRect(x, y, 2, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(22, 22);
  return tex;
}

function makeWoodTexture(base = '#9a6133', plank = '#5c3422') {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.fillStyle = plank;
  for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3);
  return tex;
}

function makeSignTexture(icon, title, bg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#3b2414'; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#eab308'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116);
  g.fillStyle = bg; g.fillRect(14, 14, 484, 100);
  g.fillStyle = '#1e1b18'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${icon} ${title}`, 256, 68);
  return new THREE.CanvasTexture(c);
}

// Multi-part 3D crop builder
function makeCropMesh(cropKey, prog) {
  const g = new THREE.Group();
  const s = 0.45 + prog * 0.65;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 });
  const darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });

  if (prog < 0.35) {
    // Sprouting twin seedling leaves
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 8, 6), darkLeafMat);
    stem.position.y = 4; g.add(stem);
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), leafMat);
      leaf.scale.set(1.2, 0.35, 0.7);
      leaf.position.set(side * 4, 8, 0);
      leaf.rotation.z = side * 0.35;
      g.add(leaf);
    }
    return g;
  }

  if (cropKey === 'turnip') {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(9 * s, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }));
    bulb.position.y = 6 * s; bulb.castShadow = true; g.add(bulb);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(9.2 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.55 }));
    cap.position.y = 6.5 * s; g.add(cap);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const lf = new THREE.Mesh(new THREE.ConeGeometry(4.5 * s, 14 * s, 6), leafMat);
      lf.position.set(Math.cos(ang) * 4 * s, 18 * s, Math.sin(ang) * 4 * s);
      lf.rotation.z = Math.cos(ang) * 0.35; lf.rotation.x = Math.sin(ang) * 0.35;
      g.add(lf);
    }
  } else if (cropKey === 'strawberry') {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(11 * s, 1), darkLeafMat);
    bush.position.y = 9 * s; bush.scale.set(1.15, 0.75, 1.15); bush.castShadow = true; g.add(bush);
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 });
    const seedMat = new THREE.MeshStandardMaterial({ color: 0xfde047 });
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.3;
      const berry = new THREE.Mesh(new THREE.ConeGeometry(3.8 * s, 6.5 * s, 8), berryMat);
      berry.rotation.x = Math.PI;
      berry.position.set(Math.cos(ang) * 9.5 * s, 9 * s, Math.sin(ang) * 9.5 * s);
      g.add(berry);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.9 * s, 4, 4), seedMat);
      dot.position.set(Math.cos(ang) * 11 * s, 9 * s, Math.sin(ang) * 11 * s);
      g.add(dot);
    }
  } else {
    // Sunflower
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(2 * s, 2.8 * s, 28 * s, 8), darkLeafMat);
    stem.position.y = 14 * s; stem.castShadow = true; g.add(stem);
    const sideLeaf = new THREE.Mesh(new THREE.SphereGeometry(6 * s, 8, 6), leafMat);
    sideLeaf.scale.set(1.3, 0.3, 0.7); sideLeaf.position.set(6 * s, 14 * s, 0); sideLeaf.rotation.z = 0.4; g.add(sideLeaf);
    const head = new THREE.Group();
    head.position.set(0, 29 * s, 2 * s);
    head.rotation.x = -0.35;
    const center = new THREE.Mesh(new THREE.CylinderGeometry(6.5 * s, 6.5 * s, 3 * s, 12), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 }));
    center.rotation.x = Math.PI / 2; head.add(center);
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(3.6 * s, 6, 6), petalMat);
      p.scale.set(1.4, 0.65, 0.35);
      p.position.set(Math.cos(ang) * 8.5 * s, Math.sin(ang) * 8.5 * s, 0);
      p.rotation.z = ang;
      head.add(p);
    }
    g.add(head);
  }
  return g;
}

function makeAvatarRig(colorHex, wearingDress = false) {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: wearingDress ? 0xec4899 : colorHex, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: wearingDress ? 0xfbcfe8 : 0xeab308, roughness: 0.45 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 7), pantsMat);
  leftLeg.position.set(-5, 8, 0); leftLeg.castShadow = true; root.add(leftLeg);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 7), pantsMat);
  rightLeg.position.set(5, 8, 0); rightLeg.castShadow = true; root.add(rightLeg);

  const torso = new THREE.Mesh(
    wearingDress ? new THREE.ConeGeometry(15, 27, 14) : new THREE.BoxGeometry(19, 20, 12),
    bodyMat
  );
  torso.position.y = wearingDress ? 19 : 25; torso.castShadow = true; root.add(torso);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(5.5, 15, 5.5), skinMat);
  leftArm.position.set(-12.5, 26, 0); leftArm.castShadow = true; root.add(leftArm);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(5.5, 15, 5.5), skinMat);
  rightArm.position.set(12.5, 26, 0); rightArm.castShadow = true; root.add(rightArm);

  const headGroup = new THREE.Group();
  headGroup.position.y = 44;
  const head = new THREE.Mesh(new THREE.SphereGeometry(9.5, 16, 16), skinMat);
  head.castShadow = true; headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 1.5; headGroup.add(hair);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.5, 2.6, 18), hatMat);
  brim.position.y = 8; brim.castShadow = true; headGroup.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9.5, 8, 16), hatMat);
  crown.position.y = 13; crown.castShadow = true; headGroup.add(crown);

  root.add(headGroup);
  return { root, leftLeg, rightLeg, leftArm, rightArm, headGroup };
}

function makeAnimalMesh(a) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: a.color, roughness: 0.78 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.8 });
  const s = a.kind === 'chicken' ? 0.58 : (a.kind === 'sheep' ? 0.88 : 1.15);

  const body = new THREE.Mesh(new THREE.BoxGeometry(24 * s, 14 * s, 15 * s), mat);
  body.position.y = 12 * s; body.castShadow = true; g.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(10 * s, 10 * s, 11 * s), mat);
  head.position.set(14 * s, 18 * s, 0); head.castShadow = true; g.add(head);

  if (a.kind === 'cow') {
    const spot = new THREE.Mesh(new THREE.BoxGeometry(10 * s, 14.4 * s, 8 * s), darkMat);
    spot.position.set(-2 * s, 12 * s, 0); g.add(spot);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(2 * s, 6 * s, 6), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
    horn.position.set(14 * s, 25 * s, 4 * s); g.add(horn);
  } else if (a.kind === 'chicken') {
    const comb = new THREE.Mesh(new THREE.BoxGeometry(5 * s, 5 * s, 3 * s), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    comb.position.set(14 * s, 25 * s, 0); g.add(comb);
  }

  for (const lx of [-8 * s, 8 * s]) for (const lz of [-5 * s, 5 * s]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.8 * s, 1.8 * s, 8 * s, 6), darkMat);
    leg.position.set(lx, 4 * s, lz); g.add(leg);
  }
  return g;
}

function makeBuilding3D(b, isShop) {
  const g = new THREE.Group();
  const bw = b.w * FARM_TILE, bd = b.h * FARM_TILE, bh = isShop ? 74 : 58;
  const cx = (b.tx + b.w / 2) * FARM_TILE - WORLD_OFFSET;
  const cz = (b.ty + b.h / 2) * FARM_TILE - WORLD_OFFSET;

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(bw - 8, bh, bd - 8),
    new THREE.MeshStandardMaterial({ color: b.wall || 0xf5e6c8, roughness: 0.82 })
  );
  walls.position.set(cx, bh / 2, cz); walls.castShadow = true; walls.receiveShadow = true; g.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(bw, bd) * 0.74, 38, 4),
    new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.55 })
  );
  roof.rotation.y = Math.PI / 4; roof.position.set(cx, bh + 19, cz); roof.castShadow = true; g.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(28, 38, 5), new THREE.MeshStandardMaterial({ color: 0x5c3422 }));
  door.position.set(cx, 19, cz + (bd - 8) / 2 + 1.5); g.add(door);

  const winMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.25 });
  for (const wx of [-bw * 0.28, bw * 0.28]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(22, 18, 4), winMat);
    win.position.set(cx + wx, 38, cz + (bd - 8) / 2 + 1); g.add(win);
  }

  if (isShop) {
    const awning = new THREE.Mesh(new THREE.BoxGeometry(bw - 2, 7, 26), new THREE.MeshStandardMaterial({ color: b.roof }));
    awning.position.set(cx, 48, cz + (bd - 8) / 2 + 12); awning.castShadow = true; g.add(awning);

    const signTex = makeSignTexture(b.icon, b.name, '#fef3c7');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.88, 28), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
    sign.position.set(cx, bh + 30, cz + (bd - 8) / 2 + 6); g.add(sign);
  }
  return g;
}

function build3DScene() {
  if (tRenderer) return;
  tCanvasEl = document.createElement('canvas');
  tCanvasEl.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1;pointer-events:none;display:block;';
  document.body.appendChild(tCanvasEl);

  tHudCanvas = document.createElement('canvas');
  tHudCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2;pointer-events:none;display:block;';
  document.body.appendChild(tHudCanvas);
  tHudCtx = tHudCanvas.getContext('2d');

  tRenderer = new THREE.WebGLRenderer({ canvas: tCanvasEl, antialias: true });
  tRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  tRenderer.setSize(window.innerWidth, window.innerHeight);
  tRenderer.shadowMap.enabled = true;

  tScene = new THREE.Scene();
  tScene.background = new THREE.Color(0x7cc6fe);
  tScene.fog = new THREE.FogExp2(0x7cc6fe, 0.00072);

  tCamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 3200);

  tAmbient = new THREE.HemisphereLight(0xdff4ff, 0x3b6e35, 0.9);
  tScene.add(tAmbient);
  tSun = new THREE.DirectionalLight(0xfff4d6, 0.95);
  tSun.position.set(480, 760, 380);
  tSun.castShadow = true;
  tScene.add(tSun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(FARM_SIZE + 1000, FARM_SIZE + 1000),
    new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; tScene.add(ground);

  const pathMat = new THREE.MeshStandardMaterial({ color: 0xc9a473, roughness: 0.95 });
  const addPath = (x1, y1, x2, y2) => {
    const w = (x2 - x1 + 1) * FARM_TILE, d = (y2 - y1 + 1) * FARM_TILE;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), pathMat);
    m.position.set(((x1 + x2 + 1) / 2) * FARM_TILE - WORLD_OFFSET, 1.1, ((y1 + y2 + 1) / 2) * FARM_TILE - WORLD_OFFSET);
    m.receiveShadow = true; tScene.add(m);
  };
  addPath(4, 6, 32, 6); addPath(4, 14, 32, 14); addPath(4, 21, 32, 21); addPath(11, 6, 12, 21);

  const rw = (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE;
  tRiverMesh = new THREE.Mesh(new THREE.BoxGeometry(rw, 4, FARM_SIZE), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.25 }));
  tRiverMesh.position.set(((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET, 1.2, 0);
  tScene.add(tRiverMesh);

  const bd = (BRIDGE_MAX_TY - BRIDGE_MIN_TY + 1) * FARM_TILE;
  const bridgeTex = makeWoodTexture('#a66f42', '#4a2e1b');
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(rw + 16, 8, bd), new THREE.MeshStandardMaterial({ map: bridgeTex, roughness: 0.8 }));
  bridge.position.set(((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET, 6, ((BRIDGE_MIN_TY + BRIDGE_MAX_TY + 1) / 2) * FARM_TILE - WORLD_OFFSET);
  bridge.castShadow = true; bridge.receiveShadow = true; tScene.add(bridge);

  const pond = new THREE.Mesh(new THREE.CylinderGeometry(FARM_TILE * 1.45, FARM_TILE * 1.55, 4, 20), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.18 }));
  pond.position.set((POND_RECT.tx + POND_RECT.w / 2) * FARM_TILE - WORLD_OFFSET, 1.6, (POND_RECT.ty + POND_RECT.h / 2) * FARM_TILE - WORLD_OFFSET);
  tScene.add(pond);

  const fx = PLOT_MIN_X * FARM_TILE - WORLD_OFFSET, fz = PLOT_MIN_Y * FARM_TILE - WORLD_OFFSET;
  const fw = (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE, fd = (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE;
  const farmBase = new THREE.Mesh(new THREE.BoxGeometry(fw, 2, fd), new THREE.MeshStandardMaterial({ color: 0x5c9c49, roughness: 1 }));
  farmBase.position.set(fx + fw / 2, 1, fz + fd / 2); farmBase.receiveShadow = true; tScene.add(farmBase);

  const woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture('#b47a44', '#45240e'), roughness: 0.78 });
  const addFenceSeg = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(z2 - z1, x2 - x1);
    for (const ry of [10, 18]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 4.2, 4.5), woodMat);
      rail.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2); rail.rotation.y = -ang; rail.castShadow = true; tScene.add(rail);
    }
  };
  const gx1 = fx + fw / 2 - FARM_TILE, gx2 = fx + fw / 2 + FARM_TILE;
  addFenceSeg(fx, fz, gx1, fz); addFenceSeg(gx2, fz, fx + fw, fz);
  addFenceSeg(fx, fz + fd, gx1, fz + fd); addFenceSeg(gx2, fz + fd, fx + fw, fz + fd);
  addFenceSeg(fx, fz, fx, fz + fd); addFenceSeg(fx + fw, fz, fx + fw, fz + fd);

  for (let px = fx; px <= fx + fw; px += FARM_TILE) {
    if (px <= gx1 || px >= gx2) {
      for (const pz of [fz, fz + fd]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(9, 27, 9), woodMat);
        post.position.set(px, 13.5, pz); post.castShadow = true; tScene.add(post);
      }
    }
  }
  for (let pz = fz + FARM_TILE; pz < fz + fd; pz += FARM_TILE) {
    for (const px of [fx, fx + fw]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(9, 27, 9), woodMat);
      post.position.set(px, 13.5, pz); post.castShadow = true; tScene.add(post);
    }
  }

  for (const h of VILLAGE_HOUSES) tScene.add(makeBuilding3D(h, false));
  for (const s of VILLAGE_SHOPS) tScene.add(makeBuilding3D(s, true));

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.9 });
  const leafA = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  const leafB = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });
  for (const [ttx, tty] of VILLAGE_TREES) {
    const cx = (ttx + 0.5) * FARM_TILE - WORLD_OFFSET, cz = (tty + 0.5) * FARM_TILE - WORLD_OFFSET;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(6, 9, 44, 8), trunkMat);
    tr.position.set(cx, 22, cz); tr.castShadow = true; tScene.add(tr);
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(28, 42, 8), leafA);
    c1.position.set(cx, 54, cz); c1.castShadow = true; tScene.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(21, 34, 8), leafB);
    c2.position.set(cx, 74, cz); c2.castShadow = true; tScene.add(c2);
  }

  // Target tile highlight box
  const hlGeom = new THREE.BoxGeometry(FARM_TILE - 4, 3, FARM_TILE - 4);
  const hlMat = new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.35, depthWrite: false });
  tTargetBox = new THREE.Mesh(hlGeom, hlMat);
  const hlEdges = new THREE.LineSegments(new THREE.EdgesGeometry(hlGeom), new THREE.LineBasicMaterial({ color: 0xffffff }));
  tTargetBox.add(hlEdges);
  tTargetBox.position.set(0, 4, 0);
  tScene.add(tTargetBox);

  tPlayerRig = makeAvatarRig(OUTFIT_COLORS[farmPlayer.paletteIdx % OUTFIT_COLORS.length], window.farmWearingDress);
  tScene.add(tPlayerRig.root);

  for (const n of AI_NPCS) {
    const rig = makeAvatarRig(OUTFIT_COLORS[n.paletteIdx % OUTFIT_COLORS.length], false);
    tNpcRigs[n.id] = rig; tScene.add(rig.root);
  }
  tAnimalMeshes = FARM_ANIMALS.map(a => { const m = makeAnimalMesh(a); tScene.add(m); return m; });
}

function animateRig(rig, p, timeSec) {
  const s = p.moving ? Math.sin(p.walkPhase || timeSec * 10) * 0.65 : 0;
  rig.leftLeg.rotation.x = s; rig.rightLeg.rotation.x = -s;
  rig.leftArm.rotation.x = -s * 0.8; rig.rightArm.rotation.x = s * 0.8;
  rig.headGroup.rotation.y = Math.sin(timeSec * 2) * 0.08;
}

function sync3DFarmTiles(nowMs) {
  if (!tScene) return;
  for (const l of tLanternLights) tScene.remove(l);
  tLanternLights = [];

  for (const [key, tile] of Object.entries(window.farmTiles)) {
    const [tx, ty] = key.split('_').map(Number);
    const cx = (tx + 0.5) * FARM_TILE - WORLD_OFFSET, cz = (ty + 0.5) * FARM_TILE - WORLD_OFFSET;
    if (!tTileMeshes[key]) {
      const soil = new THREE.Mesh(new THREE.BoxGeometry(FARM_TILE - 6, 4, FARM_TILE - 6), new THREE.MeshStandardMaterial({ color: 0x9c6b3b }));
      soil.position.set(cx, 2, cz); soil.receiveShadow = true;
      const g = new THREE.Group(); g.add(soil); tTileMeshes[key] = { group: g, soil, extra: null, stageKey: '' }; tScene.add(g);
    }
    const entry = tTileMeshes[key];
    entry.soil.visible = !!tile.tilled;
    entry.soil.material.color.setHex(tile.watered ? 0x5c3a21 : 0x9c6b3b);

    let nextStage = 'none';
    if (tile.lantern) nextStage = 'lantern';
    else if (tile.crop) {
      const def = CROPS[tile.crop];
      const prog = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0.12;
      nextStage = `${tile.crop}_${Math.round(prog * 4)}`;
    }

    if (entry.stageKey !== nextStage) {
      entry.stageKey = nextStage;
      if (entry.extra) { entry.group.remove(entry.extra); entry.extra = null; }
      if (tile.lantern) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(9, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        lamp.position.set(cx, 24, cz); entry.extra = lamp; entry.group.add(lamp);
      } else if (tile.crop) {
        const def = CROPS[tile.crop];
        const prog = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0.12;
        const crop = makeCropMesh(tile.crop, prog);
        crop.position.set(cx, 4, cz);
        entry.extra = crop; entry.group.add(crop);
      }
    }

    if (tile.lantern) {
      const pt = new THREE.PointLight(0xffb703, 1.4, 190);
      pt.position.set(cx, 28, cz); tScene.add(pt); tLanternLights.push(pt);
    }
  }
}

window.setFarmGoldRemote = g => { farmGold = g; farmGoldEl.textContent = String(g); if (shopOverlay.classList.contains('open')) renderShopModal(); };
function updateStaminaHUD() { const pct = Math.max(0, Math.min(100, Math.round(farmStamina))); staminaFillEl.style.width = `${pct}%`; staminaFillEl.style.background = pct > 45 ? '#22c55e' : (pct > 20 ? '#f59e0b' : '#ef4444'); staminaTextEl.textContent = String(pct); if (shopStaminaEl) shopStaminaEl.textContent = String(pct); }
function consumeStamina(cost) { if (farmStamina < cost) { window.canvasState.showToast('Low stamina! Buy food at Food Shop', 1500); return false; } farmStamina = Math.max(0, farmStamina - cost); updateStaminaHUD(); return true; }
function saveFarmLocal() { try { localStorage.setItem('canvas_farm_local_v8', JSON.stringify({ gold: farmGold, stamina: farmStamina, tiles: window.farmTiles, bag: giftBag, foodBag, wearingDress: window.farmWearingDress })); } catch (e) {} }
function loadFarmLocal() { try { const raw = localStorage.getItem('canvas_farm_local_v8'); if (!raw) return; const d = JSON.parse(raw); if (Number.isFinite(d.gold)) farmGold = d.gold; if (Number.isFinite(d.stamina)) farmStamina = d.stamina; if (d.tiles) window.farmTiles = d.tiles; if (d.bag) giftBag = d.bag; if (d.foodBag) foodBag = d.foodBag; window.farmWearingDress = !!d.wearingDress; } catch (e) {} }
function updateGiftBadge() { giftBadgeEl.textContent = String(receivedGifts.filter(g => g.status !== 'used').length); }

function renderShopModal() {
  shopGoldEl.textContent = String(farmGold); farmGoldEl.textContent = String(farmGold); updateStaminaHUD(); updateGiftBadge();
  document.getElementById('tabGifts').classList.toggle('active', shopTab === 'gifts');
  document.getElementById('tabFood').classList.toggle('active', shopTab === 'food');
  document.getElementById('tabBag').classList.toggle('active', shopTab === 'bag');
  document.getElementById('tabSent').classList.toggle('active', shopTab === 'sent');
  const frag = document.createDocumentFragment();
  if (shopTab === 'gifts') {
    for (const [id, g] of Object.entries(SHOP_GIFTS)) {
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name}</div><div class="shop-item-sub">${g.desc} • Owned: ${giftBag[id] || 0}</div></div>`;
      const btn = document.createElement('button'); btn.className = 'shop-buy'; btn.textContent = `Buy ${g.price}g`; btn.disabled = farmGold < g.price;
      btn.onclick = () => { if (farmGold < g.price) return; farmGold -= g.price; giftBag[id] = (giftBag[id] || 0) + 1; window.syncFarmGold?.(farmGold); if (!window.canvasState.roomActive) saveFarmLocal(); renderShopModal(); };
      row.appendChild(btn); frag.appendChild(row);
    }
  } else if (shopTab === 'food') {
    for (const [id, f] of Object.entries(SHOP_FOOD)) {
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${f.icon} ${f.name}</div><div class="shop-item-sub">${f.desc} • Owned: ${foodBag[id] || 0}</div></div>`;
      const btn = document.createElement('button'); btn.className = 'shop-buy'; btn.textContent = `Buy ${f.price}g`; btn.disabled = farmGold < f.price;
      btn.onclick = () => { if (farmGold < f.price) return; farmGold -= f.price; foodBag[id] = (foodBag[id] || 0) + 1; window.syncFarmGold?.(farmGold); if (!window.canvasState.roomActive) saveFarmLocal(); renderShopModal(); };
      row.appendChild(btn); frag.appendChild(row);
    }
  } else if (shopTab === 'bag') {
    for (const [id, cnt] of Object.entries(foodBag).filter(([, c]) => c > 0)) {
      const f = SHOP_FOOD[id]; if (!f) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${f.icon} ${f.name} ×${cnt}</div><div class="shop-item-sub">${f.desc}</div></div>`;
      const eatBtn = document.createElement('button'); eatBtn.className = 'shop-buy'; eatBtn.textContent = 'Eat';
      eatBtn.onclick = () => { foodBag[id]--; farmStamina = Math.min(100, farmStamina + f.stamina); updateStaminaHUD(); if (!window.canvasState.roomActive) saveFarmLocal(); renderShopModal(); };
      row.appendChild(eatBtn); frag.appendChild(row);
    }
    const peers = Object.keys(window.farmRemotePlayers);
    for (const [id, cnt] of Object.entries(giftBag).filter(([, c]) => c > 0)) {
      const g = SHOP_GIFTS[id]; if (!g) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name} ×${cnt}</div><div class="shop-item-sub">${id === 'dress' ? (window.farmWearingDress ? 'Wearing' : 'Wearable') : 'Gift'}</div></div>`;
      const actions = document.createElement('div'); actions.style.display = 'flex'; actions.style.gap = '6px';
      if (id === 'dress') {
        const wBtn = document.createElement('button'); wBtn.className = 'shop-buy alt'; wBtn.textContent = window.farmWearingDress ? 'Take Off' : 'Wear';
        wBtn.onclick = () => { window.farmWearingDress = !window.farmWearingDress; if (tPlayerRig && tScene) { tScene.remove(tPlayerRig.root); tPlayerRig = makeAvatarRig(OUTFIT_COLORS[farmPlayer.paletteIdx % OUTFIT_COLORS.length], window.farmWearingDress); tScene.add(tPlayerRig.root); } if (!window.canvasState.roomActive) saveFarmLocal(); window.syncFarmPlayer?.(farmPlayer, farmTool); renderShopModal(); };
        actions.appendChild(wBtn);
      }
      const sBtn = document.createElement('button'); sBtn.className = 'shop-buy'; sBtn.textContent = peers.length ? 'Gift' : 'No Friend'; sBtn.disabled = !peers.length || !window.canvasState.roomActive;
      sBtn.onclick = () => { const t = peers[0]; if (!t) return; giftBag[id]--; if (!window.canvasState.roomActive) saveFarmLocal(); window.sendGiftToPlayer?.(t, id); renderShopModal(); };
      actions.appendChild(sBtn); row.appendChild(actions); frag.appendChild(row);
    }
    for (const rg of receivedGifts.slice(-6).reverse()) {
      const g = SHOP_GIFTS[rg.giftId]; if (!g) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name}</div><div class="shop-item-sub">Status: ${rg.status || 'received'}</div></div>`;
      const useBtn = document.createElement('button'); useBtn.className = 'shop-buy alt'; useBtn.textContent = rg.status === 'used' ? 'Used ✓' : (rg.giftId === 'dress' ? 'Wear' : 'Use'); useBtn.disabled = rg.status === 'used';
      useBtn.onclick = () => { rg.status = 'used'; if (rg.giftId === 'dress') { window.farmWearingDress = true; window.syncFarmPlayer?.(farmPlayer, farmTool); } else farmStamina = Math.min(100, farmStamina + 25); window.updateGiftReceiptStatus?.(rg.giftKey, 'used'); updateStaminaHUD(); updateGiftBadge(); renderShopModal(); };
      row.appendChild(useBtn); frag.appendChild(row);
    }
  } else {
    const list = Object.entries(sentGifts).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    if (!list.length) { const e = document.createElement('div'); e.className = 'badge'; e.textContent = 'No gifts sent yet.'; frag.appendChild(e); }
    for (const [, sg] of list) {
      const g = SHOP_GIFTS[sg.giftId]; if (!g) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name}</div><div class="shop-item-sub">${sg.status === 'used' ? 'Used ✓' : (sg.status === 'seen' ? 'Seen 👀' : 'Sent')}</div></div>`;
      frag.appendChild(row);
    }
  }
  shopList.replaceChildren(frag);
}

if (btnOpenShopEl) btnOpenShopEl.onclick = () => { shopTab = 'gifts'; renderShopModal(); shopOverlay.classList.add('open'); };
document.getElementById('btnOpenGifts').onclick = () => { shopTab = 'bag'; for (const rg of receivedGifts) if (!rg.status || rg.status === 'sent') { rg.status = 'seen'; window.updateGiftReceiptStatus?.(rg.giftKey, 'seen'); } renderShopModal(); shopOverlay.classList.add('open'); };
document.getElementById('tabGifts').onclick = () => { shopTab = 'gifts'; renderShopModal(); };
document.getElementById('tabFood').onclick = () => { shopTab = 'food'; renderShopModal(); };
document.getElementById('tabBag').onclick = () => { shopTab = 'bag'; renderShopModal(); };
document.getElementById('tabSent').onclick = () => { shopTab = 'sent'; renderShopModal(); };
document.getElementById('btnCloseShop').onclick = () => shopOverlay.classList.remove('open');
shopOverlay.addEventListener('click', e => { if (e.target === shopOverlay) shopOverlay.classList.remove('open'); });
window.onIncomingGift = (giftKey, giftId, status) => { const ex = receivedGifts.find(x => x.giftKey === giftKey); if (ex) ex.status = status || ex.status; else receivedGifts.push({ giftKey, giftId, status: status || 'sent', at: Date.now() }); updateGiftBadge(); if (shopOverlay.classList.contains('open') && shopTab === 'bag') renderShopModal(); };
window.onSentGiftsUpdate = val => { sentGifts = val || {}; if (shopOverlay.classList.contains('open') && shopTab === 'sent') renderShopModal(); };

function isRiverTile(tx, ty) { return tx >= RIVER_MIN_TX && tx <= RIVER_MAX_TX; }
function isBridgeTile(tx, ty) { return isRiverTile(tx, ty) && ty >= BRIDGE_MIN_TY && ty <= BRIDGE_MAX_TY; }
function isSolidVillageTile(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) return true;
  if (isRiverTile(tx, ty) && !isBridgeTile(tx, ty)) return true;
  for (const h of VILLAGE_HOUSES) if (tx >= h.tx && tx < h.tx + h.w && ty >= h.ty && ty < h.ty + h.h) return true;
  for (const s of VILLAGE_SHOPS) if (tx >= s.tx && tx < s.tx + s.w && ty >= s.ty && ty < s.ty + s.h) return true;
  if (tx >= POND_RECT.tx && tx < POND_RECT.tx + POND_RECT.w && ty >= POND_RECT.ty && ty < POND_RECT.ty + POND_RECT.h) return true;
  return tx === MARKET_STALL.tx && ty === MARKET_STALL.ty;
}
function isFarmPlotTile(tx, ty) { return tx >= PLOT_MIN_X && tx <= PLOT_MAX_X && ty >= PLOT_MIN_Y && ty <= PLOT_MAX_Y; }
function getNearbyShop() { for (const s of VILLAGE_SHOPS) if (Math.hypot(farmPlayer.x - s.doorX * FARM_TILE, farmPlayer.y - ((s.ty + s.h) * FARM_TILE + 16)) < 78) return s; return null; }
function getNearbyNpc() { let best = null, bd = 68; for (const n of AI_NPCS) { const d = Math.hypot(farmPlayer.x - n.x, farmPlayer.y - n.y); if (d < bd) { best = n; bd = d; } } return best; }
function getNearbyAnimal() { let best = null, bd = 62; for (const a of FARM_ANIMALS) { const d = Math.hypot(farmPlayer.x - a.x, farmPlayer.y - a.y); if (d < bd) { best = a; bd = d; } } return best; }

window.startFarm = async () => {
  if (window.slitherActive) window.stopSlither?.();
  if (window.farmActive) return;
  window.farmActive = true;
  document.body.classList.add('farm-active');
  if (btnOpenShopEl) { prevShopBtnDisplay = btnOpenShopEl.style.display; btnOpenShopEl.style.display = 'none'; }
  if (!window.canvasState.roomActive) loadFarmLocal();
  farmPlayer.paletteIdx = Math.floor(Math.random() * OUTFIT_COLORS.length);
  farmGoldEl.textContent = String(farmGold);
  updateStaminaHUD(); updateGiftBadge();

  await loadThreeJS();
  build3DScene();
  tCanvasEl.style.display = 'block';
  tHudCanvas.style.display = 'block';

  farmLastTime = performance.now(); farmLastSync = 0;
  window.syncFarmPlayer?.(farmPlayer, farmTool);
  farmLoop(performance.now());
};

window.stopFarm = () => {
  if (!window.farmActive) return;
  window.farmActive = false; farmJoystick.active = false; camOrbit.active = false; window.farmRemotePlayers = {};
  document.body.classList.remove('farm-active'); shopOverlay.classList.remove('open');
  if (btnOpenShopEl) btnOpenShopEl.style.display = prevShopBtnDisplay;
  if (tCanvasEl) tCanvasEl.style.display = 'none';
  if (tHudCanvas) tHudCanvas.style.display = 'none';
  if (farmRAF) cancelAnimationFrame(farmRAF); farmRAF = null;
  window.removeFarmPlayer?.(); window.canvasState.scheduleRender();
};

function getTargetFarmTile() {
  const tx = Math.floor((farmPlayer.x + Math.cos(farmPlayer.angle) * 38) / FARM_TILE);
  const ty = Math.floor((farmPlayer.y + Math.sin(farmPlayer.angle) * 38) / FARM_TILE);
  return (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) ? null : { tx, ty, key: `${tx}_${ty}` };
}

function useFarmTool() {
  if (!window.farmActive) return;
  const shop = getNearbyShop();
  if (shop) { shopTab = shop.id; renderShopModal(); shopOverlay.classList.add('open'); return; }
  const npc = getNearbyNpc();
  if (npc) { window.canvasState.showToast(`${npc.name}: ${npc.lines[Math.floor(Math.random() * npc.lines.length)]}`, 2400); return; }
  const animal = getNearbyAnimal();
  if (animal) { window.canvasState.showToast(`${animal.icon} ${animal.sound}`, 1200); return; }
  const target = getTargetFarmTile(); if (!target) return;
  const { tx, ty, key } = target;
  if (!isFarmPlotTile(tx, ty) && farmTool !== 'lantern') { window.canvasState.showToast('Walk inside the fenced farm plot', 1100); return; }
  const tiles = window.farmTiles, tile = { ...(tiles[key] || {}) }, now = Date.now();
  if (farmTool === 'hoe') { if (!tile.lantern && !tile.tilled && consumeStamina(4)) { tile.tilled = true; tiles[key] = tile; window.syncFarmTile?.(key, tile); } }
  else if (CROPS[farmTool]) { const def = CROPS[farmTool]; if (!tile.tilled || tile.crop || farmGold < def.cost || !consumeStamina(3)) return; farmGold -= def.cost; farmGoldEl.textContent = String(farmGold); tile.crop = farmTool; tile.plantedAt = now; tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile); }
  else if (farmTool === 'water') { if (!tile.tilled || !consumeStamina(3)) return; tile.watered = true; if (tile.crop && !tile.plantedAt) tile.plantedAt = now; tiles[key] = tile; window.syncFarmTile?.(key, tile); }
  else if (farmTool === 'harvest') { if (!tile.crop || !tile.watered) return; const def = CROPS[tile.crop]; if (now - (tile.plantedAt || now) < def.growMs || !consumeStamina(5)) return; farmGold += def.sell; farmGoldEl.textContent = String(farmGold); tile.crop = null; tile.plantedAt = null; tile.watered = false; tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile); window.canvasState.showToast(`+${def.sell}g`, 1000); }
  else if (farmTool === 'lantern') { if (tile.lantern) { tile.lantern = false; tiles[key] = tile; window.syncFarmTile?.(key, tile); return; } if (farmGold < 18 || !consumeStamina(6)) return; farmGold -= 18; farmGoldEl.textContent = String(farmGold); tile.lantern = true; tile.crop = null; tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile); }
  if (!window.canvasState.roomActive) saveFarmLocal();
}

document.querySelectorAll('.farm-tool').forEach(btn => { btn.onclick = () => { farmTool = btn.dataset.ftool; document.querySelectorAll('.farm-tool').forEach(b => b.classList.toggle('active', b.dataset.ftool === farmTool)); farmActionBtn.textContent = FARM_TOOL_ICONS[farmTool] || '⛏️'; }; });
farmActionBtn.onclick = useFarmTool;

function stepFarm(dt) {
  const now = performance.now();
  if (farmStamina < 100) { farmStamina = Math.min(100, farmStamina + dt * 1.2); updateStaminaHUD(); }

  for (const n of AI_NPCS) {
    if (now < n.pauseAt) { n.moving = false; continue; }
    const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
    if (dist < 10) { n.moving = false; n.pauseAt = now + 1800 + Math.random() * 2400; const ang = Math.random() * Math.PI * 2, rad = 90 + Math.random() * 120; n.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeX + Math.cos(ang) * rad)); n.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeY + Math.sin(ang) * rad)); continue; }
    const step = Math.min(dist, 56 * dt), nx = n.x + (dx / dist) * step, ny = n.y + (dy / dist) * step;
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) { n.x = nx; n.y = ny; n.angle = Math.atan2(dy, dx); n.moving = true; n.walkPhase += dt * 9; } else { n.tx = n.homeX; n.ty = n.homeY; }
  }

  for (const a of FARM_ANIMALS) {
    a.bob += dt * 4.5;
    if (now < a.pauseAt) continue;
    const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
    if (dist < 8) { a.pauseAt = now + 2200 + Math.random() * 3200; const ang = Math.random() * Math.PI * 2, rad = 60 + Math.random() * 110; a.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hx + Math.cos(ang) * rad)); a.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hy + Math.sin(ang) * rad)); continue; }
    const step = Math.min(dist, 34 * dt), nx = a.x + (dx / dist) * step, ny = a.y + (dy / dist) * step;
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE)) && !isFarmPlotTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) { a.x = nx; a.y = ny; } else { a.tx = a.hx; a.ty = a.hy; }
  }

  for (const [cid, rp] of Object.entries(window.farmRemotePlayers)) {
    if (!rp || now - (rp.lastSeen || now) > 8000) { delete window.farmRemotePlayers[cid]; if (tRemoteRigs[cid]) { tScene.remove(tRemoteRigs[cid].root); delete tRemoteRigs[cid]; } continue; }
    const a = Math.min(1, dt * 14); rp.x += ((rp.tx ?? rp.x) - rp.x) * a; rp.y += ((rp.ty ?? rp.y) - rp.y) * a;
  }

  // Camera-basis movement (up = away from camera, right = screen right)
  if (farmJoystick.active && (farmJoystick.dx || farmJoystick.dy)) {
    const rawX = farmJoystick.dx / farmJoystick.radius;
    const rawY = farmJoystick.dy / farmJoystick.radius;
    const mag = Math.min(1, Math.hypot(rawX, rawY));
    if (mag > 0.08) {
      const inputX = rawX / Math.max(1, Math.hypot(rawX, rawY));
      const inputY = -rawY / Math.max(1, Math.hypot(rawX, rawY)); // invert screen Y so up = +forward
      const fwdX = -Math.sin(camOrbit.yaw), fwdZ = -Math.cos(camOrbit.yaw);
      const rightX = Math.cos(camOrbit.yaw), rightZ = -Math.sin(camOrbit.yaw);
      const moveX = fwdX * inputY + rightX * inputX;
      const moveZ = fwdZ * inputY + rightZ * inputX;
      const moveAng = Math.atan2(moveZ, moveX);
      farmPlayer.angle = moveAng;
      farmPlayer.moving = true;
      farmPlayer.walkPhase += dt * 11 * mag;
      const speed = 195 * mag;
      const nx = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.x + Math.cos(moveAng) * speed * dt));
      const ny = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.y + Math.sin(moveAng) * speed * dt));
      if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(farmPlayer.y / FARM_TILE))) farmPlayer.x = nx;
      if (!isSolidVillageTile(Math.floor(farmPlayer.x / FARM_TILE), Math.floor(ny / FARM_TILE))) farmPlayer.y = ny;
    } else farmPlayer.moving = false;
  } else farmPlayer.moving = false;

  const shop = getNearbyShop(), npc = getNearbyNpc(), animal = getNearbyAnimal();
  const ptx = Math.floor(farmPlayer.x / FARM_TILE), pty = Math.floor(farmPlayer.y / FARM_TILE);
  if (shop) farmZoneEl.textContent = `${shop.icon} ${shop.name} (Tap)`;
  else if (npc) farmZoneEl.textContent = `💬 ${npc.name} (Tap)`;
  else if (animal) farmZoneEl.textContent = `${animal.icon} ${animal.kind} (Tap)`;
  else farmZoneEl.textContent = isBridgeTile(ptx, pty) ? '🌉 Bridge' : (isFarmPlotTile(ptx, pty) ? '🌾 Farm' : '🏘️ 3D Village');
}

function drawHudOverlay(vw, vh) {
  if (!tHudCtx) return;
  const dpr = window.devicePixelRatio || 1;
  if (tHudCanvas.width !== vw * dpr || tHudCanvas.height !== vh * dpr) { tHudCanvas.width = vw * dpr; tHudCanvas.height = vh * dpr; }
  tHudCtx.setTransform(dpr, 0, 0, dpr, 0, 0); tHudCtx.clearRect(0, 0, vw, vh);

  const mapSize = Math.min(132, Math.max(96, Math.round(vw * 0.25))), mx = vw - mapSize - 12, my = 12, scale = mapSize / FARM_SIZE;
  tHudCtx.fillStyle = 'rgba(15, 28, 18, 0.88)'; tHudCtx.strokeStyle = '#d4a373'; tHudCtx.lineWidth = 2.5;
  tHudCtx.beginPath(); tHudCtx.roundRect(mx, my, mapSize, mapSize, 10); tHudCtx.fill(); tHudCtx.stroke();
  tHudCtx.save(); tHudCtx.beginPath(); tHudCtx.roundRect(mx, my, mapSize, mapSize, 10); tHudCtx.clip();
  tHudCtx.fillStyle = '#48813a'; tHudCtx.fillRect(mx, my, mapSize, mapSize);
  tHudCtx.fillStyle = '#0ea5e9'; tHudCtx.fillRect(mx + RIVER_MIN_TX * FARM_TILE * scale, my, (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE * scale, mapSize);
  tHudCtx.fillStyle = '#b47d46'; tHudCtx.fillRect(mx + RIVER_MIN_TX * FARM_TILE * scale, my + BRIDGE_MIN_TY * FARM_TILE * scale, (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE * scale, (BRIDGE_MAX_TY - BRIDGE_MIN_TY + 1) * FARM_TILE * scale);
  tHudCtx.fillStyle = '#735133'; tHudCtx.fillRect(mx + PLOT_MIN_X * FARM_TILE * scale, my + PLOT_MIN_Y * FARM_TILE * scale, (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE * scale, (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE * scale);
  for (const s of VILLAGE_SHOPS) { tHudCtx.fillStyle = '#' + s.roof.toString(16).padStart(6, '0'); tHudCtx.fillRect(mx + s.tx * FARM_TILE * scale, my + s.ty * FARM_TILE * scale, s.w * FARM_TILE * scale, s.h * FARM_TILE * scale); }
  tHudCtx.fillStyle = '#fef08a'; for (const a of FARM_ANIMALS) { tHudCtx.beginPath(); tHudCtx.arc(mx + a.x * scale, my + a.y * scale, 1.8, 0, Math.PI * 2); tHudCtx.fill(); }
  tHudCtx.fillStyle = '#38bdf8'; for (const n of AI_NPCS) { tHudCtx.beginPath(); tHudCtx.arc(mx + n.x * scale, my + n.y * scale, 2.3, 0, Math.PI * 2); tHudCtx.fill(); }
  tHudCtx.fillStyle = '#f472b6'; for (const rp of Object.values(window.farmRemotePlayers)) { tHudCtx.beginPath(); tHudCtx.arc(mx + rp.x * scale, my + rp.y * scale, 3.2, 0, Math.PI * 2); tHudCtx.fill(); }
  tHudCtx.fillStyle = '#fde047'; tHudCtx.beginPath(); tHudCtx.arc(mx + farmPlayer.x * scale, my + farmPlayer.y * scale, 4, 0, Math.PI * 2); tHudCtx.fill();
  tHudCtx.restore();

  if (farmJoystick.active) {
    tHudCtx.strokeStyle = 'rgba(255,255,255,0.42)'; tHudCtx.lineWidth = 2;
    tHudCtx.beginPath(); tHudCtx.arc(farmJoystick.originX, farmJoystick.originY, farmJoystick.radius, 0, Math.PI * 2); tHudCtx.stroke();
    tHudCtx.fillStyle = 'rgba(22, 163, 74, 0.88)';
    tHudCtx.beginPath(); tHudCtx.arc(farmJoystick.knobX, farmJoystick.knobY, 21, 0, Math.PI * 2); tHudCtx.fill();
  }
}

window.renderFarm = () => {
  if (!tRenderer || !tScene || !tCamera) return;
  const vw = window.innerWidth, vh = window.innerHeight, nowMs = Date.now(), timeSec = nowMs * 0.001;
  const cycle = (nowMs % 120000) / 120000, nightAmt = Math.max(0, Math.sin((cycle - 0.5) * Math.PI * 2));
  const skyColor = nightAmt > 0.35 ? 0x0f172a : 0x7cc6fe;
  tScene.background.setHex(skyColor); tScene.fog.color.setHex(skyColor);
  tAmbient.intensity = 0.92 - nightAmt * 0.55; tSun.intensity = 0.98 - nightAmt * 0.7;

  const p3 = to3D(farmPlayer.x, farmPlayer.y);
  tPlayerRig.root.position.set(p3.wx, 0, p3.wz);
  tPlayerRig.root.rotation.y = -farmPlayer.angle + Math.PI / 2;
  animateRig(tPlayerRig, farmPlayer, timeSec);

  // Update target tile highlight box
  if (tTargetBox) {
    const target = getTargetFarmTile();
    if (target) {
      const tc = to3D((target.tx + 0.5) * FARM_TILE, (target.ty + 0.5) * FARM_TILE);
      tTargetBox.visible = true;
      tTargetBox.position.set(tc.wx, 3.8, tc.wz);
      const inPlot = isFarmPlotTile(target.tx, target.ty);
      tTargetBox.material.color.setHex(inPlot ? 0x4ade80 : 0xfacc15);
    } else tTargetBox.visible = false;
  }

  for (const n of AI_NPCS) {
    const n3 = to3D(n.x, n.y), rig = tNpcRigs[n.id];
    rig.root.position.set(n3.wx, 0, n3.wz); rig.root.rotation.y = -n.angle + Math.PI / 2;
    animateRig(rig, n, timeSec);
  }
  FARM_ANIMALS.forEach((a, i) => {
    const a3 = to3D(a.x, a.y), m = tAnimalMeshes[i];
    m.position.set(a3.wx, Math.abs(Math.sin(a.bob)) * 3.5, a3.wz);
    m.rotation.y = -Math.atan2(a.ty - a.y, a.tx - a.x);
  });

  for (const [cid, rp] of Object.entries(window.farmRemotePlayers)) {
    if (!tRemoteRigs[cid]) { const rig = makeAvatarRig(0xf472b6, !!rp.wearingDress); tRemoteRigs[cid] = rig; tScene.add(rig.root); }
    const r3 = to3D(rp.x, rp.y); tRemoteRigs[cid].root.position.set(r3.wx, 0, r3.wz);
    animateRig(tRemoteRigs[cid], rp, timeSec);
  }

  sync3DFarmTiles(nowMs);

  const horiz = Math.cos(camOrbit.pitch) * camOrbit.dist;
  const cx = p3.wx + Math.sin(camOrbit.yaw) * horiz;
  const cz = p3.wz + Math.cos(camOrbit.yaw) * horiz;
  const cy = Math.max(48, Math.sin(camOrbit.pitch) * camOrbit.dist);
  tCamera.position.set(cx, cy, cz);
  tCamera.lookAt(p3.wx, 28, p3.wz);

  tRenderer.setSize(vw, vh, false);
  tCamera.aspect = vw / vh; tCamera.updateProjectionMatrix();
  tRenderer.render(tScene, tCamera);
  drawHudOverlay(vw, vh);
};

function farmLoop(now) { if (!window.farmActive) return; const dt = Math.min(0.05, Math.max(0.001, (now - farmLastTime) / 1000)); farmLastTime = now; stepFarm(dt); window.renderFarm(); if (now - farmLastSync > 90) { farmLastSync = now; window.syncFarmPlayer?.(farmPlayer, farmTool); } farmRAF = requestAnimationFrame(farmLoop); }

function updateFarmJoystick(sx, sy) {
  const dx = sx - farmJoystick.originX, dy = sy - farmJoystick.originY, dist = Math.hypot(dx, dy);
  farmJoystick.dx = dx; farmJoystick.dy = dy;
  if (dist > 4) { const c = Math.min(dist, farmJoystick.radius); farmJoystick.knobX = farmJoystick.originX + (dx / dist) * c; farmJoystick.knobY = farmJoystick.originY + (dy / dist) * c; }
}

window.farmPointerDown = e => {
  canvas.setPointerCapture(e.pointerId);
  if (e.clientX < window.innerWidth * 0.5 && !farmJoystick.active) {
    farmJoystick = { active: true, pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, knobX: e.clientX, knobY: e.clientY, radius: 54, dx: 0, dy: 0 };
  } else if (!camOrbit.active) {
    camOrbit = { ...camOrbit, active: true, pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
  }
};
window.farmPointerMove = e => {
  if (farmJoystick.active && farmJoystick.pointerId === e.pointerId) updateFarmJoystick(e.clientX, e.clientY);
  if (camOrbit.active && camOrbit.pointerId === e.pointerId) {
    const dx = e.clientX - camOrbit.lastX, dy = e.clientY - camOrbit.lastY;
    camOrbit.lastX = e.clientX; camOrbit.lastY = e.clientY;
    camOrbit.yaw -= dx * 0.0085;
    camOrbit.pitch = Math.max(0.24, Math.min(1.22, camOrbit.pitch + dy * 0.007));
  }
};
window.farmPointerUp = e => {
  if (farmJoystick.pointerId === e.pointerId) { farmJoystick.active = false; farmJoystick.dx = farmJoystick.dy = 0; }
  if (camOrbit.pointerId === e.pointerId) camOrbit.active = false;
};
