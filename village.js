const FARM_GRID = 36, FARM_TILE = 52, FARM_SIZE = FARM_GRID * FARM_TILE;
const PLOT_MIN_X = 9, PLOT_MAX_X = 26, PLOT_MIN_Y = 12, PLOT_MAX_Y = 25;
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
  { tx: 3, ty: 3, w: 4, h: 3, roof: '#b91c1c', label: '🏠' },
  { tx: 29, ty: 3, w: 4, h: 3, roof: '#1d4ed8', label: '🏡' },
  { tx: 3, ty: 28, w: 4, h: 3, roof: '#047857', label: '🏠' },
  { tx: 3, ty: 16, w: 3, h: 3, roof: '#7c2d12', label: '🏡' }
];

const VILLAGE_SHOPS = [
  { id: 'gifts', name: 'GIFT SHOP', icon: '🎁', tx: 16, ty: 4, w: 4, h: 2, roof: '#b83b5e', awning: '#fde8e8', doorX: 18 },
  { id: 'food', name: 'FOOD SHOP', icon: '🍞', tx: 29, ty: 27, w: 4, h: 2, roof: '#1d6fa5', awning: '#fef3c7', doorX: 31 }
];

const MARKET_STALL = { tx: 17, ty: 6 };
const POND_RECT = { tx: 29, ty: 16, w: 4, h: 4 };
const VILLAGE_TREES = [
  [1,1],[8,1],[15,1],[22,1],[30,1],[34,1],
  [1,8],[34,8],[1,16],[34,16],[1,25],[34,25],
  [2,34],[9,34],[16,34],[23,34],[30,34],[34,34]
];

window.farmActive = false;
window.farmRemotePlayers = {};
window.farmTiles = {};
window.farmWearingDress = false;

let farmRAF = null, farmLastTime = 0, farmLastSync = 0;
let farmTool = 'hoe', farmGold = 10, farmStamina = 100, lastMarketTipAt = 0;
let giftBag = {}, foodBag = {}, receivedGifts = [], sentGifts = {}, shopTab = 'gifts';
let farmPlayer = { x: 18 * FARM_TILE + 26, y: 19 * FARM_TILE + 26, angle: -Math.PI / 2, paletteIdx: 0, walkPhase: 0, moving: false };
let farmFloatTexts = [];
let farmJoystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 52, dx: 0, dy: 0 };

