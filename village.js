const FARM_GRID = 56, FARM_TILE = 52, FARM_SIZE = FARM_GRID * FARM_TILE;
const PLOT_MIN_X = 8, PLOT_MAX_X = 19, PLOT_MIN_Y = 12, PLOT_MAX_Y = 23;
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
const BOUTIQUE_OUTFITS = [
  { id: 'pink', name: 'Rose Dress', price: 85, color: 0xec4899, hat: 0xfbcfe8, icon: '👗' },
  { id: 'royal', name: 'Royal Gown', price: 95, color: 0x2563eb, hat: 0xbfdbfe, icon: '💙' },
  { id: 'emerald', name: 'Emerald Tunic', price: 110, color: 0x059669, hat: 0xa7f3d0, icon: '💚' }
];
const FARM_TOOL_ICONS = {
  hoe: '⛏️', water: '💧', harvest: '🧺', axe: '🪓', sword: '⚔️', lantern: '🏮',
  rain_charm: '🚿', turnip: '🥬', strawberry: '🍓', sunflower: '🌻'
};
const OUTFIT_COLORS = [0x2563eb, 0xdc2626, 0x16a34a, 0x9333ea];

// Densely populated village houses (farm plot 8..19, 12..23 untouched)
const VILLAGE_HOUSES = [
  { tx: 3, ty: 3, w: 3, h: 2, roof: 0xb91c1c, wall: 0xf8fafc },
  { tx: 9, ty: 3, w: 3, h: 2, roof: 0x0f766e, wall: 0xfef3c7 },
  { tx: 15, ty: 3, w: 3, h: 2, roof: 0x1d4ed8, wall: 0xf1f5f9 },
  { tx: 29, ty: 3, w: 3, h: 2, roof: 0xbe123c, wall: 0xffe4e6 },
  { tx: 3, ty: 14, w: 3, h: 2, roof: 0x7c2d12, wall: 0xfde68a },
  { tx: 3, ty: 27, w: 3, h: 2, roof: 0x047857, wall: 0xecfdf5 },
  { tx: 4, ty: 33, w: 3, h: 2, roof: 0x9f1239, wall: 0xfff1f2 },
  { tx: 11, ty: 32, w: 3, h: 2, roof: 0x6d28d9, wall: 0xf3e8ff },
  { tx: 16, ty: 32, w: 3, h: 2, roof: 0x0369a1, wall: 0xe0f2fe },
  { tx: 22, ty: 32, w: 3, h: 2, roof: 0x9a3412, wall: 0xffedd5 },
  { tx: 29, ty: 32, w: 3, h: 2, roof: 0x15803d, wall: 0xf0fdf4 },
  { tx: 46, ty: 14, w: 3, h: 2, roof: 0xbe123c, wall: 0xffe4e6 },
  { tx: 46, ty: 28, w: 3, h: 2, roof: 0x0369a1, wall: 0xe0f2fe },
  { tx: 46, ty: 40, w: 3, h: 2, roof: 0x4338ca, wall: 0xe0e7ff },
  { tx: 41, ty: 41, w: 3, h: 2, roof: 0xb45309, wall: 0xfef3c7 },
  { tx: 14, ty: 48, w: 3, h: 2, roof: 0x0f766e, wall: 0xccfbf1 }
];

const VILLAGE_SHOPS = [
  { id: 'gifts', name: 'GIFT SHOP', icon: '🎁', tx: 23, ty: 6, w: 4, h: 2, roof: 0xb83b5e, doorX: 25 },
  { id: 'food', name: 'FOOD SHOP', icon: '🍞', tx: 28, ty: 18, w: 3, h: 2, roof: 0x1d6fa5, doorX: 29.5 },
  { id: 'gear', name: 'GEAR SHOP', icon: '🪓', tx: 43, ty: 21, w: 4, h: 2, roof: 0xd97706, doorX: 45 }
];

// Enterable Dress Boutique (open front doorway, roof fades when player enters)
const DRESS_SHOP = { tx: 22, ty: 23, w: 5, h: 4, roof: 0xdb2777, doorMinX: 23.8, doorMaxX: 25.2 };

// Village Landmarks
const MARKET_STALL = { tx: 24, ty: 9 };
const VILLAGE_WELL = { tx: 26, ty: 13 };
const NOTICE_BOARD = { tx: 21, ty: 10 };
const CAMPFIRE_POS = { tx: 31, ty: 25 };
const TEMPLE_RECT = { tx: 44, ty: 5, w: 5, h: 4 };
const PARK_RECT = { tx: 10, ty: 38, w: 9, h: 7 };
const PLAYGROUND_RECT = { tx: 22, ty: 39, w: 8, h: 6 };
const WINDMILL_POS = { tx: 5, ty: 19 };
const POND_RECT = { tx: 29, ty: 11, w: 3, h: 3 };
const PIER_RECT = { tx: 25, ty: 53, w: 3, h: 5 };

const RIVER_MIN_TX = 36, RIVER_MAX_TX = 38;
const BRIDGE_TYS = [10, 19.5, 29, 36.5];

const TREE_SPOTS = [
  [1,1],[6,1],[13,1],[20,1],[28,1],[33,1],[42,1],[51,1],[54,6],
  [1,8],[1,22],[1,34],[1,44],[5,48],[16,49],[21,49],[32,48],
  [41,11],[52,13],[53,24],[42,30],[52,36],[43,47],[51,49],[33,27],[29,6],
  [7,24],[7,28],[8,42],[8,46],[20,46],[31,43],[32,40],[49,18],[49,32],
  [51,22],[52,42],[2,18]
];
let villageTrees = TREE_SPOTS.map(([tx, ty], i) => ({
  id: `t_${i}`, tx, ty, hp: 3, maxHp: 3, cutAt: 0, respawnMs: 28000, shakeUntil: 0, mesh: null
}));

const FOREST_MOBS = [
  { id: 'm1', name: 'Slime', icon: '🟢', color: 0x22c55e, x: 45 * FARM_TILE, y: 12 * FARM_TILE, hx: 45 * FARM_TILE, hy: 12 * FARM_TILE, hp: 40, maxHp: 40, deadAt: 0, hitUntil: 0, bob: 0, mesh: null },
  { id: 'm2', name: 'Wolf', icon: '🐺', color: 0x64748b, x: 49 * FARM_TILE, y: 34 * FARM_TILE, hx: 49 * FARM_TILE, hy: 34 * FARM_TILE, hp: 60, maxHp: 60, deadAt: 0, hitUntil: 0, bob: 1.4, mesh: null },
  { id: 'm3', name: 'Slime', icon: '🟢', color: 0x10b981, x: 5 * FARM_TILE, y: 42 * FARM_TILE, hx: 5 * FARM_TILE, hy: 42 * FARM_TILE, hp: 40, maxHp: 40, deadAt: 0, hitUntil: 0, bob: 2.3, mesh: null },
  { id: 'm4', name: 'Wolf', icon: '🐺', color: 0x475569, x: 44 * FARM_TILE, y: 44 * FARM_TILE, hx: 44 * FARM_TILE, hy: 44 * FARM_TILE, hp: 60, maxHp: 60, deadAt: 0, hitUntil: 0, bob: 0.7, mesh: null }
];

window.farmActive = false;
window.farmRemotePlayers = {};
window.farmTiles = {};
window.farmWearingDress = false;

let farmRAF = null, farmLastTime = 0, farmLastSync = 0;
let farmCategory = 'tools', farmTool = 'hoe', farmGold = 45, farmStamina = 100, farmLogs = 0;
let ownedGear = { axe: false, sword: false, rainCharm: 0 };
let ownedOutfits = { pink: false, royal: false, emerald: false };
let activeOutfit = null;
let giftBag = {}, foodBag = {}, receivedGifts = [], sentGifts = {}, shopTab = 'gifts';
let farmPlayer = { x: 14 * FARM_TILE, y: 26 * FARM_TILE, angle: -Math.PI / 2, paletteIdx: 0, walkPhase: 0, moving: false, poseType: null, swingSeat: null };
let swordSwingUntil = 0;
let floatingTexts = [];
let interactionCooldowns = { bell: 0, board: 0, fish: 0, camp: 0, bench: 0, slide: 0, swing: 0, picnic: 0, gift: 0 };
let playerPose = { type: null, until: 0, x: 0, y: 0, angle: 0, startTime: 0, seat: 'left' };
let lastActionIcon = '';

let farmJoystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 54, dx: 0, dy: 0 };
let camOrbit = { active: false, pointerId: null, lastX: 0, lastY: 0, yaw: 0.32, pitch: 0.68, dist: 330 };
let camCurrentPos = { x: 0, y: 220, z: 220 };

const AI_NPCS = [
  { id: 'aarav', name: 'Aarav', x: 15 * FARM_TILE, y: 10 * FARM_TILE, homeX: 15 * FARM_TILE, homeY: 10 * FARM_TILE, tx: 18 * FARM_TILE, ty: 10 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 2, lines: ['Dry crops wither! Keep watering.', 'Try walking right inside the Dress Shop!', 'Visit the Well in the plaza for fresh water.'] },
  { id: 'meera', name: 'Meera', x: 24.5 * FARM_TILE, y: 28 * FARM_TILE, homeX: 24.5 * FARM_TILE, homeY: 28 * FARM_TILE, tx: 22 * FARM_TILE, ty: 28 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 3, lines: ['The mannequins inside the Dress Shop have new gowns!', 'All 4 bridges cross the river now.', 'Logs sell great in Gear Shop!'] },
  { id: 'kabir', name: 'Kabir', x: 28 * FARM_TILE, y: 21 * FARM_TILE, homeX: 28 * FARM_TILE, homeY: 21 * FARM_TILE, tx: 25 * FARM_TILE, ty: 21 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 1, lines: ['Food Shop door is right here!', 'Both swings work at once for couples!', 'Watch out for wolves past the bridges.'] },
  { id: 'pujari', name: 'Pandit ji', x: 46.5 * FARM_TILE, y: 10.2 * FARM_TILE, homeX: 46.5 * FARM_TILE, homeY: 10.2 * FARM_TILE, tx: 46.5 * FARM_TILE, ty: 10.2 * FARM_TILE, angle: Math.PI / 2, walkPhase: 0, moving: false, pauseAt: 999999999, lineIdx: 0, paletteIdx: 1, lines: ['Blessings to your farm and village!', 'Ring the temple bell for good fortune.'] },
  { id: 'rohan', name: 'Rohan', x: 26 * FARM_TILE, y: 51.5 * FARM_TILE, homeX: 26 * FARM_TILE, homeY: 51.5 * FARM_TILE, tx: 26 * FARM_TILE, ty: 54 * FARM_TILE, angle: Math.PI / 2, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 0, lines: ['Walk out on the pier and press Action to fish!', 'Ocean breeze feels awesome today.'] },
  { id: 'sunita', name: 'Sunita', x: 14 * FARM_TILE, y: 40 * FARM_TILE, homeX: 14 * FARM_TILE, homeY: 40 * FARM_TILE, tx: 16 * FARM_TILE, ty: 42 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, lineIdx: 0, paletteIdx: 3, lines: ['Sit on the park benches or picnic blanket together!', 'I love the fountain in the center.'] }
];

const FARM_ANIMALS = [
  { kind: 'cow', icon: '🐄', color: 0xf8fafc, x: 10 * FARM_TILE, y: 28 * FARM_TILE, hx: 10 * FARM_TILE, hy: 28 * FARM_TILE, tx: 13 * FARM_TILE, ty: 28 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 0, petAt: 0, sound: 'Moo!' },
  { kind: 'sheep', icon: '🐑', color: 0xfef3c7, x: 42 * FARM_TILE, y: 15 * FARM_TILE, hx: 42 * FARM_TILE, hy: 15 * FARM_TILE, tx: 44 * FARM_TILE, ty: 16 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 2.1, petAt: 0, sound: 'Baa!' },
  { kind: 'chicken', icon: '🐔', color: 0xfde047, x: 22 * FARM_TILE, y: 11 * FARM_TILE, hx: 22 * FARM_TILE, hy: 11 * FARM_TILE, tx: 25 * FARM_TILE, ty: 11 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 3.0, petAt: 0, sound: 'Cluck!' },
  { kind: 'cow', icon: '🐄', color: 0xe2e8f0, x: 13 * FARM_TILE, y: 29 * FARM_TILE, hx: 13 * FARM_TILE, hy: 29 * FARM_TILE, tx: 15 * FARM_TILE, ty: 27 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 1.2, petAt: 0, sound: 'Moo!' },
  { kind: 'sheep', icon: '🐑', color: 0xf1f5f9, x: 18 * FARM_TILE, y: 39 * FARM_TILE, hx: 18 * FARM_TILE, hy: 39 * FARM_TILE, tx: 15 * FARM_TILE, ty: 41 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 0.5, petAt: 0, sound: 'Baa!' },
  { kind: 'chicken', icon: '🐔', color: 0xfdba74, x: 31 * FARM_TILE, y: 22 * FARM_TILE, hx: 31 * FARM_TILE, hy: 22 * FARM_TILE, tx: 33 * FARM_TILE, ty: 24 * FARM_TILE, angle: 0, walk: 0, pauseAt: 0, bob: 1.7, petAt: 0, sound: 'Cluck!' }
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
  floatingTexts.push({ wx, wy, wz, text, color, born: performance.now(), ttl: 1100 });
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

// 2-tier lower UI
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

  const defs = [['tools', '🛠️ Tools'], ['crops', '🌱 Crops'], ['gear', '⚔️ Gear']];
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
      syncActionButtonIcon(true);
      renderCategoryDock();
    };
    dockCatsRow.appendChild(b);
  }

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.dataset.role = 'toggleDock';
  toggleBtn.style.cssText = [
    'border:1px solid rgba(255,255,255,0.16);border-radius:999px;padding:4px 9px;',
    'font-weight:800;font-size:11px;cursor:pointer;background:rgba(30,41,59,0.9);color:#f8fafc;'
  ].join('');
  toggleBtn.onclick = () => { dockCollapsed = !dockCollapsed; renderCategoryDock(); };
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
  const ic = document.createElement('span'); ic.textContent = icon; ic.style.cssText = 'font-size:17px;line-height:1.1;';
  const lb = document.createElement('span'); lb.textContent = label; lb.style.cssText = 'font-size:10px;font-weight:800;margin-top:2px;white-space:nowrap;';
  b.appendChild(ic); b.appendChild(lb);
  if (sub) {
    const sb = document.createElement('span'); sb.textContent = sub;
    sb.style.cssText = 'font-size:9px;font-weight:700;color:#fde68a;line-height:1;margin-top:1px;';
    b.appendChild(sb);
  }
  if (badge) {
    const bd = document.createElement('span'); bd.textContent = badge;
    bd.style.cssText = 'position:absolute;top:-5px;right:-4px;padding:1px 5px;border-radius:999px;font-size:9px;font-weight:900;background:#0f172a;color:#fde047;border:1px solid rgba(250,204,21,0.55);';
    b.appendChild(bd);
  }
  b.onclick = () => {
    if (disabled) return;
    if (id) { farmTool = id; syncActionButtonIcon(true); }
    onClick?.(); renderCategoryDock();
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
        const earn = farmLogs * 8; farmLogs = 0; farmGold += earn;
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
let tDressRoof = null, tMannequins = [], tWindmillBlades = null, tFountainWater = null;
let tBridgeRects = [], tParkBenches = [], tPicnicSpot = null, tSlideSpot = null, tSwingSpot = null, tSwingGroup = null, tCampFlame = null;
let lastVW = 0, lastVH = 0;
const WORLD_OFFSET = FARM_SIZE / 2;

function to3D(x, y) { return { wx: x - WORLD_OFFSET, wz: y - WORLD_OFFSET }; }

function tagFarmManaged(obj, kind = 'world') {
  if (!obj) return obj;
  obj.userData = Object.assign({}, obj.userData, { farmManaged: true, farmKind: kind });
  obj.traverse(child => {
    child.userData = Object.assign({}, child.userData, { farmManaged: true, farmKind: kind });
  });
  return obj;
}

function makeContactShadow(radius = 16) {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 14),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.28, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2; m.position.y = 0.8; return m;
}

