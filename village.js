const FARM_GRID = 24, FARM_TILE = 52, FARM_SIZE = FARM_GRID * FARM_TILE;
const PLOT_MIN_X = 6, PLOT_MAX_X = 17, PLOT_MIN_Y = 8, PLOT_MAX_Y = 19;
const CROPS = { turnip: { name: 'Turnip', cost: 5, sell: 11, growMs: 20000, icon: '🥬' }, strawberry: { name: 'Berry', cost: 14, sell: 29, growMs: 42000, icon: '🍓' }, sunflower: { name: 'Flower', cost: 26, sell: 54, growMs: 70000, icon: '🌻' } };
const SHOP_GIFTS = { bouquet: { name: 'Flower Bouquet', price: 35, icon: '💐', desc: 'Classic romance gift' }, chocolate: { name: 'चॉकलेट', price: 40, icon: '🍫', desc: 'Sweet treat for two' }, cake: { name: 'Cake', price: 55, icon: '🎂', desc: 'Celebrate a moment' }, plushie: { name: 'Plushie', price: 70, icon: '🧸', desc: 'Cozy keepsake' }, dress: { name: 'Dress', price: 85, icon: '👗', desc: 'Wearable outfit or gift' }, ring: { name: 'Ring', price: 140, icon: '💍', desc: 'Forever gift' } };
const SHOP_FOOD = { bread: { name: 'Village Bread', price: 4, stamina: 35, icon: '🍞', desc: '+35 Stamina' }, chai: { name: 'Masala Chai', price: 7, stamina: 60, icon: '☕', desc: '+60 Stamina' }, thali: { name: 'Royal Thali', price: 12, stamina: 100, icon: '🍛', desc: 'Full 100 Stamina' } };
const FARM_TOOL_ICONS = { hoe: '⛏️', turnip: '🌱', strawberry: '🍓', sunflower: '🌻', water: '💧', harvest: '🧺', lantern: '🏮' };
const OUTFIT_PALETTES = [{ shirt: '#2563eb', overalls: '#1e3a8a', hat: '#eab308', hair: '#451a03' }, { shirt: '#dc2626', overalls: '#7f1d1d', hat: '#f59e0b', hair: '#1c1917' }, { shirt: '#16a34a', overalls: '#14532d', hat: '#fde047', hair: '#78350f' }, { shirt: '#9333ea', overalls: '#581c87', hat: '#fcd34d', hair: '#292524' }];
const DRESS_PALETTE = { shirt: '#ec4899', overalls: '#be185d', hat: '#fbcfe8', hair: '#451a03' };
const VILLAGE_HOUSES = [{ tx: 2, ty: 2, w: 3, h: 2, roof: '#b91c1c', label: '🏠' }, { tx: 19, ty: 2, w: 3, h: 2, roof: '#1d4ed8', label: '🏡' }, { tx: 2, ty: 18, w: 3, h: 2, roof: '#047857', label: '🏠' }, { tx: 19, ty: 18, w: 3, h: 2, roof: '#b45309', label: '🏪' }];
const MARKET_STALL = { tx: 11, ty: 4 }, POND_RECT = { tx: 19, ty: 11, w: 3, h: 3 };
const VILLAGE_TREES = [[1,1],[6,1],[11,1],[16,1],[22,1],[1,6],[22,6],[1,13],[1,22],[7,22],[12,22],[17,22],[22,22]];

window.farmActive = false;
window.farmRemotePlayers = {};
window.farmTiles = {};
window.farmWearingDress = false;

let farmRAF = null, farmLastTime = 0, farmLastSync = 0;
let farmTool = 'hoe', farmGold = 10, farmStamina = 100, lastMarketTipAt = 0;
let giftBag = {}, foodBag = {}, receivedGifts = [], sentGifts = {}, shopTab = 'gifts';
let farmPlayer = { x: 12 * FARM_TILE + 26, y: 13 * FARM_TILE + 26, angle: -Math.PI / 2, paletteIdx: 0, walkPhase: 0, moving: false };
let farmFloatTexts = [];
let farmJoystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 52, dx: 0, dy: 0 };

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

