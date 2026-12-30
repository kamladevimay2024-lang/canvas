const FARM_GRID = 36, FARM_TILE = 52, FARM_SIZE = FARM_GRID * FARM_TILE;
const PLOT_MIN_X = 6, PLOT_MAX_X = 17, PLOT_MIN_Y = 8, PLOT_MAX_Y = 19;
const WITHER_MS = 55000;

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
const SHOP_GEAR = {
  axe: { name: 'Wood Axe', price: 24, icon: '🪓', desc: 'Chop cuttable trees for logs' },
  sword: { name: 'Iron Sword', price: 36, icon: '⚔️', desc: 'Fight forest slimes & wolves' },
  watering_can_pro: { name: 'Rain Charm', price: 30, icon: '🚿', desc: 'Revives withered crops once' }
};
const FARM_TOOL_ICONS = {
  hoe: '⛏️', water: '💧', harvest: '🧺', axe: '🪓', sword: '⚔️', lantern: '🏮',
  rain_charm: '🚿', turnip: '🥬', strawberry: '🍓', sunflower: '🌻'
};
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
  { id: 'food', name: 'FOOD SHOP', icon: '🍞', tx: 20, ty: 14, w: 3, h: 2, roof: 0x1d6fa5, doorX: 21.5 },
  { id: 'gear', name: 'GEAR SHOP', icon: '🪓', tx: 30, ty: 19, w: 4, h: 2, roof: 0xd97706, doorX: 32 }
];
const MARKET_STALL = { tx: 15, ty: 4 };
const POND_RECT = { tx: 20, ty: 10, w: 3, h: 3 };
const RIVER_MIN_TX = 26, RIVER_MAX_TX = 27, BRIDGE_MIN_TY = 13, BRIDGE_MAX_TY = 15;

const TREE_SPOTS = [
  [1,1],[6,1],[12,1],[19,1],[24,1],[30,1],[34,1],
  [1,7],[24,7],[34,14],[1,18],[24,19],[1,28],[16,28],[24,31],[34,33],[6,34],[14,34],[22,34]
];
let villageTrees = TREE_SPOTS.map(([tx, ty], i) => ({
  id: `t_${i}`, tx, ty, hp: 3, maxHp: 3, cutAt: 0, respawnMs: 28000, shakeUntil: 0, mesh: null
}));

const FOREST_MOBS = [
  { id: 'm1', name: 'Slime', icon: '🟢', color: 0x22c55e, x: 31 * FARM_TILE, y: 12 * FARM_TILE, hx: 31 * FARM_TILE, hy: 12 * FARM_TILE, hp: 40, maxHp: 40, deadAt: 0, hitUntil: 0, bob: 0, mesh: null },
  { id: 'm2', name: 'Wolf', icon: '🐺', color: 0x64748b, x: 32 * FARM_TILE, y: 31 * FARM_TILE, hx: 32 * FARM_TILE, hy: 31 * FARM_TILE, hp: 60, maxHp: 60, deadAt: 0, hitUntil: 0, bob: 1.4, mesh: null },
  { id: 'm3', name: 'Slime', icon: '🟢', color: 0x10b981, x: 5 * FARM_TILE, y: 31 * FARM_TILE, hx: 5 * FARM_TILE, hy: 31 * FARM_TILE, hp: 40, maxHp: 40, deadAt: 0, hitUntil: 0, bob: 2.3, mesh: null }
];

window.farmActive = false;
window.farmRemotePlayers = {};
window.farmTiles = {};
window.farmWearingDress = false;

let farmRAF = null, farmLastTime = 0, farmLastSync = 0;
let farmCategory = 'tools', farmTool = 'hoe', farmGold = 15, farmStamina = 100, farmLogs = 0;
let ownedGear = { axe: false, sword: false, rainCharm: 0 };
let giftBag = {}, foodBag = {}, receivedGifts = [], sentGifts = {}, shopTab = 'gifts';
let farmPlayer = { x: 11.5 * FARM_TILE, y: 14 * FARM_TILE, angle: -Math.PI / 2, paletteIdx: 0, walkPhase: 0, moving: false };
let swordSwingUntil = 0;
let floatingTexts = [];

let farmJoystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 54, dx: 0, dy: 0 };
let camOrbit = { active: false, pointerId: null, lastX: 0, lastY: 0, yaw: 0.35, pitch: 0.68, dist: 310 };
let camCurrentPos = { x: 0, y: 200, z: 200 };

const AI_NPCS = [
  { id: 'aarav', name: 'Aarav', x: 12 * FARM_TILE, y: 7 * FARM_TILE, homeX: 12 * FARM_TILE, homeY: 7 * FARM_TILE, tx: 14 * FARM_TILE, ty: 7 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 2, lines: ['Dry crops wither! Keep watering.', 'Buy an Axe at Gear Shop to chop trees.', 'Use the 3 bottom categories: Tools, Crops, Gear.'] },
  { id: 'meera', name: 'Meera', x: 16 * FARM_TILE, y: 5 * FARM_TILE, homeX: 16 * FARM_TILE, homeY: 5 * FARM_TILE, tx: 13 * FARM_TILE, ty: 6 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 3, lines: ['Gift Shop has cakes & rings.', 'Logs sell great in Gear Shop!', 'Lanterns glow bright at night.'] },
  { id: 'kabir', name: 'Kabir', x: 21 * FARM_TILE, y: 17 * FARM_TILE, homeX: 21 * FARM_TILE, homeY: 17 * FARM_TILE, tx: 19 * FARM_TILE, ty: 17 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 1, lines: ['Food Shop door is right here!', 'Chai restores +60 stamina.', 'Watch out for wolves past the bridge.'] }
];

const FARM_ANIMALS = [
  { kind: 'cow', icon: '🐄', color: 0xf8fafc, x: 8 * FARM_TILE, y: 26 * FARM_TILE, hx: 8 * FARM_TILE, hy: 26 * FARM_TILE, tx: 11 * FARM_TILE, ty: 26 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 0, petAt: 0, sound: 'Moo!' },
  { kind: 'sheep', icon: '🐑', color: 0xfef3c7, x: 30 * FARM_TILE, y: 11 * FARM_TILE, hx: 30 * FARM_TILE, hy: 11 * FARM_TILE, tx: 32 * FARM_TILE, ty: 12 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 2.1, petAt: 0, sound: 'Baa!' },
  { kind: 'chicken', icon: '🐔', color: 0xfde047, x: 19 * FARM_TILE, y: 7 * FARM_TILE, hx: 19 * FARM_TILE, hy: 7 * FARM_TILE, tx: 22 * FARM_TILE, ty: 7 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 3.0, petAt: 0, sound: 'Cluck!' }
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

function showToastSafe(msg, ms = 1400) {
  if (window.canvasState?.showToast) window.canvasState.showToast(msg, ms);
}
function isRoomActiveSafe() {
  return !!window.canvasState?.roomActive;
}

function addFloatingText(wx, wy, wz, text, color = '#fde047') {
  floatingTexts.push({ wx, wy, wz, text, color, born: performance.now(), ttl: 1050 });
}

// Suppress any legacy/false lower toolbar rendered outside #villageCategoryDock
let hiddenLegacyEls = [];
function suppressLegacyLowerDock(enable) {
  if (!enable) {
    for (const { el, prev } of hiddenLegacyEls) {
      if (el && el.isConnected) el.style.display = prev;
    }
    hiddenLegacyEls = [];
    return;
  }
  const keepIds = new Set(['villageCategoryDock', 'farmActionBtn', 'farmZone', 'shopOverlay', 'btnOpenShop', 'btnOpenGifts']);
  const candidates = document.querySelectorAll('div, nav, section, aside');
  for (const el of candidates) {
    if (keepIds.has(el.id) || el.closest('#villageCategoryDock') || el.closest('#shopOverlay')) continue;
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    const rect = el.getBoundingClientRect();
    const nearBottom = rect.bottom >= window.innerHeight - 110 && rect.height <= 115 && rect.width >= 140;
    const looksLikeToolbar = /tool|dock|hotbar|bar|palette|slot|farm-bar|toolbar/i.test(
      `${el.id || ''} ${typeof el.className === 'string' ? el.className : ''}`
    );
    if (nearBottom && looksLikeToolbar && cs.display !== 'none') {
      hiddenLegacyEls.push({ el, prev: el.style.display });
      el.style.display = 'none';
    }
  }
}

// 2-tier lower UI: Row 1 = tactile tool/crop/gear slots, Row 2 = category tabs + quick hide toggle
let dockEl = null, dockSubEl = null, dockCatsRow = null, dockCollapsed = false;

function ensureCategoryDock() {
  if (dockEl) return;
  dockEl = document.createElement('div');
  dockEl.id = 'villageCategoryDock';
  dockEl.style.cssText = [
    'position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:40;',
    'display:none;flex-direction:column;align-items:center;gap:6px;pointer-events:auto;',
    'max-width:calc(100vw - 16px);user-select:none;-webkit-tap-highlight-color:transparent;'
  ].join('');

  dockSubEl = document.createElement('div');
  dockSubEl.style.cssText = [
    'display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:16px;',
    'background:linear-gradient(180deg,rgba(15,23,42,0.94),rgba(2,6,23,0.97));',
    'border:1px solid rgba(255,255,255,0.18);box-shadow:0 8px 24px rgba(0,0,0,0.5);',
    'backdrop-filter:blur(8px);overflow-x:auto;max-width:100%;scrollbar-width:none;'
  ].join('');

  dockCatsRow = document.createElement('div');
  dockCatsRow.style.cssText = [
    'display:flex;align-items:center;gap:5px;padding:4px 6px;border-radius:999px;',
    'background:rgba(2,6,23,0.95);border:1px solid rgba(250,204,21,0.42);',
    'box-shadow:0 4px 16px rgba(0,0,0,0.45);'
  ].join('');

  const defs = [
    ['tools', '🛠️ Tools'],
    ['crops', '🌱 Crops'],
    ['gear', '⚔️ Gear']
  ];
  for (const [id, label] of defs) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.cat = id;
    b.textContent = label;
    b.style.cssText = [
      'border:none;border-radius:999px;padding:5px 12px;font-weight:800;font-size:11.5px;',
      'letter-spacing:0.02em;cursor:pointer;background:transparent;color:#cbd5e1;transition:all 0.14s ease;white-space:nowrap;'
    ].join('');
    b.onclick = () => {
      dockCollapsed = false;
      farmCategory = id;
      if (id === 'gear') {
        if (ownedGear.axe) farmTool = 'axe';
        else if (ownedGear.sword) farmTool = 'sword';
        else if ((ownedGear.rainCharm || 0) > 0) farmTool = 'rain_charm';
      } else if (id === 'tools' && (farmTool === 'axe' || farmTool === 'sword' || farmTool === 'rain_charm' || CROPS[farmTool])) {
        farmTool = 'hoe';
      } else if (id === 'crops' && !CROPS[farmTool]) {
        farmTool = 'turnip';
      }
      if (farmActionBtn) farmActionBtn.textContent = FARM_TOOL_ICONS[farmTool] || '⛏️';
      renderCategoryDock();
    };
    dockCatsRow.appendChild(b);
  }

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.dataset.role = 'toggleDock';
  toggleBtn.title = 'Toggle slot bar';
  toggleBtn.style.cssText = [
    'border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:4px 9px;',
    'font-weight:800;font-size:11px;cursor:pointer;background:rgba(30,41,59,0.9);color:#f8fafc;'
  ].join('');
  toggleBtn.onclick = () => {
    dockCollapsed = !dockCollapsed;
    renderCategoryDock();
  };
  dockCatsRow.appendChild(toggleBtn);

  dockEl.appendChild(dockSubEl);
  dockEl.appendChild(dockCatsRow);
  document.body.appendChild(dockEl);
}