function getRiverCurve() {
  const baseX = ((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET;
  const pts = [
    new THREE.Vector3(baseX - 130, 2.6, -WORLD_OFFSET - 160),
    new THREE.Vector3(baseX + 55,  2.6, -WORLD_OFFSET * 0.6),
    new THREE.Vector3(baseX - 64,  2.6, -WORLD_OFFSET * 0.22),
    new THREE.Vector3(baseX + 8,   2.6, 19.5 * FARM_TILE - WORLD_OFFSET),
    new THREE.Vector3(baseX + 84,  2.6, WORLD_OFFSET * 0.24),
    new THREE.Vector3(baseX - 48,  2.6, WORLD_OFFSET * 0.66),
    new THREE.Vector3(baseX + 34,  2.6, WORLD_OFFSET + 200)
  ];
  return new THREE.CatmullRomCurve3(pts);
}

function getRiverXAtZ(targetZ) {
  if (!tRiverCurve) return ((RIVER_MIN_TX + RIVER_MAX_TX + 1) / 2) * FARM_TILE - WORLD_OFFSET;
  let bestX = 0, bestDist = Infinity;
  for (let i = 0; i <= 140; i++) {
    const p = tRiverCurve.getPointAt(i / 140);
    const d = Math.abs(p.z - targetZ);
    if (d < bestDist) { bestDist = d; bestX = p.x; }
  }
  return bestX;
}

function buildRibbonGeometry(curve, segments, halfWidthFn, yLift) {
  const positions = [], uvs = [], indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, p = curve.getPointAt(t), tan = curve.getTangentAt(t);
    const sideX = -tan.z, sideZ = tan.x, w = halfWidthFn(t);
    positions.push(p.x - sideX * w, yLift, p.z - sideZ * w);
    positions.push(p.x + sideX * w, yLift, p.z + sideZ * w);
    uvs.push(0, t * 18, 1, t * 18);
    if (i < segments) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices); geom.computeVertexNormals(); return geom;
}

function buildCurvedRiverMesh(curve) {
  const group = new THREE.Group();
  const baseHalfW = ((RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE) * 0.66;
  group.add(new THREE.Mesh(
    buildRibbonGeometry(curve, 110, t => baseHalfW * 1.24 * (0.92 + 0.16 * Math.sin(t * Math.PI * 3)), 1.6),
    new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.95, side: THREE.DoubleSide })
  ));
  group.add(new THREE.Mesh(
    buildRibbonGeometry(curve, 110, t => baseHalfW * (0.92 + 0.18 * Math.sin(t * Math.PI * 3)), 2.8),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.25, roughness: 0.16, metalness: 0.12,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    })
  ));
  tRiverRipples = [];
  const rippleMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 24; i++) {
    const seg = new THREE.Mesh(new THREE.RingGeometry(7, 16, 12), rippleMat.clone());
    seg.rotation.x = -Math.PI / 2;
    const phase = i / 24, pt = curve.getPointAt(phase);
    seg.position.set(pt.x, 3.2, pt.z); group.add(seg);
    tRiverRipples.push({ mesh: seg, phase, speed: 0.032 + (i % 3) * 0.01 });
  }
  tRiverSwimmers = [];
  for (let i = 0; i < 8; i++) {
    const swimmer = new THREE.Group();
    const isDuck = i % 2 === 0;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 3.5, 15, 8), new THREE.MeshStandardMaterial({ color: isDuck ? 0xfef08a : 0xf97316, roughness: 0.35 }));
    body.rotation.x = Math.PI / 2; swimmer.add(body);
    if (isDuck) {
      const head = new THREE.Mesh(new THREE.SphereGeometry(4.4, 8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      head.position.set(0, 5, 5); swimmer.add(head);
    }
    group.add(swimmer);
    tRiverSwimmers.push({ mesh: swimmer, phase: i / 8, offset: ((i % 3) - 1) * 18, speed: 0.02 + (i % 2) * 0.012, bobPhase: i * 1.1 });
  }
  return tagFarmManaged(group, 'world');
}

function buildAllBridges() {
  const g = new THREE.Group();
  const bMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture('#a66f42', '#4a2e1b') });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x5c3422, roughness: 0.85 });
  tBridgeRects = [];

  for (const ty of BRIDGE_TYS) {
    const bz = (ty + 0.5) * FARM_TILE - WORLD_OFFSET;
    const bx = getRiverXAtZ(bz);
    const lenX = 390;
    const widZ = FARM_TILE * 3.1;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(lenX, 8, widZ), bMat);
    deck.position.set(bx, 6.2, bz); deck.castShadow = true; deck.receiveShadow = true; g.add(deck);

    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(lenX, 5, 6), railMat);
      rail.position.set(bx, 18, bz + side * (widZ / 2 - 4)); rail.castShadow = true; g.add(rail);
      for (let px = -lenX / 2 + 12; px <= lenX / 2 - 12; px += 90) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(8, 16, 8), railMat);
        post.position.set(bx + px, 12, bz + side * (widZ / 2 - 4)); g.add(post);
      }
    }

    tBridgeRects.push({
      minX: (bx + WORLD_OFFSET) - lenX / 2 - 10,
      maxX: (bx + WORLD_OFFSET) + lenX / 2 + 10,
      minY: (bz + WORLD_OFFSET) - widZ / 2 + 8,
      maxY: (bz + WORLD_OFFSET) + widZ / 2 - 8
    });
  }
  return tagFarmManaged(g, 'world');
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
  return tagFarmManaged(g, 'world');
}

function buildNoticeBoard() {
  const g = new THREE.Group();
  const cx = (NOTICE_BOARD.tx + 0.5) * FARM_TILE - WORLD_OFFSET;
  const cz = (NOTICE_BOARD.ty + 0.5) * FARM_TILE - WORLD_OFFSET;
  const wood = new THREE.MeshStandardMaterial({ color: 0x7c4a24 });
  for (const ox of [-16, 16]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(5, 38, 5), wood);
    post.position.set(cx + ox, 19, cz); g.add(post);
  }
  const board = new THREE.Mesh(new THREE.BoxGeometry(44, 28, 4), new THREE.MeshStandardMaterial({ color: 0xd4a373 }));
  board.position.set(cx, 32, cz); board.castShadow = true; g.add(board);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  paper.position.set(cx - 8, 32, cz + 2.5); g.add(paper);
  return tagFarmManaged(g, 'world');
}

function buildCampfire() {
  const g = new THREE.Group();
  const cx = (CAMPFIRE_POS.tx + 0.5) * FARM_TILE - WORLD_OFFSET;
  const cz = (CAMPFIRE_POS.ty + 0.5) * FARM_TILE - WORLD_OFFSET;
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(6), stoneMat);
    st.position.set(cx + Math.cos(a) * 18, 4, cz + Math.sin(a) * 18); g.add(st);
  }
  const logMat = new THREE.MeshStandardMaterial({ color: 0x5c3422 });
  const l1 = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 28, 6), logMat);
  l1.rotation.z = Math.PI / 2; l1.position.set(cx, 5, cz); g.add(l1);
  const l2 = l1.clone(); l2.rotation.y = Math.PI / 2; g.add(l2);
  tCampFlame = new THREE.Mesh(new THREE.ConeGeometry(9, 24, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  tCampFlame.position.set(cx, 16, cz); g.add(tCampFlame);
  const light = new THREE.PointLight(0xfb923c, 1.35, 190);
  light.position.set(cx, 24, cz); g.add(light);
  return tagFarmManaged(g, 'world');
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
  return tagFarmManaged(g, 'world');
}

function buildDressShop() {
  const g = new THREE.Group();
  const s = DRESS_SHOP;
  const bw = s.w * FARM_TILE, bd = s.h * FARM_TILE, bh = 72;
  const cx = (s.tx + s.w / 2) * FARM_TILE - WORLD_OFFSET;
  const cz = (s.ty + s.h / 2) * FARM_TILE - WORLD_OFFSET;

  const fc = document.createElement('canvas'); fc.width = 64; fc.height = 64;
  const fg = fc.getContext('2d');
  fg.fillStyle = '#fdf2f8'; fg.fillRect(0, 0, 64, 64);
  fg.fillStyle = '#fbcfe8'; fg.fillRect(0, 0, 32, 32); fg.fillRect(32, 32, 32, 32);
  const fTex = new THREE.CanvasTexture(fc); fTex.wrapS = fTex.wrapT = THREE.RepeatWrapping; fTex.repeat.set(6, 5);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(bw, 2.5, bd), new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.4 }));
  floor.position.set(cx, 1.5, cz); floor.receiveShadow = true; g.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.78, side: THREE.DoubleSide });
  const t = 8;
  const backW = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, t), wallMat);
  backW.position.set(cx, bh / 2, cz - bd / 2 + t / 2); backW.castShadow = true; g.add(backW);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(t, bh, bd), wallMat);
  leftW.position.set(cx - bw / 2 + t / 2, bh / 2, cz); leftW.castShadow = true; g.add(leftW);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(t, bh, bd), wallMat);
  rightW.position.set(cx + bw / 2 - t / 2, bh / 2, cz); rightW.castShadow = true; g.add(rightW);
  const sideW = (bw - 72) / 2;
  const fLeft = new THREE.Mesh(new THREE.BoxGeometry(sideW, bh, t), wallMat);
  fLeft.position.set(cx - bw / 2 + sideW / 2, bh / 2, cz + bd / 2 - t / 2); g.add(fLeft);
  const fRight = new THREE.Mesh(new THREE.BoxGeometry(sideW, bh, t), wallMat);
  fRight.position.set(cx + bw / 2 - sideW / 2, bh / 2, cz + bd / 2 - t / 2); g.add(fRight);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(76, 18, t), wallMat);
  lintel.position.set(cx, bh - 9, cz + bd / 2 - t / 2); g.add(lintel);

  const mat = new THREE.Mesh(new THREE.BoxGeometry(62, 1.5, 22), new THREE.MeshStandardMaterial({ color: 0xdb2777 }));
  mat.position.set(cx, 2.2, cz + bd / 2 + 6); g.add(mat);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(78, 22, 22), new THREE.MeshStandardMaterial({ color: 0x831843, roughness: 0.5 }));
  counter.position.set(cx, 12, cz - bd / 2 + 26); g.add(counter);
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(44, 52, 3), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.65, roughness: 0.1 }));
  mirror.position.set(cx - bw / 2 + 12, 30, cz); mirror.rotation.y = Math.PI / 2; g.add(mirror);

  tMannequins = [];
  BOUTIQUE_OUTFITS.forEach((out, idx) => {
    const mx = cx + (idx - 1) * 66;
    const mz = cz + 6;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 6, 16), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 }));
    ped.position.set(mx, 5, mz); g.add(ped);
    const man = tagFarmManaged(new THREE.Group(), 'mannequin');
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 22, 8), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    stand.position.y = 14; man.add(stand);
    const gown = new THREE.Mesh(new THREE.ConeGeometry(13, 30, 14), new THREE.MeshStandardMaterial({ color: out.color, roughness: 0.45 }));
    gown.position.y = 26; gown.castShadow = true; man.add(gown);
    const bust = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 5.5, 11, 10), new THREE.MeshStandardMaterial({ color: out.color }));
    bust.position.y = 40; man.add(bust);
    const head = new THREE.Mesh(new THREE.SphereGeometry(6.5, 12, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    head.position.y = 51; man.add(head);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(10, 11, 2.5, 14), new THREE.MeshStandardMaterial({ color: out.hat }));
    hat.position.y = 57; man.add(hat);
    man.position.set(mx, 6, mz); g.add(man);
    tMannequins.push({ outfit: out, group: man, wx: (s.tx + s.w / 2) * FARM_TILE + (idx - 1) * 66, wy: (s.ty + s.h / 2) * FARM_TILE + 6 });
  });

  const interiorLight = new THREE.PointLight(0xffe4e6, 1.15, 220);
  interiorLight.position.set(cx, 54, cz); g.add(interiorLight);

  const roofMat = new THREE.MeshStandardMaterial({ color: s.roof, roughness: 0.55, transparent: true, opacity: 1 });
  tDressRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(bw, bd) * 0.72, 42, 4), roofMat);
  tDressRoof.rotation.y = Math.PI / 4; tDressRoof.position.set(cx, bh + 21, cz); tDressRoof.castShadow = true; g.add(tDressRoof);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(bw * 0.76, 26),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('👗', 'DRESS SHOP', '#fce7f3'), side: THREE.DoubleSide })
  );
  sign.position.set(cx, bh + 18, cz + bd / 2 + 6); g.add(sign);
  return tagFarmManaged(g, 'world');
}

function buildVillageWell() {
  const g = new THREE.Group();
  const cx = (VILLAGE_WELL.tx + 0.5) * FARM_TILE - WORLD_OFFSET;
  const cz = (VILLAGE_WELL.ty + 0.5) * FARM_TILE - WORLD_OFFSET;
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(24, 26, 22, 12), stoneMat);
  base.position.set(cx, 11, cz); base.castShadow = true; g.add(base);
  const water = new THREE.Mesh(new THREE.CircleGeometry(18, 12), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.2 }));
  water.rotation.x = -Math.PI / 2; water.position.set(cx, 19, cz); g.add(water);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a24 });
  for (const ox of [-20, 20]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(5, 42, 5), woodMat);
    post.position.set(cx + ox, 34, cz); post.castShadow = true; g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(34, 22, 4), new THREE.MeshStandardMaterial({ color: 0x9a3412 }));
  roof.rotation.y = Math.PI / 4; roof.position.set(cx, 62, cz); roof.castShadow = true; g.add(roof);
  return tagFarmManaged(g, 'world');
}