window.setFarmGoldRemote = g => { farmGold = g; farmGoldEl.textContent = String(g); if (shopOverlay.classList.contains('open')) renderShopModal(); };

function updateStaminaHUD() { const pct = Math.max(0, Math.min(100, Math.round(farmStamina))); staminaFillEl.style.width = `${pct}%`; staminaFillEl.style.background = pct > 45 ? '#22c55e' : (pct > 20 ? '#f59e0b' : '#ef4444'); staminaTextEl.textContent = String(pct); if (shopStaminaEl) shopStaminaEl.textContent = String(pct); }
function consumeStamina(cost) { if (farmStamina < cost) { window.canvasState.showToast('Low stamina! Buy food in 🛍️ Shop', 1500); return false; } farmStamina = Math.max(0, farmStamina - cost); updateStaminaHUD(); return true; }
function saveFarmLocal() { try { localStorage.setItem('canvas_farm_local_v3', JSON.stringify({ gold: farmGold, stamina: farmStamina, tiles: window.farmTiles, bag: giftBag, foodBag, wearingDress: window.farmWearingDress })); } catch (e) {} }
function loadFarmLocal() { try { const raw = localStorage.getItem('canvas_farm_local_v3'); if (!raw) return; const d = JSON.parse(raw); if (Number.isFinite(d.gold)) farmGold = d.gold; if (Number.isFinite(d.stamina)) farmStamina = d.stamina; if (d.tiles) window.farmTiles = d.tiles; if (d.bag) giftBag = d.bag; if (d.foodBag) foodBag = d.foodBag; window.farmWearingDress = !!d.wearingDress; } catch (e) {} }
function updateGiftBadge() { giftBadgeEl.textContent = String(receivedGifts.filter(g => g.status !== 'used').length); }

