const FARM_GRID = 36, FARM_TILE = 52, FARM_SIZE = FARM_GRID * FARM_TILE;
// Original compact field size preserved
const PLOT_MIN_X = 6, PLOT_MAX_X = 17, PLOT_MIN_Y = 8, PLOT_MAX_Y = 19;
const CROPS = {
  turnip: { name: 'Turnip', cost: 5, sell: 11, growMs: 20000, icon: '🥬' },
  strawberry: { name: 'Berry', cost: 14, sell: 29, growMs: 42000, icon: '🍓' },
  sunflower: { name: 'Flower', cost: 26, sell: 54, growMs: 70000, icon: '🌻' }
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
const FARM_TOOL_ICONS = {
  hoe: '⛏️', turnip: '🌱', strawberry: '🍓', sunflower: '🌻',
  water: '💧', harvest: '🧺', lantern: '🏮'
};
const OUTFIT_PALETTES = [
  { shirt: '#2563eb', overalls: '#1e3a8a', hat: '#eab308', hair: '#451a03' },
  { shirt: '#dc2626', overalls: '#7f1d1d', hat: '#f59e0b', hair: '#1c1917' },
  { shirt: '#16a34a', overalls: '#14532d', hat: '#fde047', hair: '#78350f' },
  { shirt: '#9333ea', overalls: '#581c87', hat: '#fcd34d', hair: '#292524' }
];
const DRESS_PALETTE = { shirt: '#ec4899', overalls: '#be185d', hat: '#fbcfe8', hair: '#451a03' };

const VILLAGE_HOUSES = [
  { tx: 2, ty: 2, w: 3, h: 2, roof: '#b91c1c', label: '🏠' },
  { tx: 8, ty: 2, w: 3, h: 2, roof: '#0f766e', label: '🏡' },
  { tx: 20, ty: 2, w: 3, h: 2, roof: '#1d4ed8', label: '🏠' },
  { tx: 2, ty: 11, w: 3, h: 2, roof: '#7c2d12', label: '🏡' },
  { tx: 2, ty: 22, w: 3, h: 2, roof: '#047857', label: '🏠' },
  { tx: 10, ty: 22, w: 3, h: 2, roof: '#6d28d9', label: '🏡' },
  { tx: 20, ty: 22, w: 3, h: 2, roof: '#9a3412', label: '🏠' },
  { tx: 31, ty: 6, w: 3, h: 2, roof: '#be123c', label: '🏡' },
  { tx: 31, ty: 26, w: 3, h: 2, roof: '#0369a1', label: '🏠' }
];

const VILLAGE_SHOPS = [
  { id: 'gifts', name: 'GIFT SHOP', icon: '🎁', tx: 14, ty: 2, w: 4, h: 2, roof: '#b83b5e', awning: '#fde8e8', doorX: 16 },
  { id: 'food', name: 'FOOD SHOP', icon: '🍞', tx: 20, ty: 14, w: 3, h: 2, roof: '#1d6fa5', awning: '#fef3c7', doorX: 21.5 }
];

const MARKET_STALL = { tx: 15, ty: 4 };
const POND_RECT = { tx: 20, ty: 10, w: 3, h: 3 };
// River runs vertically at tx 26..27 with a wooden bridge across ty 13..15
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
let farmFloatTexts = [];
let farmJoystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 52, dx: 0, dy: 0 };

const AI_NPCS = [
  { id: 'aarav', name: 'Aarav', role: 'Farmer', x: 12 * FARM_TILE, y: 7 * FARM_TILE, homeX: 12 * FARM_TILE, homeY: 7 * FARM_TILE, tx: 14 * FARM_TILE, ty: 7 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 2, lines: ['Field stays compact, village is huge!', 'Check past the river bridge.', 'Cows roam near the south meadow.'] },
  { id: 'meera', name: 'Meera', role: 'Florist', x: 16 * FARM_TILE, y: 5 * FARM_TILE, homeX: 16 * FARM_TILE, homeY: 5 * FARM_TILE, tx: 13 * FARM_TILE, ty: 6 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 3, lines: ['Walk up to the Gift Shop door!', 'Watered crops grow fastest.', 'Lanterns glow bright at night.'] },
  { id: 'kabir', name: 'Kabir', role: 'Chef', x: 21 * FARM_TILE, y: 17 * FARM_TILE, homeX: 21 * FARM_TILE, homeY: 17 * FARM_TILE, tx: 19 * FARM_TILE, ty: 17 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 1, lines: ['Food Shop door is right here!', 'Chai restores +60 stamina.', 'Thali gives full 100 stamina.'] },
  { id: 'diya', name: 'Diya', role: 'Neighbor', x: 30 * FARM_TILE, y: 14 * FARM_TILE, homeX: 30 * FARM_TILE, homeY: 14 * FARM_TILE, tx: 32 * FARM_TILE, ty: 16 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 0, lines: ['Crossed the bridge yet?', 'More cottages on the east bank.', 'Use the mini-map to spot everyone.'] }
];