function buildTemple() {
  const g = new THREE.Group();
  const t = TEMPLE_RECT;
  const bw = t.w * FARM_TILE, bd = t.h * FARM_TILE;
  const cx = (t.tx + t.w / 2) * FARM_TILE - WORLD_OFFSET;
  const cz = (t.ty + t.h / 2) * FARM_TILE - WORLD_OFFSET;
  const marble = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const saffron = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.6, roughness: 0.3 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(bw, 14, bd), marble);
  plinth.position.set(cx, 7, cz); plinth.receiveShadow = true; g.add(plinth);
  const sanctum = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.62, 68, bd * 0.56), marble);
  sanctum.position.set(cx, 48, cz - 14); sanctum.castShadow = true; g.add(sanctum);

  const s1 = new THREE.Mesh(new THREE.ConeGeometry(54, 52, 4), saffron);
  s1.rotation.y = Math.PI / 4; s1.position.set(cx, 108, cz - 14); s1.castShadow = true; g.add(s1);
  const s2 = new THREE.Mesh(new THREE.ConeGeometry(32, 44, 4), saffron);
  s2.rotation.y = Math.PI / 4; s2.position.set(cx, 142, cz - 14); g.add(s2);
  const kalash = new THREE.Mesh(new THREE.SphereGeometry(8, 10, 10), goldMat);
  kalash.position.set(cx, 168, cz - 14); g.add(kalash);

  for (const ox of [-58, 58]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 56, 8), marble);
    pil.position.set(cx + ox, 42, cz + bd / 2 - 22); pil.castShadow = true; g.add(pil);
  }
  const bell = new THREE.Mesh(new THREE.ConeGeometry(8, 14, 10), goldMat);
  bell.position.set(cx, 54, cz + bd / 2 - 22); g.add(bell);
  const diya = new THREE.PointLight(0xf97316, 1.3, 210);
  diya.position.set(cx, 38, cz + 20); g.add(diya);

  const sign = new THREE.Mesh(new THREE.PlaneGeometry(140, 26), new THREE.MeshBasicMaterial({ map: makeSignTexture('🛕', 'TEMPLE', '#ffedd5'), side: THREE.DoubleSide }));
  sign.position.set(cx, 92, cz + bd / 2 + 4); g.add(sign);
  return tagFarmManaged(g, 'world');
}

function buildPark() {
  const g = new THREE.Group();
  const p = PARK_RECT;
  const cx = (p.tx + p.w / 2) * FARM_TILE - WORLD_OFFSET;
  const cz = (p.ty + p.h / 2) * FARM_TILE - WORLD_OFFSET;
  const pw = p.w * FARM_TILE, pd = p.h * FARM_TILE;

  const lawn = new THREE.Mesh(new THREE.BoxGeometry(pw, 1.8, pd), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.9 }));
  lawn.position.set(cx, 0.9, cz); lawn.receiveShadow = true; g.add(lawn);

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(42, 46, 14, 18), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 }));
  basin.position.set(cx, 7, cz); basin.castShadow = true; g.add(basin);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(36, 18), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(cx, 14.2, cz); g.add(pool);
  tFountainWater = new THREE.Mesh(new THREE.ConeGeometry(12, 34, 10), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 }));
  tFountainWater.position.set(cx, 30, cz); g.add(tFountainWater);

  // Couple Picnic Blanket in the park
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(66, 1.6, 52), new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.85 }));
  blanket.position.set(cx - 115, 2.4, cz + 115); blanket.receiveShadow = true; g.add(blanket);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 12), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
  basket.position.set(cx - 115, 8, cz + 96); g.add(basket);
  tPicnicSpot = { x: cx - 115 + WORLD_OFFSET, y: cz + 115 + WORLD_OFFSET };

  // Interactable Benches with exact seat coordinates & facing angles
  tParkBenches = [];
  const wood = new THREE.MeshStandardMaterial({ color: 0x78350f });
  for (const [bx, bz, ry, faceAngle] of [
    [-95, 0, Math.PI / 2, 0],
    [95, 0, Math.PI / 2, Math.PI],
    [0, -85, 0, Math.PI / 2],
    [0, 85, 0, -Math.PI / 2]
  ]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(44, 8, 14), wood);
    bench.position.set(cx + bx, 7, cz + bz); bench.rotation.y = ry; bench.castShadow = true; g.add(bench);
    tParkBenches.push({ x: cx + bx + WORLD_OFFSET, y: cz + bz + WORLD_OFFSET, seatY: 11, faceAngle });
  }
  const fColors = [0xf43f5e, 0xfacc15, 0xa855f7, 0xf97316];
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.SphereGeometry(7, 8, 8), new THREE.MeshStandardMaterial({ color: fColors[i % 4] }));
    fl.position.set(cx + Math.cos(ang) * 125, 6, cz + Math.sin(ang) * 95); g.add(fl);
  }
  return tagFarmManaged(g, 'world');
}

function buildPlayground() {
  const g = new THREE.Group();
  const p = PLAYGROUND_RECT;
  const cx = (p.tx + p.w / 2) * FARM_TILE - WORLD_OFFSET;
  const cz = (p.ty + p.h / 2) * FARM_TILE - WORLD_OFFSET;
  const pw = p.w * FARM_TILE, pd = p.h * FARM_TILE;

  const sand = new THREE.Mesh(new THREE.BoxGeometry(pw, 1.8, pd), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 1 }));
  sand.position.set(cx, 0.9, cz); sand.receiveShadow = true; g.add(sand);

  // Slide (interactable, world-space Z clamped to chute)
  const sMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  const plat = new THREE.Mesh(new THREE.BoxGeometry(28, 4, 28), sMat);
  plat.position.set(cx - 85, 38, cz - 20); g.add(plat);
  for (const [ox, oz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(4, 38, 4), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    post.position.set(cx - 85 + ox, 19, cz - 20 + oz); g.add(post);
  }
  const chute = new THREE.Mesh(new THREE.BoxGeometry(22, 4, 62), new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 }));
  chute.position.set(cx - 85, 20, cz + 18); chute.rotation.x = 0.58; chute.castShadow = true; g.add(chute);
  tSlideSpot = {
    x: cx - 85 + WORLD_OFFSET,
    y: cz - 14 + WORLD_OFFSET,
    startZ: cz - 14,
    endZ: cz + 38
  };

  // Twin Couple Swing Set (2 seats: left & right, both can swing simultaneously)
  const metal = new THREE.MeshStandardMaterial({ color: 0x0f766e });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 104, 8), metal);
  bar.rotation.z = Math.PI / 2; bar.position.set(cx + 55, 58, cz - 25); g.add(bar);
  for (const ox of [-48, 48]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 62, 8), metal);
    leg.position.set(cx + 55 + ox, 29, cz - 25); g.add(leg);
  }
  tSwingGroup = new THREE.Group();
  tSwingGroup.position.set(cx + 55, 58, cz - 25);
  const ropeLen = 42;
  for (const sx of [-20, 20]) {
    for (const ro of [-5, 5]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, ropeLen, 6), metal);
      rope.position.set(sx + ro, -ropeLen / 2, 0); tSwingGroup.add(rope);
    }
    const seat = new THREE.Mesh(new THREE.BoxGeometry(18, 3.2, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    seat.position.set(sx, -ropeLen, 0); seat.castShadow = true; tSwingGroup.add(seat);
  }
  g.add(tSwingGroup);
  tSwingSpot = {
    x: cx + 55 + WORLD_OFFSET,
    y: cz - 25 + WORLD_OFFSET,
    pivotX: cx + 55,
    pivotY: 58,
    pivotZ: cz - 25,
    ropeLen,
    seats: { left: -20, right: 20 }
  };

  // Seesaw
  const pivot = new THREE.Mesh(new THREE.ConeGeometry(10, 14, 6), metal);
  pivot.position.set(cx + 10, 7, cz + 65); g.add(pivot);
  const plank = new THREE.Mesh(new THREE.BoxGeometry(74, 4, 14), new THREE.MeshStandardMaterial({ color: 0x8b5cf6 }));
  plank.position.set(cx + 10, 15, cz + 65); plank.rotation.z = 0.16; plank.castShadow = true; g.add(plank);
  return tagFarmManaged(g, 'world');
}

function buildWindmill() {
  const g = new THREE.Group();
  const cx = (WINDMILL_POS.tx + 0.5) * FARM_TILE - WORLD_OFFSET;
  const cz = (WINDMILL_POS.ty + 0.5) * FARM_TILE - WORLD_OFFSET;
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(18, 30, 118, 10), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 }));
  tower.position.set(cx, 59, cz); tower.castShadow = true; g.add(tower);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(22, 24, 10), new THREE.MeshStandardMaterial({ color: 0xb91c1c }));
  cap.position.set(cx, 128, cz); g.add(cap);
  tWindmillBlades = new THREE.Group();
  tWindmillBlades.position.set(cx, 102, cz + 22);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(11, 68, 3), bladeMat);
    b.position.set(Math.sin(i * Math.PI / 2) * 34, Math.cos(i * Math.PI / 2) * 34, 0);
    b.rotation.z = -i * Math.PI / 2;
    tWindmillBlades.add(b);
  }
  g.add(tWindmillBlades);
  return tagFarmManaged(g, 'world');
}

function buildPier() {
  const g = new THREE.Group();
  const px = (PIER_RECT.tx + PIER_RECT.w / 2) * FARM_TILE - WORLD_OFFSET;
  const pz = (PIER_RECT.ty + PIER_RECT.h / 2) * FARM_TILE - WORLD_OFFSET;
  const wood = new THREE.MeshStandardMaterial({ map: makeWoodTexture('#9a6133', '#4a2e1b') });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(PIER_RECT.w * FARM_TILE, 5, PIER_RECT.h * FARM_TILE), wood);
  deck.position.set(px, 6, pz); deck.receiveShadow = true; g.add(deck);
  for (const ox of [-48, 48]) {
    for (const oz of [-80, 0, 80]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 22, 8), wood);
      post.position.set(px + ox, 4, pz + oz); g.add(post);
    }
  }
  return tagFarmManaged(g, 'world');
}

function buildClouds() {
  const g = new THREE.Group();
  tClouds = [];
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.86 });
  for (let i = 0; i < 16; i++) {
    const c = new THREE.Group();
    const parts = 2 + (i % 3);
    for (let p = 0; p < parts; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(32 + (p === 1 ? 12 : 0), 8, 8), mat);
      puff.scale.set(1.5, 0.55, 1.0); puff.position.set((p - 1) * 32, (p % 2) * 6, 0); c.add(puff);
    }
    c.position.set((Math.random() - 0.5) * FARM_SIZE * 1.4, 380 + (i % 4) * 45, (Math.random() - 0.5) * FARM_SIZE * 1.4);
    g.add(c); tClouds.push({ mesh: c, speed: 12 + (i % 4) * 5 });
  }
  return tagFarmManaged(g, 'world');
}

