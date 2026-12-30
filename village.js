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
  { tx: 2, ty: 2, w: 3, h: 2, roof: 0xb91c1c },
  { tx: 8, ty: 2, w: 3, h: 2, roof: 0x0f766e },
  { tx: 20, ty: 2, w: 3, h: 2, roof: 0x1d4ed8 },
  { tx: 2, ty: 11, w: 3, h: 2, roof: 0x7c2d12 },
  { tx: 2, ty: 22, w: 3, h: 2, roof: 0x047857 },
  { tx: 10, ty: 22, w: 3, h: 2, roof: 0x6d28d9 },
  { tx: 20, ty: 22, w: 3, h: 2, roof: 0x9a3412 },
  { tx: 31, ty: 6, w: 3, h: 2, roof: 0xbe123c },
  { tx: 31, ty: 26, w: 3, h: 2, roof: 0x0369a1 }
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
let farmTool = 'hoe', farmGold = 10, farmStamina = 100, lastMarketTipAt = 0;
let giftBag = {}, foodBag = {}, receivedGifts = [], sentGifts = {}, shopTab = 'gifts';
let farmPlayer = { x: 11.5 * FARM_TILE, y: 14 * FARM_TILE, angle: -Math.PI / 2, paletteIdx: 0, walkPhase: 0, moving: false };
let farmJoystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 52, dx: 0, dy: 0 };

const AI_NPCS = [
  { id: 'aarav', name: 'Aarav', x: 12 * FARM_TILE, y: 7 * FARM_TILE, homeX: 12 * FARM_TILE, homeY: 7 * FARM_TILE, tx: 14 * FARM_TILE, ty: 7 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 2, lines: ['Full 3D village looks awesome!', 'Cross the wooden bridge east.', 'Cows graze near the south meadow.'] },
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
let threeLoaded = false, threeLoading = false;
let tRenderer = null, tScene = null, tCamera = null, tSun = null, tAmbient = null;
let tPlayerMesh = null, tRemoteMeshes = {}, tNpcMeshes = {}, tAnimalMeshes = [], tTileMeshes = {};
let tCanvasEl = null, tHudCanvas = null, tHudCtx = null;
const WORLD_OFFSET = FARM_SIZE / 2;

function to3D(x, y) { return { wx: x - WORLD_OFFSET, wz: y - WORLD_OFFSET }; }

function loadThreeJS() {
  if (window.THREE) { threeLoaded = true; return Promise.resolve(); }
  if (threeLoading) return threeLoading;
  threeLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = () => { threeLoaded = true; resolve(); };
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return threeLoading;
}

function makeAvatar3D(colorHex, wearingDress = false) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: wearingDress ? 0xec4899 : colorHex, roughness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.7 });
  const hatMat = new THREE.MeshStandardMaterial({ color: wearingDress ? 0xfbcfe8 : 0xeab308, roughness: 0.5 });

  const legs = new THREE.Mesh(new THREE.BoxGeometry(14, 16, 10), new THREE.MeshStandardMaterial({ color: 0x1e3a8a }));
  legs.position.y = 8; legs.castShadow = true; g.add(legs);

  const torso = new THREE.Mesh(wearingDress ? new THREE.ConeGeometry(16, 28, 12) : new THREE.BoxGeometry(20, 22, 14), bodyMat);
  torso.position.y = wearingDress ? 18 : 25; torso.castShadow = true; g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(10, 14, 14), skinMat);
  head.position.y = 44; head.castShadow = true; g.add(head);

  const hat = new THREE.Mesh(new THREE.CylinderGeometry(14, 16, 5, 14), hatMat);
  hat.position.y = 53; g.add(hat);
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(8, 9, 8, 12), hatMat);
  hatTop.position.y = 58; g.add(hatTop);

  return g;
}