// AI Villager NPCs
const AI_NPCS = [
  { id: 'aarav', name: 'Aarav', role: 'Farmer', x: 14 * FARM_TILE, y: 11 * FARM_TILE, homeX: 14 * FARM_TILE, homeY: 11 * FARM_TILE, tx: 16 * FARM_TILE, ty: 11 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 2, lines: ['Turnips sell fast today!', 'Keep the wood fence clear of crops.', 'Watering speeds up growth.'] },
  { id: 'meera', name: 'Meera', role: 'Florist', x: 19 * FARM_TILE, y: 8 * FARM_TILE, homeX: 19 * FARM_TILE, homeY: 8 * FARM_TILE, tx: 15 * FARM_TILE, ty: 9 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 3, lines: ['Gift Shop has cakes & rings!', 'Sunset lanterns look great here.', 'Did you visit the pond?'] },
  { id: 'kabir', name: 'Kabir', role: 'Chef', x: 29 * FARM_TILE, y: 30 * FARM_TILE, homeX: 29 * FARM_TILE, homeY: 30 * FARM_TILE, tx: 27 * FARM_TILE, ty: 29 * FARM_TILE, angle: Math.PI, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 1, lines: ['Masala Chai gives +60 stamina!', 'Royal Thali fills you right up.', 'Long walk across the 36×36 map!'] },
  { id: 'diya', name: 'Diya', role: 'Neighbor', x: 8 * FARM_TILE, y: 10 * FARM_TILE, homeX: 8 * FARM_TILE, homeY: 10 * FARM_TILE, tx: 11 * FARM_TILE, ty: 10 * FARM_TILE, angle: 0, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 0, lines: ['Use the top-right mini-map.', 'Check the south gate too.', 'Co-op gifts sync in room mode.'] },
  { id: 'rohan', name: 'Rohan', role: 'Angler', x: 28 * FARM_TILE, y: 18 * FARM_TILE, homeX: 28 * FARM_TILE, homeY: 18 * FARM_TILE, tx: 28 * FARM_TILE, ty: 21 * FARM_TILE, angle: Math.PI / 2, walkPhase: 0, moving: false, pauseAt: 0, paletteIdx: 1, lines: ['Quiet breeze by the pond.', 'Watch your stamina bar!', 'Say hi to Meera up north.'] }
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

window.setFarmGoldRemote = g => {
  farmGold = g;
  farmGoldEl.textContent = String(g);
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
  if (farmStamina < cost) {
    window.canvasState.showToast('Low stamina! Buy food in Food Shop', 1500);
    return false;
  }
  farmStamina = Math.max(0, farmStamina - cost);
  updateStaminaHUD();
  return true;
}

function saveFarmLocal() {
  try {
    localStorage.setItem('canvas_farm_local_v4', JSON.stringify({
      gold: farmGold, stamina: farmStamina, tiles: window.farmTiles,
      bag: giftBag, foodBag, wearingDress: window.farmWearingDress
    }));
  } catch (e) {}
}

function loadFarmLocal() {
  try {
    const raw = localStorage.getItem('canvas_farm_local_v4');
    if (!raw) return;
    const d = JSON.parse(raw);
    if (Number.isFinite(d.gold)) farmGold = d.gold;
    if (Number.isFinite(d.stamina)) farmStamina = d.stamina;
    if (d.tiles) window.farmTiles = d.tiles;
    if (d.bag) giftBag = d.bag;
    if (d.foodBag) foodBag = d.foodBag;
    window.farmWearingDress = !!d.wearingDress;
  } catch (e) {}
}

function updateGiftBadge() {
  giftBadgeEl.textContent = String(receivedGifts.filter(g => g.status !== 'used').length);
}

function renderShopModal() {
  shopGoldEl.textContent = String(farmGold);
  farmGoldEl.textContent = String(farmGold);
  updateStaminaHUD();
  updateGiftBadge();
  document.getElementById('tabGifts').classList.toggle('active', shopTab === 'gifts');
  document.getElementById('tabFood').classList.toggle('active', shopTab === 'food');
  document.getElementById('tabBag').classList.toggle('active', shopTab === 'bag');
  document.getElementById('tabSent').classList.toggle('active', shopTab === 'sent');

  const frag = document.createDocumentFragment();
  if (shopTab === 'gifts') {
    for (const [id, g] of Object.entries(SHOP_GIFTS)) {
      const row = document.createElement('div');
      row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name}</div><div class="shop-item-sub">${g.desc} • Owned: ${giftBag[id] || 0}</div></div>`;
      const btn = document.createElement('button');
      btn.className = 'shop-buy';
      btn.textContent = `Buy ${g.price}g`;
      btn.disabled = farmGold < g.price;
      btn.onclick = () => {
        if (farmGold < g.price) return;
        farmGold -= g.price;
        giftBag[id] = (giftBag[id] || 0) + 1;
        window.syncFarmGold?.(farmGold);
        if (!window.canvasState.roomActive) saveFarmLocal();
        renderShopModal();
      };
      row.appendChild(btn);
      frag.appendChild(row);
    }
  } else if (shopTab === 'food') {
    for (const [id, f] of Object.entries(SHOP_FOOD)) {
      const row = document.createElement('div');
      row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${f.icon} ${f.name}</div><div class="shop-item-sub">${f.desc} • Owned: ${foodBag[id] || 0}</div></div>`;
      const btn = document.createElement('button');
      btn.className = 'shop-buy';
      btn.textContent = `Buy ${f.price}g`;
      btn.disabled = farmGold < f.price;
      btn.onclick = () => {
        if (farmGold < f.price) return;
        farmGold -= f.price;
        foodBag[id] = (foodBag[id] || 0) + 1;
        window.syncFarmGold?.(farmGold);
        if (!window.canvasState.roomActive) saveFarmLocal();
        renderShopModal();
      };
      row.appendChild(btn);
      frag.appendChild(row);
    }
  } else if (shopTab === 'bag') {
    for (const [id, cnt] of Object.entries(foodBag).filter(([, c]) => c > 0)) {
      const f = SHOP_FOOD[id]; if (!f) continue;
      const row = document.createElement('div');
      row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${f.icon} ${f.name} ×${cnt}</div><div class="shop-item-sub">${f.desc}</div></div>`;
      const eatBtn = document.createElement('button');
      eatBtn.className = 'shop-buy'; eatBtn.textContent = 'Eat';
      eatBtn.onclick = () => {
        foodBag[id]--; farmStamina = Math.min(100, farmStamina + f.stamina);
        updateStaminaHUD();
        farmFloatTexts.push({ x: farmPlayer.x, y: farmPlayer.y - 24, text: `+${f.stamina} Stamina`, color: '#38bdf8', born: performance.now() });
        if (!window.canvasState.roomActive) saveFarmLocal();
        renderShopModal();
      };
      row.appendChild(eatBtn); frag.appendChild(row);
    }
    const peers = Object.keys(window.farmRemotePlayers);
    for (const [id, cnt] of Object.entries(giftBag).filter(([, c]) => c > 0)) {
      const g = SHOP_GIFTS[id]; if (!g) continue;
      const row = document.createElement('div');
      row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name} ×${cnt}</div><div class="shop-item-sub">${id === 'dress' ? (window.farmWearingDress ? 'Wearing' : 'Wearable') : 'Gift'}</div></div>`;
      const actions = document.createElement('div'); actions.style.display = 'flex'; actions.style.gap = '6px';
      if (id === 'dress') {
        const wBtn = document.createElement('button'); wBtn.className = 'shop-buy alt';
        wBtn.textContent = window.farmWearingDress ? 'Take Off' : 'Wear';
        wBtn.onclick = () => { window.farmWearingDress = !window.farmWearingDress; if (!window.canvasState.roomActive) saveFarmLocal(); window.syncFarmPlayer?.(farmPlayer, farmTool); renderShopModal(); };
        actions.appendChild(wBtn);
      }
      const sBtn = document.createElement('button'); sBtn.className = 'shop-buy';
      sBtn.textContent = peers.length ? 'Gift' : 'No Friend';
      sBtn.disabled = !peers.length || !window.canvasState.roomActive;
      sBtn.onclick = () => { const t = peers[0]; if (!t) return; giftBag[id]--; if (!window.canvasState.roomActive) saveFarmLocal(); window.sendGiftToPlayer?.(t, id); renderShopModal(); };
      actions.appendChild(sBtn); row.appendChild(actions); frag.appendChild(row);
    }
    for (const rg of receivedGifts.slice(-6).reverse()) {
      const g = SHOP_GIFTS[rg.giftId]; if (!g) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name}</div><div class="shop-item-sub">Status: ${rg.status || 'received'}</div></div>`;
      const useBtn = document.createElement('button'); useBtn.className = 'shop-buy alt';
      useBtn.textContent = rg.status === 'used' ? 'Used ✓' : (rg.giftId === 'dress' ? 'Wear' : 'Use');
      useBtn.disabled = rg.status === 'used';
      useBtn.onclick = () => {
        rg.status = 'used';
        if (rg.giftId === 'dress') { window.farmWearingDress = true; window.syncFarmPlayer?.(farmPlayer, farmTool); }
        else farmStamina = Math.min(100, farmStamina + 25);
        window.updateGiftReceiptStatus?.(rg.giftKey, 'used');
        updateStaminaHUD(); updateGiftBadge(); renderShopModal();
      };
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

document.getElementById('btnOpenShop').onclick = () => { shopTab = 'gifts'; renderShopModal(); shopOverlay.classList.add('open'); };
document.getElementById('btnOpenGifts').onclick = () => {
  shopTab = 'bag';
  for (const rg of receivedGifts) if (!rg.status || rg.status === 'sent') { rg.status = 'seen'; window.updateGiftReceiptStatus?.(rg.giftKey, 'seen'); }
  renderShopModal(); shopOverlay.classList.add('open');
};
document.getElementById('tabGifts').onclick = () => { shopTab = 'gifts'; renderShopModal(); };
document.getElementById('tabFood').onclick = () => { shopTab = 'food'; renderShopModal(); };
document.getElementById('tabBag').onclick = () => { shopTab = 'bag'; renderShopModal(); };
document.getElementById('tabSent').onclick = () => { shopTab = 'sent'; renderShopModal(); };
document.getElementById('btnCloseShop').onclick = () => shopOverlay.classList.remove('open');
shopOverlay.addEventListener('click', e => { if (e.target === shopOverlay) shopOverlay.classList.remove('open'); });

window.onIncomingGift = (giftKey, giftId, status) => {
  const ex = receivedGifts.find(x => x.giftKey === giftKey);
  if (ex) ex.status = status || ex.status;
  else receivedGifts.push({ giftKey, giftId, status: status || 'sent', at: Date.now() });
  updateGiftBadge();
  if (shopOverlay.classList.contains('open') && shopTab === 'bag') renderShopModal();
};
window.onSentGiftsUpdate = val => {
  sentGifts = val || {};
  if (shopOverlay.classList.contains('open') && shopTab === 'sent') renderShopModal();
};

function isSolidVillageTile(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) return true;
  for (const h of VILLAGE_HOUSES) if (tx >= h.tx && tx < h.tx + h.w && ty >= h.ty && ty < h.ty + h.h) return true;
  for (const s of VILLAGE_SHOPS) if (tx >= s.tx && tx < s.tx + s.w && ty >= s.ty && ty < s.ty + s.h) return true;
  if (tx >= POND_RECT.tx && tx < POND_RECT.tx + POND_RECT.w && ty >= POND_RECT.ty && ty < POND_RECT.ty + POND_RECT.h) return true;
  return tx === MARKET_STALL.tx && ty === MARKET_STALL.ty;
}

function isPathTile(tx, ty) {
  if (ty === 10 || ty === 27) return tx >= 6 && tx <= 31;
  if ((tx === 17 || tx === 18) && ty >= 6 && ty <= 30) return true;
  return false;
}

function isFarmPlotTile(tx, ty) {
  return tx >= PLOT_MIN_X && tx <= PLOT_MAX_X && ty >= PLOT_MIN_Y && ty <= PLOT_MAX_Y;
}

function getNearbyShop() {
  for (const s of VILLAGE_SHOPS) {
    const doorPx = s.doorX * FARM_TILE;
    const doorPy = (s.ty + s.h) * FARM_TILE + 16;
    if (Math.hypot(farmPlayer.x - doorPx, farmPlayer.y - doorPy) < 76) return s;
  }
  return null;
}

function getNearbyNpc() {
  let best = null, bestD = 66;
  for (const n of AI_NPCS) {
    const d = Math.hypot(farmPlayer.x - n.x, farmPlayer.y - n.y);
    if (d < bestD) { best = n; bestD = d; }
  }
  return best;
}

window.startFarm = () => {
  if (window.slitherActive) window.stopSlither?.();
  if (window.farmActive) return;
  window.farmActive = true;
  document.body.classList.add('farm-active');
  if (!window.canvasState.roomActive) loadFarmLocal();
  farmPlayer.paletteIdx = Math.floor(Math.random() * OUTFIT_PALETTES.length);
  farmLastTime = performance.now(); farmLastSync = 0;
  farmGoldEl.textContent = String(farmGold);
  updateStaminaHUD(); updateGiftBadge();
  window.syncFarmPlayer?.(farmPlayer, farmTool);
  farmLoop(performance.now());
};

window.stopFarm = () => {
  if (!window.farmActive) return;
  window.farmActive = false; farmJoystick.active = false; window.farmRemotePlayers = {};
  document.body.classList.remove('farm-active'); shopOverlay.classList.remove('open');
  if (farmRAF) cancelAnimationFrame(farmRAF); farmRAF = null;
  window.removeFarmPlayer?.(); window.canvasState.scheduleRender();
};

function getTargetFarmTile() {
  const tx = Math.floor((farmPlayer.x + Math.cos(farmPlayer.angle) * 30) / FARM_TILE);
  const ty = Math.floor((farmPlayer.y + Math.sin(farmPlayer.angle) * 30) / FARM_TILE);
  return (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) ? null : { tx, ty, key: `${tx}_${ty}` };
}

function useFarmTool() {
  if (!window.farmActive) return;
  const nearbyShop = getNearbyShop();
  if (nearbyShop) {
    const nowP = performance.now();
    if (nearbyShop.id === 'gifts' && nowP - lastMarketTipAt > 20000) {
      lastMarketTipAt = nowP; farmGold += 1; farmGoldEl.textContent = String(farmGold);
      farmFloatTexts.push({ x: farmPlayer.x, y: farmPlayer.y - 26, text: '+1g Tip', color: '#4ade80', born: nowP });
      window.syncFarmGold?.(farmGold);
    }
    shopTab = nearbyShop.id; renderShopModal(); shopOverlay.classList.add('open');
    return;
  }

  const npc = getNearbyNpc();
  if (npc) {
    const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
    activeNpcChat = { npc, line, until: performance.now() + 3600 };
    if (!npc.tippedAt || performance.now() - npc.tippedAt > 45000) {
      npc.tippedAt = performance.now();
      farmGold += 2; farmGoldEl.textContent = String(farmGold);
      farmFloatTexts.push({ x: npc.x, y: npc.y - 34, text: `+2g from ${npc.name}`, color: '#fde047', born: performance.now() });
      window.syncFarmGold?.(farmGold);
      if (!window.canvasState.roomActive) saveFarmLocal();
    }
    return;
  }

  const target = getTargetFarmTile(); if (!target) return;
  const { tx, ty, key } = target, cx = tx * FARM_TILE + FARM_TILE / 2, cy = ty * FARM_TILE + FARM_TILE / 2;
  if (!isFarmPlotTile(tx, ty) && farmTool !== 'lantern') {
    window.canvasState.showToast('Head inside the fenced farm plots', 1100);
    return;
  }
  const tiles = window.farmTiles, tile = { ...(tiles[key] || {}) }, now = Date.now();
  if (farmTool === 'hoe') {
    if (!tile.lantern && !tile.tilled && consumeStamina(4)) { tile.tilled = true; tiles[key] = tile; window.syncFarmTile?.(key, tile); }
  } else if (CROPS[farmTool]) {
    const def = CROPS[farmTool];
    if (!tile.tilled || tile.crop || farmGold < def.cost || !consumeStamina(3)) return;
    farmGold -= def.cost; farmGoldEl.textContent = String(farmGold);
    tile.crop = farmTool; tile.plantedAt = now; tiles[key] = tile;
    window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile);
  } else if (farmTool === 'water') {
    if (!tile.tilled || !consumeStamina(3)) return;
    tile.watered = true; if (tile.crop && !tile.plantedAt) tile.plantedAt = now;
    tiles[key] = tile; window.syncFarmTile?.(key, tile);
  } else if (farmTool === 'harvest') {
    if (!tile.crop || !tile.watered) return;
    const def = CROPS[tile.crop];
    if (now - (tile.plantedAt || now) < def.growMs || !consumeStamina(5)) return;
    farmGold += def.sell; farmGoldEl.textContent = String(farmGold);
    farmFloatTexts.push({ x: cx, y: cy - 12, text: `+${def.sell}g`, color: '#4ade80', born: performance.now() });
    tile.crop = null; tile.plantedAt = null; tile.watered = false; tiles[key] = tile;
    window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile);
  } else if (farmTool === 'lantern') {
    if (tile.lantern) { tile.lantern = false; tiles[key] = tile; window.syncFarmTile?.(key, tile); return; }
    if (farmGold < 18 || !consumeStamina(6)) return;
    farmGold -= 18; farmGoldEl.textContent = String(farmGold);
    tile.lantern = true; tile.crop = null; tiles[key] = tile;
    window.syncFarmGold?.(farmGold); window.syncFarmTile?.(key, tile);
  }
  if (!window.canvasState.roomActive) saveFarmLocal();
}

document.querySelectorAll('.farm-tool').forEach(btn => {
  btn.onclick = () => {
    farmTool = btn.dataset.ftool;
    document.querySelectorAll('.farm-tool').forEach(b => b.classList.toggle('active', b.dataset.ftool === farmTool));
    farmActionBtn.textContent = FARM_TOOL_ICONS[farmTool] || '⛏️';
  };
});
farmActionBtn.onclick = useFarmTool;

function stepAiNpcs(dt, now) {
  for (const n of AI_NPCS) {
    if (now < n.pauseAt) { n.moving = false; continue; }
    const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
    if (dist < 10) {
      n.moving = false;
      n.pauseAt = now + 1800 + Math.random() * 2600;
      const rad = 110 + Math.random() * 140, ang = Math.random() * Math.PI * 2;
      n.tx = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeX + Math.cos(ang) * rad));
      n.ty = Math.max(FARM_TILE * 2, Math.min(FARM_SIZE - FARM_TILE * 2, n.homeY + Math.sin(ang) * rad));
      continue;
    }
    const speed = 58, step = Math.min(dist, speed * dt);
    const nx = n.x + (dx / dist) * step, ny = n.y + (dy / dist) * step;
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(ny / FARM_TILE))) {
      n.x = nx; n.y = ny; n.angle = Math.atan2(dy, dx); n.moving = true; n.walkPhase += dt * 8;
    } else {
      n.tx = n.homeX; n.ty = n.homeY;
    }
  }
  if (activeNpcChat && now > activeNpcChat.until) activeNpcChat = null;
}

function stepFarm(dt) {
  const now = performance.now();
  if (farmStamina < 100) { farmStamina = Math.min(100, farmStamina + dt * 1.2); updateStaminaHUD(); }
  stepAiNpcs(dt, now);

  const remotes = window.farmRemotePlayers;
  for (const [cid, rp] of Object.entries(remotes)) {
    if (!rp || now - (rp.lastSeen || now) > 8000) { delete remotes[cid]; continue; }
    const a = Math.min(1, dt * 14), dx = (rp.tx ?? rp.x) - rp.x, dy = (rp.ty ?? rp.y) - rp.y;
    rp.x += dx * a; rp.y += dy * a; rp.moving = Math.hypot(dx, dy) > 1.5;
    if (rp.moving) rp.walkPhase = (rp.walkPhase || 0) + dt * 11;
  }

  if (farmJoystick.active && (farmJoystick.dx || farmJoystick.dy)) {
    const mag = Math.min(1, Math.hypot(farmJoystick.dx, farmJoystick.dy) / farmJoystick.radius);
    const ang = Math.atan2(farmJoystick.dy, farmJoystick.dx);
    farmPlayer.angle = ang; farmPlayer.moving = mag > 0.12;
    if (farmPlayer.moving) farmPlayer.walkPhase += dt * 11 * mag;
    const speed = 185 * mag;
    const nx = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.x + Math.cos(ang) * speed * dt));
    const ny = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.y + Math.sin(ang) * speed * dt));
    if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(farmPlayer.y / FARM_TILE))) farmPlayer.x = nx;
    if (!isSolidVillageTile(Math.floor(farmPlayer.x / FARM_TILE), Math.floor(ny / FARM_TILE))) farmPlayer.y = ny;
  } else farmPlayer.moving = false;

  const nearbyShop = getNearbyShop(), nearbyNpc = getNearbyNpc();
  const ptx = Math.floor(farmPlayer.x / FARM_TILE), pty = Math.floor(farmPlayer.y / FARM_TILE);
  if (nearbyShop) farmZoneEl.textContent = `${nearbyShop.icon} ${nearbyShop.name}`;
  else if (nearbyNpc) farmZoneEl.textContent = `💬 ${nearbyNpc.name}`;
  else farmZoneEl.textContent = Math.hypot(ptx - POND_RECT.tx - 1.5, pty - POND_RECT.ty - 1.5) <= 3 ? '🌊 Pond' : (isFarmPlotTile(ptx, pty) ? '🌾 Farm' : '🏘️ Village');
  farmFloatTexts = farmFloatTexts.filter(ft => now - ft.born < 1100);
}

// 2.5D Wood-plank fence around farm plot
function drawFieldFence(c) {
  const x = PLOT_MIN_X * FARM_TILE, y = PLOT_MIN_Y * FARM_TILE;
  const w = (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE, h = (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE;
  const gateW = FARM_TILE * 2, gateX = x + (w - gateW) / 2;

  const rail = (x1, y1, x2, y2) => {
    c.strokeStyle = '#3b1e0c'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1 + 3); c.lineTo(x2, y2 + 3); c.stroke();
    c.strokeStyle = '#b97d46'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  };
  rail(x, y, gateX, y); rail(gateX + gateW, y, x + w, y);
  rail(x, y + h, gateX, y + h); rail(gateX + gateW, y + h, x + w, y + h);
  rail(x, y, x, y + h); rail(x + w, y, x + w, y + h);

  const post = (px, py) => {
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(px - 5, py + 2, 12, 8);
    c.fillStyle = '#3b1f0d'; c.fillRect(px - 5, py - 15, 10, 20);
    c.fillStyle = '#9a6133'; c.fillRect(px - 3, py - 13, 6, 16);
    c.fillStyle = '#e0a978'; c.fillRect(px - 3, py - 13, 6, 4);
  };
  for (let px = x; px <= x + w; px += FARM_TILE) if (px <= gateX || px >= gateX + gateW) { post(px, y); post(px, y + h); }
  for (let py = y + FARM_TILE; py < y + h; py += FARM_TILE) { post(x, py); post(x + w, py); }
  post(gateX, y); post(gateX + gateW, y); post(gateX, y + h); post(gateX + gateW, y + h);
}

// 2.5D Extruded Building (House or Shop)
function drawBuilding25D(c, b, isShop, nearby, nowMs) {
  const bx = b.tx * FARM_TILE, by = b.ty * FARM_TILE, bw = b.w * FARM_TILE, bh = b.h * FARM_TILE;
  const extrude = 22;

  // Ground shadow
  c.fillStyle = 'rgba(0,0,0,0.24)';
  c.beginPath(); c.roundRect(bx + 10, by + 16, bw, bh, 10); c.fill();

  // Front 3D wall face
  c.fillStyle = isShop ? '#f3e5c8' : '#e2e8f0';
  c.strokeStyle = '#475569'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(bx + 4, by + extrude, bw - 8, bh - extrude + 8, 6); c.fill(); c.stroke();

  // 3D pitched roof cap
  c.fillStyle = b.roof;
  c.beginPath(); c.roundRect(bx, by - 6, bw, extrude + 20, 10); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.stroke();

  // Roof ridge highlight
  c.fillStyle = 'rgba(255,255,255,0.18)';
  c.fillRect(bx + 10, by + 2, bw - 20, 5);

  if (isShop) {
    const stripes = 8, sw = (bw - 8) / stripes;
    for (let i = 0; i < stripes; i++) {
      c.fillStyle = i % 2 === 0 ? b.awning : b.roof;
      c.fillRect(bx + 4 + i * sw, by + extrude + 6, sw, 12);
    }
    const dx = bx + bw / 2 - 16, dy = by + bh - 26;
    c.fillStyle = '#5c3422'; c.fillRect(dx, dy, 32, 34);
    c.fillStyle = '#fef08a';
    c.fillRect(bx + 14, by + extrude + 24, 24, 18);
    c.fillRect(bx + bw - 38, by + extrude + 24, 24, 18);

    c.fillStyle = '#3b2414'; c.beginPath(); c.roundRect(bx + 14, by + 4, bw - 28, 20, 5); c.fill();
    c.fillStyle = '#fffbeb'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(`${b.icon} ${b.name}`, bx + bw / 2, by + 14);

    if (nearby && nearby.id === b.id) {
      const bob = Math.sin(nowMs * 0.007) * 3;
      c.fillStyle = 'rgba(15,23,42,0.9)'; c.beginPath(); c.roundRect(bx + bw / 2 - 46, by - 34 + bob, 92, 22, 8); c.fill();
      c.fillStyle = '#fde047'; c.font = 'bold 11px sans-serif'; c.fillText('TAP TO OPEN', bx + bw / 2, by - 23 + bob);
    }
  } else {
    c.fillStyle = '#fef08a';
    c.fillRect(bx + 18, by + extrude + 16, 20, 16);
    c.fillRect(bx + bw - 38, by + extrude + 16, 20, 16);
    c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText(b.label, bx + bw / 2, by + 12);
  }
}

function drawTree25D(c, ttx, tty) {
  const cx = ttx * FARM_TILE + FARM_TILE / 2, cy = tty * FARM_TILE + FARM_TILE / 2;
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(cx + 6, cy + 12, 18, 9, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6b3e26'; c.fillRect(cx - 5, cy - 2, 10, 16);
  c.fillStyle = '#15803d'; c.beginPath(); c.arc(cx, cy - 12, 21, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#22c55e'; c.beginPath(); c.arc(cx - 5, cy - 17, 13, 0, Math.PI * 2); c.fill();
}

function drawMiniMap(c, vw, nowMs) {
  const mapSize = Math.min(136, Math.max(98, Math.round(vw * 0.25)));
  const mx = vw - mapSize - 12, my = 12, scale = mapSize / FARM_SIZE;
  c.save();
  c.fillStyle = 'rgba(15, 28, 18, 0.88)'; c.strokeStyle = '#d4a373'; c.lineWidth = 2.5;
  c.beginPath(); c.roundRect(mx, my, mapSize, mapSize, 10); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(mx, my, mapSize, mapSize, 10); c.clip();
  c.fillStyle = '#48813a'; c.fillRect(mx, my, mapSize, mapSize);
  c.fillStyle = '#735133';
  c.fillRect(mx + PLOT_MIN_X * FARM_TILE * scale, my + PLOT_MIN_Y * FARM_TILE * scale, (PLOT_MAX_X - PLOT_MIN_X + 1) * FARM_TILE * scale, (PLOT_MAX_Y - PLOT_MIN_Y + 1) * FARM_TILE * scale);
  c.fillStyle = '#0284c7';
  c.fillRect(mx + POND_RECT.tx * FARM_TILE * scale, my + POND_RECT.ty * FARM_TILE * scale, POND_RECT.w * FARM_TILE * scale, POND_RECT.h * FARM_TILE * scale);
  for (const s of VILLAGE_SHOPS) { c.fillStyle = s.roof; c.fillRect(mx + s.tx * FARM_TILE * scale, my + s.ty * FARM_TILE * scale, s.w * FARM_TILE * scale, s.h * FARM_TILE * scale); }
  c.fillStyle = '#38bdf8';
  for (const n of AI_NPCS) { c.beginPath(); c.arc(mx + n.x * scale, my + n.y * scale, 2.2, 0, Math.PI * 2); c.fill(); }
  for (const rp of Object.values(window.farmRemotePlayers)) { c.fillStyle = '#f472b6'; c.beginPath(); c.arc(mx + rp.x * scale, my + rp.y * scale, 3.2, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#fde047'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.5;
  c.beginPath(); c.arc(mx + farmPlayer.x * scale, my + farmPlayer.y * scale, 4, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}

function drawCharacter25D(c, p, activeTool, wearing, isMe, label) {
  const pal = wearing ? DRESS_PALETTE : OUTFIT_PALETTES[(p.paletteIdx || 0) % OUTFIT_PALETTES.length];
  const swing = p.moving ? Math.sin(p.walkPhase || 0) * 5.5 : 0;
  c.save(); c.translate(p.x, p.y);
  c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(0, 13, 14, 6.5, 0, 0, Math.PI * 2); c.fill();
  if (label) {
    c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
    c.fillStyle = 'rgba(15,23,42,0.75)'; c.fillRect(-26, -34, 52, 14);
    c.fillStyle = '#e2e8f0'; c.fillText(label, 0, -24);
  }
  c.rotate((p.angle || 0) + Math.PI / 2);
  c.fillStyle = '#3f2314';
  c.beginPath(); c.ellipse(-5.5, 6 + swing * 0.55, 4, 5.5, 0, 0, Math.PI * 2); c.ellipse(5.5, 6 - swing * 0.55, 4, 5.5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = pal.shirt; c.beginPath(); c.roundRect(-12, -5, 24, 13, 6); c.fill();
  c.fillStyle = pal.overalls; c.beginPath(); c.roundRect(-8.5, -2, 17, 10, 4); c.fill();
  if (wearing) { c.fillStyle = '#f472b6'; c.beginPath(); c.ellipse(0, 6, 13, 6, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#f1c29b';
  c.beginPath(); c.arc(-13, -1 - swing * 0.65, 4.2, 0, Math.PI * 2); c.arc(13, -1 + swing * 0.65, 4.2, 0, Math.PI * 2); c.fill();
  if (activeTool) {
    c.save(); c.translate(14, -9 + swing * 0.4); c.font = '15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(FARM_TOOL_ICONS[activeTool] || '⛏️', 0, 0); c.restore();
  }
  c.fillStyle = '#f1c29b'; c.beginPath(); c.arc(0, -5, 8.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = pal.hair; c.beginPath(); c.arc(0, -3.5, 7.6, 0, Math.PI); c.fill();
  c.fillStyle = pal.hat; c.strokeStyle = wearing ? '#9d174d' : '#92400e'; c.lineWidth = 1.4;
  c.beginPath(); c.ellipse(0, -6.5, 13.5, 10.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = wearing ? '#f472b6' : '#ca8a04'; c.beginPath(); c.arc(0, -7, 6.8, 0, Math.PI * 2); c.fill();
  c.strokeStyle = isMe ? '#ffffff' : 'rgba(255,255,255,0.65)'; c.lineWidth = 1.6;
  c.beginPath(); c.arc(0, -6.5, 7.4, 0, Math.PI * 2); c.stroke();
  c.restore();
}

window.renderFarm = () => {
  const dpr = window.devicePixelRatio || 1, vw = window.innerWidth, vh = window.innerHeight;
  const nowMs = Date.now(), cycle = (nowMs % 120000) / 120000, nightAmt = Math.max(0, Math.sin((cycle - 0.5) * Math.PI * 2));
  const nearbyShop = getNearbyShop(), nearbyNpc = getNearbyNpc(), lanternCoords = [];

  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#1b311a'; ctx.fillRect(0, 0, vw, vh);
  ctx.translate(vw / 2 - farmPlayer.x, vh / 2 - farmPlayer.y);

  for (let ty = 0; ty < FARM_GRID; ty++) for (let tx = 0; tx < FARM_GRID; tx++) {
    const x = tx * FARM_TILE, y = ty * FARM_TILE;
    ctx.fillStyle = isPathTile(tx, ty) ? ((tx + ty) % 2 === 0 ? '#c9a473' : '#be9765') : (isFarmPlotTile(tx, ty) ? ((tx + ty) % 2 === 0 ? '#5c9c49' : '#538e42') : ((tx + ty) % 2 === 0 ? '#48813a' : '#407534'));
    ctx.fillRect(x, y, FARM_TILE, FARM_TILE);
    const tile = window.farmTiles[`${tx}_${ty}`]; if (!tile) continue;
    if (tile.tilled) { ctx.fillStyle = tile.watered ? '#5c3a21' : '#9c6b3b'; ctx.fillRect(x + 3, y + 3, FARM_TILE - 6, FARM_TILE - 6); }
    if (tile.lantern) {
      lanternCoords.push([x + FARM_TILE / 2, y + FARM_TILE / 2]);
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🏮', x + FARM_TILE / 2, y + FARM_TILE / 2 + 1);
    } else if (tile.crop) {
      const def = CROPS[tile.crop], progress = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0;
      ctx.font = progress >= 1 ? '26px sans-serif' : '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(progress >= 1 ? def.icon : '🌱', x + FARM_TILE / 2, y + FARM_TILE / 2 + 1);
    }
  }

  drawFieldFence(ctx);
  const px = POND_RECT.tx * FARM_TILE, py = POND_RECT.ty * FARM_TILE, pw = POND_RECT.w * FARM_TILE, ph = POND_RECT.h * FARM_TILE;
  ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(px + 4, py + 4, pw - 8, ph - 8, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(px + pw * 0.45, py + ph * 0.45, 24 + Math.sin(nowMs * 0.003) * 6, 9, 0, 0, Math.PI * 2); ctx.stroke();

  for (const h of VILLAGE_HOUSES) drawBuilding25D(ctx, h, false, null, nowMs);
  for (const s of VILLAGE_SHOPS) drawBuilding25D(ctx, s, true, nearbyShop, nowMs);
  for (const [ttx, tty] of VILLAGE_TREES) drawTree25D(ctx, ttx, tty);

  const entities = [
    ...AI_NPCS.map(n => ({ y: n.y, draw: () => drawCharacter25D(ctx, n, null, false, false, n.name) })),
    ...Object.values(window.farmRemotePlayers).map(rp => ({ y: rp.y, draw: () => drawCharacter25D(ctx, rp, rp.tool || 'hoe', !!rp.wearingDress, false, 'Friend') })),
    { y: farmPlayer.y, draw: () => drawCharacter25D(ctx, farmPlayer, farmTool, window.farmWearingDress, true, null) }
  ].sort((a, b) => a.y - b.y);
  for (const e of entities) e.draw();

  if (nearbyNpc && !nearbyShop) {
    ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.beginPath(); ctx.roundRect(nearbyNpc.x - 42, nearbyNpc.y - 52, 84, 20, 7); ctx.fill();
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`TAP: CHAT`, nearbyNpc.x, nearbyNpc.y - 39);
  }
  if (activeNpcChat) {
    const n = activeNpcChat.npc;
    ctx.fillStyle = 'rgba(15,23,42,0.92)'; ctx.beginPath(); ctx.roundRect(n.x - 95, n.y - 78, 190, 26, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`${n.name}: ${activeNpcChat.line}`, n.x, n.y - 61);
  }

  if (nightAmt > 0.05) {
    ctx.fillStyle = `rgba(12, 18, 42, ${nightAmt * 0.44})`;
    ctx.fillRect(-140, -140, FARM_SIZE + 280, FARM_SIZE + 280);
    for (const [lx, ly] of lanternCoords) {
      const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 84);
      grad.addColorStop(0, `rgba(255, 205, 95, ${0.46 * nightAmt})`);
      grad.addColorStop(1, 'rgba(255, 180, 60, 0)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(lx, ly, 84, 0, Math.PI * 2); ctx.fill();
    }
  }

  const pNow = performance.now(); ctx.font = '700 14px sans-serif'; ctx.textAlign = 'center';
  for (const ft of farmFloatTexts) { const t = (pNow - ft.born) / 1100; ctx.globalAlpha = Math.max(0, 1 - t); ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y - t * 28); }
  ctx.globalAlpha = 1; ctx.restore();

  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawMiniMap(ctx, vw, nowMs);
  if (farmJoystick.active) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(farmJoystick.originX, farmJoystick.originY, farmJoystick.radius, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(22, 163, 74, 0.85)'; ctx.beginPath(); ctx.arc(farmJoystick.knobX, farmJoystick.knobY, 20, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};

function farmLoop(now) {
  if (!window.farmActive) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - farmLastTime) / 1000)); farmLastTime = now;
  stepFarm(dt); window.renderFarm();
  if (now - farmLastSync > 90) { farmLastSync = now; window.syncFarmPlayer?.(farmPlayer, farmTool); }
  farmRAF = requestAnimationFrame(farmLoop);
}

function updateFarmJoystick(sx, sy) {
  const dx = sx - farmJoystick.originX, dy = sy - farmJoystick.originY, dist = Math.hypot(dx, dy);
  farmJoystick.dx = dx; farmJoystick.dy = dy;
  if (dist > 4) { const c = Math.min(dist, farmJoystick.radius); farmJoystick.knobX = farmJoystick.originX + (dx / dist) * c; farmJoystick.knobY = farmJoystick.originY + (dy / dist) * c; }
}
window.farmPointerDown = e => { canvas.setPointerCapture(e.pointerId); farmJoystick = { active: true, pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, knobX: e.clientX, knobY: e.clientY, radius: 52, dx: 0, dy: 0 }; };
window.farmPointerMove = e => { if (farmJoystick.active && farmJoystick.pointerId === e.pointerId) updateFarmJoystick(e.clientX, e.clientY); };
window.farmPointerUp = e => { if (farmJoystick.pointerId === e.pointerId) { farmJoystick.active = false; farmJoystick.dx = farmJoystick.dy = 0; } };