const FARM_ANIMALS = [
  { kind: 'cow', icon: '🐄', x: 8 * FARM_TILE, y: 26 * FARM_TILE, hx: 8 * FARM_TILE, hy: 26 * FARM_TILE, tx: 11 * FARM_TILE, ty: 26 * FARM_TILE, pauseAt: 0, bob: 0, sound: 'Moo!' },
  { kind: 'cow', icon: '🐄', x: 15 * FARM_TILE, y: 26 * FARM_TILE, hx: 15 * FARM_TILE, hy: 26 * FARM_TILE, tx: 18 * FARM_TILE, ty: 27 * FARM_TILE, pauseAt: 0, bob: 1.2, sound: 'Moo!' },
  { kind: 'sheep', icon: '🐑', x: 30 * FARM_TILE, y: 11 * FARM_TILE, hx: 30 * FARM_TILE, hy: 11 * FARM_TILE, tx: 32 * FARM_TILE, ty: 12 * FARM_TILE, pauseAt: 0, bob: 2.1, sound: 'Baa!' },
  { kind: 'sheep', icon: '🐑', x: 31 * FARM_TILE, y: 22 * FARM_TILE, hx: 31 * FARM_TILE, hy: 22 * FARM_TILE, tx: 29 * FARM_TILE, ty: 23 * FARM_TILE, pauseAt: 0, bob: 0.7, sound: 'Baa!' },
  { kind: 'chicken', icon: '🐔', x: 19 * FARM_TILE, y: 7 * FARM_TILE, hx: 19 * FARM_TILE, hy: 7 * FARM_TILE, tx: 22 * FARM_TILE, ty: 7 * FARM_TILE, pauseAt: 0, bob: 3.0, sound: 'Cluck!' },
  { kind: 'chicken', icon: '🐔', x: 23 * FARM_TILE, y: 20 * FARM_TILE, hx: 23 * FARM_TILE, hy: 20 * FARM_TILE, tx: 21 * FARM_TILE, ty: 21 * FARM_TILE, pauseAt: 0, bob: 1.8, sound: 'Cluck!' }
];
let activeNpcChat = null;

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

window.setFarmGoldRemote = g => {
  farmGold = g; farmGoldEl.textContent = String(g);
  if (shopOverlay.classList.contains('open')) renderShopModal();
};

function updateStaminaHUD() {
  const pct = Math.max(0, Math.min(100, Math.round(farmStamina)));
  staminaFillEl.style.width = `${pct}%`;
  staminaFillEl.style.background = pct > 45 ? '#22c55e' : (pct > 20 ? '#f59e0b' : '#ef4444');
  staminaTextEl.textContent = String(pct);
  if (shopStaminaEl) shopStaminaEl.textContent = String(pct);
}

function consumeStamina(cost) {
  if (farmStamina < cost) { window.canvasState.showToast('Low stamina! Buy food at Food Shop', 1500); return false; }
  farmStamina = Math.max(0, farmStamina - cost); updateStaminaHUD(); return true;
}