function makeAnimal3D(a) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: a.color, roughness: 0.8 });
  const s = a.kind === 'chicken' ? 0.55 : (a.kind === 'sheep' ? 0.85 : 1.1);
  const body = new THREE.Mesh(new THREE.BoxGeometry(22 * s, 14 * s, 14 * s), mat);
  body.position.y = 12 * s; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(10 * s, 10 * s, 10 * s), mat);
  head.position.set(13 * s, 18 * s, 0); g.add(head);
  return g;
}

function makeBuilding3D(b, isShop) {
  const g = new THREE.Group();
  const bw = b.w * FARM_TILE, bd = b.h * FARM_TILE, bh = isShop ? 68 : 54;
  const cx = (b.tx + b.w / 2) * FARM_TILE - WORLD_OFFSET;
  const cz = (b.ty + b.h / 2) * FARM_TILE - WORLD_OFFSET;

  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(bw - 6, bh, bd - 6),
    new THREE.MeshStandardMaterial({ color: isShop ? 0xf5e6c8 : 0xe2e8f0, roughness: 0.8 })
  );
  walls.position.set(cx, bh / 2, cz); walls.castShadow = true; walls.receiveShadow = true; g.add(walls);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(bw, bd) * 0.72, 34, 4),
    new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.6 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.set(cx, bh + 17, cz); roof.castShadow = true; g.add(roof);

  // Door
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(26, 36, 4),
    new THREE.MeshStandardMaterial({ color: 0x5c3422 })
  );
  door.position.set(cx, 18, cz + (bd - 6) / 2 + 1); g.add(door);

  if (isShop) {
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(bw - 2, 6, 22),
      new THREE.MeshStandardMaterial({ color: b.roof })
    );
    awning.position.set(cx, 44, cz + (bd - 6) / 2 + 10); g.add(awning);
  }
  return g;
}