function makeDockSlot({ id, icon, label, sub = '', badge = '', active = false, disabled = false, accent = '#22c55e', onClick }) {
  const b = document.createElement('button');
  b.type = 'button';
  b.disabled = disabled;
  b.style.cssText = [
    'position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;',
    'min-width:58px;height:54px;padding:4px 7px;border-radius:12px;flex-shrink:0;',
    `border:1.5px solid ${active ? '#fde047' : 'rgba(255,255,255,0.12)'};`,
    `background:${active ? `linear-gradient(180deg,${accent},rgba(15,23,42,0.95))` : 'rgba(30,41,59,0.72)'};`,
    `color:#fff;cursor:${disabled ? 'not-allowed' : 'pointer'};opacity:${disabled ? '0.45' : '1'};`,
    `transform:${active ? 'translateY(-2px)' : 'none'};box-shadow:${active ? '0 4px 12px rgba(0,0,0,0.35)' : 'none'};`,
    'transition:transform 0.12s ease,border-color 0.12s ease,background 0.12s ease;'
  ].join('');

  const ic = document.createElement('span');
  ic.textContent = icon;
  ic.style.cssText = 'font-size:17px;line-height:1.1;';

  const lb = document.createElement('span');
  lb.textContent = label;
  lb.style.cssText = 'font-size:10px;font-weight:800;letter-spacing:0.01em;margin-top:2px;white-space:nowrap;';

  b.appendChild(ic);
  b.appendChild(lb);

  if (sub) {
    const sb = document.createElement('span');
    sb.textContent = sub;
    sb.style.cssText = 'font-size:9px;font-weight:700;color:#fde68a;line-height:1;margin-top:1px;';
    b.appendChild(sb);
  }
  if (badge) {
    const bd = document.createElement('span');
    bd.textContent = badge;
    bd.style.cssText = [
      'position:absolute;top:-5px;right:-4px;padding:1px 5px;border-radius:999px;',
      'font-size:9px;font-weight:900;background:#0f172a;color:#fde047;border:1px solid rgba(250,204,21,0.55);'
    ].join('');
    b.appendChild(bd);
  }

  b.onclick = () => {
    if (disabled) return;
    if (id) {
      farmTool = id;
      if (farmActionBtn) farmActionBtn.textContent = FARM_TOOL_ICONS[farmTool] || '⛏️';
    }
    onClick?.();
    renderCategoryDock();
  };
  return b;
}

function renderCategoryDock() {
  if (!dockEl || !dockSubEl || !dockCatsRow) return;

  dockCatsRow.querySelectorAll('button[data-cat]').forEach(b => {
    const on = b.dataset.cat === farmCategory;
    b.style.background = on ? '#eab308' : 'transparent';
    b.style.color = on ? '#0f172a' : '#cbd5e1';
  });

  const toggleBtn = dockCatsRow.querySelector('button[data-role="toggleDock"]');
  if (toggleBtn) toggleBtn.textContent = dockCollapsed ? '▲ Slots' : '▼ Hide';

  dockSubEl.style.display = dockCollapsed ? 'none' : 'flex';
  if (dockCollapsed) return;

  const frag = document.createDocumentFragment();

  if (farmCategory === 'tools') {
    frag.appendChild(makeDockSlot({ id: 'hoe', icon: '⛏️', label: 'Hoe', sub: 'Till / Clear', active: farmTool === 'hoe', accent: '#15803d' }));
    frag.appendChild(makeDockSlot({ id: 'water', icon: '💧', label: 'Water', sub: '3 stam', active: farmTool === 'water', accent: '#0284c7' }));
    frag.appendChild(makeDockSlot({ id: 'harvest', icon: '🧺', label: 'Harvest', sub: '5 stam', active: farmTool === 'harvest', accent: '#d97706' }));
    frag.appendChild(makeDockSlot({ id: 'lantern', icon: '🏮', label: 'Lamp', sub: '18g', active: farmTool === 'lantern', accent: '#ca8a04' }));
  } else if (farmCategory === 'crops') {
    frag.appendChild(makeDockSlot({ id: 'turnip', icon: '🥬', label: 'Turnip', sub: '5g→11g', active: farmTool === 'turnip', accent: '#16a34a' }));
    frag.appendChild(makeDockSlot({ id: 'strawberry', icon: '🍓', label: 'Berry', sub: '14g→29g', active: farmTool === 'strawberry', accent: '#e11d48' }));
    frag.appendChild(makeDockSlot({ id: 'sunflower', icon: '🌻', label: 'Flower', sub: '26g→54g', active: farmTool === 'sunflower', accent: '#ca8a04' }));
  } else {
    frag.appendChild(makeDockSlot({
      id: 'axe', icon: ownedGear.axe ? '🪓' : '🔒', label: 'Axe',
      sub: ownedGear.axe ? '5 stam' : 'Shop', active: farmTool === 'axe', disabled: !ownedGear.axe, accent: '#b45309'
    }));
    frag.appendChild(makeDockSlot({
      id: 'sword', icon: ownedGear.sword ? '⚔️' : '🔒', label: 'Sword',
      sub: ownedGear.sword ? '6 stam' : 'Shop', active: farmTool === 'sword', disabled: !ownedGear.sword, accent: '#dc2626'
    }));
    const charms = ownedGear.rainCharm || 0;
    frag.appendChild(makeDockSlot({
      id: 'rain_charm', icon: '🚿', label: 'Charm', sub: 'Revive',
      badge: charms > 0 ? `×${charms}` : '', active: farmTool === 'rain_charm', disabled: charms <= 0, accent: '#0369a1'
    }));
    frag.appendChild(makeDockSlot({
      id: null, icon: '🪵', label: 'Sell Logs', sub: `+${farmLogs * 8}g`,
      badge: farmLogs > 0 ? `${farmLogs}` : '', disabled: farmLogs <= 0, accent: '#92400e',
      onClick: () => {
        if (farmLogs <= 0) return;
        const earn = farmLogs * 8;
        farmLogs = 0; farmGold += earn;
        if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
        window.syncFarmGold?.(farmGold);
        const p3 = to3D(farmPlayer.x, farmPlayer.y);
        addFloatingText(p3.wx, 60, p3.wz, `+${earn}g`, '#fde047');
        showToastSafe(`Sold logs for +${earn}g!`, 1500);
        if (!isRoomActiveSafe()) saveFarmLocal();
      }
    }));
  }

  dockSubEl.replaceChildren(frag);
}

// Three.js state
let threeLoading = null;
let tRenderer = null, tScene = null, tCamera = null, tSun = null, tAmbient = null;
let tRiverCurve = null, tRiverRipples = [], tRiverSwimmers = [], tOceanMesh = null, tClouds = [], tWindowMats = [];
let tPlayerRig = null, tRemoteRigs = {}, tNpcRigs = {}, tAnimalRigs = [], tMobRigs = {};
let tTileMeshes = {}, tLanternLights = [], tSwordArc = null;
let tTargetBox = null, tCanvasEl = null, tHudCanvas = null, tHudCtx = null;
const WORLD_OFFSET = FARM_SIZE / 2;

function to3D(x, y) { return { wx: x - WORLD_OFFSET, wz: y - WORLD_OFFSET }; }

function makeContactShadow(radius = 16) {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 14),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.28, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.8;
  return m;
}

function getRiverCurve() {
  const baseX = ((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET;
  const pts = [
    new THREE.Vector3(baseX - 105, 2.6, -WORLD_OFFSET - 140),
    new THREE.Vector3(baseX + 48,  2.6, -WORLD_OFFSET * 0.55),
    new THREE.Vector3(baseX - 58,  2.6, -WORLD_OFFSET * 0.14),
    new THREE.Vector3(baseX + 6,   2.6, ((BRIDGE_MIN_TY + BRIDGE_MAX_TY + 1) / 2) * FARM_TILE - WORLD_OFFSET),
    new THREE.Vector3(baseX + 74,  2.6, WORLD_OFFSET * 0.34),
    new THREE.Vector3(baseX - 44,  2.6, WORLD_OFFSET * 0.72),
    new THREE.Vector3(baseX + 26,  2.6, WORLD_OFFSET + 180)
  ];
  return new THREE.CatmullRomCurve3(pts);
}

function buildRibbonGeometry(curve, segments, halfWidthFn, yLift) {
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const sideX = -tan.z, sideZ = tan.x;
    const w = halfWidthFn(t);
    positions.push(p.x - sideX * w, yLift, p.z - sideZ * w);
    positions.push(p.x + sideX * w, yLift, p.z + sideZ * w);
    uvs.push(0, t * 14, 1, t * 14);
    if (i < segments) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function buildCurvedRiverMesh(curve) {
  const group = new THREE.Group();
  const baseHalfW = ((RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE) * 0.88;

  const bankGeom = buildRibbonGeometry(curve, 96, t => baseHalfW * 1.24 * (0.92 + 0.16 * Math.sin(t * Math.PI * 3)), 1.6);
  group.add(new THREE.Mesh(bankGeom, new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.95, side: THREE.DoubleSide })));

  const waterGeom = buildRibbonGeometry(curve, 96, t => baseHalfW * (0.92 + 0.18 * Math.sin(t * Math.PI * 3)), 2.8);
  group.add(new THREE.Mesh(waterGeom, new THREE.MeshStandardMaterial({
    color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.25, roughness: 0.16, metalness: 0.12,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
  })));

  tRiverRipples = [];
  const rippleMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 20; i++) {
    const seg = new THREE.Mesh(new THREE.RingGeometry(7, 16, 12), rippleMat.clone());
    seg.rotation.x = -Math.PI / 2;
    const phase = i / 20, pt = curve.getPointAt(phase);
    seg.position.set(pt.x, 3.2, pt.z);
    group.add(seg);
    tRiverRipples.push({ mesh: seg, phase, speed: 0.035 + (i % 3) * 0.01 });
  }

  tRiverSwimmers = [];
  for (let i = 0; i < 6; i++) {
    const swimmer = new THREE.Group();
    const isDuck = i % 2 === 0;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 3.5, 15, 8), new THREE.MeshStandardMaterial({ color: isDuck ? 0xfef08a : 0xf97316, roughness: 0.35 }));
    body.rotation.x = Math.PI / 2;
    swimmer.add(body);
    if (isDuck) {
      const head = new THREE.Mesh(new THREE.SphereGeometry(4.4, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      head.position.set(0, 5, 5);
      swimmer.add(head);
    }
    group.add(swimmer);
    tRiverSwimmers.push({ mesh: swimmer, phase: i / 6, offset: ((i % 3) - 1) * 16, speed: 0.022 + (i % 2) * 0.012, bobPhase: i * 1.1 });
  }
  return group;
}

function buildPond() {
  const g = new THREE.Group();
  const px = (POND_RECT.tx + POND_RECT.w / 2) * FARM_TILE - WORLD_OFFSET;
  const pz = (POND_RECT.ty + POND_RECT.h / 2) * FARM_TILE - WORLD_OFFSET;
  const pw = POND_RECT.w * FARM_TILE, pd = POND_RECT.h * FARM_TILE;

  const rim = new THREE.Mesh(new THREE.BoxGeometry(pw + 12, 3, pd + 12), new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.95 }));
  rim.position.set(px, 1.2, pz); g.add(rim);

  const water = new THREE.Mesh(new THREE.BoxGeometry(pw - 4, 2.5, pd - 4), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.2, roughness: 0.15, metalness: 0.15 }));
  water.position.set(px, 2.2, pz); g.add(water);

  const padMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
  for (const [ox, oz, r] of [[-28, -22, 10], [24, 18, 12], [-10, 30, 8], [32, -26, 9]]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.2, 10), padMat);
    pad.position.set(px + ox, 3.8, pz + oz); g.add(pad);
  }
  return g;
}