function saveFarmLocal() {
  try { localStorage.setItem('canvas_farm_local_v5', JSON.stringify({ gold: farmGold, stamina: farmStamina, tiles: window.farmTiles, bag: giftBag, foodBag, wearingDress: window.farmWearingDress })); } catch (e) {}
}
function loadFarmLocal() {
  try {
    const raw = localStorage.getItem('canvas_farm_local_v5'); if (!raw) return;
    const d = JSON.parse(raw);
    if (Number.isFinite(d.gold)) farmGold = d.gold;
    if (Number.isFinite(d.stamina)) farmStamina = d.stamina;
    if (d.tiles) window.farmTiles = d.tiles;
    if (d.bag) giftBag = d.bag;
    if (d.foodBag) foodBag = d.foodBag;
    window.farmWearingDress = !!d.wearingDress;
  } catch (e) {}
}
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
      eatBtn.onclick = () => { foodBag[id]--; farmStamina = Math.min(100, farmStamina + f.stamina); updateStaminaHUD(); farmFloatTexts.push({ x: farmPlayer.x, y: farmPlayer.y - 24, text: `+${f.stamina} Stamina`, color: '#38bdf8', born: performance.now() }); if (!window.canvasState.roomActive) saveFarmLocal(); renderShopModal(); };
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
        wBtn.onclick = () => { window.farmWearingDress = !window.farmWearingDress; if (!window.canvasState.roomActive) saveFarmLocal(); window.syncFarmPlayer?.(farmPlayer, farmTool); renderShopModal(); };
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
      const statusLabel = sg.status === 'used' ? 'Used / Worn ✓' : (sg.status === 'seen' ? 'Seen 👀' : 'Sent (Pending)');
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name}</div><div class="shop-item-sub">${statusLabel}</div></div>`;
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
function isPathTile(tx, ty) {
  if (isBridgeTile(tx, ty)) return true;
  if (ty === 6 || ty === 14 || ty === 21) return tx >= 4 && tx <= 32;
  if ((tx === 11 || tx === 12) && ty >= 6 && ty <= 21) return true;
  return false;
}
function isFarmPlotTile(tx, ty) { return tx >= PLOT_MIN_X && tx <= PLOT_MAX_X && ty >= PLOT_MIN_Y && ty <= PLOT_MAX_Y; }

function getNearbyShop() {
  for (const s of VILLAGE_SHOPS) {
    if (Math.hypot(farmPlayer.x - s.doorX * FARM_TILE, farmPlayer.y - ((s.ty + s.h) * FARM_TILE + 16)) < 76) return s;
  }
  return null;
}
function getNearbyNpc() {
  let best = null, bestD = 66;
  for (const n of AI_NPCS) { const d = Math.hypot(farmPlayer.x - n.x, farmPlayer.y - n.y); if (d < bestD) { best = n; bestD = d; } }
  return best;
}
function getNearbyAnimal() {
  let best = null, bestD = 58;
  for (const a of FARM_ANIMALS) { const d = Math.hypot(farmPlayer.x - a.x, farmPlayer.y - a.y); if (d < bestD) { best = a; bestD = d; } }
  return best;
}

window.startFarm = () => {
  if (window.slitherActive) window.stopSlither?.();
  if (window.farmActive) return;
  window.farmActive = true;
  document.body.classList.add('farm-active');
  if (btnOpenShopEl) { prevShopBtnDisplay = btnOpenShopEl.style.display; btnOpenShopEl.style.display = 'none'; }
  if (!window.canvasState.roomActive) loadFarmLocal();
  farmPlayer.paletteIdx = Math.floor(Math.random() * OUTFIT_PALETTES.length);
  farmLastTime = performance.now(); farmLastSync = 0; farmGoldEl.textContent = String(farmGold);
  updateStaminaHUD(); updateGiftBadge(); window.syncFarmPlayer?.(farmPlayer, farmTool); farmLoop(performance.now());
};

window.stopFarm = () => {
  if (!window.farmActive) return;
  window.farmActive = false; farmJoystick.active = false; window.farmRemotePlayers = {};
  document.body.classList.remove('farm-active'); shopOverlay.classList.remove('open');
  if (btnOpenShopEl) btnOpenShopEl.style.display = prevShopBtnDisplay;
  if (farmRAF) cancelAnimationFrame(farmRAF); farmRAF = null; window.removeFarmPlayer?.(); window.canvasState.scheduleRender();
};

function getTargetFarmTile() { const tx = Math.floor((farmPlayer.x + Math.cos(farmPlayer.angle) * 30) / FARM_TILE), ty = Math.floor((farmPlayer.y + Math.sin(farmPlayer.angle) * 30) / FARM_TILE); return (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) ? null : { tx, ty, key: `${tx}_${ty}` }; }

function useFarmTool() {
  if (!window.farmActive) return;
  const nearbyShop = getNearbyShop();
  if (nearbyShop) {
    const nowP = performance.now();
    if (nearbyShop.id === 'gifts' && nowP - lastMarketTipAt > 20000) { lastMarketTipAt = nowP; farmGold += 1; farmGoldEl.textContent = String(farmGold); farmFloatTexts.push({ x: farmPlayer.x, y: farmPlayer.y - 26, text: '+1g Tip', color: '#4ade80', born: nowP }); window.syncFarmGold?.(farmGold); }
    shopTab = nearbyShop.id; renderShopModal(); shopOverlay.classList.add('open'); return;
  }
  const npc = getNearbyNpc();
  if (npc) {
    activeNpcChat = { npc, line: npc.lines[Math.floor(Math.random() * npc.lines.length)], until: performance.now() + 3600 };
    if (!npc.tippedAt || performance.now() - npc.tippedAt > 45000) { npc.tippedAt = performance.now(); farmGold += 2; farmGoldEl.textContent = String(farmGold); farmFloatTexts.push({ x: npc.x, y: npc.y - 34, text: `+2g from ${npc.name}`, color: '#fde047', born: performance.now() }); window.syncFarmGold?.(farmGold); if (!window.canvasState.roomActive) saveFarmLocal(); }
    return;
  }
  const animal = getNearbyAnimal();
  if (animal) {
    const nowP = performance.now();
    farmFloatTexts.push({ x: animal.x, y: animal.y - 24, text: animal.sound, color: '#fef08a', born: nowP });
    if (!animal.petAt || nowP - animal.petAt > 30000) { animal.petAt = nowP; farmGold += 1; farmGoldEl.textContent = String(farmGold); farmFloatTexts.push({ x: animal.x, y: animal.y - 42, text: '+1g Pet', color: '#4ade80', born: nowP }); window.syncFarmGold?.(farmGold); if (!window.canvasState.roomActive) saveFarmLocal(); }
    return;
  }
  const target = getTargetFarmTile(); if (!target) return;
  const { tx, ty, key } = target, cx = tx * FARM_TILE + FARM_TILE / 2, cy = ty * FARM_TILE + FARM_TILE / 2;
  if (!isFarmPlotTile(tx, ty) && farmTool !== 'lantern') { window.canvasState.showToast('Head inside the fenced farm plots', 1100); return; }
  const tiles = window.farmTiles, tile = { ...(tiles[key] || {}) }, now = Date.now();
  if (farmTool === 'hoe') { if (!tile.lantern && !tile.tilled && consumeStamina(4)) { tile.tilled = true; tiles[key] = tile; window.syncFarmTile?.(key, tile); } }
  else if (CROPS[farmTool]) { const def = CROPS[farmTool]; if (!tile.tilled || tile.crop || farmGold < def.cost || !consumeStamina(3)) return; farmGold -= def.cost; farmGoldEl.textContent = String(farmGold); tile.crop = farmTool; tile.plantedAt = now; tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile); }
  else if (farmTool === 'water') { if (!tile.tilled || !consumeStamina(3)) return; tile.watered = true; if (tile.crop && !tile.plantedAt) tile.plantedAt = now; tiles[key] = tile; window.syncFarmTile?.(key, tile); }
  else if (farmTool === 'harvest') { if (!tile.crop || !tile.watered) return; const def = CROPS[tile.crop]; if (now - (tile.plantedAt || now) < def.growMs || !consumeStamina(5)) return; farmGold += def.sell; farmGoldEl.textContent = String(farmGold); farmFloatTexts.push({ x: cx, y: cy - 12, text: `+${def.sell}g`, color: '#4ade80', born: performance.now() }); tile.crop = null; tile.plantedAt = null; tile.watered = false; tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile); }
  else if (farmTool === 'lantern') { if (tile.lantern) { tile.lantern = false; tiles[key] = tile; window.syncFarmTile?.(key, tile); return; } if (farmGold < 18 || !consumeStamina(6)) return; farmGold -= 18; farmGoldEl.textContent = String(farmGold); tile.lantern = true; tile.crop = null; tiles[key] = tile; window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile); }
  if (!window.canvasState.roomActive) saveFarmLocal();
}

document.querySelectorAll('.farm-tool').forEach(btn => { btn.onclick = () => { farmTool = btn.dataset.ftool; document.querySelectorAll('.farm-tool').forEach(b => b.classList.toggle('active', b.dataset.ftool === farmTool)); farmActionBtn.textContent = FARM_TOOL_ICONS[farmTool] || '⛏️'; }; });
farmActionBtn.onclick = useFarmTool;

function stepAiNpcsAndAnimals(dt, now) {
  for (const n of AI_NPCS) {
    if (now < n.pauseAt) { n.moving = false; continue; }
    const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
    if (dist < 10) { n.moving = false; n.pauseAt = now + 1800 + Math.random() * 2400; const ang = Math.random() * Math.PI * 2, rad = 90 + Math.random() * 120; n.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeX + Math.cos(ang) * rad)); n.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeY + Math.sin(ang) * rad)); continue; }
    const step = Math.min(dist, 56 * dt), nx = n.x + (dx / dist) * step, ny = n.y + (dy / dist) * step;
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) { n.x = nx; n.y = ny; n.angle = Math.atan2(dy, dx); n.moving = true; n.walkPhase += dt * 8; } else { n.tx = n.homeX; n.ty = n.homeY; }
  }
  for (const a of FARM_ANIMALS) {
    a.bob += dt * 4;
    if (now < a.pauseAt) continue;
    const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
    if (dist < 8) { a.pauseAt = now + 2200 + Math.random() * 3200; const ang = Math.random() * Math.PI * 2, rad = 60 + Math.random() * 110; a.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hx + Math.cos(ang) * rad)); a.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, a.hy + Math.sin(ang) * rad)); continue; }
    const step = Math.min(dist, 34 * dt), nx = a.x + (dx / dist) * step, ny = a.y + (dy / dist) * step;
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE)) && !isFarmPlotTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) { a.x = nx; a.y = ny; } else { a.tx = a.hx; a.ty = a.hy; }
  }
  if (activeNpcChat && now > activeNpcChat.until) activeNpcChat = null;
}

function stepFarm(dt) {
  const now = performance.now();
  if (farmStamina < 100) { farmStamina = Math.min(100, farmStamina + dt * 1.2); updateStaminaHUD(); }
  stepAiNpcsAndAnimals(dt, now);
  const remotes = window.farmRemotePlayers;
  for (const [cid, rp] of Object.entries(remotes)) { if (!rp || now - (rp.lastSeen || now) > 8000) { delete remotes[cid]; continue; } const a = Math.min(1, dt * 14), dx = (rp.tx ?? rp.x) - rp.x, dy = (rp.ty ?? rp.y) - rp.y; rp.x += dx * a; rp.y += dy * a; rp.moving = Math.hypot(dx, dy) > 1.5; if (rp.moving) rp.walkPhase = (rp.walkPhase || 0) + dt * 11; }
  if (farmJoystick.active && (farmJoystick.dx || farmJoystick.dy)) {
    const mag = Math.min(1, Math.hypot(farmJoystick.dx, farmJoystick.dy) / farmJoystick.radius), ang = Math.atan2(farmJoystick.dy, farmJoystick.dx);
    farmPlayer.angle = ang; farmPlayer.moving = mag > 0.12; if (farmPlayer.moving) farmPlayer.walkPhase += dt * 11 * mag;
    const speed = 185 * mag, nx = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.x + Math.cos(ang) * speed * dt)), ny = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.y + Math.sin(ang) * speed * dt));
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(farmPlayer.y / FARM_TILE))) farmPlayer.x = nx;
    if (!isSolidVillageTile(Math.floor(farmPlayer.x / FARM_TILE), Math.floor(ny / FARM_TILE))) farmPlayer.y = ny;
  } else farmPlayer.moving = false;
  const shop = getNearbyShop(), npc = getNearbyNpc(), animal = getNearbyAnimal(), ptx = Math.floor(farmPlayer.x / FARM_TILE), pty = Math.floor(farmPlayer.y / FARM_TILE);
  if (shop) farmZoneEl.textContent = `${shop.icon} ${shop.name}`;
  else if (npc) farmZoneEl.textContent = `💬 ${npc.name}`;
  else if (animal) farmZoneEl.textContent = `${animal.icon} ${animal.kind}`;
  else farmZoneEl.textContent = isBridgeTile(ptx, pty) ? '🌉 Bridge' : (Math.hypot(ptx - POND_RECT.tx - 1.5, pty - POND_RECT.ty - 1.5) <= 2.5 ? '🌊 Pond' : (isFarmPlotTile(ptx, pty) ? '🌾 Farm' : '🏘️ Village'));
  farmFloatTexts = farmFloatTexts.filter(ft => now - ft.born < 1100);
}

function drawFieldFence(c) {
  const x = PLOT_MIN_X * FARM_TILE, y = PLOT_MIN_Y * FARM_TILE, w = (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE, h = (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE, gateW = FARM_TILE * 2, gateX = x + (w - gateW) / 2;
  const rail = (x1, y1, x2, y2) => { c.strokeStyle = '#3b1e0c'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1 + 3); c.lineTo(x2, y2 + 3); c.stroke(); c.strokeStyle = '#b97d46'; c.lineWidth = 5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  rail(x, y, gateX, y); rail(gateX + gateW, y, x + w, y); rail(x, y + h, gateX, y + h); rail(gateX + gateW, y + h, x + w, y + h); rail(x, y, x, y + h); rail(x + w, y, x + w, y + h);
  const post = (px, py) => { c.fillStyle = '#3b1f0d'; c.fillRect(px - 5, py - 15, 10, 20); c.fillStyle = '#9a6133'; c.fillRect(px - 3, py - 13, 6, 16); c.fillStyle = '#e0a978'; c.fillRect(px - 3, py - 13, 6, 4); };
  for (let px = x; px <= x + w; px += FARM_TILE) if (px <= gateX || px >= gateX + gateW) { post(px, y); post(px, y + h); }
  for (let py = y + FARM_TILE; py < y + h; py += FARM_TILE) { post(x, py); post(x + w, py); }
  post(gateX, y); post(gateX + gateW, y); post(gateX, y + h); post(gateX + gateW, y + h);
}

function drawBuilding25D(c, b, isShop, nearby, nowMs) {
  const bx = b.tx * FARM_TILE, by = b.ty * FARM_TILE, bw = b.w * FARM_TILE, bh = b.h * FARM_TILE, extrude = 20;
  c.fillStyle = 'rgba(0,0,0,0.24)'; c.beginPath(); c.roundRect(bx + 9, by + 15, bw, bh, 10); c.fill();
  c.fillStyle = isShop ? '#f3e5c8' : '#e2e8f0'; c.strokeStyle = '#475569'; c.lineWidth = 2; c.beginPath(); c.roundRect(bx + 4, by + extrude, bw - 8, bh - extrude + 8, 6); c.fill(); c.stroke();
  c.fillStyle = b.roof; c.beginPath(); c.roundRect(bx, by - 6, bw, extrude + 18, 10); c.fill();
  if (isShop) {
    const stripes = 8, sw = (bw - 8) / stripes;
    for (let i = 0; i < stripes; i++) { c.fillStyle = i % 2 === 0 ? b.awning : b.roof; c.fillRect(bx + 4 + i * sw, by + extrude + 5, sw, 11); }
    const dx = bx + bw / 2 - 15, dy = by + bh - 24; c.fillStyle = '#5c3422'; c.fillRect(dx, dy, 30, 32);
    c.fillStyle = '#3b2414'; c.beginPath(); c.roundRect(bx + 12, by + 3, bw - 24, 19, 5); c.fill();
    c.fillStyle = '#fffbeb'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${b.icon} ${b.name}`, bx + bw / 2, by + 12.5);
    if (nearby && nearby.id === b.id) { const bob = Math.sin(nowMs * 0.007) * 3; c.fillStyle = 'rgba(15,23,42,0.9)'; c.beginPath(); c.roundRect(bx + bw / 2 - 44, by - 33 + bob, 88, 21, 7); c.fill(); c.fillStyle = '#fde047'; c.font = 'bold 10px sans-serif'; c.fillText('TAP TO OPEN', bx + bw / 2, by - 22.5 + bob); }
  } else { c.fillStyle = '#fef08a'; c.fillRect(bx + 16, by + extrude + 14, 18, 14); c.fillRect(bx + bw - 34, by + extrude + 14, 18, 14); c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText(b.label, bx + bw / 2, by + 11); }
}