function build3DScene() {
  if (tRenderer) return;
  tCanvasEl = document.createElement('canvas');
  tCanvasEl.id = 'village3dCanvas';
  tCanvasEl.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1;pointer-events:none;display:block;';
  document.body.appendChild(tCanvasEl);

  tHudCanvas = document.createElement('canvas');
  tHudCanvas.id = 'villageHudOverlay';
  tHudCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2;pointer-events:none;display:block;';
  document.body.appendChild(tHudCanvas);
  tHudCtx = tHudCanvas.getContext('2d');

  tRenderer = new THREE.WebGLRenderer({ canvas: tCanvasEl, antialias: true });
  tRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  tRenderer.setSize(window.innerWidth, window.innerHeight);
  tRenderer.shadowMap.enabled = true;

  tScene = new THREE.Scene();
  tScene.background = new THREE.Color(0x87ceeb);
  tScene.fog = new THREE.Fog(0x87ceeb, 700, 1900);

  tCamera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 1, 3000);

  tAmbient = new THREE.HemisphereLight(0xffffff, 0x3b6e35, 0.85);
  tScene.add(tAmbient);
  tSun = new THREE.DirectionalLight(0xfff4d6, 0.9);
  tSun.position.set(450, 700, 350);
  tSun.castShadow = true;
  tScene.add(tSun);

  // Base Grass Ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(FARM_SIZE + 800, FARM_SIZE + 800),
    new THREE.MeshStandardMaterial({ color: 0x48813a, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; tScene.add(ground);

  // Paths
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xc9a473, roughness: 0.95 });
  const addPath = (x1, y1, x2, y2) => {
    const w = (x2 - x1 + 1) * FARM_TILE, d = (y2 - y1 + 1) * FARM_TILE;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2, d), pathMat);
    m.position.set(((x1 + x2 + 1) / 2) * FARM_TILE - WORLD_OFFSET, 1, ((y1 + y2 + 1) / 2) * FARM_TILE - WORLD_OFFSET);
    m.receiveShadow = true; tScene.add(m);
  };
  addPath(4, 6, 32, 6); addPath(4, 14, 32, 14); addPath(4, 21, 32, 21); addPath(11, 6, 12, 21);

  // River & Wooden Bridge
  const rw = (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE;
  const river = new THREE.Mesh(new THREE.BoxGeometry(rw, 4, FARM_SIZE), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.2 }));
  river.position.set(((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET, 1.5, 0);
  tScene.add(river);
  const bd = (BRIDGE_MAX_TY - BRIDGE_MIN_TY + 1) * FARM_TILE;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(rw + 14, 8, bd), new THREE.MeshStandardMaterial({ color: 0x9a6133, roughness: 0.85 }));
  bridge.position.set(((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET, 6, ((BRIDGE_MIN_TY + BRIDGE_MAX_TY + 1) / 2) * FARM_TILE - WORLD_OFFSET);
  tScene.add(bridge);

  // Pond
  const pond = new THREE.Mesh(
    new THREE.BoxGeometry(POND_RECT.w * FARM_TILE, 4, POND_RECT.h * FARM_TILE),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2 })
  );
  pond.position.set((POND_RECT.tx + POND_RECT.w / 2) * FARM_TILE - WORLD_OFFSET, 1.5, (POND_RECT.ty + POND_RECT.h / 2) * FARM_TILE - WORLD_OFFSET);
  tScene.add(pond);

  // Farm Plot Base + 3D Wood Plank Fence
  const fx = PLOT_MIN_X * FARM_TILE - WORLD_OFFSET, fz = PLOT_MIN_Y * FARM_TILE - WORLD_OFFSET;
  const fw = (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE, fd = (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE;
  const farmBase = new THREE.Mesh(new THREE.BoxGeometry(fw, 2, fd), new THREE.MeshStandardMaterial({ color: 0x5c9c49, roughness: 1 }));
  farmBase.position.set(fx + fw / 2, 1, fz + fd / 2); farmBase.receiveShadow = true; tScene.add(farmBase);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9a6133, roughness: 0.8 });
  const addFenceSeg = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(z2 - z1, x2 - x1);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 6, 5), woodMat);
    rail.position.set((x1 + x2) / 2, 14, (z1 + z2) / 2); rail.rotation.y = -ang; rail.castShadow = true; tScene.add(rail);
  };
  const gx1 = fx + fw / 2 - FARM_TILE, gx2 = fx + fw / 2 + FARM_TILE;
  addFenceSeg(fx, fz, gx1, fz); addFenceSeg(gx2, fz, fx + fw, fz);
  addFenceSeg(fx, fz + fd, gx1, fz + fd); addFenceSeg(gx2, fz + fd, fx + fw, fz + fd);
  addFenceSeg(fx, fz, fx, fz + fd); addFenceSeg(fx + fw, fz, fx + fw, fz + fd);

  for (let px = fx; px <= fx + fw; px += FARM_TILE) {
    if (px <= gx1 || px >= gx2) {
      for (const pz of [fz, fz + fd]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(9, 26, 9), woodMat);
        post.position.set(px, 13, pz); post.castShadow = true; tScene.add(post);
      }
    }
  }
  for (let pz = fz + FARM_TILE; pz < fz + fd; pz += FARM_TILE) {
    for (const px of [fx, fx + fw]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(9, 26, 9), woodMat);
      post.position.set(px, 13, pz); post.castShadow = true; tScene.add(post);
    }
  }

  // Buildings & Shops
  for (const h of VILLAGE_HOUSES) tScene.add(makeBuilding3D(h, false));
  for (const s of VILLAGE_SHOPS) tScene.add(makeBuilding3D(s, true));

  // Trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
  for (const [ttx, tty] of VILLAGE_TREES) {
    const cx = (ttx + 0.5) * FARM_TILE - WORLD_OFFSET, cz = (tty + 0.5) * FARM_TILE - WORLD_OFFSET;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(6, 8, 42, 7), trunkMat);
    tr.position.set(cx, 21, cz); tr.castShadow = true; tScene.add(tr);
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(26), leafMat);
    lf.position.set(cx, 54, cz); lf.castShadow = true; tScene.add(lf);
  }

  // Player, NPCs & Animals
  tPlayerMesh = makeAvatar3D(OUTFIT_COLORS[farmPlayer.paletteIdx % OUTFIT_COLORS.length], window.farmWearingDress);
  tScene.add(tPlayerMesh);

  for (const n of AI_NPCS) {
    const m = makeAvatar3D(OUTFIT_COLORS[n.paletteIdx % OUTFIT_COLORS.length], false);
    tNpcMeshes[n.id] = m; tScene.add(m);
  }
  tAnimalMeshes = FARM_ANIMALS.map(a => { const m = makeAnimal3D(a); tScene.add(m); return m; });
}