function buildMountainsAndOcean() {
  const group = new THREE.Group();
  const half = FARM_SIZE / 2;
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x57606f, roughness: 0.94, flatShading: true });
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.96, flatShading: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7, flatShading: true });

  const addPeak = (x, z, r, h, hasSnow = true) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockMat);
    m.position.set(x, h * 0.44, z); m.rotation.y = (x * 0.013 + z * 0.017) % (Math.PI * 2); group.add(m);
    if (hasSnow && h > 240) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, h * 0.28, 7), snowMat);
      cap.position.set(x, h * 0.79, z); group.add(cap);
    }
  };
  for (let i = -11; i <= 11; i++) {
    const x = i * 165;
    addPeak(x, -half - 140, 175 + (Math.abs(i) % 3) * 32, 290 + ((i * 37) % 120), true);
    addPeak(x + 70, -half - 300, 220, 410 + ((Math.abs(i) * 53) % 140), true);
  }
  for (let i = -10; i <= 10; i++) {
    const z = i * 165;
    addPeak(-half - 140, z, 175 + (Math.abs(i) % 3) * 30, 280 + ((Math.abs(i) * 41) % 120), true);
    addPeak(-half - 300, z - 60, 225, 395 + ((Math.abs(i) * 47) % 130), true);
    addPeak(half + 140, z, 175 + (Math.abs(i) % 3) * 28, 275 + ((Math.abs(i) * 29) % 115), true);
    addPeak(half + 300, z + 60, 220, 390 + ((Math.abs(i) * 59) % 135), true);
  }
  const bermN = new THREE.Mesh(new THREE.BoxGeometry(FARM_SIZE + 950, 36, 220), ridgeMat);
  bermN.position.set(0, 14, -half - 65); group.add(bermN);
  const bermW = new THREE.Mesh(new THREE.BoxGeometry(220, 36, FARM_SIZE + 550), ridgeMat);
  bermW.position.set(-half - 65, 14, -60); group.add(bermW);
  const bermE = new THREE.Mesh(new THREE.BoxGeometry(220, 36, FARM_SIZE + 550), ridgeMat);
  bermE.position.set(half + 65, 14, -60); group.add(bermE);

  const beach = new THREE.Mesh(new THREE.BoxGeometry(FARM_SIZE + 700, 5, 190), new THREE.MeshStandardMaterial({ color: 0xe6cc98, roughness: 0.95 }));
  beach.position.set(0, 1.5, half + 55); group.add(beach);

  const oceanGeom = new THREE.PlaneGeometry(FARM_SIZE + 2800, 1900, 48, 24);
  oceanGeom.rotateX(-Math.PI / 2);
  const pos = oceanGeom.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, Math.sin(pos.getX(i) * 0.015 + pos.getZ(i) * 0.02) * 3.5);
  oceanGeom.computeVertexNormals();
  tOceanMesh = new THREE.Mesh(oceanGeom, new THREE.MeshStandardMaterial({
    color: 0x0369a1, emissive: 0x0c4a6e, emissiveIntensity: 0.25, roughness: 0.22, metalness: 0.2
  }));
  tOceanMesh.position.set(0, 1.0, half + 950); group.add(tOceanMesh);
  return tagFarmManaged(group, 'world');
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
    tagFarmManaged(root, 'animal');
    return { root, legs: [lLeg, rLeg], isBird: true };
  }
  const body = new THREE.Mesh(new THREE.SphereGeometry(11, 12, 10), bodyMat);
  body.scale.set(0.95, 0.82, 1.45); body.position.set(0, 14, 0); body.castShadow = true; root.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(6.8, 12, 10), kind === 'sheep' ? darkMat : bodyMat);
  head.position.set(0, 18, 14); head.castShadow = true; root.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(6.5, 4.5, 5), kind === 'cow' ? pinkMat : darkMat);
  snout.position.set(0, 16.5, 19); root.add(snout);
  const lEar = new THREE.Mesh(new THREE.BoxGeometry(5, 2.2, 2.5), kind === 'cow' ? bodyMat : darkMat);
  lEar.position.set(-8.5, 20, 14); root.add(lEar);
  const rEar = lEar.clone(); rEar.position.x = 8.5; root.add(rEar);
  const legGeo = new THREE.CylinderGeometry(2.2, 1.8, 10, 6);
  const legs = [[-6.5, 5, 8], [6.5, 5, 8], [-6.5, 5, -8], [6.5, 5, -8]].map(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, darkMat); leg.position.set(lx, ly, lz); root.add(leg); return leg;
  });
  tagFarmManaged(root, 'animal');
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
    tagFarmManaged(root, 'mob');
    return { root, core: dome, mat, baseColor: colorHex };
  }
  const body = new THREE.Mesh(new THREE.SphereGeometry(10, 12, 10), mat);
  body.scale.set(0.85, 0.9, 1.55); body.position.set(0, 13, 0); body.castShadow = true; root.add(body);
  const head = new THREE.Mesh(new THREE.ConeGeometry(7.5, 13, 8), mat);
  head.rotation.x = Math.PI / 2; head.position.set(0, 17, 16); root.add(head);
  const legGeo = new THREE.CylinderGeometry(2.1, 1.6, 10, 6);
  for (const [lx, lz] of [[-5.5, 8], [5.5, 8], [-5.5, -8], [5.5, -8]]) {
    const leg = new THREE.Mesh(legGeo, mat); leg.position.set(lx, 5, lz); root.add(leg);
  }
  tagFarmManaged(root, 'mob');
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
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(32, 32); return tex;
}
function makeWoodTexture(base = '#9a6133', plank = '#5c3422') {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.fillStyle = plank;
  for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3); return tex;
}
function makeSignTexture(icon, title, bg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#3b2414'; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#eab308'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116);
  g.fillStyle = bg; g.fillRect(14, 14, 484, 100);
  g.fillStyle = '#1e1b18'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${icon} ${title}`, 256, 68); return new THREE.CanvasTexture(c);
}

function makeCropMesh(cropKey, prog, withered) {
  const g = new THREE.Group();
  if (withered) {
    const deadMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.95 });
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 3, 18, 6), deadMat); stalk.position.y = 9; g.add(stalk);
    const droop = new THREE.Mesh(new THREE.SphereGeometry(5, 6, 6), deadMat); droop.scale.set(1.2, 0.4, 0.8); droop.position.set(4, 14, 0); g.add(droop);
    return tagFarmManaged(g, 'crop');
  }
  const s = 0.45 + prog * 0.65, leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 }), darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  if (prog < 0.35) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 8, 6), darkLeafMat); stem.position.y = 4; g.add(stem);
    for (const side of [-1, 1]) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), leafMat);
      lf.scale.set(1.2, 0.35, 0.7); lf.position.set(side * 4, 8, 0); lf.rotation.z = side * 0.35; g.add(lf);
    }
    return tagFarmManaged(g, 'crop');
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
    const ring = new THREE.Mesh(new THREE.RingGeometry(15, 19, 18), new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 1.5; g.add(ring);
  }
  return tagFarmManaged(g, 'crop');
}

function makeAvatarRig(colorHex, wearingDress = false, hatHex = 0xeab308) {
  const root = new THREE.Group();
  root.add(makeContactShadow(15));
  const bodyMat = new THREE.MeshStandardMaterial({ color: wearingDress ? (activeOutfit ? activeOutfit.color : 0xec4899) : colorHex, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: wearingDress ? (activeOutfit ? activeOutfit.hat : 0xfbcfe8) : hatHex, roughness: 0.45 });
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 7), pantsMat); leftLeg.position.set(-5, 8, 0); leftLeg.castShadow = true; root.add(leftLeg);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(6.5, 16, 7), pantsMat); rightLeg.position.set(5, 8, 0); rightLeg.castShadow = true; root.add(rightLeg);
  const torso = new THREE.Mesh(wearingDress ? new THREE.ConeGeometry(15, 27, 14) : new THREE.BoxGeometry(19, 20, 12), bodyMat); torso.position.y = wearingDress ? 19 : 25; torso.castShadow = true; root.add(torso);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(5.5, 15, 5.5), skinMat); leftArm.position.set(-12.5, 26, 0); leftArm.castShadow = true; root.add(leftArm);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(5.5, 15, 5.5), skinMat); rightArm.position.set(12.5, 26, 0); rightArm.castShadow = true; root.add(rightArm);

  const headGroup = new THREE.Group(); headGroup.position.y = 44;
  const head = new THREE.Mesh(new THREE.SphereGeometry(9.5, 16, 16), skinMat); head.castShadow = true; headGroup.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat); hair.position.y = 1.5; headGroup.add(hair);

  // Proper face on front (+Z) of head
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const browMat = new THREE.MeshBasicMaterial({ color: 0x3f2314 });
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x9f1239 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(2.1, 8, 8), eyeWhiteMat);
    eye.scale.set(1, 1.1, 0.55); eye.position.set(side * 3.6, 0.6, 8.6); headGroup.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(1.25, 8, 8), pupilMat);
    pupil.scale.set(1, 1.1, 0.6); pupil.position.set(side * 3.6, 0.4, 9.4); headGroup.add(pupil);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 1.2), browMat);
    brow.position.set(side * 3.6, 3.6, 8.8); headGroup.add(brow);
  }
  const smile = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.2), mouthMat);
  smile.position.set(0, -3.5, 8.9); headGroup.add(smile);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16.5, 2.6, 18), hatMat); brim.position.y = 8; brim.castShadow = true; headGroup.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9.5, 8, 16), hatMat); crown.position.y = 13; headGroup.add(crown);
  root.add(headGroup);
  tagFarmManaged(root, 'avatar');
  return { root, leftLeg, rightLeg, leftArm, rightArm, headGroup, bodyMat, hatMat };
}

function rebuildPlayerRig() {
  if (!tScene) return;
  if (tPlayerRig) tScene.remove(tPlayerRig.root);
  tPlayerRig = makeAvatarRig(OUTFIT_COLORS[farmPlayer.paletteIdx % OUTFIT_COLORS.length], window.farmWearingDress || !!activeOutfit);
  tScene.add(tPlayerRig.root);
}

function makeTreeMesh(cx, cz) {
  const g = new THREE.Group();
  g.add(makeContactShadow(24));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(6, 9, 44, 8), new THREE.MeshStandardMaterial({ color: 0x6b3e26 })); trunk.position.y = 22; trunk.castShadow = true; g.add(trunk);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(28, 42, 8), new THREE.MeshStandardMaterial({ color: 0x15803d })); c1.position.y = 54; c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(21, 34, 8), new THREE.MeshStandardMaterial({ color: 0x22c55e })); c2.position.y = 74; c2.castShadow = true; g.add(c2);
  g.position.set(cx, 0, cz); return tagFarmManaged(g, 'tree');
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

  const winMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0xfde047, emissiveIntensity: 0.05, roughness: 0.25 });
  tWindowMats.push(winMat);
  for (const wxOff of [-bw * 0.28, bw * 0.28]) {
    if (Math.abs(wxOff) < 24) continue;
    const win = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 3), winMat);
    win.position.set(cx + wxOff, 32, cz + (bd - 8) / 2 + 1.5); g.add(win);
  }
  if (isShop) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.9, 28), new THREE.MeshBasicMaterial({ map: makeSignTexture(b.icon, b.name, '#fef3c7'), side: THREE.DoubleSide }));
    sign.position.set(cx, bh + 30, cz + (bd - 8) / 2 + 6); g.add(sign);
  }
  return tagFarmManaged(g, 'world');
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
  lastVW = window.innerWidth; lastVH = window.innerHeight;
  tRenderer.shadowMap.enabled = true; tRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping) { tRenderer.toneMapping = THREE.ACESFilmicToneMapping; tRenderer.toneMappingExposure = 1.06; }

  tScene = new THREE.Scene(); tScene.background = new THREE.Color(0x7cc6fe); tScene.fog = new THREE.FogExp2(0x7cc6fe, 0.00036);
  tCamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 5500);
  tAmbient = new THREE.HemisphereLight(0xdff4ff, 0x3b6e35, 0.92); tScene.add(tAmbient);
  tSun = new THREE.DirectionalLight(0xfff4d6, 1.05); tSun.position.set(560, 860, 420);
  tSun.castShadow = true; tSun.shadow.mapSize.width = 1024; tSun.shadow.mapSize.height = 1024;
  tSun.shadow.camera.near = 100; tSun.shadow.camera.far = 2800;
  const sc = 1200;
  tSun.shadow.camera.left = -sc; tSun.shadow.camera.right = sc; tSun.shadow.camera.top = sc; tSun.shadow.camera.bottom = -sc;
  tSun.shadow.bias = -0.0008; tScene.add(tSun);

  const ground = tagFarmManaged(
    new THREE.Mesh(new THREE.PlaneGeometry(FARM_SIZE + 260, FARM_SIZE + 260), new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 1 })),
    'world'
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; tScene.add(ground);

  const pathMat = new THREE.MeshStandardMaterial({ color: 0xc9a473, roughness: 0.95 });
  const addPath = (x1, y1, x2, y2) => {
    const m = tagFarmManaged(
      new THREE.Mesh(new THREE.BoxGeometry((x2 - x1 + 1) * FARM_TILE, 2.2, (y2 - y1 + 1) * FARM_TILE), pathMat),
      'world'
    );
    m.position.set(((x1 + x2 + 1) / 2) * FARM_TILE - WORLD_OFFSET, 1.1, ((y1 + y2 + 1) / 2) * FARM_TILE - WORLD_OFFSET);
    m.receiveShadow = true; tScene.add(m);
  };
  addPath(4, 10, 48, 10);
  addPath(4, 19, 48, 19);
  addPath(4, 29, 48, 29);
  addPath(8, 36, 48, 36);
  addPath(13, 10, 14, 38);
  addPath(25, 8, 26, 53);

  tRiverCurve = getRiverCurve();
  tScene.add(buildCurvedRiverMesh(tRiverCurve));
  tScene.add(buildAllBridges());
  tScene.add(buildPond());
  tScene.add(buildNoticeBoard());
  tScene.add(buildCampfire());
  tScene.add(buildMarketStall());
  tScene.add(buildDressShop());
  tScene.add(buildVillageWell());
  tScene.add(buildTemple());
  tScene.add(buildPark());
  tScene.add(buildPlayground());
  tScene.add(buildWindmill());
  tScene.add(buildPier());
  tScene.add(buildClouds());
  tScene.add(buildMountainsAndOcean());

  const fx = PLOT_MIN_X * FARM_TILE - WORLD_OFFSET, fz = PLOT_MIN_Y * FARM_TILE - WORLD_OFFSET;
  const fw = (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE, fd = (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE;
  const farmBase = tagFarmManaged(
    new THREE.Mesh(new THREE.BoxGeometry(fw, 2, fd), new THREE.MeshStandardMaterial({ color: 0x5c9c49 })),
    'world'
  );
  farmBase.position.set(fx + fw / 2, 1, fz + fd / 2); farmBase.receiveShadow = true; tScene.add(farmBase);

  const woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture('#b47a44', '#45240e') });
  const addFenceSeg = (x1, z1, x2, z2) => {
    const segGroup = tagFarmManaged(new THREE.Group(), 'world');
    const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(z2 - z1, x2 - x1);
    for (const ry of [10, 18]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(len, 4.2, 4.5), woodMat);
      r.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2); r.rotation.y = -ang; r.castShadow = true; segGroup.add(r);
    }
    const postGeo = new THREE.BoxGeometry(7, 25, 7);
    const p1 = new THREE.Mesh(postGeo, woodMat); p1.position.set(x1, 12.5, z1); segGroup.add(p1);
    const p2 = new THREE.Mesh(postGeo, woodMat); p2.position.set(x2, 12.5, z2); segGroup.add(p2);
    tScene.add(segGroup);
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
    tMobRigs[m.id] = rig; rig.root.position.set(m.x - WORLD_OFFSET, 0, m.y - WORLD_OFFSET); tScene.add(rig.root);
  }

  const hlGeom = new THREE.BoxGeometry(FARM_TILE - 4, 3, FARM_TILE - 4);
  tTargetBox = tagFarmManaged(
    new THREE.Mesh(hlGeom, new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.35, depthWrite: false })),
    'hud3d'
  );
  tTargetBox.add(new THREE.LineSegments(new THREE.EdgesGeometry(hlGeom), new THREE.LineBasicMaterial({ color: 0xffffff })));
  tScene.add(tTargetBox);

  tSwordArc = tagFarmManaged(
    new THREE.Mesh(new THREE.RingGeometry(24, 48, 18, 1, -0.8, 1.6), new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })),
    'hud3d'
  );
  tSwordArc.rotation.x = -Math.PI / 2; tSwordArc.visible = false; tScene.add(tSwordArc);

  rebuildPlayerRig();
  for (const n of AI_NPCS) {
    const rig = makeAvatarRig(OUTFIT_COLORS[n.paletteIdx % OUTFIT_COLORS.length], false);
    tNpcRigs[n.id] = rig; tScene.add(rig.root);
  }
  tAnimalRigs = FARM_ANIMALS.map(a => {
    const rig = makeAnimalRig(a.kind, a.color); tScene.add(rig.root); return rig;
  });
}

// Strict allowlist: sirf local player, AI NPCs, aur active online remote players hi avatar-type rigs rahenge
function enforceAllowedAvatarsOnly() {
  if (!tScene) return;
  const allowedRoots = new Set();
  if (tPlayerRig?.root) allowedRoots.add(tPlayerRig.root);
  for (const n of AI_NPCS) {
    if (tNpcRigs[n.id]?.root) allowedRoots.add(tNpcRigs[n.id].root);
  }
  for (const entry of Object.values(tRemoteRigs || {})) {
    const root = entry?.rig?.root || entry?.root;
    if (root) allowedRoots.add(root);
  }
  for (let i = tScene.children.length - 1; i >= 0; i--) {
    const ch = tScene.children[i];
    if (ch.userData?.farmKind === 'avatar' && !allowedRoots.has(ch)) {
      tScene.remove(ch);
    }
  }
}

window.purgeStuckFarmModels = () => {
  if (!tScene) return;
  const keepRoots = new Set();
  if (tPlayerRig?.root) keepRoots.add(tPlayerRig.root);
  for (const n of AI_NPCS) {
    if (tNpcRigs[n.id]?.root) keepRoots.add(tNpcRigs[n.id].root);
  }
  for (const entry of Object.values(tRemoteRigs || {})) {
    const root = entry?.rig?.root || entry?.root;
    if (root) keepRoots.add(root);
  }
  const toRemove = [];
  for (const child of tScene.children) {
    if (keepRoots.has(child)) continue;
    if (child === tSun || child === tAmbient) continue;
    const kind = child.userData?.farmKind;
    if (!kind || kind === 'orphan' || kind === 'lamp') {
      toRemove.push(child);
    }
  }
  for (const obj of toRemove) tScene.remove(obj);
  enforceAllowedAvatarsOnly();
  tLanternLights = [];
  sync3DFarmTiles(Date.now());
};

window.resetFarmRemoteRigs = () => {
  if (!tScene) return;
  for (const id of Object.keys(tRemoteRigs)) {
    const entry = tRemoteRigs[id];
    const root = entry?.rig?.root || entry?.root;
    if (root) tScene.remove(root);
    delete tRemoteRigs[id];
  }
  window.farmRemotePlayers = {};
  enforceAllowedAvatarsOnly();
};

window.forceClearGhostRigs = () => {
  window.resetFarmRemoteRigs?.();
  enforceAllowedAvatarsOnly();
};

function animateEnvironment(dt, nowSec) {
  if (tOceanMesh) tOceanMesh.position.z = FARM_SIZE / 2 + 950 + Math.sin(nowSec * 0.8) * 8;
  if (tWindmillBlades) tWindmillBlades.rotation.z -= dt * 0.85;
  if (tFountainWater) {
    const s = 0.85 + Math.sin(nowSec * 6) * 0.18;
    tFountainWater.scale.set(1, s, 1);
  }
  const swingingNow = performance.now() < playerPose.until && playerPose.type === 'swing';
  if (tSwingGroup) tSwingGroup.rotation.x = Math.sin(nowSec * 2.4) * (swingingNow ? 0.52 : 0.12);
  if (tCampFlame) {
    const f = 0.9 + Math.sin(nowSec * 12) * 0.2;
    tCampFlame.scale.set(f, 0.85 + Math.cos(nowSec * 9) * 0.25, f);
  }
  for (const man of tMannequins) man.group.rotation.y += dt * 0.7;
  for (const c of tClouds) {
    c.mesh.position.x += c.speed * dt;
    if (c.mesh.position.x > FARM_SIZE * 0.9) c.mesh.position.x = -FARM_SIZE * 0.9;
  }
  if (!tRiverCurve) return;
  for (const r of tRiverRipples) {
    r.phase = (r.phase + r.speed * dt) % 1;
    const pt = tRiverCurve.getPointAt(r.phase);
    const pulse = 0.75 + 0.35 * Math.sin(nowSec * 3 + r.phase * 24);
    r.mesh.position.set(pt.x, 3.3, pt.z); r.mesh.scale.set(pulse, pulse, 1);
    r.mesh.material.opacity = 0.3 + 0.25 * Math.sin(nowSec * 2.5 + r.phase * 18);
  }
  for (const sw of tRiverSwimmers) {
    sw.phase = (sw.phase + sw.speed * dt) % 1;
    const pt = tRiverCurve.getPointAt(sw.phase), tan = tRiverCurve.getTangentAt(sw.phase);
    const sideX = -tan.z, sideZ = tan.x, sway = Math.sin(nowSec * 4.5 + sw.bobPhase) * 6;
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

// Filters out-of-fence legacy save data & orphan lamps so room joins stay clean
function sync3DFarmTiles(nowMs) {
  if (!tScene) return;
  for (const l of tLanternLights) tScene.remove(l);
  tLanternLights = [];

  const validKeys = new Set();
  for (const [key, tile] of Object.entries(window.farmTiles || {})) {
    const parts = key.split('_');
    if (parts.length !== 2) continue;
    const tx = Number(parts[0]), ty = Number(parts[1]);
    if (!Number.isInteger(tx) || !Number.isInteger(ty)) continue;

    const inPlot = isFarmPlotTile(tx, ty);
    const isValidLantern = !!tile?.lantern && inPlot;
    if (!inPlot && !isValidLantern) continue;

    validKeys.add(key);
    const cx = (tx + 0.5) * FARM_TILE - WORLD_OFFSET, cz = (ty + 0.5) * FARM_TILE - WORLD_OFFSET;
    if (!tTileMeshes[key]) {
      const soil = new THREE.Mesh(new THREE.BoxGeometry(FARM_TILE - 6, 4, FARM_TILE - 6), new THREE.MeshStandardMaterial({ color: 0x9c6b3b }));
      soil.position.set(cx, 2, cz); soil.receiveShadow = true;
      const g = tagFarmManaged(new THREE.Group(), 'tile'); g.add(soil);
      tTileMeshes[key] = { group: g, soil, extra: null, stageKey: '' }; tScene.add(g);
    }
    const entry = tTileMeshes[key];
    const withered = isCropWithered(tile, nowMs);
    if (withered && !tile.withered) tile.withered = true;
    entry.soil.visible = inPlot && !!tile.tilled;
    entry.soil.material.color.setHex(tile.watered ? 0x5c3a21 : 0x9c6b3b);

    let nextStage = 'none';
    if (tile.lantern) nextStage = 'lantern';
    else if (inPlot && tile.crop && CROPS[tile.crop]) {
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
      } else if (inPlot && tile.crop && CROPS[tile.crop]) {
        const def = CROPS[tile.crop];
        const prog = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0.12;
        const crop = makeCropMesh(tile.crop, prog, withered);
        crop.position.set(cx, 4, cz); entry.extra = crop; entry.group.add(crop);
      }
    }
    if (entry.extra && tile.crop && !withered && entry.stageKey.endsWith('_4')) {
      entry.extra.position.y = 4 + Math.sin(nowMs * 0.006 + tx + ty) * 1.4;
    }
    if (tile.lantern && tLanternLights.length < 12) {
      const pt = tagFarmManaged(new THREE.PointLight(0xffb703, 1.4, 190), 'lanternLight');
      pt.position.set(cx, 28, cz); tScene.add(pt); tLanternLights.push(pt);
    }
  }

  for (const key of Object.keys(tTileMeshes)) {
    if (!validKeys.has(key)) {
      tScene.remove(tTileMeshes[key].group);
      delete tTileMeshes[key];
    }
  }
}

window.cleanLegacyFarmTiles = () => {
  const cleaned = {};
  for (const [k, t] of Object.entries(window.farmTiles || {})) {
    const [tx, ty] = k.split('_').map(Number);
    if (isFarmPlotTile(tx, ty)) {
      cleaned[k] = { ...t, lantern: false };
      window.syncFarmTile?.(k, cleaned[k]);
    } else {
      window.syncFarmTile?.(k, null);
    }
  }
  window.farmTiles = cleaned;
  saveFarmLocal();
};

window.setFarmGoldRemote = g => {
  farmGold = g; if (farmGoldEl) farmGoldEl.textContent = String(g);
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
  if (farmStamina < cost) { showToastSafe('Low stamina! Rest on a park bench or eat food', 1500); return false; }
  farmStamina = Math.max(0, farmStamina - cost); updateStaminaHUD(); return true;
}
function saveFarmLocal() {
  try {
    localStorage.setItem('canvas_farm_local_v10', JSON.stringify({
      gold: farmGold, stamina: farmStamina, logs: farmLogs, ownedGear, ownedOutfits, activeOutfit,
      tiles: window.farmTiles, bag: giftBag, foodBag, receivedGifts, sentGifts,
      wearingDress: window.farmWearingDress
    }));
  } catch (e) {}
}
function loadFarmLocal() {
  try {
    const raw = localStorage.getItem('canvas_farm_local_v10');
    if (!raw) return;
    const d = JSON.parse(raw);
    if (Number.isFinite(d.gold)) farmGold = d.gold;
    if (Number.isFinite(d.stamina)) farmStamina = d.stamina;
    if (Number.isFinite(d.logs)) farmLogs = d.logs;
    if (d.ownedGear) ownedGear = { ...ownedGear, ...d.ownedGear };
    if (d.ownedOutfits) ownedOutfits = { ...ownedOutfits, ...d.ownedOutfits };
    if (d.activeOutfit) activeOutfit = d.activeOutfit;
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

  if (shopTab === 'dress') {
    for (const out of BOUTIQUE_OUTFITS) {
      const owned = !!ownedOutfits[out.id];
      const wearing = activeOutfit?.id === out.id;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${out.icon} ${out.name}</div><div class="shop-item-sub">${owned ? (wearing ? 'Currently wearing' : 'Owned — tap to wear') : 'Boutique mannequin outfit'}</div></div>`;
      const btn = document.createElement('button'); btn.className = 'shop-buy';
      btn.textContent = wearing ? 'Wearing ✓' : (owned ? 'Wear' : `Buy ${out.price}g`);
      btn.disabled = wearing || (!owned && farmGold < out.price);
      btn.onclick = () => {
        if (!owned) {
          if (farmGold < out.price) return;
          farmGold -= out.price; ownedOutfits[out.id] = true;
          window.syncFarmGold?.(farmGold);
        }
        activeOutfit = out; window.farmWearingDress = true; rebuildPlayerRig();
        showToastSafe(`Wearing ${out.name}!`, 1400);
        if (!isRoomActiveSafe()) saveFarmLocal();
        renderShopModal();
      };
      row.appendChild(btn); frag.appendChild(row);
    }
  } else if (shopTab === 'gear') {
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
        syncActionButtonIcon(true);
        window.syncFarmGold?.(farmGold); if (!isRoomActiveSafe()) saveFarmLocal();
        renderCategoryDock(); renderShopModal();
      };
      row.appendChild(btn); frag.appendChild(row);
    }
    const sellRow = document.createElement('div'); sellRow.className = 'shop-item';
    sellRow.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">🪵 Sell Logs (${farmLogs})</div><div class="shop-item-sub">8g per log</div></div>`;
    const sBtn = document.createElement('button'); sBtn.className = 'shop-buy alt'; sBtn.textContent = `Sell +${farmLogs * 8}g`; sBtn.disabled = farmLogs <= 0;
    sBtn.onclick = () => {
      farmGold += farmLogs * 8; farmLogs = 0; window.syncFarmGold?.(farmGold);
      if (!isRoomActiveSafe()) saveFarmLocal(); renderCategoryDock(); renderShopModal();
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
        window.syncFarmGold?.(farmGold); if (!isRoomActiveSafe()) saveFarmLocal(); renderShopModal();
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
        window.syncFarmGold?.(farmGold); if (!isRoomActiveSafe()) saveFarmLocal(); renderShopModal();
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
        updateStaminaHUD(); if (!isRoomActiveSafe()) saveFarmLocal(); renderShopModal();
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

function isInsideDressShop(x, y) {
  const s = DRESS_SHOP;
  return x > s.tx * FARM_TILE + 6 && x < (s.tx + s.w) * FARM_TILE - 6 && y > s.ty * FARM_TILE + 6 && y < (s.ty + s.h) * FARM_TILE - 6;
}

function isBridgeWorldPos(x, y) {
  for (const r of tBridgeRects) {
    if (x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY) return true;
  }
  return false;
}

function isNearCurvedRiver(x, y) {
  if (!tRiverCurve || isBridgeWorldPos(x, y)) return false;
  const wx = x - WORLD_OFFSET, wz = y - WORLD_OFFSET;
  let minD2 = Infinity;
  for (let i = 0; i <= 70; i++) {
    const p = tRiverCurve.getPointAt(i / 70);
    const d2 = (p.x - wx) ** 2 + (p.z - wz) ** 2;
    if (d2 < minD2) minD2 = d2;
  }
  const riverHalfW = ((RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE) * 0.44;
  return minD2 < riverHalfW * riverHalfW;
}

function isSolidPoint(x, y) {
  const onPier = x >= PIER_RECT.tx * FARM_TILE && x <= (PIER_RECT.tx + PIER_RECT.w) * FARM_TILE && y >= PIER_RECT.ty * FARM_TILE && y <= (PIER_RECT.ty + PIER_RECT.h) * FARM_TILE;
  if (!onPier && (x < 18 || y < 18 || x > FARM_SIZE - 18 || y > FARM_SIZE - 18)) return true;

  const ds = DRESS_SHOP;
  const dsMinX = ds.tx * FARM_TILE, dsMaxX = (ds.tx + ds.w) * FARM_TILE;
  const dsMinY = ds.ty * FARM_TILE, dsMaxY = (ds.ty + ds.h) * FARM_TILE;
  const wallT = 14;
  if (x >= dsMinX - 4 && x <= dsMaxX + 4 && y >= dsMinY - 4 && y <= dsMaxY + 4) {
    const nearLeft = x < dsMinX + wallT;
    const nearRight = x > dsMaxX - wallT;
    const nearBack = y < dsMinY + wallT;
    const nearFront = y > dsMaxY - wallT;
    const inDoor = x > ds.doorMinX * FARM_TILE && x < ds.doorMaxX * FARM_TILE;
    if (nearLeft || nearRight || nearBack || (nearFront && !inDoor)) return true;
    return false;
  }

  const tx = Math.floor(x / FARM_TILE), ty = Math.floor(y / FARM_TILE);
  for (const h of VILLAGE_HOUSES) if (tx >= h.tx && tx < h.tx + h.w && ty >= h.ty && ty < h.ty + h.h) return true;
  for (const s of VILLAGE_SHOPS) if (tx >= s.tx && tx < s.tx + s.w && ty >= s.ty && ty < s.ty + s.h) return true;
  if (tx >= POND_RECT.tx && tx < POND_RECT.tx + POND_RECT.w && ty >= POND_RECT.ty && ty < POND_RECT.ty + POND_RECT.h) return true;
  if (tx === MARKET_STALL.tx && ty === MARKET_STALL.ty) return true;
  if (Math.hypot(x - (VILLAGE_WELL.tx + 0.5) * FARM_TILE, y - (VILLAGE_WELL.ty + 0.5) * FARM_TILE) < 28) return true;
  if (Math.hypot(x - (WINDMILL_POS.tx + 0.5) * FARM_TILE, y - (WINDMILL_POS.ty + 0.5) * FARM_TILE) < 30) return true;
  if (Math.hypot(x - (CAMPFIRE_POS.tx + 0.5) * FARM_TILE, y - (CAMPFIRE_POS.ty + 0.5) * FARM_TILE) < 20) return true;
  if (isNearCurvedRiver(x, y)) return true;
  return false;
}

function canMoveTo(nx, ny) { return !isSolidPoint(nx, ny); }
function isFarmPlotTile(tx, ty) { return tx >= PLOT_MIN_X && tx <= PLOT_MAX_X && ty >= PLOT_MIN_Y && ty <= PLOT_MAX_Y; }

function getNearbyShop() {
  for (const s of VILLAGE_SHOPS) {
    if (Math.hypot(farmPlayer.x - s.doorX * FARM_TILE, farmPlayer.y - ((s.ty + s.h) * FARM_TILE + 16)) < 78) return s;
  }
  return null;
}
function getNearbyMannequin() {
  for (const man of tMannequins) {
    if (Math.hypot(farmPlayer.x - man.wx, farmPlayer.y - man.wy) < 58) return man;
  }
  return null;
}
function getNearbyRemotePartner() {
  const remotes = window.farmRemotePlayers || {};
  for (const [id, rp] of Object.entries(remotes)) {
    if (Math.hypot(farmPlayer.x - (rp.x || 0), farmPlayer.y - (rp.y || 0)) < 74) return { id, rp };
  }
  return null;
}
function getNearbyWell() {
  return Math.hypot(farmPlayer.x - (VILLAGE_WELL.tx + 0.5) * FARM_TILE, farmPlayer.y - (VILLAGE_WELL.ty + 0.5) * FARM_TILE) < 76;
}
function getNearbyBench() {
  for (const b of tParkBenches) {
    if (Math.hypot(farmPlayer.x - b.x, farmPlayer.y - b.y) < 56) return b;
  }
  return null;
}
function getNearbyPicnic() {
  return tPicnicSpot && Math.hypot(farmPlayer.x - tPicnicSpot.x, farmPlayer.y - tPicnicSpot.y) < 68;
}
function getNearbySlide() {
  return tSlideSpot && Math.hypot(farmPlayer.x - tSlideSpot.x, farmPlayer.y - tSlideSpot.y) < 68;
}
function getNearbySwing() {
  return tSwingSpot && Math.hypot(farmPlayer.x - tSwingSpot.x, farmPlayer.y - tSwingSpot.y) < 72;
}
function pickFreeSwingSeat() {
  const remotes = Object.values(window.farmRemotePlayers || {});
  const remoteLeft = remotes.some(r => r.poseType === 'swing' && r.swingSeat === 'left');
  const remoteRight = remotes.some(r => r.poseType === 'swing' && r.swingSeat === 'right');
  const px = farmPlayer.x - WORLD_OFFSET;
  const swingCenterX = tSwingSpot ? tSwingSpot.pivotX : px;
  if (!remoteLeft && !remoteRight) return px <= swingCenterX ? 'left' : 'right';
  if (!remoteLeft) return 'left';
  if (!remoteRight) return 'right';
  return 'left';
}
function getNearbyCampfire() {
  return Math.hypot(farmPlayer.x - (CAMPFIRE_POS.tx + 0.5) * FARM_TILE, farmPlayer.y - (CAMPFIRE_POS.ty + 0.5) * FARM_TILE) < 68;
}
function getNearbyNoticeBoard() {
  return Math.hypot(farmPlayer.x - (NOTICE_BOARD.tx + 0.5) * FARM_TILE, farmPlayer.y - (NOTICE_BOARD.ty + 0.5) * FARM_TILE) < 64;
}
function getNearbyTempleBell() {
  const bx = (TEMPLE_RECT.tx + TEMPLE_RECT.w / 2) * FARM_TILE;
  const by = (TEMPLE_RECT.ty + TEMPLE_RECT.h - 0.5) * FARM_TILE;
  return Math.hypot(farmPlayer.x - bx, farmPlayer.y - by) < 72;
}
function isOnPierEnd() {
  return farmPlayer.x >= PIER_RECT.tx * FARM_TILE && farmPlayer.x <= (PIER_RECT.tx + PIER_RECT.w) * FARM_TILE && farmPlayer.y >= (PIER_RECT.ty + 2.5) * FARM_TILE;
}
function getNearbyTree() {
  for (const tr of villageTrees) {
    if (tr.hp <= 0) continue;
    if (Math.hypot(farmPlayer.x - (tr.tx + 0.5) * FARM_TILE, farmPlayer.y - (tr.ty + 0.5) * FARM_TILE) < 76) return tr;
  }
  return null;
}
function getNearbyMob() {
  for (const m of FOREST_MOBS) {
    if (m.hp > 0 && Math.hypot(farmPlayer.x - m.x, farmPlayer.y - m.y) < 78) return m;
  }
  return null;
}
function getNearbyNpc() {
  for (const n of AI_NPCS) if (Math.hypot(farmPlayer.x - n.x, farmPlayer.y - n.y) < 68) return n;
  return null;
}
function getNearbyAnimal() {
  for (const a of FARM_ANIMALS) if (Math.hypot(farmPlayer.x - a.x, farmPlayer.y - a.y) < 64) return a;
  return null;
}

function getContextualActionIcon() {
  if (performance.now() < playerPose.until) {
    if (playerPose.type === 'bench') return '🪑';
    if (playerPose.type === 'picnic') return '🧺';
    if (playerPose.type === 'swing') return '🎈';
    if (playerPose.type === 'slide') return '🛝';
    if (playerPose.type === 'fish') return '🐟';
  }
  const man = getNearbyMannequin();
  if (man || isInsideDressShop(farmPlayer.x, farmPlayer.y)) return '👗';
  if (getNearbySlide()) return '🛝';
  if (getNearbySwing()) return '🎈';
  if (getNearbyPicnic()) return '🧺';
  if (getNearbyBench()) return '🪑';
  if (getNearbyCampfire()) return '🔥';
  if (getNearbyTempleBell()) return '🔔';
  if (getNearbyNoticeBoard()) return '📋';
  if (isOnPierEnd()) return '🎣';
  if (getNearbyWell()) return '💧';
  const partner = getNearbyRemotePartner();
  if (partner && Object.values(giftBag).some(c => c > 0)) return '💝';
  const shop = getNearbyShop();
  if (shop) return shop.icon;
  const mob = getNearbyMob();
  if (mob && farmTool === 'sword') return '⚔️';
  const tree = getNearbyTree();
  if (tree && farmTool === 'axe') return '🪓';
  const npc = getNearbyNpc();
  if (npc) return '💬';
  const animal = getNearbyAnimal();
  if (animal) return '❤️';
  return FARM_TOOL_ICONS[farmTool] || '⛏️';
}

function syncActionButtonIcon(force = false) {
  if (!farmActionBtn) return;
  const nextIcon = getContextualActionIcon();
  if (force || nextIcon !== lastActionIcon) {
    lastActionIcon = nextIcon;
    farmActionBtn.textContent = nextIcon;
  }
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
  syncActionButtonIcon(true);
  updateStaminaHUD(); updateGiftBadge();
  await loadThreeJS(); build3DScene();
  window.cleanLegacyFarmTiles?.();
  window.purgeStuckFarmModels?.();
  const p3 = to3D(farmPlayer.x, farmPlayer.y);
  camCurrentPos = { x: p3.wx + 120, y: 220, z: p3.wz + 220 };
  tCanvasEl.style.display = 'block'; tHudCanvas.style.display = 'block';
  farmLastTime = performance.now(); farmLastSync = 0; farmLoop(performance.now());
};

window.stopFarm = () => {
  if (!window.farmActive) return;
  window.farmActive = false; farmJoystick.active = false; camOrbit.active = false;
  playerPose.until = 0; farmPlayer.poseType = null; farmPlayer.swingSeat = null;
  window.resetFarmRemoteRigs?.();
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
  const nowMs = Date.now(), nowPerf = performance.now(), p3 = to3D(farmPlayer.x, farmPlayer.y);

  if (nowPerf < playerPose.until && playerPose.type !== 'slide') {
    playerPose.until = 0; farmPlayer.poseType = null; farmPlayer.swingSeat = null;
    showToastSafe('Stood up', 800);
    syncActionButtonIcon(true);
    return;
  }

  if (getNearbyMannequin() || isInsideDressShop(farmPlayer.x, farmPlayer.y)) {
    shopTab = 'dress'; renderShopModal(); shopOverlay?.classList.add('open'); return;
  }
  const slide = getNearbySlide();
  if (slide) {
    if (nowMs < interactionCooldowns.slide) return;
    interactionCooldowns.slide = nowMs + 2200;
    farmStamina = Math.min(100, farmStamina + 10); updateStaminaHUD();
    playerPose = { type: 'slide', until: nowPerf + 1400, x: slide.x, y: slide.y, angle: Math.PI / 2, startTime: nowPerf, seat: 'left' };
    farmPlayer.poseType = 'slide';
    addFloatingText(p3.wx, 52, p3.wz, 'Wheeee! 🛝', '#38bdf8');
    showToastSafe('Sliding down! +10 Stamina', 1400); return;
  }
  const swingSpot = getNearbySwing();
  if (swingSpot) {
    if (nowMs < interactionCooldowns.swing) return;
    interactionCooldowns.swing = nowMs + 1600;
    const seat = pickFreeSwingSeat();
    farmStamina = Math.min(100, farmStamina + 12); updateStaminaHUD();
    playerPose = { type: 'swing', until: nowPerf + 9000, x: swingSpot.x, y: swingSpot.y, angle: Math.PI / 2, startTime: nowPerf, seat };
    farmPlayer.poseType = 'swing'; farmPlayer.swingSeat = seat;
    addFloatingText(p3.wx, 52, p3.wz, `Swinging (${seat})! 🎈`, '#fde047');
    showToastSafe(`Sitting on ${seat} swing! Both seats work for couples`, 1700); return;
  }
  const picnic = getNearbyPicnic();
  if (picnic) {
    if (nowMs < interactionCooldowns.picnic) return;
    interactionCooldowns.picnic = nowMs + 2000;
    farmStamina = Math.min(100, farmStamina + 25); updateStaminaHUD();
    playerPose = { type: 'picnic', until: nowPerf + 9000, x: picnic.x - 14, y: picnic.y, angle: 0, startTime: nowPerf, seat: 'left' };
    farmPlayer.poseType = 'picnic';
    addFloatingText(p3.wx, 48, p3.wz, '❤️ Picnic +25', '#fda4af');
    showToastSafe('Picnic date! +25 Stamina', 1500); return;
  }
  const bench = getNearbyBench();
  if (bench) {
    if (nowMs < interactionCooldowns.bench) return;
    interactionCooldowns.bench = nowMs + 2000;
    farmStamina = Math.min(100, farmStamina + 20); updateStaminaHUD();
    playerPose = { type: 'bench', until: nowPerf + 8000, x: bench.x, y: bench.y, angle: bench.faceAngle, startTime: nowPerf, seat: 'left' };
    farmPlayer.poseType = 'bench';
    addFloatingText(p3.wx, 46, p3.wz, '+20 Stamina 🪑', '#86efac');
    showToastSafe('Sitting on the bench! Move to stand up', 1600); return;
  }
  const partner = getNearbyRemotePartner();
  if (partner && nowMs > interactionCooldowns.gift) {
    const giftEntry = Object.entries(giftBag).find(([, c]) => c > 0);
    if (giftEntry) {
      const [gid] = giftEntry;
      giftBag[gid]--;
      sentGifts[gid] = (sentGifts[gid] || 0) + 1;
      interactionCooldowns.gift = nowMs + 2500;
      const gDef = SHOP_GIFTS[gid];
      addFloatingText(p3.wx, 58, p3.wz, `💝 Sent ${gDef?.icon || '🎁'}`, '#fda4af');
      showToastSafe(`Sent ${gDef?.name || 'gift'}!`, 1600);
      if (!isRoomActiveSafe()) saveFarmLocal();
      return;
    }
  }
  if (getNearbyCampfire()) {
    if (nowMs < interactionCooldowns.camp) return;
    interactionCooldowns.camp = nowMs + 5000;
    farmStamina = Math.min(100, farmStamina + 25); updateStaminaHUD();
    addFloatingText(p3.wx, 48, p3.wz, '+25 Stamina 🔥', '#fb923c');
    showToastSafe('Warmed up by the campfire! +25 Stamina', 1400); return;
  }
  if (getNearbyTempleBell()) {
    if (nowMs < interactionCooldowns.bell) { showToastSafe('Wait a moment before ringing again', 1100); return; }
    interactionCooldowns.bell = nowMs + 15000;
    farmGold += 10; if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
    window.syncFarmGold?.(farmGold);
    addFloatingText(p3.wx, 60, p3.wz, 'Ding! +10g 🛕', '#fde047');
    showToastSafe('Temple bell blessed you with +10g!', 1600); return;
  }
  if (getNearbyNoticeBoard()) {
    if (nowMs < interactionCooldowns.board) { showToastSafe('Already read today\'s notice', 1200); return; }
    interactionCooldowns.board = nowMs + 25000;
    farmGold += 15; if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
    window.syncFarmGold?.(farmGold);
    addFloatingText(p3.wx, 54, p3.wz, 'Tip! +15g 📋', '#fde047');
    showToastSafe('Village Notice Board reward: +15g!', 1600); return;
  }
  if (isOnPierEnd()) {
    if (nowMs < interactionCooldowns.fish) return;
    interactionCooldowns.fish = nowMs + 3200;
    playerPose = { type: 'fish', until: nowPerf + 2200, x: farmPlayer.x, y: farmPlayer.y, angle: Math.PI / 2, startTime: nowPerf, seat: 'left' };
    farmPlayer.poseType = 'fish';
    const reward = 8 + Math.floor(Math.random() * 14);
    farmGold += reward; if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
    window.syncFarmGold?.(farmGold);
    addFloatingText(p3.wx, 52, p3.wz, `Caught Fish! +${reward}g 🐟`, '#38bdf8');
    showToastSafe(`Caught an ocean fish! +${reward}g`, 1500); return;
  }
  if (getNearbyWell()) {
    farmStamina = Math.min(100, farmStamina + 25); updateStaminaHUD();
    const w3 = to3D((VILLAGE_WELL.tx + 0.5) * FARM_TILE, (VILLAGE_WELL.ty + 0.5) * FARM_TILE);
    addFloatingText(w3.wx, 42, w3.wz, '+25 Stamina 💧', '#38bdf8');
    showToastSafe('Drank fresh well water! +25 Stamina', 1400); return;
  }
  const shop = getNearbyShop();
  if (shop) { shopTab = shop.id; renderShopModal(); shopOverlay?.classList.add('open'); return; }

  const mob = getNearbyMob();
  if (mob && farmTool === 'sword') {
    if (!ownedGear.sword) { showToastSafe('Buy Iron Sword at Gear Shop first!', 1500); return; }
    if (!consumeStamina(6)) return;
    swordSwingUntil = performance.now() + 260;
    farmPlayer.angle = Math.atan2(mob.y - farmPlayer.y, mob.x - farmPlayer.x);
    mob.hp -= 20; mob.hitUntil = performance.now() + 200;
    const m3 = to3D(mob.x, mob.y); addFloatingText(m3.wx, 38, m3.wz, '-20', '#f87171');
    if (mob.hp <= 0) {
      mob.deadAt = Date.now(); const loot = 14; farmGold += loot;
      if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
      window.syncFarmGold?.(farmGold); addFloatingText(m3.wx, 56, m3.wz, `+${loot}g`, '#fde047');
      showToastSafe(`Defeated ${mob.name}! +${loot}g`, 1600);
    } else showToastSafe(`${mob.name} HP: ${mob.hp}/${mob.maxHp}`, 1000);
    if (!isRoomActiveSafe()) saveFarmLocal(); return;
  }

  const tree = getNearbyTree();
  if (tree && farmTool === 'axe') {
    if (!ownedGear.axe) { showToastSafe('Buy Wood Axe at Gear Shop first!', 1500); return; }
    if (!consumeStamina(5)) return;
    swordSwingUntil = performance.now() + 220;
    farmPlayer.angle = Math.atan2((tree.ty + 0.5) * FARM_TILE - farmPlayer.y, (tree.tx + 0.5) * FARM_TILE - farmPlayer.x);
    tree.hp -= 1; tree.shakeUntil = performance.now() + 260;
    const t3 = to3D((tree.tx + 0.5) * FARM_TILE, (tree.ty + 0.5) * FARM_TILE);
    if (tree.hp <= 0) {
      tree.cutAt = Date.now(); const gained = 2 + Math.floor(Math.random() * 2); farmLogs += gained;
      addFloatingText(t3.wx, 52, t3.wz, `+${gained} 🪵`, '#fcd34d');
      showToastSafe(`Chopped tree! +${gained} Logs`, 1500); renderCategoryDock();
    } else {
      addFloatingText(t3.wx, 48, t3.wz, 'Chop!', '#e2e8f0'); showToastSafe(`Tree HP: ${tree.hp}/${tree.maxHp}`, 900);
    }
    if (!isRoomActiveSafe()) saveFarmLocal(); return;
  }

  const npc = getNearbyNpc();
  if (npc) {
    const line = npc.lines[npc.lineIdx % npc.lines.length]; npc.lineIdx = (npc.lineIdx + 1) % npc.lines.length;
    showToastSafe(`${npc.name}: "${line}"`, 2200); return;
  }
  const animal = getNearbyAnimal();
  if (animal) {
    const now = performance.now();
    if (now - animal.petAt > 4000) {
      animal.petAt = now; farmStamina = Math.min(100, farmStamina + 5); updateStaminaHUD();
      const a3 = to3D(animal.x, animal.y); addFloatingText(a3.wx, 34, a3.wz, `❤️ ${animal.sound}`, '#fda4af');
      showToastSafe(`${animal.icon} ${animal.sound} (+5 stamina)`, 1300);
    } else showToastSafe(`${animal.icon} ${animal.sound}`, 900);
    return;
  }

  const target = getTargetFarmTile(); if (!target) return;
  const { tx, ty, key } = target;
  if (!isFarmPlotTile(tx, ty) && farmTool !== 'lantern') { showToastSafe('Walk inside the fenced farm plot', 1100); return; }
  const tiles = window.farmTiles, tile = { ...(tiles[key] || {}) }, now = Date.now();
  const withered = isCropWithered(tile, now), tc = to3D((tx + 0.5) * FARM_TILE, (ty + 0.5) * FARM_TILE);

  if (farmTool === 'hoe') {
    if (withered) {
      tile.crop = null; tile.plantedAt = null; tile.watered = false; tile.withered = false;
      tiles[key] = tile; window.syncFarmTile?.(key, tile);
      addFloatingText(tc.wx, 26, tc.wz, 'Cleared', '#cbd5e1'); showToastSafe('Cleared withered crop', 1000);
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
      addFloatingText(tc.wx, 34, tc.wz, 'Revived! 🚿', '#38bdf8'); renderCategoryDock();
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
      tiles[key] = tile; window.syncFarmTile?.(key, tile); return;
    }
    if (!tile.crop || !tile.watered) return;
    const def = CROPS[tile.crop];
    if (now - (tile.plantedAt || now) < def.growMs || !consumeStamina(5)) return;
    farmGold += def.sell; if (farmGoldEl) farmGoldEl.textContent = String(farmGold);
    tile.crop = null; tile.plantedAt = null; tile.watered = false; tile.withered = false;
    tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile);
    addFloatingText(tc.wx, 38, tc.wz, `+${def.sell}g`, '#fde047');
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

function stepFarm(dt) {
  const now = performance.now(), nowEpoch = Date.now();
  if (farmStamina < 100) {
    const regen = (now < playerPose.until && playerPose.type === 'picnic') ? 3.5 : 1.2;
    farmStamina = Math.min(100, farmStamina + dt * regen); updateStaminaHUD();
  }
  if (now >= playerPose.until && farmPlayer.poseType) {
    farmPlayer.poseType = null; farmPlayer.swingSeat = null;
  }

  for (const tr of villageTrees) {
    if (tr.hp <= 0 && nowEpoch - tr.cutAt > tr.respawnMs) tr.hp = tr.maxHp;
    if (tr.mesh) { tr.mesh.visible = tr.hp > 0; tr.mesh.rotation.z = now < tr.shakeUntil ? Math.sin(now * 0.08) * 0.1 : 0; }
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
    a.bob += dt * 3.5; if (now < a.pauseAt) continue;
    const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
    if (dist < 8) {
      a.pauseAt = now + 2200 + Math.random() * 2600;
      const ang = Math.random() * Math.PI * 2, rad = 40 + Math.random() * 75;
      a.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hx + Math.cos(ang) * rad));
      a.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hy + Math.sin(ang) * rad));
    } else {
      const step = Math.min(dist, 26 * dt), nx = a.x + (dx / dist) * step, ny = a.y + (dy / dist) * step;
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
    const step = Math.min(dist, 56 * dt), nx = n.x + (dx / dist) * step, ny = n.y + (dy / dist) * step;
    if (canMoveTo(nx, ny)) { n.x = nx; n.y = ny; n.angle = Math.atan2(dy, dx); n.moving = true; n.walkPhase += dt * 9; }
    else { n.tx = n.homeX; n.ty = n.homeY; }
  }

  if (farmJoystick.active && (farmJoystick.dx || farmJoystick.dy)) {
    const rawX = farmJoystick.dx / farmJoystick.radius, rawY = farmJoystick.dy / farmJoystick.radius;
    const mag = Math.min(1, Math.hypot(rawX, rawY));
    if (mag > 0.08) {
      if (now < playerPose.until && playerPose.type !== 'slide') {
        playerPose.until = 0; farmPlayer.poseType = null; farmPlayer.swingSeat = null;
      }
      const nxInput = rawX / Math.max(1, Math.hypot(rawX, rawY)), nyInput = rawY / Math.max(1, Math.hypot(rawX, rawY));
      const fwdX = -Math.sin(camOrbit.yaw), fwdZ = -Math.cos(camOrbit.yaw);
      const rightX = Math.cos(camOrbit.yaw), rightZ = -Math.sin(camOrbit.yaw);
      const dirX = rightX * nxInput - fwdX * nyInput, dirZ = rightZ * nxInput - fwdZ * nyInput;
      const moveAng = Math.atan2(dirZ, dirX);
      farmPlayer.angle = moveAng; farmPlayer.moving = true; farmPlayer.walkPhase += dt * 11 * mag;
      const speed = 215 * mag;
      const nx = farmPlayer.x + Math.cos(moveAng) * speed * dt;
      const ny = farmPlayer.y + Math.sin(moveAng) * speed * dt;
      if (canMoveTo(nx, farmPlayer.y)) farmPlayer.x = nx;
      if (canMoveTo(farmPlayer.x, ny)) farmPlayer.y = ny;
    } else farmPlayer.moving = false;
  } else farmPlayer.moving = false;

  animateEnvironment(dt, now / 1000);
  syncActionButtonIcon(false);

  if (tDressRoof) {
    const inside = isInsideDressShop(farmPlayer.x, farmPlayer.y);
    tDressRoof.material.opacity += ((inside ? 0.08 : 1.0) - tDressRoof.material.opacity) * 0.14;
    tDressRoof.visible = tDressRoof.material.opacity > 0.09;
  }

  const man = getNearbyMannequin(), shop = getNearbyShop(), tree = getNearbyTree(), mob = getNearbyMob(), npc = getNearbyNpc(), animal = getNearbyAnimal();
  if (farmZoneEl) {
    if (now < playerPose.until && playerPose.type === 'bench') farmZoneEl.textContent = '🪑 Sitting on Bench';
    else if (now < playerPose.until && playerPose.type === 'picnic') farmZoneEl.textContent = '🧺 Couple Picnic';
    else if (now < playerPose.until && playerPose.type === 'swing') farmZoneEl.textContent = `🎈 Swinging (${playerPose.seat})`;
    else if (now < playerPose.until && playerPose.type === 'slide') farmZoneEl.textContent = '🛝 Sliding';
    else if (man) farmZoneEl.textContent = `👗 ${man.outfit.name} (${man.outfit.price}g)`;
    else if (isInsideDressShop(farmPlayer.x, farmPlayer.y)) farmZoneEl.textContent = '👗 Dress Boutique';
    else if (getNearbySlide()) farmZoneEl.textContent = '🛝 Slide (Action)';
    else if (getNearbySwing()) farmZoneEl.textContent = '🎈 Twin Swings (2P)';
    else if (getNearbyPicnic()) farmZoneEl.textContent = '🧺 Picnic (+25)';
    else if (getNearbyBench()) farmZoneEl.textContent = '🪑 Park Bench (+20)';
    else if (getNearbyCampfire()) farmZoneEl.textContent = '🔥 Campfire (+25)';
    else if (getNearbyTempleBell()) farmZoneEl.textContent = '🛕 Ring Bell (+10g)';
    else if (getNearbyNoticeBoard()) farmZoneEl.textContent = '📋 Notice Board';
    else if (isOnPierEnd()) farmZoneEl.textContent = '🎣 Fish (Action)';
    else if (getNearbyWell()) farmZoneEl.textContent = '💧 Village Well (+25)';
    else if (shop) farmZoneEl.textContent = `${shop.icon} ${shop.name}`;
    else if (mob) farmZoneEl.textContent = `${mob.icon} ${mob.name} (${mob.hp}HP)`;
    else if (tree) farmZoneEl.textContent = `🌲 Tree (${tree.hp}HP)`;
    else if (npc) farmZoneEl.textContent = `💬 ${npc.name}`;
    else if (animal) farmZoneEl.textContent = `${animal.icon} Pet ${animal.kind}`;
    else farmZoneEl.textContent = `🪵 ${farmLogs} | 🏘️ Grand Village`;
  }
}