function drawTree25D(c, ttx, tty) {
  const cx = ttx * FARM_TILE + FARM_TILE / 2, cy = tty * FARM_TILE + FARM_TILE / 2;
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(cx + 6, cy + 12, 17, 8.5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6b3e26'; c.fillRect(cx - 5, cy - 2, 10, 15);
  c.fillStyle = '#15803d'; c.beginPath(); c.arc(cx, cy - 12, 20, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#22c55e'; c.beginPath(); c.arc(cx - 5, cy - 17, 12, 0, Math.PI * 2); c.fill();
}

function drawMiniMap(c, vw) {
  const mapSize = Math.min(132, Math.max(96, Math.round(vw * 0.25))), mx = vw - mapSize - 12, my = 12, scale = mapSize / FARM_SIZE;
  c.save();
  c.fillStyle = 'rgba(15, 28, 18, 0.88)'; c.strokeStyle = '#d4a373'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(mx, my, mapSize, mapSize, 10); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(mx, my, mapSize, mapSize, 10); c.clip();
  c.fillStyle = '#48813a'; c.fillRect(mx, my, mapSize, mapSize);
  c.fillStyle = '#0ea5e9'; c.fillRect(mx + RIVER_MIN_TX * FARM_TILE * scale, my, (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE * scale, mapSize);
  c.fillStyle = '#b47d46'; c.fillRect(mx + RIVER_MIN_TX * FARM_TILE * scale, my + BRIDGE_MIN_TY * FARM_TILE * scale, (RIVER_MAX_TX - RIVER_MIN_TX + 1) * FARM_TILE * scale, (BRIDGE_MAX_TY - BRIDGE_MIN_TY + 1) * FARM_TILE * scale);
  c.fillStyle = '#735133'; c.fillRect(mx + PLOT_MIN_X * FARM_TILE * scale, my + PLOT_MIN_Y * FARM_TILE * scale, (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE * scale, (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE * scale);
  for (const s of VILLAGE_SHOPS) { c.fillStyle = s.roof; c.fillRect(mx + s.tx * FARM_TILE * scale, my + s.ty * FARM_TILE * scale, s.w * FARM_TILE * scale, s.h * FARM_TILE * scale); }
  c.fillStyle = '#fef08a'; for (const a of FARM_ANIMALS) { c.beginPath(); c.arc(mx + a.x * scale, my + a.y * scale, 1.8, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#38bdf8'; for (const n of AI_NPCS) { c.beginPath(); c.arc(mx + n.x * scale, my + n.y * scale, 2.3, 0, Math.PI * 2); c.fill(); }
  for (const rp of Object.values(window.farmRemotePlayers)) { c.fillStyle = '#f472b6'; c.beginPath(); c.arc(mx + rp.x * scale, my + rp.y * scale, 3.2, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#fde047'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.5; c.beginPath(); c.arc(mx + farmPlayer.x * scale, my + farmPlayer.y * scale, 4, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}

function drawCharacter25D(c, p, activeTool, wearing, isMe, label) {
  const pal = wearing ? DRESS_PALETTE : OUTFIT_PALETTES[(p.paletteIdx || 0) % OUTFIT_PALETTES.length], swing = p.moving ? Math.sin(p.walkPhase || 0) * 5.5 : 0;
  c.save(); c.translate(p.x, p.y);
  c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(0, 13, 14, 6.5, 0, 0, Math.PI * 2); c.fill();
  if (label) { c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(15,23,42,0.75)'; c.fillRect(-26, -34, 52, 14); c.fillStyle = '#e2e8f0'; c.fillText(label, 0, -24); }
  c.rotate((p.angle || 0) + Math.PI / 2);
  c.fillStyle = '#3f2314'; c.beginPath(); c.ellipse(-5.5, 6 + swing * 0.55, 4, 5.5, 0, 0, Math.PI * 2); c.ellipse(5.5, 6 - swing * 0.55, 4, 5.5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = pal.shirt; c.beginPath(); c.roundRect(-12, -5, 24, 13, 6); c.fill();
  c.fillStyle = pal.overalls; c.beginPath(); c.roundRect(-8.5, -2, 17, 10, 4); c.fill();
  if (wearing) { c.fillStyle = '#f472b6'; c.beginPath(); c.ellipse(0, 6, 13, 6, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#f1c29b'; c.beginPath(); c.arc(-13, -1 - swing * 0.65, 4.2, 0, Math.PI * 2); c.arc(13, -1 + swing * 0.65, 4.2, 0, Math.PI * 2); c.fill();
  if (activeTool) { c.save(); c.translate(14, -9 + swing * 0.4); c.font = '15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(FARM_TOOL_ICONS[activeTool] || '⛏️', 0, 0); c.restore(); }
  c.fillStyle = '#f1c29b'; c.beginPath(); c.arc(0, -5, 8.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = pal.hair; c.beginPath(); c.arc(0, -3.5, 7.6, 0, Math.PI); c.fill();
  c.fillStyle = pal.hat; c.strokeStyle = wearing ? '#9d174d' : '#92400e'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, -6.5, 13.5, 10.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = wearing ? '#f472b6' : '#ca8a04'; c.beginPath(); c.arc(0, -7, 6.8, 0, Math.PI * 2); c.fill();
  c.strokeStyle = isMe ? '#ffffff' : 'rgba(255,255,255,0.65)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -6.5, 7.4, 0, Math.PI * 2); c.stroke();
  c.restore();
}

window.renderFarm = () => {
  const dpr = window.devicePixelRatio || 1, vw = window.innerWidth, vh = window.innerHeight, nowMs = Date.now(), cycle = (nowMs % 120000) / 120000, nightAmt = Math.max(0, Math.sin((cycle - 0.5) * Math.PI * 2));
  const nearbyShop = getNearbyShop(), nearbyNpc = getNearbyNpc(), nearbyAnimal = getNearbyAnimal(), lanternCoords = [];

  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#1b311a'; ctx.fillRect(0, 0, vw, vh); ctx.translate(vw / 2 - farmPlayer.x, vh / 2 - farmPlayer.y);

  for (let ty = 0; ty < FARM_GRID; ty++) for (let tx = 0; tx < FARM_GRID; tx++) {
    const x = tx * FARM_TILE, y = ty * FARM_TILE;
    if (isRiverTile(tx, ty)) {
      ctx.fillStyle = (tx + Math.floor(nowMs / 350)) % 2 === 0 ? '#0284c7' : '#0ea5e9';
      ctx.fillRect(x, y, FARM_TILE, FARM_TILE);
      if (isBridgeTile(tx, ty)) { ctx.fillStyle = '#9a6133'; ctx.fillRect(x, y, FARM_TILE, FARM_TILE); ctx.fillStyle = '#5c3422'; ctx.fillRect(x + 2, y + 8, FARM_TILE - 4, 4); ctx.fillRect(x + 2, y + 36, FARM_TILE - 4, 4); }
      continue;
    }
    ctx.fillStyle = isPathTile(tx, ty) ? ((tx + ty) % 2 === 0 ? '#c9a473' : '#be9765') : (isFarmPlotTile(tx, ty) ? ((tx + ty) % 2 === 0 ? '#5c9c49' : '#538e42') : ((tx + ty) % 2 === 0 ? '#48813a' : '#407534'));
    ctx.fillRect(x, y, FARM_TILE, FARM_TILE);
    const tile = window.farmTiles[`${tx}_${ty}`]; if (!tile) continue;
    if (tile.tilled) { ctx.fillStyle = tile.watered ? '#5c3a21' : '#9c6b3b'; ctx.fillRect(x + 3, y + 3, FARM_TILE - 6, FARM_TILE - 6); }
    if (tile.lantern) { lanternCoords.push([x + FARM_TILE / 2, y + FARM_TILE / 2]); ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏮', x + FARM_TILE / 2, y + FARM_TILE / 2 + 1); }
    else if (tile.crop) { const def = CROPS[tile.crop], progress = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0; ctx.font = progress >= 1 ? '26px sans-serif' : '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(progress >= 1 ? def.icon : '🌱', x + FARM_TILE / 2, y + FARM_TILE / 2 + 1); }
  }

  drawFieldFence(ctx);
  const px = POND_RECT.tx * FARM_TILE, py = POND_RECT.ty * FARM_TILE, pw = POND_RECT.w * FARM_TILE, ph = POND_RECT.h * FARM_TILE;
  ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(px + 4, py + 4, pw - 8, ph - 8, 26); ctx.fill();
  for (const h of VILLAGE_HOUSES) drawBuilding25D(ctx, h, false, null, nowMs);
  for (const s of VILLAGE_SHOPS) drawBuilding25D(ctx, s, true, nearbyShop, nowMs);
  for (const [ttx, tty] of VILLAGE_TREES) drawTree25D(ctx, ttx, tty);

  const entities = [
    ...FARM_ANIMALS.map(a => ({ y: a.y, draw: () => { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(a.x, a.y + 10, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(a.icon, a.x, a.y + Math.sin(a.bob) * 2.2); } })),
    ...AI_NPCS.map(n => ({ y: n.y, draw: () => drawCharacter25D(ctx, n, null, false, false, n.name) })),
    ...Object.values(window.farmRemotePlayers).map(rp => ({ y: rp.y, draw: () => drawCharacter25D(ctx, rp, rp.tool || 'hoe', !!rp.wearingDress, false, 'Friend') })),
    { y: farmPlayer.y, draw: () => drawCharacter25D(ctx, farmPlayer, farmTool, window.farmWearingDress, true, null) }
  ].sort((a, b) => a.y - b.y);
  for (const e of entities) e.draw();

  if (nearbyNpc && !nearbyShop) { ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.beginPath(); ctx.roundRect(nearbyNpc.x - 42, nearbyNpc.y - 52, 84, 20, 7); ctx.fill(); ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TAP: CHAT', nearbyNpc.x, nearbyNpc.y - 39); }
  else if (nearbyAnimal && !nearbyShop) { ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.beginPath(); ctx.roundRect(nearbyAnimal.x - 38, nearbyAnimal.y - 44, 76, 18, 7); ctx.fill(); ctx.fillStyle = '#fef08a'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TAP: PET', nearbyAnimal.x, nearbyAnimal.y - 32); }
  if (activeNpcChat) { const n = activeNpcChat.npc; ctx.fillStyle = 'rgba(15,23,42,0.92)'; ctx.beginPath(); ctx.roundRect(n.x - 105, n.y - 78, 210, 26, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${n.name}: ${activeNpcChat.line}`, n.x, n.y - 61); }

  if (nightAmt > 0.05) {
    ctx.fillStyle = `rgba(12, 18, 42, ${nightAmt * 0.44})`; ctx.fillRect(-140, -140, FARM_SIZE + 280, FARM_SIZE + 280);
    for (const [lx, ly] of lanternCoords) { const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 84); grad.addColorStop(0, `rgba(255, 205, 95, ${0.46 * nightAmt})`); grad.addColorStop(1, 'rgba(255, 180, 60, 0)'); ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(lx, ly, 84, 0, Math.PI * 2); ctx.fill(); }
  }

  const pNow = performance.now(); ctx.font = '700 14px sans-serif'; ctx.textAlign = 'center';
  for (const ft of farmFloatTexts) { const t = (pNow - ft.born) / 1100; ctx.globalAlpha = Math.max(0, 1 - t); ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y - t * 28); }
  ctx.globalAlpha = 1; ctx.restore();

  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawMiniMap(ctx, vw);
  if (farmJoystick.active) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(farmJoystick.originX, farmJoystick.originY, farmJoystick.radius, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(22, 163, 74, 0.85)'; ctx.beginPath(); ctx.arc(farmJoystick.knobX, farmJoystick.knobY, 20, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
};

function farmLoop(now) { if (!window.farmActive) return; const dt = Math.min(0.05, Math.max(0.001, (now - farmLastTime) / 1000)); farmLastTime = now; stepFarm(dt); window.renderFarm(); if (now - farmLastSync > 90) { farmLastSync = now; window.syncFarmPlayer?.(farmPlayer, farmTool); } farmRAF = requestAnimationFrame(farmLoop); }
function updateFarmJoystick(sx, sy) { const dx = sx - farmJoystick.originX, dy = sy - farmJoystick.originY, dist = Math.hypot(dx, dy); farmJoystick.dx = dx; farmJoystick.dy = dy; if (dist > 4) { const c = Math.min(dist, farmJoystick.radius); farmJoystick.knobX = farmJoystick.originX + (dx / dist) * c; farmJoystick.knobY = farmJoystick.originY + (dy / dist) * c; } }
window.farmPointerDown = e => { canvas.setPointerCapture(e.pointerId); farmJoystick = { active: true, pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, knobX: e.clientX, knobY: e.clientY, radius: 52, dx: 0, dy: 0 }; };
window.farmPointerMove = e => { if (farmJoystick.active && farmJoystick.pointerId === e.pointerId) updateFarmJoystick(e.clientX, e.clientY); };
window.farmPointerUp = e => { if (farmJoystick.pointerId === e.pointerId) { farmJoystick.active = false; farmJoystick.dx = farmJoystick.dy = 0; } };