function renderShopModal() {
  shopGoldEl.textContent = String(farmGold); farmGoldEl.textContent = String(farmGold); updateStaminaHUD(); updateGiftBadge();
  document.getElementById('tabGifts').classList.toggle('active', shopTab === 'gifts'); document.getElementById('tabFood').classList.toggle('active', shopTab === 'food');
  document.getElementById('tabBag').classList.toggle('active', shopTab === 'bag'); document.getElementById('tabSent').classList.toggle('active', shopTab === 'sent');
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
    const ownedFoods = Object.entries(foodBag).filter(([, c]) => c > 0);
    for (const [id, cnt] of ownedFoods) {
      const f = SHOP_FOOD[id]; if (!f) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${f.icon} ${f.name} ×${cnt}</div><div class="shop-item-sub">${f.desc}</div></div>`;
      const eatBtn = document.createElement('button'); eatBtn.className = 'shop-buy'; eatBtn.textContent = 'Eat';
      eatBtn.onclick = () => { foodBag[id]--; farmStamina = Math.min(100, farmStamina + f.stamina); updateStaminaHUD(); if (!window.canvasState.roomActive) saveFarmLocal(); renderShopModal(); };
      row.appendChild(eatBtn); frag.appendChild(row);
    }
    const ownedGifts = Object.entries(giftBag).filter(([, c]) => c > 0), peers = Object.keys(window.farmRemotePlayers);
    for (const [id, cnt] of ownedGifts) {
      const g = SHOP_GIFTS[id]; if (!g) continue;
      const row = document.createElement('div'); row.className = 'shop-item';
      row.innerHTML = `<div class="shop-item-meta"><div class="shop-item-title">${g.icon} ${g.name} ×${cnt}</div><div class="shop-item-sub">${id === 'dress' ? (window.farmWearingDress ? 'Wearing' : 'Wearable') : 'Gift'}</div></div>`;
      const actions = document.createElement('div'); actions.style.display = 'flex'; actions.style.gap = '6px';
      if (id === 'dress') { const wBtn = document.createElement('button'); wBtn.className = 'shop-buy alt'; wBtn.textContent = window.farmWearingDress ? 'Take Off' : 'Wear'; wBtn.onclick = () => { window.farmWearingDress = !window.farmWearingDress; if (!window.canvasState.roomActive) saveFarmLocal(); window.syncFarmPlayer?.(farmPlayer, farmTool); renderShopModal(); }; actions.appendChild(wBtn); }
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

document.getElementById('btnOpenShop').onclick = () => { shopTab = 'gifts'; renderShopModal(); shopOverlay.classList.add('open'); };
document.getElementById('btnOpenGifts').onclick = () => { shopTab = 'bag'; for (const rg of receivedGifts) if (!rg.status || rg.status === 'sent') { rg.status = 'seen'; window.updateGiftReceiptStatus?.(rg.giftKey, 'seen'); } renderShopModal(); shopOverlay.classList.add('open'); };
document.getElementById('tabGifts').onclick = () => { shopTab = 'gifts'; renderShopModal(); };
document.getElementById('tabFood').onclick = () => { shopTab = 'food'; renderShopModal(); };
document.getElementById('tabBag').onclick = () => { shopTab = 'bag'; renderShopModal(); };
document.getElementById('tabSent').onclick = () => { shopTab = 'sent'; renderShopModal(); };
document.getElementById('btnCloseShop').onclick = () => shopOverlay.classList.remove('open');
shopOverlay.addEventListener('click', e => { if (e.target === shopOverlay) shopOverlay.classList.remove('open'); });
window.onIncomingGift = (giftKey, giftId, status) => { const ex = receivedGifts.find(x => x.giftKey === giftKey); if (ex) ex.status = status || ex.status; else receivedGifts.push({ giftKey, giftId, status: status || 'sent', at: Date.now() }); updateGiftBadge(); if (shopOverlay.classList.contains('open') && shopTab === 'bag') renderShopModal(); };
window.onSentGiftsUpdate = val => { sentGifts = val || {}; if (shopOverlay.classList.contains('open') && shopTab === 'sent') renderShopModal(); };

function isSolidVillageTile(tx, ty) { if (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) return true; for (const h of VILLAGE_HOUSES) if (tx >= h.tx && tx < h.tx + h.w && ty >= h.ty && ty < h.ty + h.h) return true; if (tx >= POND_RECT.tx && tx < POND_RECT.tx + POND_RECT.w && ty >= POND_RECT.ty && ty < POND_RECT.ty + POND_RECT.h) return true; return tx === MARKET_STALL.tx && ty === MARKET_STALL.ty; }
function isPathTile(tx, ty) { return (ty === 6 || ty === 20) ? (tx >= 3 && tx <= 20) : ((tx === 11 || tx === 12) && ty >= 4 && ty <= 20); }
function isFarmPlotTile(tx, ty) { return tx >= PLOT_MIN_X && tx <= PLOT_MAX_X && ty >= PLOT_MIN_Y && ty <= PLOT_MAX_Y; }

window.startFarm = () => { if (window.slitherActive) window.stopSlither?.(); if (window.farmActive) return; window.farmActive = true; document.body.classList.add('farm-active'); if (!window.canvasState.roomActive) loadFarmLocal(); farmPlayer.paletteIdx = Math.floor(Math.random() * OUTFIT_PALETTES.length); farmLastTime = performance.now(); farmLastSync = 0; farmGoldEl.textContent = String(farmGold); updateStaminaHUD(); updateGiftBadge(); window.syncFarmPlayer?.(farmPlayer, farmTool); farmLoop(performance.now()); };
window.stopFarm = () => { if (!window.farmActive) return; window.farmActive = false; farmJoystick.active = false; window.farmRemotePlayers = {}; document.body.classList.remove('farm-active'); shopOverlay.classList.remove('open'); if (farmRAF) cancelAnimationFrame(farmRAF); farmRAF = null; window.removeFarmPlayer?.(); window.canvasState.scheduleRender(); };

function getTargetFarmTile() { const tx = Math.floor((farmPlayer.x + Math.cos(farmPlayer.angle) * 30) / FARM_TILE), ty = Math.floor((farmPlayer.y + Math.sin(farmPlayer.angle) * 30) / FARM_TILE); return (tx < 0 || ty < 0 || tx >= FARM_GRID || ty >= FARM_GRID) ? null : { tx, ty, key: `${tx}_${ty}` }; }
function useFarmTool() {
  if (!window.farmActive) return; const target = getTargetFarmTile(); if (!target) return; const { tx, ty, key } = target, cx = tx * FARM_TILE + FARM_TILE / 2, cy = ty * FARM_TILE + FARM_TILE / 2;
  if (Math.hypot(farmPlayer.x - (MARKET_STALL.tx + 0.5) * FARM_TILE, farmPlayer.y - (MARKET_STALL.ty + 0.5) * FARM_TILE) < 76) { const nowP = performance.now(); if (nowP - lastMarketTipAt > 20000) { lastMarketTipAt = nowP; farmGold += 1; farmGoldEl.textContent = String(farmGold); farmFloatTexts.push({ x: cx, y: cy - 10, text: '+1g Tip', color: '#4ade80', born: nowP }); window.syncFarmGold?.(farmGold); } else { shopTab = 'gifts'; renderShopModal(); shopOverlay.classList.add('open'); } return; }
  if (!isFarmPlotTile(tx, ty) && farmTool !== 'lantern') { window.canvasState.showToast('Head to the farm plots', 1100); return; }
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

function stepFarm(dt) {
  if (farmStamina < 100) { farmStamina = Math.min(100, farmStamina + dt * 1.2); updateStaminaHUD(); }
  const now = performance.now(), remotes = window.farmRemotePlayers;
  for (const [cid, rp] of Object.entries(remotes)) { if (!rp || now - (rp.lastSeen || now) > 8000) { delete remotes[cid]; continue; } const a = Math.min(1, dt * 14), dx = (rp.tx ?? rp.x) - rp.x, dy = (rp.ty ?? rp.y) - rp.y; rp.x += dx * a; rp.y += dy * a; rp.moving = Math.hypot(dx, dy) > 1.5; if (rp.moving) rp.walkPhase = (rp.walkPhase || 0) + dt * 11; }
  if (farmJoystick.active && (farmJoystick.dx || farmJoystick.dy)) { const mag = Math.min(1, Math.hypot(farmJoystick.dx, farmJoystick.dy) / farmJoystick.radius), ang = Math.atan2(farmJoystick.dy, farmJoystick.dx); farmPlayer.angle = ang; farmPlayer.moving = mag > 0.12; if (farmPlayer.moving) farmPlayer.walkPhase += dt * 11 * mag; const speed = 165 * mag, nx = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.x + Math.cos(ang) * speed * dt)), ny = Math.max(18, Math.min(FARM_SIZE - 18, farmPlayer.y + Math.sin(ang) * speed * dt)); if (!isSolidVillageTile(Math.floor(nx / FARM_TILE), Math.floor(farmPlayer.y / FARM_TILE))) farmPlayer.x = nx; if (!isSolidVillageTile(Math.floor(farmPlayer.x / FARM_TILE), Math.floor(ny / FARM_TILE))) farmPlayer.y = ny; } else farmPlayer.moving = false;
  const ptx = Math.floor(farmPlayer.x / FARM_TILE), pty = Math.floor(farmPlayer.y / FARM_TILE);
  farmZoneEl.textContent = Math.hypot(ptx - POND_RECT.tx - 1, pty - POND_RECT.ty - 1) <= 2 ? '🌊 Pond' : (isFarmPlotTile(ptx, pty) ? '🌾 Farm' : '🏘️ Village');
  farmFloatTexts = farmFloatTexts.filter(ft => now - ft.born < 1100);
}

function drawFarmerCharacter(c, p, activeTool, wearing, isMe) {
  const pal = wearing ? DRESS_PALETTE : OUTFIT_PALETTES[(p.paletteIdx || 0) % OUTFIT_PALETTES.length], swing = p.moving ? Math.sin(p.walkPhase || 0) * 5.5 : 0;
  c.save(); c.translate(p.x, p.y); c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, 12, 13, 6, 0, 0, Math.PI * 2); c.fill(); c.rotate((p.angle || 0) + Math.PI / 2);
  c.fillStyle = '#3f2314'; c.beginPath(); c.ellipse(-5.5, 6 + swing * 0.55, 4, 5.5, 0, 0, Math.PI * 2); c.ellipse(5.5, 6 - swing * 0.55, 4, 5.5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = pal.shirt; c.beginPath(); c.roundRect(-12, -5, 24, 13, 6); c.fill(); c.fillStyle = pal.overalls; c.beginPath(); c.roundRect(-8.5, -2, 17, 10, 4); c.fill();
  if (wearing) { c.fillStyle = '#f472b6'; c.beginPath(); c.ellipse(0, 6, 13, 6, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#f1c29b'; c.beginPath(); c.arc(-13, -1 - swing * 0.65, 4.2, 0, Math.PI * 2); c.arc(13, -1 + swing * 0.65, 4.2, 0, Math.PI * 2); c.fill();
  c.save(); c.translate(14, -9 + swing * 0.4); c.font = '15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(FARM_TOOL_ICONS[activeTool] || '⛏️', 0, 0); c.restore();
  c.fillStyle = '#f1c29b'; c.beginPath(); c.arc(0, -5, 8.2, 0, Math.PI * 2); c.fill(); c.fillStyle = pal.hair; c.beginPath(); c.arc(0, -3.5, 7.6, 0, Math.PI); c.fill();
  c.fillStyle = pal.hat; c.strokeStyle = wearing ? '#9d174d' : '#92400e'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, -6.5, 13.5, 10.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = wearing ? '#f472b6' : '#ca8a04'; c.beginPath(); c.arc(0, -7, 6.8, 0, Math.PI * 2); c.fill(); c.strokeStyle = isMe ? '#ffffff' : 'rgba(255,255,255,0.65)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -6.5, 7.4, 0, Math.PI * 2); c.stroke(); c.restore();
}

window.renderFarm = () => {
  const dpr = window.devicePixelRatio || 1, vw = window.innerWidth, vh = window.innerHeight, nowMs = Date.now(), cycle = (nowMs % 120000) / 120000, nightAmt = Math.max(0, Math.sin((cycle - 0.5) * Math.PI * 2));
  ctx.save(); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle = '#243e23'; ctx.fillRect(0,0,vw,vh); ctx.translate(vw/2 - farmPlayer.x, vh/2 - farmPlayer.y);
  for (let ty = 0; ty < FARM_GRID; ty++) for (let tx = 0; tx < FARM_GRID; tx++) {
    const x = tx * FARM_TILE, y = ty * FARM_TILE; ctx.fillStyle = isPathTile(tx, ty) ? ((tx + ty) % 2 === 0 ? '#c9a473' : '#be9765') : (isFarmPlotTile(tx, ty) ? ((tx + ty) % 2 === 0 ? '#5c9c49' : '#538e42') : ((tx + ty) % 2 === 0 ? '#48813a' : '#407534')); ctx.fillRect(x, y, FARM_TILE, FARM_TILE);
    const tile = window.farmTiles[`${tx}_${ty}`]; if (!tile) continue; if (tile.tilled) { ctx.fillStyle = tile.watered ? '#5c3a21' : '#9c6b3b'; ctx.fillRect(x + 3, y + 3, FARM_TILE - 6, FARM_TILE - 6); }
    if (tile.lantern) { ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏮', x + FARM_TILE / 2, y + FARM_TILE / 2 + 1); }
    else if (tile.crop) { const def = CROPS[tile.crop], progress = tile.watered ? Math.min(1, (nowMs - (tile.plantedAt || nowMs)) / def.growMs) : 0; ctx.font = progress >= 1 ? '26px sans-serif' : '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(progress >= 1 ? def.icon : '🌱', x + FARM_TILE / 2, y + FARM_TILE / 2 + 1); }
  }
  const px = POND_RECT.tx * FARM_TILE, py = POND_RECT.ty * FARM_TILE, pw = POND_RECT.w * FARM_TILE, ph = POND_RECT.h * FARM_TILE; ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.roundRect(px + 4, py + 4, pw - 8, ph - 8, 26); ctx.fill();
  for (const h of VILLAGE_HOUSES) { const hx = h.tx * FARM_TILE, hy = h.ty * FARM_TILE, hw = h.w * FARM_TILE, hh = h.h * FARM_TILE; ctx.fillStyle = '#f8fafc'; ctx.fillRect(hx + 6, hy + 20, hw - 12, hh - 24); ctx.fillStyle = h.roof; ctx.beginPath(); ctx.roundRect(hx + 2, hy + 4, hw - 4, hh * 0.55, 10); ctx.fill(); ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(h.label, hx + hw / 2, hy + 24); }
  ctx.fillStyle = '#92400e'; ctx.fillRect(MARKET_STALL.tx * FARM_TILE + 4, MARKET_STALL.ty * FARM_TILE + 8, FARM_TILE - 8, FARM_TILE - 12); ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏪', (MARKET_STALL.tx + 0.5) * FARM_TILE, (MARKET_STALL.ty + 0.5) * FARM_TILE + 2);
  ctx.font = '30px sans-serif'; for (const [ttx, tty] of VILLAGE_TREES) ctx.fillText('🌳', ttx * FARM_TILE + FARM_TILE / 2, tty * FARM_TILE + FARM_TILE / 2);
  const chars = [...Object.values(window.farmRemotePlayers).map(rp => ({ p: rp, tool: rp.tool || 'hoe', wearing: !!rp.wearingDress, isMe: false })), { p: farmPlayer, tool: farmTool, wearing: window.farmWearingDress, isMe: true }].sort((a, b) => a.p.y - b.p.y);
  for (const ch of chars) drawFarmerCharacter(ctx, ch.p, ch.tool, ch.wearing, ch.isMe);
  if (nightAmt > 0.05) { ctx.fillStyle = `rgba(12, 18, 42, ${nightAmt * 0.44})`; ctx.fillRect(-120, -120, FARM_SIZE + 240, FARM_SIZE + 240); }
  const pNow = performance.now(); ctx.font = '700 14px sans-serif'; ctx.textAlign = 'center';
  for (const ft of farmFloatTexts) { const t = (pNow - ft.born) / 1100; ctx.globalAlpha = Math.max(0, 1 - t); ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y - t * 28); }
  ctx.globalAlpha = 1; ctx.restore();
  if (farmJoystick.active) { ctx.save(); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(farmJoystick.originX, farmJoystick.originY, farmJoystick.radius, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(22, 163, 74, 0.85)'; ctx.beginPath(); ctx.arc(farmJoystick.knobX, farmJoystick.knobY, 20, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
};

function farmLoop(now) { if (!window.farmActive) return; const dt = Math.min(0.05, Math.max(0.001, (now - farmLastTime) / 1000)); farmLastTime = now; stepFarm(dt); window.renderFarm(); if (now - farmLastSync > 90) { farmLastSync = now; window.syncFarmPlayer?.(farmPlayer, farmTool); } farmRAF = requestAnimationFrame(farmLoop); }

function updateFarmJoystick(sx, sy) { const dx = sx - farmJoystick.originX, dy = sy - farmJoystick.originY, dist = Math.hypot(dx, dy); farmJoystick.dx = dx; farmJoystick.dy = dy; if (dist > 4) { const c = Math.min(dist, farmJoystick.radius); farmJoystick.knobX = farmJoystick.originX + (dx/dist)*c; farmJoystick.knobY = farmJoystick.originY + (dy/dist)*c; } }
window.farmPointerDown = e => { canvas.setPointerCapture(e.pointerId); farmJoystick = { active: true, pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, knobX: e.clientX, knobY: e.clientY, radius: 52, dx: 0, dy: 0 }; };
window.farmPointerMove = e => { if (farmJoystick.active && farmJoystick.pointerId === e.pointerId) updateFarmJoystick(e.clientX, e.clientY); };
window.farmPointerUp = e => { if (farmJoystick.pointerId === e.pointerId) { farmJoystick.active = false; farmJoystick.dx = farmJoystick.dy = 0; } };