function sync3DFarmTiles(nowMs) {
  if (!tScene) return;
  for (const [key, tile] of Object.entries(window.farmTiles)) {
    const [tx, ty] = key.split('_').map(Number);
    const cx = (tx + 0.5) * FARM_TILE - WORLD_OFFSET, cz = (ty + 0.5) * FARM_TILE - WORLD_OFFSET;
    if (!tTileMeshes[key]) {
      const soil = new THREE.Mesh(new THREE.BoxGeometry(FARM_TILE - 6, 4, FARM_TILE - 6), new THREE.MeshStandardMaterial({ color: 0x9c6b3b }));
      soil.position.set(cx, 2, cz); soil.receiveShadow = true;
      const g = new THREE.Group(); g.add(soil); tTileMeshes[key] = { group: g, soil, extra: null }; tScene.add(g);
    }
    const entry = tTileMeshes[key];
    entry.soil.visible = !!tile.tilled;
    entry.soil.material.color.setHex(tile.watered ? 0x5c3a21 : 0x9c6b3b);

    if (entry.extra) { entry.group.remove(entry.extra); entry.extra = null; }
    if (tile.lantern) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      lamp.position.set(cx, 20, cz); entry.extra = lamp; entry.group.add(lamp);
    } else if (tile.crop) {
      const def = CROPS[tile.crop];
      const prog = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0.1;
      const h = 8 + prog * 22;
      const crop = new THREE.Mesh(new THREE.CylinderGeometry(prog >= 1 ? 12 : 4, 6, h, 8), new THREE.MeshStandardMaterial({ color: prog >= 1 ? def.color : 0x22c55e }));
      crop.position.set(cx, 4 + h / 2, cz); entry.extra = crop; entry.group.add(crop);
    }
  }
}

window.setFarmGoldRemote = g => { farmGold = g; farmGoldEl.textContent = String(g); if (shopOverlay.classList.contains('open')) renderShopModal(); };
function updateStaminaHUD() { const pct = Math.max(0, Math.min(100, Math.round(farmStamina))); staminaFillEl.style.width = `${pct}%`; staminaFillEl.style.background = pct > 45 ? '#22c55e' : (pct > 20 ? '#f59e0b' : '#ef4444'); staminaTextEl.textContent = String(pct); if (shopStaminaEl) shopStaminaEl.textContent = String(pct); }
function consumeStamina(cost) { if (farmStamina < cost) { window.canvasState.showToast('Low stamina! Buy food at Food Shop', 1500); return false; } farmStamina = Math.max(0, farmStamina - cost); updateStaminaHUD(); return true; }
function saveFarmLocal() { try { localStorage.setItem('canvas_farm_local_v6', JSON.stringify({ gold: farmGold, stamina: farmStamina, tiles: window.farmTiles, bag: giftBag, foodBag, wearingDress: window.farmWearingDress })); } catch (e) {} }
function loadFarmLocal() { try { const raw = localStorage.getItem('canvas_farm_local_v6'); if (!raw) return; const d = JSON.parse(raw); if (Number.isFinite(d.gold)) farmGold = d.gold; if (Number.isFinite(d.stamina)) farmStamina = d.stamina; if (d.tiles) window.farmTiles = d.tiles; if (d.bag) giftBag = d.bag; if (d.foodBag) foodBag = d.foodBag; window.farmWearingDress = !!d.wearingDress; } catch (e) {} }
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
        wBtn.onclick = () => { window.farmWearingDress = !window.farmWearingDress; if (tPlayerMesh && tScene) { tScene.remove(tPlayerMesh); tPlayerMesh = makeAvatar3D(OUTFIT_COLORS[farmPlayer.paletteIdx % OUTFIT_COLORS.length], window.farmWearingDress); tScene.add(tPlayerMesh); } if (!window.canvasState.roomActive) saveFarmLocal(); window.syncFarmPlayer?.(farmPlayer, farmTool); renderShopModal(); };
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
  window.farmActive = false; farmJoystick.active = false; window.farmRemotePlayers = {};
  document.body.classList.remove('farm-active'); shopOverlay.classList.remove('open');
  if (btnOpenShopEl) btnOpenShopEl.style.display = prevShopBtnDisplay;
  if (tCanvasEl) tCanvasEl.style.display = 'none';
  if (tHudCanvas) tHudCanvas.style.display = 'none';
  if (farmRAF) cancelAnimationFrame(farmRAF); farmRAF = null;
  window.removeFarmPlayer?.(); window.canvasState.scheduleRender();
};