function drawHudOverlay(vw, vh) {
  if (!tHudCtx) return;
  const dpr = window.devicePixelRatio || 1;
  if (tHudCanvas.width !== vw * dpr || tHudCanvas.height !== vh * dpr) {
    tHudCanvas.width = vw * dpr; tHudCanvas.height = vh * dpr;
  }
  tHudCtx.setTransform(dpr, 0, 0, dpr, 0, 0); tHudCtx.clearRect(0, 0, vw, vh);

  const nowPerf = performance.now();
  floatingTexts = floatingTexts.filter(ft => nowPerf - ft.born < ft.ttl);
  if (tCamera && floatingTexts.length) {
    tHudCtx.font = '800 13px sans-serif'; tHudCtx.textAlign = 'center';
    for (const ft of floatingTexts) {
      const p = (nowPerf - ft.born) / ft.ttl;
      const v = new THREE.Vector3(ft.wx, ft.wy + p * 34, ft.wz).project(tCamera);
      if (v.z > 1) continue;
      const sx = (v.x * 0.5 + 0.5) * vw, sy = (-v.y * 0.5 + 0.5) * vh;
      tHudCtx.globalAlpha = Math.max(0, 1 - p * p);
      tHudCtx.fillStyle = '#0f172a'; tHudCtx.fillText(ft.text, sx + 1, sy + 1);
      tHudCtx.fillStyle = ft.color; tHudCtx.fillText(ft.text, sx, sy);
    }
    tHudCtx.globalAlpha = 1;
  }

  // Minimap
  const mapSize = Math.min(134, Math.max(96, Math.round(vw * 0.25))), mx = vw - mapSize - 12, my = 12, scale = mapSize / FARM_SIZE;
  tHudCtx.fillStyle = 'rgba(15, 28, 18, 0.88)'; tHudCtx.strokeStyle = '#d4a373'; tHudCtx.lineWidth = 2.5;
  tHudCtx.beginPath(); tHudCtx.roundRect(mx, my, mapSize, mapSize, 10); tHudCtx.fill(); tHudCtx.stroke();
  tHudCtx.save(); tHudCtx.beginPath(); tHudCtx.roundRect(mx, my, mapSize, mapSize, 10); tHudCtx.clip();
  tHudCtx.fillStyle = '#48813a'; tHudCtx.fillRect(mx, my, mapSize, mapSize);
  if (tRiverCurve) {
    tHudCtx.strokeStyle = '#0ea5e9'; tHudCtx.lineWidth = Math.max(4, (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE * scale * 1.15);
    tHudCtx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const pt = tRiverCurve.getPointAt(i / 24);
      const px = mx + (pt.x + WORLD_OFFSET) * scale, py = my + (pt.z + WORLD_OFFSET) * scale;
      if (i === 0) tHudCtx.moveTo(px, py); else tHudCtx.lineTo(px, py);
    }
    tHudCtx.stroke();
  }
  const drawRect = (r, color) => {
    tHudCtx.fillStyle = color;
    tHudCtx.fillRect(mx + r.tx * FARM_TILE * scale, my + r.ty * FARM_TILE * scale, (r.w || 1) * FARM_TILE * scale, (r.h || 1) * FARM_TILE * scale);
  };
  for (const r of tBridgeRects) {
    tHudCtx.fillStyle = '#a66f42';
    tHudCtx.fillRect(mx + r.minX * scale, my + r.minY * scale, (r.maxX - r.minX) * scale, (r.maxY - r.minY) * scale);
  }
  drawRect({ tx: PLOT_MIN_X, ty: PLOT_MIN_Y, w: PLOT_MAX_X - PLOT_MIN_X + 1, h: PLOT_MAX_Y - PLOT_MIN_Y + 1 }, '#735133');
  drawRect(DRESS_SHOP, '#db2777');
  drawRect(TEMPLE_RECT, '#ea580c');
  drawRect(PARK_RECT, '#22c55e');
  drawRect(PLAYGROUND_RECT, '#fde047');
  drawRect(PIER_RECT, '#9a6133');
  for (const h of VILLAGE_HOUSES) drawRect(h, '#cbd5e1');
  for (const s of VILLAGE_SHOPS) drawRect(s, '#' + s.roof.toString(16).padStart(6, '0'));
  tHudCtx.fillStyle = '#ef4444';
  for (const m of FOREST_MOBS) if (m.hp > 0) {
    tHudCtx.beginPath(); tHudCtx.arc(mx + m.x * scale, my + m.y * scale, 2.3, 0, Math.PI * 2); tHudCtx.fill();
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

// Exact right-handed Three.js X-rotation for local seat (sx, -ropeLen, 0)
function computeSwingPoseTransform(seatKey) {
  if (!tSwingSpot || !tSwingGroup) return null;
  const swAng = tSwingGroup.rotation.x;
  const sx = tSwingSpot.seats[seatKey] ?? tSwingSpot.seats.left;
  const localY = -tSwingSpot.ropeLen;
  const worldY = tSwingSpot.pivotY + localY * Math.cos(swAng);
  const worldZ = tSwingSpot.pivotZ + localY * Math.sin(swAng);
  return {
    x: tSwingSpot.pivotX + sx,
    y: worldY + 2,
    z: worldZ,
    rotY: 0,
    legX: -Math.PI / 2.3 + swAng * 0.35,
    armX: -0.45
  };
}

function syncRemotePlayers3D(nowPerf) {
  if (!tScene) return;
  const remotes = window.farmRemotePlayers || {};
  const nowEpoch = Date.now();
  const myId = window.myPlayerId || window.canvasState?.myId || window.currentUserId || null;

  for (const [id, rp] of Object.entries(remotes)) {
    const ts = Number(rp?.updatedAt || rp?.ts || 0);
    if (ts > 0 && nowEpoch - ts > 12000) {
      if (tRemoteRigs[id]) {
        tScene.remove(tRemoteRigs[id].rig.root);
        delete tRemoteRigs[id];
      }
      delete remotes[id];
      continue;
    }

    if (myId && id === myId) {
      if (tRemoteRigs[id]) {
        tScene.remove(tRemoteRigs[id].rig.root);
        delete tRemoteRigs[id];
      }
      continue;
    }
    if (!rp || typeof rp.x !== 'number' || typeof rp.y !== 'number') continue;

    const wantDress = !!rp.wearingDress;
    let entry = tRemoteRigs[id];
    if (!entry || entry.wearingDress !== wantDress) {
      if (entry) tScene.remove(entry.rig.root);
      const rig = makeAvatarRig(OUTFIT_COLORS[(rp.paletteIdx || 1) % OUTFIT_COLORS.length], wantDress);
      tScene.add(rig.root);
      entry = {
        rig,
        wearingDress: wantDress,
        interpX: rp.x,
        interpY: rp.y,
        interpAngle: rp.angle || 0,
        lastRawX: rp.x,
        lastRawY: rp.y,
        lastRawAngle: rp.angle || 0,
        lastRawTs: ts,
        lastActivePerf: nowPerf,
        walkPhase: 0,
        lastSeen: nowPerf
      };
      tRemoteRigs[id] = entry;
    }

    const changed =
      Math.abs(rp.x - entry.lastRawX) > 0.2 ||
      Math.abs(rp.y - entry.lastRawY) > 0.2 ||
      Math.abs((rp.angle || 0) - entry.lastRawAngle) > 0.01 ||
      (ts && ts !== entry.lastRawTs);

    if (changed) {
      entry.lastRawX = rp.x;
      entry.lastRawY = rp.y;
      entry.lastRawAngle = rp.angle || 0;
      entry.lastRawTs = ts;
      entry.lastActivePerf = nowPerf;
    } else if (nowPerf - entry.lastActivePerf > 6500 && !rp.poseType) {
      tScene.remove(entry.rig.root);
      delete tRemoteRigs[id];
      continue;
    }

    entry.lastSeen = nowPerf;
    const rRig = entry.rig;

    if (rp.poseType === 'swing' && tSwingSpot) {
      const sp = computeSwingPoseTransform(rp.swingSeat === 'left' ? 'left' : 'right');
      if (sp) {
        rRig.root.position.set(sp.x, sp.y, sp.z);
        rRig.root.rotation.y = sp.rotY;
        rRig.leftLeg.rotation.x = sp.legX;
        rRig.rightLeg.rotation.x = sp.legX;
        rRig.leftArm.rotation.x = sp.armX;
        rRig.rightArm.rotation.x = sp.armX;
        continue;
      }
    }

    const dx = rp.x - entry.interpX;
    const dy = rp.y - entry.interpY;
    const dist = Math.hypot(dx, dy);
    const alpha = dist > 260 ? 1 : 0.24;
    entry.interpX += dx * alpha;
    entry.interpY += dy * alpha;

    let diffAng = (rp.angle || 0) - entry.interpAngle;
    while (diffAng > Math.PI) diffAng -= Math.PI * 2;
    while (diffAng < -Math.PI) diffAng += Math.PI * 2;
    entry.interpAngle += diffAng * 0.25;

    const moving = rp.moving ?? dist > 2.5;
    if (moving) entry.walkPhase += 0.22;
    const swing = moving ? Math.sin(entry.walkPhase) * 0.65 : 0;

    const r3 = to3D(entry.interpX, entry.interpY);
    rRig.root.position.set(r3.wx, 0, r3.wz);
    rRig.root.rotation.y = -entry.interpAngle + Math.PI / 2;
    rRig.leftLeg.rotation.x = swing;
    rRig.rightLeg.rotation.x = -swing;
    rRig.leftArm.rotation.x = -swing * 0.8;
    rRig.rightArm.rotation.x = swing * 0.8;
  }

  for (const id of Object.keys(tRemoteRigs)) {
    if (!remotes[id] || nowPerf - tRemoteRigs[id].lastSeen > 8000) {
      tScene.remove(tRemoteRigs[id].rig.root);
      delete tRemoteRigs[id];
    }
  }
  enforceAllowedAvatarsOnly();
}

window.renderFarm = () => {
  if (!tRenderer || !tScene || !tCamera) return;
  const vw = window.innerWidth, vh = window.innerHeight, nowMs = Date.now(), nowPerf = performance.now();
  if (vw !== lastVW || vh !== lastVH) {
    lastVW = vw; lastVH = vh;
    tRenderer.setSize(vw, vh, false); tCamera.aspect = vw / vh; tCamera.updateProjectionMatrix();
  }
  const cycle = (nowMs % 120000) / 120000, sunAng = cycle * Math.PI * 2;
  const nightAmt = Math.max(0, Math.min(1, (-Math.sin(sunAng) + 0.15) * 1.15));
  const daySky = new THREE.Color(0x7cc6fe), duskSky = new THREE.Color(0xfb923c), nightSky = new THREE.Color(0x0f172a);
  const curSky = daySky.clone();
  if (nightAmt < 0.5) curSky.lerp(duskSky, nightAmt * 1.15);
  else curSky.copy(duskSky).lerp(nightSky, (nightAmt - 0.5) * 2);

  tScene.background.copy(curSky); tScene.fog.color.copy(curSky);
  tAmbient.intensity = 0.92 - nightAmt * 0.52; tSun.intensity = 1.05 - nightAmt * 0.72;
  tSun.position.set(Math.cos(sunAng) * 650, Math.max(120, Math.sin(sunAng) * 760 + 220), 420);
  for (const wm of tWindowMats) wm.emissiveIntensity = 0.05 + nightAmt * 0.95;

  const p3 = to3D(farmPlayer.x, farmPlayer.y);
  let drawX = p3.wx, drawY = 0, drawZ = p3.wz, drawRotY = -farmPlayer.angle + Math.PI / 2;
  let legX = 0, armX = 0;
  let seatedPose = false;

  if (nowPerf < playerPose.until) {
    const pose3 = to3D(playerPose.x, playerPose.y);
    if (playerPose.type === 'bench') {
      drawX = pose3.wx; drawZ = pose3.wz; drawY = 10;
      drawRotY = -playerPose.angle + Math.PI / 2;
      legX = -Math.PI / 2.2; armX = -0.35; seatedPose = true;
    } else if (playerPose.type === 'picnic') {
      drawX = pose3.wx; drawZ = pose3.wz; drawY = 3;
      drawRotY = 0;
      legX = -Math.PI / 2.1; armX = -0.4; seatedPose = true;
    } else if (playerPose.type === 'swing' && tSwingSpot) {
      const sp = computeSwingPoseTransform(playerPose.seat);
      if (sp) {
        drawX = sp.x; drawY = sp.y; drawZ = sp.z; drawRotY = sp.rotY;
        legX = sp.legX; armX = sp.armX; seatedPose = true;
      }
    } else if (playerPose.type === 'slide' && tSlideSpot) {
      const tProg = 1 - Math.max(0, (playerPose.until - nowPerf) / 1400);
      drawX = tSlideSpot.x - WORLD_OFFSET;
      drawZ = tSlideSpot.startZ + (tSlideSpot.endZ - tSlideSpot.startZ) * tProg;
      drawY = 32 * (1 - tProg) + 4;
      drawRotY = 0;
      legX = -0.65; armX = -0.6;
    } else if (playerPose.type === 'fish') {
      drawY = 6; legX = -0.25; armX = -1.15 + Math.sin(nowPerf * 0.01) * 0.18;
    }
  } else {
    const swing = farmPlayer.moving ? Math.sin(farmPlayer.walkPhase) * 0.65 : 0;
    legX = swing; armX = -swing * 0.8;
  }

  tPlayerRig.root.position.set(drawX, drawY, drawZ);
  tPlayerRig.root.rotation.y = drawRotY;
  if (seatedPose) {
    tPlayerRig.leftLeg.rotation.x = legX; tPlayerRig.rightLeg.rotation.x = legX;
    tPlayerRig.leftArm.rotation.x = armX; tPlayerRig.rightArm.rotation.x = armX;
  } else {
    tPlayerRig.leftLeg.rotation.x = legX; tPlayerRig.rightLeg.rotation.x = -legX;
    tPlayerRig.leftArm.rotation.x = armX; tPlayerRig.rightArm.rotation.x = -armX;
  }

  if (tSwordArc) {
    const active = nowPerf < swordSwingUntil;
    tSwordArc.visible = active;
    if (active) { tSwordArc.position.set(p3.wx, 18, p3.wz); tSwordArc.rotation.z = farmPlayer.angle - Math.PI / 2; }
  }
  if (tTargetBox) {
    const target = getTargetFarmTile();
    if (target) {
      const tc = to3D((target.tx + 0.5) * FARM_TILE, (target.ty + 0.5) * FARM_TILE);
      tTargetBox.visible = true; tTargetBox.position.set(tc.wx, 3.8, tc.wz);
      tTargetBox.material.color.setHex(isFarmPlotTile(target.tx, target.ty) ? 0x4ade80 : 0xfacc15);
    } else tTargetBox.visible = false;
  }

  syncRemotePlayers3D(nowPerf);

  for (const n of AI_NPCS) {
    const n3 = to3D(n.x, n.y), rig = tNpcRigs[n.id];
    rig.root.position.set(n3.wx, 0, n3.wz); rig.root.rotation.y = -n.angle + Math.PI / 2;
    const nSwing = n.moving ? Math.sin(n.walkPhase) * 0.55 : 0;
    rig.leftLeg.rotation.x = nSwing; rig.rightLeg.rotation.x = -nSwing;
  }
  FARM_ANIMALS.forEach((a, i) => {
    const a3 = to3D(a.x, a.y), rig = tAnimalRigs[i]; if (!rig) return;
    rig.root.position.set(a3.wx, Math.abs(Math.sin(a.bob)) * 2.2, a3.wz);
    rig.root.rotation.y = a.angle || 0;
    const lSwing = Math.sin(a.walk) * 0.45;
    rig.legs.forEach((leg, idx) => { leg.rotation.x = idx % 2 === 0 ? lSwing : -lSwing; });
  });
  sync3DFarmTiles(nowMs);

  // Clamp camera height & focus so sliding or swinging never clips into sky/ocean
  const focusY = Math.max(22, Math.min(48, drawY + 26));
  const horiz = Math.cos(camOrbit.pitch) * camOrbit.dist;
  const targetCamX = drawX + Math.sin(camOrbit.yaw) * horiz;
  const targetCamY = Math.max(62, Math.min(540, Math.sin(camOrbit.pitch) * camOrbit.dist + drawY * 0.35));
  const targetCamZ = drawZ + Math.cos(camOrbit.yaw) * horiz;
  camCurrentPos.x += (targetCamX - camCurrentPos.x) * 0.16;
  camCurrentPos.y += (targetCamY - camCurrentPos.y) * 0.16;
  camCurrentPos.z += (targetCamZ - camCurrentPos.z) * 0.16;
  tCamera.position.set(camCurrentPos.x, camCurrentPos.y, camCurrentPos.z);
  tCamera.lookAt(drawX, focusY, drawZ);
  tRenderer.render(tScene, tCamera); drawHudOverlay(vw, vh);
};

function farmLoop(now) {
  if (!window.farmActive) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - farmLastTime) / 1000));
  farmLastTime = now; stepFarm(dt); window.renderFarm();
  if (now - farmLastSync > 90) {
    farmLastSync = now;
    window.syncFarmPlayer?.({ ...farmPlayer, updatedAt: Date.now() }, farmTool);
  }
  farmRAF = requestAnimationFrame(farmLoop);
}

function updateFarmJoystick(sx, sy) {
  const dx = sx - farmJoystick.originX, dy = sy - farmJoystick.originY, dist = Math.hypot(dx, dy);
  farmJoystick.dx = dx; farmJoystick.dy = dy;
  if (dist > 4) {
    const c = Math.min(dist, farmJoystick.radius);
    farmJoystick.knobX = farmJoystick.originX + (dx / dist) * c;
    farmJoystick.knobY = farmJoystick.originY + (dy / dist) * c;
  } else { farmJoystick.knobX = farmJoystick.originX; farmJoystick.knobY = farmJoystick.originY; }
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

window.addEventListener('DOMContentLoaded', () => {
  if (!farmZoneEl) return;
  farmZoneEl.style.cursor = 'pointer';
  farmZoneEl.addEventListener('click', () => {
    if (!window.farmActive) return;
    const keys = Object.keys(window.farmRemotePlayers || {});
    const rigCount = Object.keys(tRemoteRigs || {}).length;
    window.forceClearGhostRigs?.();
    window.purgeStuckFarmModels?.();
    showToastSafe(`Remotes: ${keys.length} | Rigs: ${rigCount} (purged)`, 1800);
  });
});