function buildMarketStall() {
  const g = new THREE.Group();
  const cx = (MARKET_STALL.tx + 0.5) * FARM_TILE - WORLD_OFFSET;
  const cz = (MARKET_STALL.ty + 0.5) * FARM_TILE - WORLD_OFFSET;
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.85 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(42, 22, 24), woodMat);
  counter.position.set(cx, 11, cz); counter.castShadow = true; counter.receiveShadow = true; g.add(counter);

  for (const ox of [-18, 18]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(4, 38, 4), woodMat);
    post.position.set(cx + ox, 28, cz - 8); g.add(post);
  }
  const awning = new THREE.Mesh(new THREE.BoxGeometry(48, 4, 34), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.6 }));
  awning.position.set(cx, 44, cz); awning.rotation.x = 0.22; awning.castShadow = true; g.add(awning);
  return g;
}

function buildClouds() {
  const g = new THREE.Group();
  tClouds = [];
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.86 });
  for (let i = 0; i < 12; i++) {
    const c = new THREE.Group();
    const parts = 2 + (i % 3);
    for (let p = 0; p < parts; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(26 + (p === 1 ? 10 : 0), 8, 8), mat);
      puff.scale.set(1.5, 0.55, 1.0);
      puff.position.set((p - 1) * 28, (p % 2) * 6, 0);
      c.add(puff);
    }
    c.position.set((Math.random() - 0.5) * FARM_SIZE * 1.4, 360 + (i % 4) * 45, (Math.random() - 0.5) * FARM_SIZE * 1.4);
    g.add(c);
    tClouds.push({ mesh: c, speed: 12 + (i % 4) * 5 });
  }
  return g;
}

function buildMountainsAndOcean() {
  const group = new THREE.Group();
  const half = FARM_SIZE / 2;
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x57606f, roughness: 0.94, flatShading: true });
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.96, flatShading: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7, flatShading: true });

  const addPeak = (x, z, r, h, hasSnow = true) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockMat);
    m.position.set(x, h * 0.44, z);
    m.rotation.y = (x * 0.013 + z * 0.017) % (Math.PI * 2);
    group.add(m);
    if (hasSnow && h > 230) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.28, 7), snowMat);
      cap.position.set(x, h * 0.79, z);
      group.add(cap);
    }
  };

  for (let i = -8; i <= 8; i++) {
    const x = i * 155;
    addPeak(x, -half - 135, 165 + (Math.abs(i) % 3) * 32, 270 + ((i * 37) % 120), true);
    addPeak(x + 70, -half - 290, 210, 390 + ((Math.abs(i) * 53) % 140), true);
  }
  for (let i = -7; i <= 7; i++) {
    const z = i * 155;
    addPeak(-half - 135, z, 165 + (Math.abs(i) % 3) * 30, 260 + ((Math.abs(i) * 41) % 120), true);
    addPeak(-half - 295, z - 60, 215, 380 + ((Math.abs(i) * 47) % 130), true);
    addPeak(half + 135, z, 165 + (Math.abs(i) % 3) * 28, 255 + ((Math.abs(i) * 29) % 115), true);
    addPeak(half + 295, z + 60, 210, 375 + ((Math.abs(i) * 59) % 135), true);
  }

  const bermN = new THREE.Mesh(new THREE.BoxGeometry(FARM_SIZE + 950, 36, 220), ridgeMat);
  bermN.position.set(0, 14, -half - 65); group.add(bermN);
  const bermW = new THREE.Mesh(new THREE.BoxGeometry(220, 36, FARM_SIZE + 550), ridgeMat);
  bermW.position.set(-half - 65, 14, -60); group.add(bermW);
  const bermE = new THREE.Mesh(new THREE.BoxGeometry(220, 36, FARM_SIZE + 550), ridgeMat);
  bermE.position.set(half + 65, 14, -60); group.add(bermE);

  const beach = new THREE.Mesh(new THREE.BoxGeometry(FARM_SIZE + 700, 5, 190), new THREE.MeshStandardMaterial({ color: 0xe6cc98, roughness: 0.95 }));
  beach.position.set(0, 1.5, half + 55); group.add(beach);

  const oceanGeom = new THREE.PlaneGeometry(FARM_SIZE + 2600, 1800, 48, 24);
  oceanGeom.rotateX(-Math.PI / 2);
  const pos = oceanGeom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vz = pos.getZ(i);
    pos.setY(i, Math.sin(vx * 0.015 + vz * 0.02) * 3.5);
  }
  oceanGeom.computeVertexNormals();
  tOceanMesh = new THREE.Mesh(oceanGeom, new THREE.MeshStandardMaterial({
    color: 0x0369a1, emissive: 0x0c4a6e, emissiveIntensity: 0.25, roughness: 0.22, metalness: 0.2
  }));
  tOceanMesh.position.set(0, 1.0, half + 920);
  group.add(tOceanMesh);

  return group;
}

function makeAnimalRig(kind, colorHex) {
  const root = new THREE.Group();
  root.add(makeContactShadow(kind === 'chicken' ? 11 : 17));
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.6 });

  if (kind === 'chicken') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(9, 12, 10), bodyMat);
    body.scale.set(0.95, 0.85, 1.25); body.position.set(0, 10, 0); body.castShadow = true; root.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(5.5, 10, 10), bodyMat);
    head.position.set(0, 18, 7); root.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5, 6), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 17.5, 13); root.add(beak);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4, 5), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    comb.position.set(0, 24, 7); root.add(comb);
    const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 7, 6), new THREE.MeshStandardMaterial({ color: 0xeab308 }));
    lLeg.position.set(-3.5, 3.5, 0); root.add(lLeg);
    const rLeg = lLeg.clone(); rLeg.position.x = 3.5; root.add(rLeg);
    return { root, legs: [lLeg, rLeg], isBird: true };
  }

  const body = new THREE.Mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(8, 14, 4, 8) : new THREE.SphereGeometry(11, 12, 10), bodyMat);
  if (body.geometry.type === 'SphereGeometry') body.scale.set(0.95, 0.82, 1.45);
  else body.rotation.x = Math.PI / 2;
  body.position.set(0, 14, 0); body.castShadow = true; root.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(6.8, 12, 10), kind === 'sheep' ? darkMat : bodyMat);
  head.position.set(0, 18, 14); head.castShadow = true; root.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.5, 5), kind === 'cow' ? pinkMat : darkMat);
  snout.position.set(0, 16.5, 19); root.add(snout);

  const lEar = new THREE.Mesh(new THREE.BoxGeometry(5, 2.2, 2.5), kind === 'cow' ? bodyMat : darkMat);
  lEar.position.set(-8.5, 20, 14); root.add(lEar);
  const rEar = lEar.clone(); rEar.position.x = 8.5; root.add(rEar);

  if (kind === 'cow') {
    const spotMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(5.5, 8, 8), spotMat); s1.scale.set(0.4, 0.9, 1.1); s1.position.set(9, 15, 2); root.add(s1);
    const s2 = s1.clone(); s2.position.set(-9, 14, -4); root.add(s2);
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7 });
    const h1 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 6), hornMat); h1.position.set(-4.5, 25, 14); h1.rotation.z = 0.35; root.add(h1);
    const h2 = h1.clone(); h2.position.x = 4.5; h2.rotation.z = -0.35; root.add(h2);
  }

  const legGeo = new THREE.CylinderGeometry(2.2, 1.8, 10, 6);
  const legs = [[-6.5, 5, 8], [6.5, 5, 8], [-6.5, 5, -8], [6.5, 5, -8]].map(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, darkMat); leg.position.set(lx, ly, lz); root.add(leg); return leg;
  });

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.7, 9, 6), darkMat);
  tail.position.set(0, 15, -14); tail.rotation.x = 0.55; root.add(tail);

  return { root, legs, isBird: false };
}

function makeMobRig(name, colorHex) {
  const root = new THREE.Group();
  root.add(makeContactShadow(15));
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55, emissive: 0x000000 });
  if (name === 'Slime') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(13, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), mat);
    dome.scale.set(1.1, 0.9, 1.1); dome.position.y = 4; dome.castShadow = true; root.add(dome);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 8), eyeMat); e1.position.set(-4.5, 11, 10.5); root.add(e1);
    const e2 = e1.clone(); e2.position.x = 4.5; root.add(e2);
    return { root, core: dome, mat, baseColor: colorHex };
  }
  const body = new THREE.Mesh(new THREE.SphereGeometry(10, 12, 10), mat);
  body.scale.set(0.85, 0.9, 1.55); body.position.set(0, 13, 0); body.castShadow = true; root.add(body);
  const head = new THREE.Mesh(new THREE.ConeGeometry(7.5, 13, 8), mat);
  head.rotation.x = Math.PI / 2; head.position.set(0, 17, 16); root.add(head);
  const earGeo = new THREE.ConeGeometry(3, 8, 6);
  const e1 = new THREE.Mesh(earGeo, mat); e1.position.set(-4.5, 24, 13); root.add(e1);
  const e2 = e1.clone(); e2.position.x = 4.5; root.add(e2);
  const legGeo = new THREE.CylinderGeometry(2.1, 1.6, 10, 6);
  for (const [lx, lz] of [[-5.5, 8], [5.5, 8], [-5.5, -8], [5.5, -8]]) {
    const leg = new THREE.Mesh(legGeo, mat); leg.position.set(lx, 5, lz); root.add(leg);
  }
  return { root, core: body, mat, baseColor: colorHex };
}

function loadThreeJS() {
  if (window.THREE) return Promise.resolve();
  if (threeLoading) return threeLoading;
  threeLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = resolve; s.onerror = reject; document.head.appendChild(s);
  });
  return threeLoading;
}

function makeGrassTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#4d8b3b'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = Math.random() > 0.5 ? 'rgba(134,239,172,0.18)' : 'rgba(20,83,45,0.22)';
    g.fillRect(Math.random() * 256, Math.random() * 256, 2, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(22, 22);
  return tex;
}
function makeWoodTexture(base = '#9a6133', plank = '#5c3422') {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.fillStyle = plank;
  for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3);
  return tex;
}
function makeSignTexture(icon, title, bg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#3b2414'; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#eab308'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116);
  g.fillStyle = bg; g.fillRect(14, 14, 484, 100);
  g.fillStyle = '#1e1b18'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${icon} ${title}`, 256, 68);
  return new THREE.CanvasTexture(c);
}

function makeCropMesh(cropKey, prog, withered) {
  const g = new THREE.Group();
  if (withered) {
    const deadMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.95 });
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 3, 18, 6), deadMat); stalk.position.y = 9; g.add(stalk);
    const droop = new THREE.Mesh(new THREE.SphereGeometry(5, 6, 6), deadMat); droop.scale.set(1.2, 0.4, 0.8); droop.position.set(4, 14, 0); g.add(droop);
    return g;
  }
  const s = 0.45 + prog * 0.65, leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 }), darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  if (prog < 0.35) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 8, 6), darkLeafMat); stem.position.y = 4; g.add(stem);
    for (const side of [-1, 1]) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), leafMat);
      lf.scale.set(1.2, 0.35, 0.7); lf.position.set(side * 4, 8, 0); lf.rotation.z = side * 0.35; g.add(lf);
    }
    return g;
  }
  if (cropKey === 'turnip') {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(9 * s, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); bulb.position.y = 6 * s; bulb.castShadow = true; g.add(bulb);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(9.2 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), new THREE.MeshStandardMaterial({ color: 0x9333ea })); cap.position.y = 6.5 * s; g.add(cap);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const lf = new THREE.Mesh(new THREE.ConeGeometry(4.5 * s, 14 * s, 6), leafMat);
      lf.position.set(Math.cos(ang) * 4 * s, 18 * s, Math.sin(ang) * 4 * s); lf.rotation.z = Math.cos(ang) * 0.35; g.add(lf);
    }
  } else if (cropKey === 'strawberry') {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(11 * s, 1), darkLeafMat); bush.position.y = 9 * s; bush.scale.set(1.15, 0.75, 1.15); bush.castShadow = true; g.add(bush);
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xe11d48 });
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.3;
      const b = new THREE.Mesh(new THREE.ConeGeometry(3.8 * s, 6.5 * s, 8), berryMat);
      b.rotation.x = Math.PI; b.position.set(Math.cos(ang) * 9.5 * s, 9 * s, Math.sin(ang) * 9.5 * s); g.add(b);
    }
  } else {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(2 * s, 2.8 * s, 28 * s, 8), darkLeafMat); stem.position.y = 14 * s; stem.castShadow = true; g.add(stem);
    const head = new THREE.Group(); head.position.set(0, 29 * s, 2 * s); head.rotation.x = -0.35;
    const center = new THREE.Mesh(new THREE.CylinderGeometry(6.5 * s, 6.5 * s, 3 * s, 12), new THREE.MeshStandardMaterial({ color: 0x451a03 })); center.rotation.x = Math.PI / 2; head.add(center);
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(3.6 * s, 6, 6), petalMat);
      p.scale.set(1.4, 0.65, 0.35); p.position.set(Math.cos(ang) * 8.5 * s, Math.sin(ang) * 8.5 * s, 0); p.rotation.z = ang; head.add(p);
    }
    g.add(head);
  }
  if (prog >= 1) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(15, 19, 18),
      new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 1.5;
    ring.userData.isReadyRing = true;
    g.add(ring);
  }
  return g;
}

function makeAvatarRig(colorHex, wearingDress = false) {
  const root = new THREE.Group();
  root.add(makeContactShadow(15));
  const bodyMat = new THREE.MeshStandardMaterial({ color: wearingDress ? 0xec4899 : colorHex, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: wearingDress ? 0xfbcfe8 : 0xeab308, roughness: 0.45 });
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 7), pantsMat); leftLeg.position.set(-5, 8, 0); leftLeg.castShadow = true; root.add(leftLeg);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 7), pantsMat); rightLeg.position.set(5, 8, 0); rightLeg.castShadow = true; root.add(rightLeg);
  const torso = new THREE.Mesh(wearingDress ? new THREE.ConeGeometry(15, 27, 14) : new THREE.BoxGeometry(19, 20, 12), bodyMat); torso.position.y = wearingDress ? 19 : 25; torso.castShadow = true; root.add(torso);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(5.5, 15, 5.5), skinMat); leftArm.position.set(-12.5, 26, 0); leftArm.castShadow = true; root.add(leftArm);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(5.5, 15, 5.5), skinMat); rightArm.position.set(12.5, 26, 0); rightArm.castShadow = true; root.add(rightArm);
  const headGroup = new THREE.Group(); headGroup.position.y = 44;
  const head = new THREE.Mesh(new THREE.SphereGeometry(9.5, 16, 16), skinMat); head.castShadow = true; headGroup.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat); hair.position.y = 1.5; headGroup.add(hair);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.5, 2.6, 18), hatMat); brim.position.y = 8; brim.castShadow = true; headGroup.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9.5, 8, 16), hatMat); crown.position.y = 13; headGroup.add(crown);
  root.add(headGroup);
  return { root, leftLeg, rightLeg, leftArm, rightArm, headGroup };
}

function makeTreeMesh(cx, cz) {
  const g = new THREE.Group();
  g.add(makeContactShadow(24));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(6, 9, 44, 8), new THREE.MeshStandardMaterial({ color: 0x6b3e26 })); trunk.position.y = 22; trunk.castShadow = true; g.add(trunk);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(28, 42, 8), new THREE.MeshStandardMaterial({ color: 0x15803d })); c1.position.y = 54; c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(21, 34, 8), new THREE.MeshStandardMaterial({ color: 0x22c55e })); c2.position.y = 74; c2.castShadow = true; g.add(c2);
  g.position.set(cx, 0, cz);
  return g;
}

function makeBuilding3D(b, isShop) {
  const g = new THREE.Group();
  const bw = b.w * FARM_TILE, bd = b.h * FARM_TILE, bh = isShop ? 74 : 58;
  const cx = (b.tx + b.w / 2) * FARM_TILE - WORLD_OFFSET, cz = (b.ty + b.h / 2) * FARM_TILE - WORLD_OFFSET;
  const walls = new THREE.Mesh(new THREE.BoxGeometry(bw - 8, bh, bd - 8), new THREE.MeshStandardMaterial({ color: b.wall || 0xf5e6c8, roughness: 0.82 }));
  walls.position.set(cx, bh / 2, cz); walls.castShadow = true; walls.receiveShadow = true; g.add(walls);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(bw, bd) * 0.74, 38, 4), new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.55 }));
  roof.rotation.y = Math.PI / 4; roof.position.set(cx, bh + 19, cz); roof.castShadow = true; g.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(28, 38, 5), new THREE.MeshStandardMaterial({ color: 0x5c3422 }));
  door.position.set(cx, 19, cz + (bd - 8) / 2 + 1.5); g.add(door);

  // Glowing night windows
  const winMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0xfde047, emissiveIntensity: 0.05, roughness: 0.25 });
  tWindowMats.push(winMat);
  for (const wxOff of [-bw * 0.28, bw * 0.28]) {
    if (Math.abs(wxOff) < 24) continue;
    const win = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 3), winMat);
    win.position.set(cx + wxOff, 32, cz + (bd - 8) / 2 + 1.5);
    g.add(win);
  }

  if (isShop) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.9, 28), new THREE.MeshBasicMaterial({ map: makeSignTexture(b.icon, b.name, '#fef3c7'), side: THREE.DoubleSide }));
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
  tRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping) {
    tRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    tRenderer.toneMappingExposure = 1.06;
  }

  tScene = new THREE.Scene(); tScene.background = new THREE.Color(0x7cc6fe); tScene.fog = new THREE.FogExp2(0x7cc6fe, 0.00052);
  tCamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 4500);
  tAmbient = new THREE.HemisphereLight(0xdff4ff, 0x3b6e35, 0.92); tScene.add(tAmbient);
  tSun = new THREE.DirectionalLight(0xfff4d6, 1.05); tSun.position.set(480, 760, 380);
  tSun.castShadow = true;
  tSun.shadow.mapSize.width = 1024;
  tSun.shadow.mapSize.height = 1024;
  tSun.shadow.camera.near = 100;
  tSun.shadow.camera.far = 2200;
  const sc = 900;
  tSun.shadow.camera.left = -sc; tSun.shadow.camera.right = sc; tSun.shadow.camera.top = sc; tSun.shadow.camera.bottom = -sc;
  tSun.shadow.bias = -0.0008;
  tScene.add(tSun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(FARM_SIZE + 260, FARM_SIZE + 260), new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; tScene.add(ground);

  const pathMat = new THREE.MeshStandardMaterial({ color: 0xc9a473, roughness: 0.95 });
  const addPath = (x1, y1, x2, y2) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry((x2 - x1 + 1) * FARM_TILE, 2.2, (y2 - y1 + 1) * FARM_TILE), pathMat);
    m.position.set(((x1 + x2 + 1) / 2) * FARM_TILE - WORLD_OFFSET, 1.1, ((y1 + y2 + 1) / 2) * FARM_TILE - WORLD_OFFSET);
    m.receiveShadow = true; tScene.add(m);
  };
  addPath(4, 6, 32, 6); addPath(4, 14, 32, 14); addPath(4, 21, 32, 21); addPath(11, 6, 12, 21);

  tRiverCurve = getRiverCurve();
  tScene.add(buildCurvedRiverMesh(tRiverCurve));
  tScene.add(buildPond());
  tScene.add(buildMarketStall());
  tScene.add(buildClouds());
  tScene.add(buildMountainsAndOcean());

  const rw = (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE * 1.75;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(rw + 28, 8, (BRIDGE_MAX_TY - BRIDGE_MIN_TY + 1) * FARM_TILE), new THREE.MeshStandardMaterial({ map: makeWoodTexture('#a66f42', '#4a2e1b') }));
  bridge.position.set(((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET + 6, 7.2, ((BRIDGE_MIN_TY + BRIDGE_MAX_TY + 1) / 2) * FARM_TILE - WORLD_OFFSET);
  bridge.castShadow = true; bridge.receiveShadow = true; tScene.add(bridge);

  const fx = PLOT_MIN_X * FARM_TILE - WORLD_OFFSET, fz = PLOT_MIN_Y * FARM_TILE - WORLD_OFFSET;
  const fw = (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE, fd = (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE;
  const farmBase = new THREE.Mesh(new THREE.BoxGeometry(fw, 2, fd), new THREE.MeshStandardMaterial({ color: 0x5c9c49 }));
  farmBase.position.set(fx + fw / 2, 1, fz + fd / 2); farmBase.receiveShadow = true; tScene.add(farmBase);

  const woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture('#b47a44', '#45240e') });
  const addFenceSeg = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(z2 - z1, x2 - x1);
    for (const ry of [10, 18]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(len, 4.2, 4.5), woodMat);
      r.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2); r.rotation.y = -ang; r.castShadow = true; tScene.add(r);
    }
    const postGeo = new THREE.BoxGeometry(7, 25, 7);
    const p1 = new THREE.Mesh(postGeo, woodMat); p1.position.set(x1, 12.5, z1); p1.castShadow = true; tScene.add(p1);
    const p2 = new THREE.Mesh(postGeo, woodMat); p2.position.set(x2, 12.5, z2); p2.castShadow = true; tScene.add(p2);
  };
  const gx1 = fx + fw / 2 - FARM_TILE, gx2 = fx + fw / 2 + FARM_TILE;
  addFenceSeg(fx, fz, gx1, fz); addFenceSeg(gx2, fz, fx + fw, fz);
  addFenceSeg(fx, fz + fd, gx1, fz + fd); addFenceSeg(gx2, fz + fd, fx + fw, fz + fd);
  addFenceSeg(fx, fz, fx, fz + fd); addFenceSeg(fx + fw, fz, fx + fw, fz + fd);

  for (const h of VILLAGE_HOUSES) tScene.add(makeBuilding3D(h, false));
  for (const s of VILLAGE_SHOPS) tScene.add(makeBuilding3D(s, true));

  for (const tr of villageTrees) {
    tr.mesh = makeTreeMesh((tr.tx + 0.5) * FARM_TILE - WORLD_OFFSET, (tr.ty + 0.5) * FARM_TILE - WORLD_OFFSET);
    tScene.add(tr.mesh);
  }

  for (const m of FOREST_MOBS) {
    const rig = makeMobRig(m.name, m.color);
    tMobRigs[m.id] = rig;
    rig.root.position.set(m.x - WORLD_OFFSET, 0, m.y - WORLD_OFFSET);
    tScene.add(rig.root);
  }

  const hlGeom = new THREE.BoxGeometry(FARM_TILE - 4, 3, FARM_TILE - 4);
  tTargetBox = new THREE.Mesh(hlGeom, new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.35, depthWrite: false }));
  tTargetBox.add(new THREE.LineSegments(new THREE.EdgesGeometry(hlGeom), new THREE.LineBasicMaterial({ color: 0xffffff })));
  tScene.add(tTargetBox);

  tSwordArc = new THREE.Mesh(
    new THREE.RingGeometry(24, 48, 18, 1, -0.8, 1.6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
  );
  tSwordArc.rotation.x = -Math.PI / 2; tSwordArc.visible = false; tScene.add(tSwordArc);

  tPlayerRig = makeAvatarRig(OUTFIT_COLORS[farmPlayer.paletteIdx % OUTFIT_COLORS.length], window.farmWearingDress);
  tScene.add(tPlayerRig.root);

  for (const n of AI_NPCS) {
    const rig = makeAvatarRig(OUTFIT_COLORS[n.paletteIdx % OUTFIT_COLORS.length], false);
    tNpcRigs[n.id] = rig; tScene.add(rig.root);
  }
  tAnimalRigs = FARM_ANIMALS.map(a => {
    const rig = makeAnimalRig(a.kind, a.color);
    tScene.add(rig.root);
    return rig;
  });
}

function animateEnvironment(dt, nowSec) {
  if (tOceanMesh) tOceanMesh.position.z = FARM_SIZE / 2 + 920 + Math.sin(nowSec * 0.8) * 8;
  for (const c of tClouds) {
    c.mesh.position.x += c.speed * dt;
    if (c.mesh.position.x > FARM_SIZE * 0.9) c.mesh.position.x = -FARM_SIZE * 0.9;
  }
  if (!tRiverCurve) return;
  for (const r of tRiverRipples) {
    r.phase = (r.phase + r.speed * dt) % 1;
    const pt = tRiverCurve.getPointAt(r.phase);
    const pulse = 0.75 + 0.35 * Math.sin(nowSec * 3 + r.phase * 24);
    r.mesh.position.set(pt.x, 3.3, pt.z);
    r.mesh.scale.set(pulse, pulse, 1);
    r.mesh.material.opacity = 0.3 + 0.25 * Math.sin(nowSec * 2.5 + r.phase * 18);
  }
  for (const sw of tRiverSwimmers) {
    sw.phase = (sw.phase + sw.speed * dt) % 1;
    const pt = tRiverCurve.getPointAt(sw.phase);
    const tan = tRiverCurve.getTangentAt(sw.phase);
    const sideX = -tan.z, sideZ = tan.x;
    const sway = Math.sin(nowSec * 4.5 + sw.bobPhase) * 6;
    sw.mesh.position.set(pt.x + sideX * (sw.offset + sway), 4.2 + Math.sin(nowSec * 5 + sw.bobPhase) * 0.7, pt.z + sideZ * (sw.offset + sway));
    sw.mesh.rotation.y = Math.atan2(tan.x, tan.z) + Math.sin(nowSec * 6 + sw.bobPhase) * 0.14;
  }
}

function isCropWithered(tile, nowMs) {
  if (!tile || !tile.crop) return false;
  if (tile.withered) return true;
  const lastWater = tile.lastWateredAt || tile.plantedAt || nowMs;
  return !tile.watered && (nowMs - lastWater > WITHER_MS);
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
      const g = new THREE.Group(); g.add(soil);
      tTileMeshes[key] = { group: g, soil, extra: null, stageKey: '' };
      tScene.add(g);
    }
    const entry = tTileMeshes[key];
    const withered = isCropWithered(tile, nowMs);
    if (withered && !tile.withered) tile.withered = true;
    entry.soil.visible = !!tile.tilled;
    entry.soil.material.color.setHex(tile.watered ? 0x5c3a21 : 0x9c6b3b);

    let nextStage = 'none';
    if (tile.lantern) nextStage = 'lantern';
    else if (tile.crop) {
      const def = CROPS[tile.crop];
      const prog = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0.12;
      nextStage = withered ? 'withered' : `${tile.crop}_${Math.round(prog * 4)}`;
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
        const crop = makeCropMesh(tile.crop, prog, withered);
        crop.position.set(cx, 4, cz); entry.extra = crop; entry.group.add(crop);
      }
    }
    if (entry.extra && tile.crop && !withered && entry.stageKey.endsWith('_4')) {
      entry.extra.position.y = 4 + Math.sin(nowMs * 0.006 + tx + ty) * 1.4;
    }
    if (tile.lantern) {
      const pt = new THREE.PointLight(0xffb703, 1.4, 190);
      pt.position.set(cx, 28, cz); tScene.add(pt); tLanternLights.push(pt);
    }
  }
}

window.setFarmGoldRemote = g => {
  farmGold = g;
  if (farmGoldEl) farmGoldEl.textContent = String(g);
  if (shopOverlay?.classList.contains('open')) renderShopModal();
};
function updateStaminaHUD() {
  const pct = Math.max(0, Math.min(100, Math.round(farmStamina)));
  if (staminaFillEl) {
    staminaFillEl.style.width = `${pct}%`;
    staminaFillEl.style.background = pct > 45 ? '#22c55e' : (pct > 20 ? '#f59e0b' : '#ef4444');
  }
  if (staminaTextEl) staminaTextEl.textContent = String(pct);
  if (shopStaminaEl) shopStaminaEl.textContent = String(pct);
}
function consumeStamina(cost) {
  if (farmStamina < cost) { showToastSafe('Low stamina! Buy food at Food Shop', 1500); return false; }
  farmStamina = Math.max(0, farmStamina - cost); updateStaminaHUD(); return true;
}
function saveFarmLocal() {
  try {
    localStorage.setItem('canvas_farm_local_v9', JSON.stringify({
      gold: farmGold, stamina: farmStamina, logs: farmLogs, ownedGear,
      tiles: window.farmTiles, bag: giftBag, foodBag, receivedGifts, sentGifts,
      wearingDress: window.farmWearingDress
    }));
  } catch (e) {}
}
function loadFarmLocal() {
  try {
    const raw = localStorage.getItem('canvas_farm_local_v9');
    if (!raw) return;
    const d = JSON.parse(raw);
    if (Number.isFinite(d.gold)) farmGold = d.gold;
    if (Number.isFinite(d.stamina)) farmStamina = d.stamina;
    if (Number.isFinite(d.logs)) farmLogs = d.logs;
    if (d.ownedGear) ownedGear = { ...ownedGear, ...d.ownedGear };
    if (d.tiles) window.farmTiles = d.tiles;
    if (d.bag) giftBag = d.bag;
    if (d.foodBag) foodBag = d.foodBag;
    if (Array.isArray(d.receivedGifts)) receivedGifts = d.receivedGifts;
    if (d.sentGifts && typeof d.sentGifts === 'object') sentGifts = d.sentGifts;
    window.farmWearingDress = !!d.wearingDress;
  } catch (e) {}
}
function updateGiftBadge() {
  if (giftBadgeEl) giftBadgeEl.textContent = String(receivedGifts.filter(g => g.status !== 'used').length);
}

function renderShopModal() {
  if (shopGoldEl) shopGoldEl.textContent = String(farmGold);
  if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
  updateStaminaHUD(); updateGiftBadge();
  const tabs = [['tabGifts', 'gifts'], ['tabFood', 'food'], ['tabBag', 'bag'], ['tabSent', 'sent']];
  for (const [id, t] of tabs) document.getElementById(id)?.classList.toggle('active', shopTab === t);
  const frag = document.createDocumentFragment();

  if (shopTab === 'gear') {
    for (const [id, item] of Object.entries(SHOP_GEAR)) {
      const row = document.createElement('div'); row.className = 'shop-item';
      const already = (id === 'axe' && ownedGear.axe) || (id === 'sword' && ownedGear.sword);
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${item.icon} ${item.name}</div><div class="shop-item-sub">${item.desc}${id === 'watering_can_pro' ? ` • Owned: ${ownedGear.rainCharm || 0}` : ''}</div></div>`;
      const btn = document.createElement('button'); btn.className = 'shop-buy';
      btn.textContent = already ? 'Owned ✓' : `Buy ${item.price}g`; btn.disabled = already || farmGold < item.price;
      btn.onclick = () => {
        if (already || farmGold < item.price) return;
        farmGold -= item.price;
        if (id === 'axe') { ownedGear.axe = true; farmTool = 'axe'; }
        else if (id === 'sword') { ownedGear.sword = true; farmTool = 'sword'; }
        else { ownedGear.rainCharm = (ownedGear.rainCharm || 0) + 1; farmTool = 'rain_charm'; }
        if (farmActionBtn) farmActionBtn.textContent = FARM_TOOL_ICONS[farmTool] || '⛏️';
        window.syncFarmGold?.(farmGold);
        if (!isRoomActiveSafe()) saveFarmLocal();
        renderCategoryDock(); renderShopModal();
      };
      row.appendChild(btn); frag.appendChild(row);
    }
    const sellRow = document.createElement('div'); sellRow.className = 'shop-item';
    sellRow.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">🪵 Sell Logs (${farmLogs})</div><div class="shop-item-sub">8g per log</div></div>`;
    const sBtn = document.createElement('button'); sBtn.className = 'shop-buy alt'; sBtn.textContent = `Sell +${farmLogs * 8}g`; sBtn.disabled = farmLogs <= 0;
    sBtn.onclick = () => {
      farmGold += farmLogs * 8; farmLogs = 0;
      window.syncFarmGold?.(farmGold);
      if (!isRoomActiveSafe()) saveFarmLocal();
      renderCategoryDock(); renderShopModal();
    };
    sellRow.appendChild(sBtn); frag.appendChild(sellRow);
  } else if (shopTab === 'gifts') {
    for (const [id, g] of Object.entries(SHOP_GIFTS)) {
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name}</div><div class="shop-item-sub">${g.desc} • Owned: ${giftBag[id] || 0}</div></div>`;
      const btn = document.createElement('button'); btn.className = 'shop-buy'; btn.textContent = `Buy ${g.price}g`; btn.disabled = farmGold < g.price;
      btn.onclick = () => {
        if (farmGold < g.price) return;
        farmGold -= g.price; giftBag[id] = (giftBag[id] || 0) + 1;
        window.syncFarmGold?.(farmGold);
        if (!isRoomActiveSafe()) saveFarmLocal();
        renderShopModal();
      };
      row.appendChild(btn); frag.appendChild(row);
    }
  } else if (shopTab === 'food') {
    for (const [id, f] of Object.entries(SHOP_FOOD)) {
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${f.icon} ${f.name}</div><div class="shop-item-sub">${f.desc} • Owned: ${foodBag[id] || 0}</div></div>`;
      const btn = document.createElement('button'); btn.className = 'shop-buy'; btn.textContent = `Buy ${f.price}g`; btn.disabled = farmGold < f.price;
      btn.onclick = () => {
        if (farmGold < f.price) return;
        farmGold -= f.price; foodBag[id] = (foodBag[id] || 0) + 1;
        window.syncFarmGold?.(farmGold);
        if (!isRoomActiveSafe()) saveFarmLocal();
        renderShopModal();
      };
      row.appendChild(btn); frag.appendChild(row);
    }
  } else if (shopTab === 'sent') {
    const entries = Object.entries(sentGifts).filter(([, c]) => c > 0);
    if (!entries.length) {
      const empty = document.createElement('div'); empty.className = 'shop-item-sub'; empty.textContent = 'No gifts sent yet.'; frag.appendChild(empty);
    } else {
      for (const [id, cnt] of entries) {
        const g = SHOP_GIFTS[id]; if (!g) continue;
        const row = document.createElement('div'); row.className = 'shop-item';
        row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name} ×${cnt}</div><div class="shop-item-sub">Sent</div></div>`;
        frag.appendChild(row);
      }
    }
  } else {
    for (const [id, cnt] of Object.entries(foodBag).filter(([, c]) => c > 0)) {
      const f = SHOP_FOOD[id]; if (!f) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${f.icon} ${f.name} ×${cnt}</div><div class="shop-item-sub">${f.desc}</div></div>`;
      const eatBtn = document.createElement('button'); eatBtn.className = 'shop-buy'; eatBtn.textContent = 'Eat';
      eatBtn.onclick = () => {
        foodBag[id]--; farmStamina = Math.min(100, farmStamina + f.stamina);
        updateStaminaHUD();
        if (!isRoomActiveSafe()) saveFarmLocal();
        renderShopModal();
      };
      row.appendChild(eatBtn); frag.appendChild(row);
    }
    for (const [id, cnt] of Object.entries(giftBag).filter(([, c]) => c > 0)) {
      const g = SHOP_GIFTS[id]; if (!g) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name} ×${cnt}</div><div class="shop-item-sub">${g.desc}</div></div>`;
      frag.appendChild(row);
    }
  }
  if (shopList) shopList.replaceChildren(frag);
}

if (btnOpenShopEl) btnOpenShopEl.onclick = () => { shopTab = 'gifts'; renderShopModal(); shopOverlay?.classList.add('open'); };
document.getElementById('btnOpenGifts')?.addEventListener('click', () => { shopTab = 'bag'; renderShopModal(); shopOverlay?.classList.add('open'); });
document.getElementById('tabGifts')?.addEventListener('click', () => { shopTab = 'gifts'; renderShopModal(); });
document.getElementById('tabFood')?.addEventListener('click', () => { shopTab = 'food'; renderShopModal(); });
document.getElementById('tabBag')?.addEventListener('click', () => { shopTab = 'bag'; renderShopModal(); });
document.getElementById('tabSent')?.addEventListener('click', () => { shopTab = 'sent'; renderShopModal(); });
document.getElementById('btnCloseShop')?.addEventListener('click', () => shopOverlay?.classList.remove('open'));
shopOverlay?.addEventListener('click', e => { if (e.target === shopOverlay) shopOverlay.classList.remove('open'); });

function isBridgeWorldPos(x, y) {
  const bx = ((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE + 6;
  const by = ((BRIDGE_MIN_TY + BRIDGE_MAX_TY + 1) / 2) * FARM_TILE;
  const halfW = ((RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE) * 1.35;
  const halfH = ((BRIDGE_MAX_TY - BRIDGE_MIN_TY + 1) * FARM_TILE) * 0.62;
  return Math.abs(x - bx) <= halfW && Math.abs(y - by) <= halfH;
}

function isNearCurvedRiver(x, y) {
  if (!tRiverCurve || isBridgeWorldPos(x, y)) return false;
  const wx = x - WORLD_OFFSET, wz = y - WORLD_OFFSET;
  let minD2 = Infinity;
  for (let i = 0; i <= 48; i++) {
    const p = tRiverCurve.getPointAt(i / 48);
    const d2 = (p.x - wx) ** 2 + (p.z - wz) ** 2;
    if (d2 < minD2) minD2 = d2;
  }
  const riverHalfW = ((RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE) * 0.72;
  return minD2 < riverHalfW * riverHalfW;
}

function isSolidVillageTile(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) return true;
  for (const h of VILLAGE_HOUSES) if (tx >= h.tx && tx < h.tx + h.w && ty >= h.ty && ty < h.ty + h.h) return true;
  for (const s of VILLAGE_SHOPS) if (tx >= s.tx && tx < s.tx + s.w && ty >= s.ty && ty < s.ty + s.h) return true;
  if (tx >= POND_RECT.tx && tx < POND_RECT.tx + POND_RECT.w && ty >= POND_RECT.ty && ty < POND_RECT.ty + POND_RECT.h) return true;
  return tx === MARKET_STALL.tx && ty === MARKET_STALL.ty;
}
function isFarmPlotTile(tx, ty) { return tx >= PLOT_MIN_X && tx <= PLOT_MAX_X && ty >= PLOT_MIN_Y && ty <= PLOT_MAX_Y; }
function getNearbyShop() {
  for (const s of VILLAGE_SHOPS) {
    if (Math.hypot(farmPlayer.x - s.doorX * FARM_TILE, farmPlayer.y - ((s.ty + s.h) * FARM_TILE + 16)) < 78) return s;
  }
  return null;
}
function getNearbyTree() {
  for (const tr of villageTrees) {
    if (tr.hp <= 0) continue;
    const cx = (tr.tx + 0.5) * FARM_TILE, cy = (tr.ty + 0.5) * FARM_TILE;
    if (Math.hypot(farmPlayer.x - cx, farmPlayer.y - cy) < 76) return tr;
  }
  return null;
}
function getNearbyMob() {
  for (const m of FOREST_MOBS) {
    if (m.hp <= 0) continue;
    if (Math.hypot(farmPlayer.x - m.x, farmPlayer.y - m.y) < 78) return m;
  }
  return null;
}
function getNearbyNpc() {
  for (const n of AI_NPCS) {
    if (Math.hypot(farmPlayer.x - n.x, farmPlayer.y - n.y) < 68) return n;
  }
  return null;
}
function getNearbyAnimal() {
  for (const a of FARM_ANIMALS) {
    if (Math.hypot(farmPlayer.x - a.x, farmPlayer.y - a.y) < 64) return a;
  }
  return null;
}

window.startFarm = async () => {
  if (window.slitherActive) window.stopSlither?.();
  if (window.farmActive) return;
  window.farmActive = true; document.body.classList.add('farm-active');
  if (btnOpenShopEl) { prevShopBtnDisplay = btnOpenShopEl.style.display; btnOpenShopEl.style.display = 'none'; }
  if (!isRoomActiveSafe()) loadFarmLocal();
  suppressLegacyLowerDock(true);
  ensureCategoryDock(); dockCollapsed = false; dockEl.style.display = 'flex'; renderCategoryDock();
  if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
  if (farmActionBtn) farmActionBtn.textContent = FARM_TOOL_ICONS[farmTool] || '⛏️';
  updateStaminaHUD(); updateGiftBadge();
  await loadThreeJS(); build3DScene();
  const p3 = to3D(farmPlayer.x, farmPlayer.y);
  camCurrentPos = { x: p3.wx + 120, y: 200, z: p3.wz + 220 };
  tCanvasEl.style.display = 'block'; tHudCanvas.style.display = 'block';
  farmLastTime = performance.now(); farmLastSync = 0; farmLoop(performance.now());
};

window.stopFarm = () => {
  if (!window.farmActive) return;
  window.farmActive = false; farmJoystick.active = false; camOrbit.active = false;
  document.body.classList.remove('farm-active'); shopOverlay?.classList.remove('open');
  suppressLegacyLowerDock(false);
  if (dockEl) dockEl.style.display = 'none';
  if (btnOpenShopEl) btnOpenShopEl.style.display = prevShopBtnDisplay;
  if (tCanvasEl) tCanvasEl.style.display = 'none';
  if (tHudCanvas) tHudCanvas.style.display = 'none';
  if (farmRAF) cancelAnimationFrame(farmRAF); farmRAF = null;
  window.canvasState?.scheduleRender?.();
};

function getTargetFarmTile() {
  const tx = Math.floor((farmPlayer.x + Math.cos(farmPlayer.angle) * 38) / FARM_TILE);
  const ty = Math.floor((farmPlayer.y + Math.sin(farmPlayer.angle) * 38) / FARM_TILE);
  return (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) ? null : { tx, ty, key: `${tx}_${ty}` };
}

function useFarmTool() {
  if (!window.farmActive) return;
  const shop = getNearbyShop();
  if (shop) { shopTab = shop.id; renderShopModal(); shopOverlay?.classList.add('open'); return; }

  const mob = getNearbyMob();
  if (mob && farmTool === 'sword') {
    if (!ownedGear.sword) { showToastSafe('Buy Iron Sword at Gear Shop first!', 1500); return; }
    if (!consumeStamina(6)) return;
    swordSwingUntil = performance.now() + 260;
    farmPlayer.angle = Math.atan2(mob.y - farmPlayer.y, mob.x - farmPlayer.x);
    mob.hp -= 20;
    mob.hitUntil = performance.now() + 200;
    const m3 = to3D(mob.x, mob.y);
    addFloatingText(m3.wx, 38, m3.wz, '-20', '#f87171');
    if (mob.hp <= 0) {
      mob.deadAt = Date.now();
      const loot = 14; farmGold += loot;
      if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
      window.syncFarmGold?.(farmGold);
      addFloatingText(m3.wx, 56, m3.wz, `+${loot}g`, '#fde047');
      showToastSafe(`Defeated ${mob.name}! +${loot}g`, 1600);
    } else showToastSafe(`${mob.name} HP: ${mob.hp}/${mob.maxHp}`, 1000);
    if (!isRoomActiveSafe()) saveFarmLocal();
    return;
  }

  const tree = getNearbyTree();
  if (tree && farmTool === 'axe') {
    if (!ownedGear.axe) { showToastSafe('Buy Wood Axe at Gear Shop first!', 1500); return; }
    if (!consumeStamina(5)) return;
    swordSwingUntil = performance.now() + 220;
    farmPlayer.angle = Math.atan2((tree.ty + 0.5) * FARM_TILE - farmPlayer.y, (tree.tx + 0.5) * FARM_TILE - farmPlayer.x);
    tree.hp -= 1;
    tree.shakeUntil = performance.now() + 260;
    const t3 = to3D((tree.tx + 0.5) * FARM_TILE, (tree.ty + 0.5) * FARM_TILE);
    if (tree.hp <= 0) {
      tree.cutAt = Date.now();
      const gained = 2 + Math.floor(Math.random() * 2);
      farmLogs += gained;
      addFloatingText(t3.wx, 52, t3.wz, `+${gained} 🪵`, '#fcd34d');
      showToastSafe(`Chopped tree! +${gained} Logs`, 1500);
      renderCategoryDock();
    } else {
      addFloatingText(t3.wx, 48, t3.wz, 'Chop!', '#e2e8f0');
      showToastSafe(`Tree HP: ${tree.hp}/${tree.maxHp}`, 900);
    }
    if (!isRoomActiveSafe()) saveFarmLocal();
    return;
  }

  const npc = getNearbyNpc();
  if (npc) {
    const line = npc.lines[npc.lineIdx % npc.lines.length];
    npc.lineIdx = (npc.lineIdx + 1) % npc.lines.length;
    showToastSafe(`${npc.name}: "${line}"`, 2200);
    return;
  }

  const animal = getNearbyAnimal();
  if (animal) {
    const now = performance.now();
    if (now - animal.petAt > 4000) {
      animal.petAt = now;
      farmStamina = Math.min(100, farmStamina + 5);
      updateStaminaHUD();
      const a3 = to3D(animal.x, animal.y);
      addFloatingText(a3.wx, 34, a3.wz, `❤️ ${animal.sound}`, '#fda4af');
      showToastSafe(`${animal.icon} ${animal.sound} (+5 stamina)`, 1300);
    } else showToastSafe(`${animal.icon} ${animal.sound}`, 900);
    return;
  }

  const target = getTargetFarmTile(); if (!target) return;
  const { tx, ty, key } = target;
  if (!isFarmPlotTile(tx, ty) && farmTool !== 'lantern') { showToastSafe('Walk inside the fenced farm plot', 1100); return; }
  const tiles = window.farmTiles, tile = { ...(tiles[key] || {}) }, now = Date.now();
  const withered = isCropWithered(tile, now);
  const tc = to3D((tx + 0.5) * FARM_TILE, (ty + 0.5) * FARM_TILE);

  if (farmTool === 'hoe') {
    if (withered) {
      tile.crop = null; tile.plantedAt = null; tile.watered = false; tile.withered = false;
      tiles[key] = tile; window.syncFarmTile?.(key, tile);
      addFloatingText(tc.wx, 26, tc.wz, 'Cleared', '#cbd5e1');
      showToastSafe('Cleared withered crop', 1000);
    } else if (!tile.lantern && !tile.tilled && consumeStamina(4)) {
      tile.tilled = true; tiles[key] = tile; window.syncFarmTile?.(key, tile);
      addFloatingText(tc.wx, 24, tc.wz, 'Tilled', '#fde68a');
    }
  } else if (CROPS[farmTool]) {
    const def = CROPS[farmTool];
    if (!tile.tilled || tile.crop || farmGold < def.cost || !consumeStamina(3)) return;
    farmGold -= def.cost; if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
    tile.crop = farmTool; tile.plantedAt = now; tile.lastWateredAt = now; tile.withered = false;
    tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile);
    addFloatingText(tc.wx, 28, tc.wz, `-${def.cost}g ${def.icon}`, '#86efac');
  } else if (farmTool === 'water' || farmTool === 'rain_charm') {
    if (!tile.tilled) return;
    if (withered) {
      if ((ownedGear.rainCharm || 0) <= 0) { showToastSafe('Need Rain Charm to revive withered crop', 1300); return; }
      ownedGear.rainCharm--;
      tile.watered = true; tile.lastWateredAt = now; tile.plantedAt = now; tile.withered = false;
      addFloatingText(tc.wx, 34, tc.wz, 'Revived! 🚿', '#38bdf8');
      showToastSafe('Rain Charm revived withered crop!', 1400);
      renderCategoryDock();
    } else {
      if (!consumeStamina(3)) return;
      tile.watered = true; tile.lastWateredAt = now;
      if (tile.crop && !tile.plantedAt) tile.plantedAt = now;
      addFloatingText(tc.wx, 28, tc.wz, '💧', '#38bdf8');
    }
    tiles[key] = tile; window.syncFarmTile?.(key, tile);
  } else if (farmTool === 'harvest') {
    if (withered) {
      tile.crop = null; tile.plantedAt = null; tile.watered = false; tile.withered = false;
      tiles[key] = tile; window.syncFarmTile?.(key, tile); showToastSafe('Removed withered crop', 1100); return;
    }
    if (!tile.crop || !tile.watered) return;
    const def = CROPS[tile.crop];
    if (now - (tile.plantedAt || now) < def.growMs || !consumeStamina(5)) return;
    farmGold += def.sell; if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
    tile.crop = null; tile.plantedAt = null; tile.watered = false; tile.withered = false;
    tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile);
    addFloatingText(tc.wx, 38, tc.wz, `+${def.sell}g`, '#fde047');
    showToastSafe(`+${def.sell}g`, 1000);
  } else if (farmTool === 'lantern') {
    if (tile.lantern) { tile.lantern = false; tiles[key] = tile; window.syncFarmTile?.(key, tile); return; }
    if (farmGold < 18 || !consumeStamina(6)) return;
    farmGold -= 18; if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
    tile.lantern = true; tile.crop = null; tiles[key] = tile;
    window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile);
    addFloatingText(tc.wx, 38, tc.wz, '🏮 Placed', '#fde047');
  }
  if (!isRoomActiveSafe()) saveFarmLocal();
}

if (farmActionBtn) farmActionBtn.onclick = useFarmTool;

function canMoveTo(nx, ny) {
  if (nx < 18 || ny < 18 || nx > FARM_SIZE - 18 || ny > FARM_SIZE - 18) return false;
  if (isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) return false;
  if (isNearCurvedRiver(nx, ny)) return false;
  return true;
}

function stepFarm(dt) {
  const now = performance.now(), nowEpoch = Date.now();
  if (farmStamina < 100) { farmStamina = Math.min(100, farmStamina + dt * 1.2); updateStaminaHUD(); }

  for (const tr of villageTrees) {
    if (tr.hp <= 0 && nowEpoch - tr.cutAt > tr.respawnMs) tr.hp = tr.maxHp;
    if (tr.mesh) {
      tr.mesh.visible = tr.hp > 0;
      if (now < tr.shakeUntil) tr.mesh.rotation.z = Math.sin(now * 0.08) * 0.1;
      else tr.mesh.rotation.z = 0;
    }
  }
  for (const m of FOREST_MOBS) {
    if (m.hp <= 0 && nowEpoch - m.deadAt > 35000) { m.hp = m.maxHp; m.x = m.hx; m.y = m.hy; }
    m.bob += dt * 4;
    const rig = tMobRigs[m.id];
    if (rig) {
      rig.root.visible = m.hp > 0;
      const isHit = now < m.hitUntil;
      rig.mat.emissive.setHex(isHit ? 0xef4444 : 0x000000);
      rig.root.position.set(m.x - WORLD_OFFSET, Math.abs(Math.sin(m.bob)) * 4 + (isHit ? 6 : 0), m.y - WORLD_OFFSET);
    }
  }
  for (const a of FARM_ANIMALS) {
    a.bob += dt * 3.5;
    if (now < a.pauseAt) continue;
    const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
    if (dist < 8) {
      a.pauseAt = now + 2200 + Math.random() * 2600;
      const ang = Math.random() * Math.PI * 2, rad = 40 + Math.random() * 75;
      a.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hx + Math.cos(ang) * rad));
      a.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hy + Math.sin(ang) * rad));
    } else {
      const step = Math.min(dist, 26 * dt);
      const nx = a.x + (dx / dist) * step, ny = a.y + (dy / dist) * step;
      if (canMoveTo(nx, ny)) { a.x = nx; a.y = ny; a.angle = Math.atan2(dx, dy); a.walk += dt * 7; }
      else { a.tx = a.hx; a.ty = a.hy; }
    }
  }
  for (const n of AI_NPCS) {
    if (now < n.pauseAt) { n.moving = false; continue; }
    const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
    if (dist < 10) {
      n.moving = false; n.pauseAt = now + 1800 + Math.random() * 2400;
      const ang = Math.random() * Math.PI * 2, rad = 90 + Math.random() * 110;
      n.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeX + Math.cos(ang) * rad));
      n.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeY + Math.sin(ang) * rad));
      continue;
    }
    const step = Math.min(dist, 56 * dt);
    const nx = n.x + (dx / dist) * step, ny = n.y + (dy / dist) * step;
    if (canMoveTo(nx, ny)) { n.x = nx; n.y = ny; n.angle = Math.atan2(dy, dx); n.moving = true; n.walkPhase += dt * 9; }
    else { n.tx = n.homeX; n.ty = n.homeY; }
  }

  if (farmJoystick.active && (farmJoystick.dx || farmJoystick.dy)) {
    const rawX = farmJoystick.dx / farmJoystick.radius, rawY = farmJoystick.dy / farmJoystick.radius;
    const mag = Math.min(1, Math.hypot(rawX, rawY));
    if (mag > 0.08) {
      const nxInput = rawX / Math.max(1, Math.hypot(rawX, rawY));
      const nyInput = rawY / Math.max(1, Math.hypot(rawX, rawY));
      const fwdX = -Math.sin(camOrbit.yaw), fwdZ = -Math.cos(camOrbit.yaw);
      const rightX = Math.cos(camOrbit.yaw), rightZ = -Math.sin(camOrbit.yaw);
      const dirX = rightX * nxInput - fwdX * nyInput;
      const dirZ = rightZ * nxInput - fwdZ * nyInput;
      const moveAng = Math.atan2(dirZ, dirX);

      farmPlayer.angle = moveAng; farmPlayer.moving = true; farmPlayer.walkPhase += dt * 11 * mag;
      const speed = 195 * mag;
      const nx = farmPlayer.x + Math.cos(moveAng) * speed * dt;
      const ny = farmPlayer.y + Math.sin(moveAng) * speed * dt;
      if (canMoveTo(nx, farmPlayer.y)) farmPlayer.x = nx;
      if (canMoveTo(farmPlayer.x, ny)) farmPlayer.y = ny;
    } else farmPlayer.moving = false;
  } else farmPlayer.moving = false;

  animateEnvironment(dt, now / 1000);

  const shop = getNearbyShop(), tree = getNearbyTree(), mob = getNearbyMob(), npc = getNearbyNpc(), animal = getNearbyAnimal();
  if (farmZoneEl) {
    if (shop) farmZoneEl.textContent = `${shop.icon} ${shop.name}`;
    else if (mob) farmZoneEl.textContent = `${mob.icon} ${mob.name} (${mob.hp}HP)`;
    else if (tree) farmZoneEl.textContent = `🌲 Tree (${tree.hp}HP)`;
    else if (npc) farmZoneEl.textContent = `💬 ${npc.name}`;
    else if (animal) farmZoneEl.textContent = `${animal.icon} Pet ${animal.kind}`;
    else farmZoneEl.textContent = `🪵 ${farmLogs} | 🏘️ Village`;
  }
}

function drawHudOverlay(vw, vh) {
  if (!tHudCtx) return;
  const dpr = window.devicePixelRatio || 1;
  if (tHudCanvas.width !== vw * dpr || tHudCanvas.height !== vh * dpr) {
    tHudCanvas.width = vw * dpr; tHudCanvas.height = vh * dpr;
  }
  tHudCtx.setTransform(dpr, 0, 0, dpr, 0, 0); tHudCtx.clearRect(0, 0, vw, vh);

  // Floating 3D-projected feedback popups
  const nowPerf = performance.now();
  floatingTexts = floatingTexts.filter(ft => nowPerf - ft.born < ft.ttl);
  if (tCamera && floatingTexts.length) {
    tHudCtx.font = '800 13px sans-serif';
    tHudCtx.textAlign = 'center';
    for (const ft of floatingTexts) {
      const p = (nowPerf - ft.born) / ft.ttl;
      const v = new THREE.Vector3(ft.wx, ft.wy + p * 34, ft.wz).project(tCamera);
      if (v.z > 1) continue;
      const sx = (v.x * 0.5 + 0.5) * vw;
      const sy = (-v.y * 0.5 + 0.5) * vh;
      tHudCtx.globalAlpha = Math.max(0, 1 - p * p);
      tHudCtx.fillStyle = '#0f172a';
      tHudCtx.fillText(ft.text, sx + 1, sy + 1);
      tHudCtx.fillStyle = ft.color;
      tHudCtx.fillText(ft.text, sx, sy);
    }
    tHudCtx.globalAlpha = 1;
  }

  // Minimap
  const mapSize = Math.min(126, Math.max(92, Math.round(vw * 0.24))), mx = vw - mapSize - 12, my = 12, scale = mapSize / FARM_SIZE;
  tHudCtx.fillStyle = 'rgba(15, 28, 18, 0.88)'; tHudCtx.strokeStyle = '#d4a373'; tHudCtx.lineWidth = 2.5;
  tHudCtx.beginPath(); tHudCtx.roundRect(mx, my, mapSize, mapSize, 10); tHudCtx.fill(); tHudCtx.stroke();
  tHudCtx.save(); tHudCtx.beginPath(); tHudCtx.roundRect(mx, my, mapSize, mapSize, 10); tHudCtx.clip();
  tHudCtx.fillStyle = '#48813a'; tHudCtx.fillRect(mx, my, mapSize, mapSize);
  if (tRiverCurve) {
    tHudCtx.strokeStyle = '#0ea5e9';
    tHudCtx.lineWidth = Math.max(4, (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE * scale * 1.4);
    tHudCtx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const pt = tRiverCurve.getPointAt(i / 24);
      const px = mx + (pt.x + WORLD_OFFSET) * scale;
      const py = my + (pt.z + WORLD_OFFSET) * scale;
      if (i === 0) tHudCtx.moveTo(px, py); else tHudCtx.lineTo(px, py);
    }
    tHudCtx.stroke();
  }
  tHudCtx.fillStyle = '#735133'; tHudCtx.fillRect(mx + PLOT_MIN_X * FARM_TILE * scale, my + PLOT_MIN_Y * FARM_TILE * scale, (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE * scale, (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE * scale);
  for (const s of VILLAGE_SHOPS) {
    tHudCtx.fillStyle = '#' + s.roof.toString(16).padStart(6, '0');
    tHudCtx.fillRect(mx + s.tx * FARM_TILE * scale, my + s.ty * FARM_TILE * scale, s.w * FARM_TILE * scale, s.h * FARM_TILE * scale);
  }
  tHudCtx.fillStyle = '#ef4444';
  for (const m of FOREST_MOBS) if (m.hp > 0) {
    tHudCtx.beginPath(); tHudCtx.arc(mx + m.x * scale, my + m.y * scale, 2.5, 0, Math.PI * 2); tHudCtx.fill();
  }
  tHudCtx.fillStyle = '#fde047';
  tHudCtx.beginPath(); tHudCtx.arc(mx + farmPlayer.x * scale, my + farmPlayer.y * scale, 4, 0, Math.PI * 2); tHudCtx.fill();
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
  const vw = window.innerWidth, vh = window.innerHeight, nowMs = Date.now();
  const cycle = (nowMs % 120000) / 120000;
  const sunAng = cycle * Math.PI * 2;
  const nightAmt = Math.max(0, Math.min(1, (-Math.sin(sunAng) + 0.15) * 1.15));

  const daySky = new THREE.Color(0x7cc6fe);
  const duskSky = new THREE.Color(0xfb923c);
  const nightSky = new THREE.Color(0x0f172a);
  const curSky = daySky.clone();
  if (nightAmt < 0.5) curSky.lerp(duskSky, nightAmt * 1.15);
  else curSky.copy(duskSky).lerp(nightSky, (nightAmt - 0.5) * 2);

  tScene.background.copy(curSky);
  tScene.fog.color.copy(curSky);
  tAmbient.intensity = 0.92 - nightAmt * 0.52;
  tSun.intensity = 1.05 - nightAmt * 0.72;
  tSun.position.set(Math.cos(sunAng) * 650, Math.max(120, Math.sin(sunAng) * 760 + 220), 380);
  for (const wm of tWindowMats) wm.emissiveIntensity = 0.05 + nightAmt * 0.95;

  const p3 = to3D(farmPlayer.x, farmPlayer.y);
  tPlayerRig.root.position.set(p3.wx, 0, p3.wz);
  tPlayerRig.root.rotation.y = -farmPlayer.angle + Math.PI / 2;
  const swing = farmPlayer.moving ? Math.sin(farmPlayer.walkPhase) * 0.65 : 0;
  tPlayerRig.leftLeg.rotation.x = swing; tPlayerRig.rightLeg.rotation.x = -swing;
  tPlayerRig.leftArm.rotation.x = -swing * 0.8; tPlayerRig.rightArm.rotation.x = swing * 0.8;

  if (tSwordArc) {
    const active = performance.now() < swordSwingUntil;
    tSwordArc.visible = active;
    if (active) {
      tSwordArc.position.set(p3.wx, 18, p3.wz);
      tSwordArc.rotation.z = farmPlayer.angle - Math.PI / 2;
    }
  }

  if (tTargetBox) {
    const target = getTargetFarmTile();
    if (target) {
      const tc = to3D((target.tx + 0.5) * FARM_TILE, (target.ty + 0.5) * FARM_TILE);
      tTargetBox.visible = true; tTargetBox.position.set(tc.wx, 3.8, tc.wz);
      tTargetBox.material.color.setHex(isFarmPlotTile(target.tx, target.ty) ? 0x4ade80 : 0xfacc15);
    } else tTargetBox.visible = false;
  }

  const remotes = window.farmRemotePlayers || {};
  for (const [id, rp] of Object.entries(remotes)) {
    if (!tRemoteRigs[id]) {
      const rig = makeAvatarRig(OUTFIT_COLORS[(rp.paletteIdx || 1) % OUTFIT_COLORS.length], !!rp.wearingDress);
      tRemoteRigs[id] = rig; tScene.add(rig.root);
    }
    const r3 = to3D(rp.x || 0, rp.y || 0);
    tRemoteRigs[id].root.position.set(r3.wx, 0, r3.wz);
    tRemoteRigs[id].root.rotation.y = -(rp.angle || 0) + Math.PI / 2;
  }
  for (const id of Object.keys(tRemoteRigs)) {
    if (!remotes[id]) { tScene.remove(tRemoteRigs[id].root); delete tRemoteRigs[id]; }
  }

  for (const n of AI_NPCS) {
    const n3 = to3D(n.x, n.y), rig = tNpcRigs[n.id];
    rig.root.position.set(n3.wx, 0, n3.wz); rig.root.rotation.y = -n.angle + Math.PI / 2;
    const nSwing = n.moving ? Math.sin(n.walkPhase) * 0.55 : 0;
    rig.leftLeg.rotation.x = nSwing; rig.rightLeg.rotation.x = -nSwing;
  }
  FARM_ANIMALS.forEach((a, i) => {
    const a3 = to3D(a.x, a.y), rig = tAnimalRigs[i];
    if (!rig) return;
    rig.root.position.set(a3.wx, Math.abs(Math.sin(a.bob)) * 2.2, a3.wz);
    rig.root.rotation.y = a.angle || 0;
    const lSwing = Math.sin(a.walk) * 0.45;
    rig.legs.forEach((leg, idx) => { leg.rotation.x = idx % 2 === 0 ? lSwing : -lSwing; });
  });
  sync3DFarmTiles(nowMs);

  const horiz = Math.cos(camOrbit.pitch) * camOrbit.dist;
  const targetCamX = p3.wx + Math.sin(camOrbit.yaw) * horiz;
  const targetCamY = Math.max(48, Math.sin(camOrbit.pitch) * camOrbit.dist);
  const targetCamZ = p3.wz + Math.cos(camOrbit.yaw) * horiz;
  camCurrentPos.x += (targetCamX - camCurrentPos.x) * 0.16;
  camCurrentPos.y += (targetCamY - camCurrentPos.y) * 0.16;
  camCurrentPos.z += (targetCamZ - camCurrentPos.z) * 0.16;
  tCamera.position.set(camCurrentPos.x, camCurrentPos.y, camCurrentPos.z);
  tCamera.lookAt(p3.wx, 28, p3.wz);
  tRenderer.setSize(vw, vh, false); tCamera.aspect = vw / vh; tCamera.updateProjectionMatrix();
  tRenderer.render(tScene, tCamera); drawHudOverlay(vw, vh);
};

function farmLoop(now) {
  if (!window.farmActive) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - farmLastTime) / 1000));
  farmLastTime = now; stepFarm(dt); window.renderFarm();
  if (now - farmLastSync > 90) { farmLastSync = now; window.syncFarmPlayer?.(farmPlayer, farmTool); }
  farmRAF = requestAnimationFrame(farmLoop);
}

function updateFarmJoystick(sx, sy) {
  const dx = sx - farmJoystick.originX, dy = sy - farmJoystick.originY, dist = Math.hypot(dx, dy);
  farmJoystick.dx = dx; farmJoystick.dy = dy;
  if (dist > 4) {
    const c = Math.min(dist, farmJoystick.radius);
    farmJoystick.knobX = farmJoystick.originX + (dx / dist) * c;
    farmJoystick.knobY = farmJoystick.originY + (dy / dist) * c;
  } else {
    farmJoystick.knobX = farmJoystick.originX;
    farmJoystick.knobY = farmJoystick.originY;
  }
}

window.farmPointerDown = e => {
  if (!window.farmActive) return;
  if (typeof canvas !== 'undefined' && canvas?.setPointerCapture) {
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  }
  if (e.clientX < window.innerWidth * 0.5 && !farmJoystick.active) {
    farmJoystick = { active: true, pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, knobX: e.clientX, knobY: e.clientY, radius: 54, dx: 0, dy: 0 };
  } else if (!camOrbit.active) {
    camOrbit = { ...camOrbit, active: true, pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
  }
};
window.farmPointerMove = e => {
  if (!window.farmActive) return;
  if (farmJoystick.active && farmJoystick.pointerId === e.pointerId) updateFarmJoystick(e.clientX, e.clientY);
  if (camOrbit.active && camOrbit.pointerId === e.pointerId) {
    const dx = e.clientX - camOrbit.lastX, dy = e.clientY - camOrbit.lastY;
    camOrbit.lastX = e.clientX; camOrbit.lastY = e.clientY;
    camOrbit.yaw -= dx * 0.0085;
    camOrbit.pitch = Math.max(0.24, Math.min(1.22, camOrbit.pitch + dy * 0.007));
  }
};
window.farmPointerUp = e => {
  if (farmJoystick.active && farmJoystick.pointerId === e.pointerId) {
    farmJoystick.active = false; farmJoystick.pointerId = null; farmJoystick.dx = farmJoystick.dy = 0;
  }
  if (camOrbit.active && camOrbit.pointerId === e.pointerId) {
    camOrbit.active = false; camOrbit.pointerId = null;
  }
};