function getTargetFarmTile() { const tx = Math.floor((farmPlayer.x + Math.cos(farmPlayer.angle) * 32) / FARM_TILE), ty = Math.floor((farmPlayer.y + Math.sin(farmPlayer.angle) * 32) / FARM_TILE); return (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) ? null : { tx, ty, key: `${tx}_${ty}` }; }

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
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) { n.x = nx; n.y = ny; n.angle = Math.atan2(dy, dx); n.moving = true; } else { n.tx = n.homeX; n.ty = n.homeY; }
  }
  for (const a of FARM_ANIMALS) {
    a.bob += dt * 4;
    if (now < a.pauseAt) continue;
    const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
    if (dist < 8) { a.pauseAt = now + 2200 + Math.random() * 3200; const ang = Math.random() * Math.PI * 2, rad = 60 + Math.random() * 110; a.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hx + Math.cos(ang) * rad)); a.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hy + Math.sin(ang) * rad)); continue; }
    const step = Math.min(dist, 34 * dt), nx = a.x + (dx / dist) * step, ny = a.y + (dy / dist) * step;
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE)) && !isFarmPlotTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) { a.x = nx; a.y = ny; } else { a.tx = a.hx; a.ty = a.hy; }
  }
  for (const [cid, rp] of Object.entries(window.farmRemotePlayers)) {
    if (!rp || now - (rp.lastSeen || now) > 8000) { delete window.farmRemotePlayers[cid]; if (tRemoteMeshes[cid]) { tScene.remove(tRemoteMeshes[cid]); delete tRemoteMeshes[cid]; } continue; }
    const a = Math.min(1, dt * 14); rp.x += ((rp.tx ?? rp.x) - rp.x) * a; rp.y += ((rp.ty ?? rp.y) - rp.y) * a;
  }
  if (farmJoystick.active && (farmJoystick.dx || farmJoystick.dy)) {
    const mag = Math.min(1, Math.hypot(farmJoystick.dx, farmJoystick.dy) / farmJoystick.radius), ang = Math.atan2(farmJoystick.dy, farmJoystick.dx);
    farmPlayer.angle = ang; farmPlayer.moving = mag > 0.12;
    const speed = 190 * mag, nx = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.x + Math.cos(ang) * speed * dt)), ny = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.y + Math.sin(ang) * speed * dt));
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(farmPlayer.y / FARM_TILE))) farmPlayer.x = nx;
    if (!isSolidVillageTile(Math.floor(farmPlayer.x / FARM_TILE), Math.floor(ny / FARM_TILE))) farmPlayer.y = ny;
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

  // Corner mini-map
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
    tHudCtx.strokeStyle = 'rgba(255,255,255,0.4)'; tHudCtx.beginPath(); tHudCtx.arc(farmJoystick.originX, farmJoystick.originY, farmJoystick.radius, 0, Math.PI * 2); tHudCtx.stroke();
    tHudCtx.fillStyle = 'rgba(22, 163, 74, 0.85)'; tHudCtx.beginPath(); tHudCtx.arc(farmJoystick.knobX, farmJoystick.knobY, 20, 0, Math.PI * 2); tHudCtx.fill();
  }
}

window.renderFarm = () => {
  if (!tRenderer || !tScene || !tCamera) return;
  const vw = window.innerWidth, vh = window.innerHeight, nowMs = Date.now();
  const cycle = (nowMs % 120000) / 120000, nightAmt = Math.max(0, Math.sin((cycle - 0.5) * Math.PI * 2));
  const skyColor = nightAmt > 0.35 ? 0x0f172a : 0x87ceeb;
  tScene.background.setHex(skyColor); tScene.fog.color.setHex(skyColor);
  tAmbient.intensity = 0.9 - nightAmt * 0.5; tSun.intensity = 0.95 - nightAmt * 0.65;

  const p3 = to3D(farmPlayer.x, farmPlayer.y);
  tPlayerMesh.position.set(p3.wx, 0, p3.wz); tPlayerMesh.rotation.y = -farmPlayer.angle + Math.PI / 2;

  for (const n of AI_NPCS) { const n3 = to3D(n.x, n.y); tNpcMeshes[n.id].position.set(n3.wx, 0, n3.wz); tNpcMeshes[n.id].rotation.y = -n.angle + Math.PI / 2; }
  FARM_ANIMALS.forEach((a, i) => { const a3 = to3D(a.x, a.y); tAnimalMeshes[i].position.set(a3.wx, Math.abs(Math.sin(a.bob)) * 3, a3.wz); });

  for (const [cid, rp] of Object.entries(window.farmRemotePlayers)) {
    if (!tRemoteMeshes[cid]) { tRemoteMeshes[cid] = makeAvatar3D(0xf472b6, !!rp.wearingDress); tScene.add(tRemoteMeshes[cid]); }
    const r3 = to3D(rp.x, rp.y); tRemoteMeshes[cid].position.set(r3.wx, 0, r3.wz);
  }

  sync3DFarmTiles(nowMs);

  // Smooth third-person angled 3D follow camera
  tCamera.position.set(p3.wx, 250, p3.wz + 290);
  tCamera.lookAt(p3.wx, 20, p3.wz);
  tRenderer.setSize(vw, vh, false);
  tCamera.aspect = vw / vh; tCamera.updateProjectionMatrix();
  tRenderer.render(tScene, tCamera);
  drawHudOverlay(vw, vh);
};

function farmLoop(now) { if (!window.farmActive) return; const dt = Math.min(0.05, Math.max(0.001, (now - farmLastTime) / 1000)); farmLastTime = now; stepFarm(dt); window.renderFarm(); if (now - farmLastSync > 90) { farmLastSync = now; window.syncFarmPlayer?.(farmPlayer, farmTool); } farmRAF = requestAnimationFrame(farmLoop); }
function updateFarmJoystick(sx, sy) { const dx = sx - farmJoystick.originX, dy = sy - farmJoystick.originY, dist = Math.hypot(dx, dy); farmJoystick.dx = dx; farmJoystick.dy = dy; if (dist > 4) { const c = Math.min(dist, farmJoystick.radius); farmJoystick.knobX = farmJoystick.originX + (dx / dist) * c; farmJoystick.knobY = farmJoystick.originY + (dy / dist) * c; } }
window.farmPointerDown = e => { canvas.setPointerCapture(e.pointerId); farmJoystick = { active: true, pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, knobX: e.clientX, knobY: e.clientY, radius: 52, dx: 0, dy: 0 }; };
window.farmPointerMove = e => { if (farmJoystick.active && farmJoystick.pointerId === e.pointerId) updateFarmJoystick(e.clientX, e.clientY); };
window.farmPointerUp = e => { if (farmJoystick.pointerId === e.pointerId) { farmJoystick.active = false; farmJoystick.dx = farmJoystick.dy = 0; } };
