const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const rightRail = document.getElementById('rightRail');
const leftRail = document.getElementById('leftRail');
const insertSubmenu = document.getElementById('insertSubmenu');
const zoomToast = document.getElementById('zoomToast');
const textEditor = document.getElementById('textEditor');
const imageInput = document.getElementById('imageInput');
const modalOverlay = document.getElementById('modalOverlay');
const emojiWheel = document.getElementById('emojiWheel');
const btnFullscreen = document.getElementById('btnFullscreen');
const btnUndo = document.getElementById('btnUndo');
const btnRedo = document.getElementById('btnRedo');
const btnFollowToggle = document.getElementById('btnFollowToggle');
const btnVanishToggle = document.getElementById('btnVanishToggle');
const btnLockToggle = document.getElementById('btnLockToggle');

const BLACK_INK = '#18181b', WHITE_INK = '#f1f5f9';
const FONT_STACK = '500 {sz}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const ZOOM_STEPS = [0.33, 0.5, 1, 2, 3], MIN_ZOOM = ZOOM_STEPS[0], MAX_ZOOM = ZOOM_STEPS[ZOOM_STEPS.length - 1];
const COLORS = [BLACK_INK, WHITE_INK, '#ef4444', '#f59e0b', '#10b981', '#2563eb', '#8b5cf6'];
const WHEEL_EMOJIS = ['📍', '👀', '🔥', '❓', '😂', '🎉', '❤️', '😘', '🥺'];
const HANDLE_HIT = 18, HOLD_MS = 450, IMAGE_CACHE_LIMIT = 50, MAX_LOCAL_IMAGE_DIM = 1800, MAX_SYNC_IMAGE_CHARS = 750000;
const MAX_ROOM_STROKES = 1500, MAX_ROOM_ITEMS = 120, LASER_LIFE_MS = 1000, LASER_MAX_PTS = 60, VANISH_MS = 5000, PING_LIFE_MS = 2200;

function uid(prefix) { return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`; }
const CLIENT_ID = uid('c');

let tool = 'pen', lineMode = 'free', eraserMode = 'stroke', cam = { x: 0, y: 0, zoom: 1 };
let lastActivePos = null, arrowHitBox = null, dark = localStorage.getItem('canvas_dark') === '1';
if (dark) document.body.classList.add('dark');
let penColor = dark ? WHITE_INK : BLACK_INK, penSize = 2, eraserSize = 24, fontSize = 20;
let followMode = false, vanishInk = false, roomLocked = false, laserTrails = [], remoteLasers = {}, activeLaser = null, pings = [];
const vanishTimers = new Map(); let wheelWorldPos = null;

let strokes = [], remoteDrafts = {}, items = [], undoStack = [], redoStack = [], roomActive = false, warnedStrokeCap = false, warnedItemCap = false;
const imageCache = new Map(); let selectedId = null, cropMode = false;
const pointers = new Map(); let drawingStroke = null, draggingItem = null, lastPinchDist = 0, lastPanCenter = null, isPinching = false;
let lastTap = { time: 0, id: null }, editingId = null, toastTimer = null, rafId = null, animLoopId = null;
let holdTimer = null, holdStart = null, emojiHoldTimer = null, emojiHoldStart = null;

function isGameActive() { return !!(window.slitherActive || window.farmActive); }

function spawnPingDOM(p) {
  if (p.el) return;
  const el = document.createElement('div'); el.className = 'ping-pop'; el.textContent = p.emoji || '📍'; document.body.appendChild(el); p.el = el;
  const s = worldToScreen(p.x, p.y); el.style.left = `${s.x}px`; el.style.top = `${s.y}px`;
  setTimeout(() => { el.remove(); pings = pings.filter(x => x !== p); }, PING_LIFE_MS);
}
function updatePingPositions() { for (const p of pings) { if (!p.el) spawnPingDOM(p); const s = worldToScreen(p.x, p.y); p.el.style.left = `${s.x}px`; p.el.style.top = `${s.y}px`; } }
function emitPing(emoji, wx, wy) { const ping = { id: uid('p'), x: wx, y: wy, emoji, born: performance.now() }; pings.push(ping); spawnPingDOM(ping); window.syncPing?.(ping); ensureTransientLoop(); scheduleRender(); }

(function buildEmojiWheel() {
  const r = 58;
  WHEEL_EMOJIS.forEach((em, idx) => {
    const angle = (-90 + idx * (360 / WHEEL_EMOJIS.length)) * (Math.PI / 180);
    const btn = document.createElement('button'); btn.className = 'wheel-item'; btn.textContent = em;
    btn.style.left = `${Math.round(Math.cos(angle) * r)}px`; btn.style.top = `${Math.round(Math.sin(angle) * r)}px`;
    btn.addEventListener('pointerdown', e => { e.stopPropagation(); if (wheelWorldPos) emitPing(em, wheelWorldPos.x, wheelWorldPos.y); closeEmojiWheel(); });
    emojiWheel.appendChild(btn);
  });
})();

function openEmojiWheel(sx, sy, wx, wy) { const pad = 92; wheelWorldPos = { x: wx, y: wy }; emojiWheel.style.left = `${Math.max(pad, Math.min(window.innerWidth - pad, sx))}px`; emojiWheel.style.top = `${Math.max(pad, Math.min(window.innerHeight - pad, sy))}px`; emojiWheel.classList.add('open'); }
function closeEmojiWheel() { emojiWheel.classList.remove('open'); wheelWorldPos = null; }
function showToast(msg, duration = 1200) { zoomToast.textContent = msg; zoomToast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => zoomToast.classList.remove('show'), duration); }

function ensureTransientLoop() {
  if (animLoopId) return;
  const tick = () => {
    const now = performance.now();
    laserTrails = laserTrails.filter(tr => now - tr.born < LASER_LIFE_MS);
    for (const [cid, tr] of Object.entries(remoteLasers)) if (now - tr.born >= LASER_LIFE_MS) delete remoteLasers[cid];
    pings = pings.filter(p => now - p.born < PING_LIFE_MS);
    if (!isGameActive()) render();
    if (laserTrails.length || Object.keys(remoteLasers).length || pings.length || activeLaser) animLoopId = requestAnimationFrame(tick);
    else animLoopId = null;
  };
  animLoopId = requestAnimationFrame(tick);
}

function scheduleRender() { if (isGameActive() || rafId) return; rafId = requestAnimationFrame(() => { rafId = null; render(); }); }
function resetRoomCapWarnings() { warnedStrokeCap = false; warnedItemCap = false; }
function checkRoomCaps() {
  if (!roomActive) return;
  if (strokes.length >= MAX_ROOM_STROKES && !warnedStrokeCap) { warnedStrokeCap = true; showToast(`Room has ${strokes.length} strokes — export soon`, 2400); }
  if (items.length >= MAX_ROOM_ITEMS && !warnedItemCap) { warnedItemCap = true; showToast(`Room has ${items.length} items — sync may slow down`, 2400); }
}
function updateHistoryButtons() {
  const disabled = roomActive || roomLocked;
  btnUndo.classList.toggle('disabled', disabled); btnRedo.classList.toggle('disabled', disabled);
  btnUndo.title = roomLocked ? 'Canvas locked' : (roomActive ? 'Undo disabled in live room' : 'Undo');
  btnRedo.title = roomLocked ? 'Canvas locked' : (roomActive ? 'Redo disabled in live room' : 'Redo');
}

window.setRoomModeUI = active => { roomActive = !!active; if (roomActive) { undoStack = []; redoStack = []; } updateHistoryButtons(); };
window.setRoomLockUI = locked => { roomLocked = !!locked; btnLockToggle.textContent = `Lock Room: ${roomLocked ? 'On' : 'Off'}`; btnLockToggle.classList.toggle('active-toggle', roomLocked); updateHistoryButtons(); };
function scheduleVanishStroke(strokeId) {
  if (!vanishInk || !strokeId) return; if (vanishTimers.has(strokeId)) clearTimeout(vanishTimers.get(strokeId));
  vanishTimers.set(strokeId, setTimeout(() => { vanishTimers.delete(strokeId); strokes = strokes.filter(s => s.id !== strokeId); window.deleteStrokeRemote?.(strokeId); scheduleRender(); }, VANISH_MS));
}
function clearAllVanishTimers() { for (const t of vanishTimers.values()) clearTimeout(t); vanishTimers.clear(); }

function fontStr(sz) { return FONT_STACK.replace('{sz}', sz); }
function isBlackInk(col) { const c = (col || '').toLowerCase(); return c === BLACK_INK || c === '#000000' || c === '#000' || c === 'black'; }
function isWhiteInk(col) { const c = (col || '').toLowerCase(); return c === WHITE_INK || c === '#ffffff' || c === '#fff' || c === 'white'; }
function flipBWColor(col) { if (isBlackInk(col)) return WHITE_INK; if (isWhiteInk(col)) return BLACK_INK; return col; }
function displayInkColor(col) { return col || (dark ? WHITE_INK : BLACK_INK); }

function getCachedImage(src) {
  if (!src) return null;
  if (imageCache.has(src)) { const existing = imageCache.get(src); imageCache.delete(src); imageCache.set(src, existing); return existing; }
  const img = new Image(); img.onload = () => scheduleRender(); img.src = src; imageCache.set(src, img);
  if (imageCache.size > IMAGE_CACHE_LIMIT) imageCache.delete(imageCache.keys().next().value);
  return img;
}
function flipSnapshotBW(snap) { const d = JSON.parse(snap); for (const s of d.strokes || []) s.color = flipBWColor(s.color); for (const it of d.items || []) if (it.type === 'text') it.color = flipBWColor(it.color); return JSON.stringify(d); }
function interconvertBWInScene() { penColor = flipBWColor(penColor); for (const s of strokes) s.color = flipBWColor(s.color); for (const it of items) if (it.type === 'text') it.color = flipBWColor(it.color); undoStack = undoStack.map(flipSnapshotBW); redoStack = redoStack.map(flipSnapshotBW); }
function clearHoldTimer() { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } holdStart = null; }
function clearEmojiHoldTimer() { if (emojiHoldTimer) { clearTimeout(emojiHoldTimer); emojiHoldStart = null; } }

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1, w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  if (window.farmActive) window.renderFarm?.(); else if (window.slitherActive) window.renderSlither?.(); else render();
}
window.addEventListener('resize', resizeCanvas);

function screenToWorld(sx, sy) { return { x: (sx - window.innerWidth / 2) / cam.zoom + cam.x, y: (sy - window.innerHeight / 2) / cam.zoom + cam.y }; }
function worldToScreen(wx, wy) { return { x: (wx - cam.x) * cam.zoom + window.innerWidth / 2, y: (wy - cam.y) * cam.zoom + window.innerHeight / 2 }; }
function getViewBounds(vw = window.innerWidth, vh = window.innerHeight) { const hw = vw / (2 * cam.zoom), hh = vh / (2 * cam.zoom); return { left: cam.x - hw, top: cam.y - hh, right: cam.x + hw, bottom: cam.y + hh }; }
function markActive(wx, wy) { if (!Number.isFinite(wx) || !Number.isFinite(wy)) return; lastActivePos = { x: wx, y: wy }; try { localStorage.setItem('infinite_canvas_active_v2', JSON.stringify(lastActivePos)); } catch (e) {} }
function snapToZoomStep(z) { let best = ZOOM_STEPS[0], minDiff = Math.abs(z - best); for (let i = 1; i < ZOOM_STEPS.length; i++) { const d = Math.abs(z - ZOOM_STEPS[i]); if (d < minDiff) { minDiff = d; best = ZOOM_STEPS[i]; } } return best; }

function serializeState() { return JSON.stringify({ strokes, items: items.map(it => ({ id: it.id, type: it.type, x: it.x, y: it.y, w: it.w, h: it.h, anchored: !!it.anchored, rev: it.rev || 1, text: it.text, color: it.color, fontSize: it.fontSize, src: it.src, syncSrc: it.syncSrc })) }); }
function pushHistory() { if (roomActive) return; const snap = serializeState(); undoStack.push(snap); if (undoStack.length > 40) undoStack.shift(); redoStack = []; try { localStorage.setItem('infinite_canvas_data_v2', snap); localStorage.setItem('infinite_canvas_cam_v2', JSON.stringify(cam)); } catch (e) {} }
function restoreState(json) { const data = JSON.parse(json); strokes = (data.strokes || []).filter(s => Array.isArray(s.points) && s.points.length); items = (data.items || []).map(it => { if (it.type === 'image' && it.src) it.imgEl = getCachedImage(it.src); return it; }); selectedId = null; cropMode = false; updateRightRail(); render(); }
function saveToLocal() { try { localStorage.setItem('infinite_canvas_data_v2', serializeState()); localStorage.setItem('infinite_canvas_cam_v2', JSON.stringify(cam)); } catch (e) { showToast('Local storage full — export to save', 1800); } }
function loadFromLocal() {
  try {
    const raw = localStorage.getItem('infinite_canvas_data_v2'); if (raw) restoreState(raw);
    const c = localStorage.getItem('infinite_canvas_cam_v2'); if (c) { const parsed = JSON.parse(c); cam = { x: Number.isFinite(parsed.x) ? parsed.x : 0, y: Number.isFinite(parsed.y) ? parsed.y : 0, zoom: snapToZoomStep(parsed.zoom || 1) }; }
    const a = localStorage.getItem('infinite_canvas_active_v2'); if (a) { const pos = JSON.parse(a); if (Number.isFinite(pos?.x) && Number.isFinite(pos?.y)) lastActivePos = pos; }
  } catch (e) {}
}

function wrapText(c, text, maxWidth, fSize) {
  c.font = fontStr(fSize); const paragraphs = (text || '').split('\n'), lines = [], avail = Math.max(24, maxWidth - 12);
  for (const para of paragraphs) {
    if (!para) { lines.push(''); continue; } const words = para.split(' '); let line = '';
    for (const word of words) { const t = line ? line + ' ' + word : word; if (c.measureText(t).width > avail && line) { lines.push(line); line = word; } else line = t; }
    if (line) lines.push(line);
  }
  return lines;
}
function fitTextToBox(it, scaleHint = 1) { if (!it || it.type !== 'text') return; it.fontSize = Math.max(9, Math.min(96, Math.round((it.fontSize || 20) * scaleHint))); if (!it.text) { it.h = Math.max(36, it.fontSize * 1.35 + 14); return; } const availH = Math.max(24, it.h - 14); while (it.fontSize > 9) { const lines = wrapText(ctx, it.text, it.w, it.fontSize); if (lines.length * it.fontSize * 1.35 <= availH) break; it.fontSize -= 1; } fontSize = it.fontSize; }
function getHandles(it) { const mx = it.x + it.w / 2, my = it.y + it.h / 2; return [{ name: 'nw', x: it.x, y: it.y }, { name: 'n', x: mx, y: it.y }, { name: 'ne', x: it.x + it.w, y: it.y }, { name: 'e', x: it.x + it.w, y: my }, { name: 'se', x: it.x + it.w, y: it.y + it.h }, { name: 's', x: mx, y: it.y + it.h }, { name: 'sw', x: it.x, y: it.y + it.h }, { name: 'w', x: it.x, y: my }]; }
function hitHandle(sx, sy, it) { for (const h of getHandles(it)) { const p = worldToScreen(h.x, h.y); if (Math.hypot(sx - p.x, sy - p.y) <= HANDLE_HIT) return h.name; } return null; }
function hitItem(wx, wy) { for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; if (wx >= it.x && wx <= it.x + it.w && wy >= it.y && wy <= it.y + it.h) return it; } return null; }
function strokeIntersectsBounds(s, b) { if (!s?.points?.length) return false; if (!b) return true; const pad = (s.size || 2) * 2; for (const p of s.points) if (p.x + pad >= b.left && p.x - pad <= b.right && p.y + pad >= b.top && p.y - pad <= b.bottom) return true; return false; }

function drawStroke(c, s) {
  const pts = s.points; if (!pts?.length) return;
  const mode = s.mode || 'free', ink = displayInkColor(s.color), baseSize = Number.isFinite(s.size) && s.size > 0 ? s.size : 2;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = ink; c.fillStyle = ink;
  if (pts.length === 1) { c.beginPath(); c.arc(pts[0].x, pts[0].y, (baseSize * (pts[0].wScale || 1)) / 2, 0, Math.PI * 2); c.fill(); c.restore(); return; }
  if (mode === 'line') { c.lineWidth = baseSize; c.beginPath(); c.moveTo(pts[0].x, pts[0].y); c.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y); c.stroke(); c.restore(); return; }
  if (mode === 'dash') { c.setLineDash([Math.max(baseSize * 4.5, 10), Math.max(baseSize * 3.2, 7)]); c.lineWidth = baseSize; c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); c.stroke(); c.restore(); return; }
  if (mode === 'dots') {
    const spacing = Math.max(baseSize * 3.2, 8), dotR = Math.max(baseSize * 0.75, 1.4); let acc = 0; c.beginPath(); c.arc(pts[0].x, pts[0].y, dotR, 0, Math.PI * 2);
    for (let i = 1; i < pts.length; i++) { const p0 = pts[i - 1], p1 = pts[i], seg = Math.hypot(p1.x - p0.x, p1.y - p0.y); let d = spacing - acc; while (d <= seg && seg > 0) { const t = d / seg; c.moveTo(p0.x + (p1.x - p0.x) * t + dotR, p0.y + (p1.y - p0.y) * t); c.arc(p0.x + (p1.x - p0.x) * t, p0.y + (p1.y - p0.y) * t, dotR, 0, Math.PI * 2); d += spacing; } acc = (acc + seg) % spacing; }
    c.fill(); c.restore(); return;
  }
  let segStart = 0, segScale = Math.round((pts[1].wScale || 1) * 10) / 10;
  for (let i = 1; i < pts.length; i++) { const q = Math.round((pts[i].wScale || 1) * 10) / 10; if (q !== segScale || i === pts.length - 1) { const endIdx = q !== segScale ? i : pts.length - 1; c.lineWidth = Math.max(0.5, baseSize * segScale); c.beginPath(); c.moveTo(pts[segStart].x, pts[segStart].y); for (let j = segStart + 1; j <= endIdx; j++) c.lineTo(pts[j].x, pts[j].y); c.stroke(); segStart = endIdx; segScale = q; } }
  c.restore();
}

function drawLaserTrail(c, tr, now) {
  const pts = tr.points; if (!pts || pts.length < 2) return; const age = now - tr.born, alpha = Math.max(0, 1 - age / LASER_LIFE_MS); if (alpha <= 0.02) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
  c.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.28})`; c.lineWidth = Math.max(4, (tr.size || 5) * alpha * 2.8); c.stroke();
  c.strokeStyle = `rgba(255, 92, 92, ${alpha * 0.95})`; c.lineWidth = Math.max(1.8, (tr.size || 5) * alpha); c.stroke(); c.restore();
}

function drawSceneContent(c, isExport = false, viewBounds = null) {
  for (const it of items) {
    if (it.id === editingId && !isExport) continue;
    if (viewBounds && (it.x + it.w < viewBounds.left || it.x > viewBounds.right || it.y + it.h < viewBounds.top || it.y > viewBounds.bottom)) continue;
    if (it.type === 'image' && it.src) { const img = it.imgEl || getCachedImage(it.src); if (img?.complete && img.naturalWidth > 0) c.drawImage(img, it.x, it.y, it.w, it.h); }
    else if (it.type === 'text') { const lines = wrapText(c, it.text, it.w, it.fontSize); c.fillStyle = displayInkColor(it.color); c.font = fontStr(it.fontSize); c.textBaseline = 'top'; for (let i = 0; i < lines.length; i++) c.fillText(lines[i], it.x + 6, it.y + 6 + i * it.fontSize * 1.35); }
    if (!isExport && it.id === selectedId) {
      c.save(); const inv = 1 / cam.zoom; c.strokeStyle = it.anchored ? (dark ? '#10b981' : '#059669') : (dark ? '#3b82f6' : '#2563eb');
      c.lineWidth = (cropMode ? 2.5 : 1.5) * inv; if (!cropMode) c.setLineDash([6 * inv, 4 * inv]); c.strokeRect(it.x, it.y, it.w, it.h); c.setLineDash([]);
      if (cropMode && !it.anchored) for (const h of getHandles(it)) { if (h.name.length === 2) { const sz = 11 * inv; c.fillStyle = '#ffffff'; c.strokeStyle = dark ? '#3b82f6' : '#2563eb'; c.lineWidth = 2.5 * inv; c.fillRect(h.x - sz / 2, h.y - sz / 2, sz, sz); c.strokeRect(h.x - sz / 2, h.y - sz / 2, sz, sz); } else { const horiz = h.name === 'n' || h.name === 's', bw = (horiz ? 22 : 6) * inv, bh = (horiz ? 6 : 22) * inv; c.fillStyle = dark ? '#3b82f6' : '#2563eb'; c.fillRect(h.x - bw / 2, h.y - bh / 2, bw, bh); } }
      c.restore();
    }
  }
  for (const s of strokes) if (strokeIntersectsBounds(s, viewBounds)) drawStroke(c, s);
  if (!isExport) {
    const now = performance.now();
    for (const d of Object.values(remoteDrafts)) if (d && d.id !== drawingStroke?.id && strokeIntersectsBounds(d, viewBounds)) drawStroke(c, d);
    for (const tr of laserTrails) drawLaserTrail(c, tr, now);
    for (const tr of Object.values(remoteLasers)) drawLaserTrail(c, tr, now);
    if (activeLaser) drawLaserTrail(c, activeLaser, now);
  }
}

function hasContentInBounds(b) { for (const it of items) if (it.x + it.w >= b.left && it.x <= b.right && it.y + it.h >= b.top && it.y <= b.bottom) return true; for (const s of strokes) if (strokeIntersectsBounds(s, b)) return true; return false; }
function drawLastActiveArrow(vw, vh, viewBounds) {
  arrowHitBox = null; if ((strokes.length === 0 && items.length === 0) || !lastActivePos || hasContentInBounds(viewBounds)) return;
  const p = worldToScreen(lastActivePos.x, lastActivePos.y), dx = p.x - vw / 2, dy = p.y - vh / 2; if (!dx && !dy) return;
  const pad = 68, t = Math.min(Math.abs(dx) > 0.001 ? (vw / 2 - pad) / Math.abs(dx) : Infinity, Math.abs(dy) > 0.001 ? (vh / 2 - pad) / Math.abs(dy) : Infinity);
  const cx = vw / 2 + dx * t, cy = vh / 2 + dy * t; arrowHitBox = { x: cx, y: cy, r: 24 };
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.translate(cx, cy); ctx.rotate(Math.atan2(dy, dx)); ctx.fillStyle = dark ? 'rgba(96,165,250,0.9)' : 'rgba(37,99,235,0.85)'; ctx.beginPath(); ctx.moveTo(13,0); ctx.lineTo(-9,-8); ctx.lineTo(-5,0); ctx.lineTo(-9,8); ctx.closePath(); ctx.fill(); ctx.restore();
}

function render() {
  if (isGameActive()) return;
  const dpr = window.devicePixelRatio || 1, vw = window.innerWidth, vh = window.innerHeight, b = getViewBounds(vw, vh);
  ctx.save(); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle = dark ? '#111318' : '#f6f7f9'; ctx.fillRect(0,0,vw,vh);
  ctx.translate(vw/2, vh/2); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
  if (cam.zoom >= 0.3) {
    const sp = 32, sx = Math.floor(b.left / sp) * sp, sy = Math.floor(b.top / sp) * sp, r = 1.3 / cam.zoom;
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)'; ctx.beginPath();
    for (let x = sx; x <= b.right; x += sp) for (let y = sy; y <= b.bottom; y += sp) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
    ctx.fill();
  }
  drawSceneContent(ctx, false, b); drawLastActiveArrow(vw, vh, b); ctx.restore(); updatePingPositions();
}

function setZoom(newZoom, centerScreen = null, snap = false) {
  const target = snap ? snapToZoomStep(newZoom) : Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
  if (centerScreen) { const before = screenToWorld(centerScreen.x, centerScreen.y); cam.zoom = target; const after = screenToWorld(centerScreen.x, centerScreen.y); cam.x += before.x - after.x; cam.y += before.y - after.y; }
  else cam.zoom = target;
  const pct = Math.round(cam.zoom * 100); showToast(cam.zoom <= MIN_ZOOM ? `${pct}% (Min)` : (cam.zoom >= MAX_ZOOM ? `${pct}% (Max)` : `${pct}%`), 1100); scheduleRender();
}

function makeBtn(label, title, onClick, active = false, small = false) { const b = document.createElement('button'); b.className = 'btn' + (active ? ' active' : '') + (small ? ' small' : ''); b.textContent = label; b.title = title; b.onclick = onClick; return b; }
function makeDivider() { const d = document.createElement('div'); d.className = 'divider'; return d; }
function makeBadge(val) { const d = document.createElement('div'); d.className = 'badge'; d.textContent = val; return d; }
function appendSwatches(frag, currentColor, onSelect) { for (const col of COLORS) { const sw = document.createElement('div'); sw.className = 'swatch' + (currentColor === col ? ' active' : ''); sw.style.background = col; sw.onclick = () => onSelect(col); frag.appendChild(sw); } }
function bumpItemRev(it) { it.rev = (it.rev || 1) + 1; }

function updateRightRail() {
  const frag = document.createDocumentFragment(), sel = items.find(i => i.id === selectedId);
  if (sel && tool === 'pan') {
    if (!sel.anchored && !roomLocked) frag.appendChild(makeBtn(cropMode ? '✓' : '⬚', 'Resize', () => { cropMode = !cropMode; updateRightRail(); scheduleRender(); }, cropMode));
    if (!roomLocked) frag.appendChild(makeBtn('📌', 'Anchor', () => { pushHistory(); sel.anchored = !sel.anchored; if (sel.anchored) cropMode = false; bumpItemRev(sel); window.syncItem?.(sel); updateRightRail(); scheduleRender(); }, !!sel.anchored));
    if (sel.type === 'text' && !roomLocked) {
      frag.appendChild(makeBtn('✎', 'Edit', () => startEditingText(sel))); frag.appendChild(makeDivider());
      frag.appendChild(makeBtn('A+', 'Larger', () => { pushHistory(); sel.fontSize = Math.min(96, sel.fontSize + 2); fontSize = sel.fontSize; autoFitTextHeight(sel); bumpItemRev(sel); window.syncItem?.(sel); scheduleRender(); }, false, true));
      frag.appendChild(makeBadge(sel.fontSize));
      frag.appendChild(makeBtn('A-', 'Smaller', () => { pushHistory(); sel.fontSize = Math.max(9, sel.fontSize - 2); fontSize = sel.fontSize; autoFitTextHeight(sel); bumpItemRev(sel); window.syncItem?.(sel); scheduleRender(); }, false, true));
      frag.appendChild(makeDivider()); appendSwatches(frag, sel.color, col => { pushHistory(); sel.color = col; bumpItemRev(sel); window.syncItem?.(sel); scheduleRender(); updateRightRail(); });
    }
    if (!roomLocked) { frag.appendChild(makeDivider()); const delBtn = makeBtn('🗑', 'Delete', () => { pushHistory(); items = items.filter(i => i.id !== sel.id); window.deleteItemRemote?.(sel.id); selectedId = null; cropMode = false; updateRightRail(); scheduleRender(); }); delBtn.classList.add('danger'); frag.appendChild(delBtn); }
  } else if (tool === 'pen') {
    appendSwatches(frag, penColor, col => { penColor = col; updateRightRail(); }); frag.appendChild(makeDivider());
    frag.appendChild(makeBtn('+', 'Thicker', () => { penSize = Math.min(24, penSize + 1); updateRightRail(); }, false, true)); frag.appendChild(makeBadge(penSize)); frag.appendChild(makeBtn('−', 'Thinner', () => { penSize = Math.max(1, penSize - 1); updateRightRail(); }, false, true)); frag.appendChild(makeDivider());
    for (const [label, mode] of [['Free', 'free'], ['Line', 'line'], ['Dash', 'dash'], ['Dots', 'dots']]) frag.appendChild(makeBtn(label, label, () => { lineMode = mode; updateRightRail(); }, lineMode === mode, true));
  } else if (tool === 'laser') {
    frag.appendChild(makeBadge('LASER')); frag.appendChild(makeBtn('+', 'Wider', () => { penSize = Math.min(18, penSize + 2); updateRightRail(); }, false, true)); frag.appendChild(makeBadge(penSize)); frag.appendChild(makeBtn('−', 'Narrower', () => { penSize = Math.max(2, penSize - 2); updateRightRail(); }, false, true));
  } else if (tool === 'eraser') {
    frag.appendChild(makeBtn('Stroke', 'Stroke', () => { eraserMode = 'stroke'; updateRightRail(); }, eraserMode === 'stroke', true)); frag.appendChild(makeBtn('Area', 'Area', () => { eraserMode = 'area'; updateRightRail(); }, eraserMode === 'area', true)); frag.appendChild(makeDivider());
    frag.appendChild(makeBtn('+', 'Larger', () => { eraserSize = Math.min(80, eraserSize + 6); updateRightRail(); }, false, true)); frag.appendChild(makeBadge(eraserSize)); frag.appendChild(makeBtn('−', 'Smaller', () => { eraserSize = Math.max(6, eraserSize - 6); updateRightRail(); }, false, true));
  } else for (const z of ZOOM_STEPS) frag.appendChild(makeBtn(`${Math.round(z * 100)}%`, 'Zoom', () => { setZoom(z, null, true); saveToLocal(); updateRightRail(); }, Math.abs(cam.zoom - z) < 0.05, true));
  rightRail.replaceChildren(frag);
}

function autoFitTextHeight(it) { it.h = Math.max(40, wrapText(ctx, it.text, it.w, it.fontSize).length * it.fontSize * 1.35 + 14); }
function startEditingText(it) { if (roomLocked) return; editingId = it.id; const p = worldToScreen(it.x, it.y); textEditor.style.display = 'block'; textEditor.style.left = p.x+'px'; textEditor.style.top = p.y+'px'; textEditor.style.width = Math.max(80, it.w*cam.zoom)+'px'; textEditor.style.minHeight = Math.max(40, it.h*cam.zoom)+'px'; textEditor.style.fontSize = (it.fontSize*cam.zoom)+'px'; textEditor.style.color = displayInkColor(it.color); textEditor.value = it.text || ''; textEditor.focus(); scheduleRender(); }
function commitTextEdit() { if (!editingId) return; const it = items.find(i => i.id === editingId); if (it) { if (!textEditor.value.trim()) { items = items.filter(i => i.id !== editingId); window.deleteItemRemote?.(editingId); selectedId = null; cropMode = false; } else { pushHistory(); it.text = textEditor.value; autoFitTextHeight(it); bumpItemRev(it); markActive(it.x + it.w / 2, it.y + it.h / 2); window.syncItem?.(it); } } editingId = null; textEditor.style.display = 'none'; updateRightRail(); scheduleRender(); }
textEditor.addEventListener('blur', commitTextEdit);

function eraseAt(wx, wy) {
  if (roomLocked) return; const r = eraserSize / cam.zoom;
  if (eraserMode === 'stroke') { const removed = strokes.filter(s => s.points.some(pt => Math.hypot(pt.x - wx, pt.y - wy) <= r)); if (removed.length) { const ids = new Set(removed.map(s => s.id)); strokes = strokes.filter(s => !ids.has(s.id)); for (const s of removed) window.deleteStrokeRemote?.(s.id); markActive(wx, wy); scheduleRender(); } return; }
  let changed = false; const nextStrokes = [], removedIds = [], createdStrokes = [];
  for (const s of strokes) {
    let current = [], hit = false;
    for (const pt of s.points) { if (Math.hypot(pt.x - wx, pt.y - wy) <= r) { changed = true; hit = true; if (current.length > 1) { const seg = { id: uid('s'), points: current, color: s.color, size: s.size, mode: s.mode }; nextStrokes.push(seg); createdStrokes.push(seg); } current = []; } else current.push(pt); }
    if (hit) { if (s.id) removedIds.push(s.id); if (current.length > 1) { const seg = { id: uid('s'), points: current, color: s.color, size: s.size, mode: s.mode }; nextStrokes.push(seg); createdStrokes.push(seg); } else if (current.length === 1 && s.points.length === 1) { nextStrokes.push(s); createdStrokes.push(s); } } else nextStrokes.push(s);
  }
  if (changed) { strokes = nextStrokes; for (const id of removedIds) window.deleteStrokeRemote?.(id); for (const seg of createdStrokes) window.syncStroke?.(seg); markActive(wx, wy); scheduleRender(); }
}

canvas.addEventListener('pointerdown', e => {
  if (window.farmActive) { window.farmPointerDown?.(e); return; }
  if (window.slitherActive) { window.slitherPointerDown?.(e); return; }
  insertSubmenu.classList.remove('open'); closeEmojiWheel(); clearHoldTimer(); clearEmojiHoldTimer(); if (editingId) commitTextEdit();
  if (arrowHitBox && Math.hypot(e.clientX - arrowHitBox.x, e.clientY - arrowHitBox.y) <= arrowHitBox.r && lastActivePos) { cam.x = lastActivePos.x; cam.y = lastActivePos.y; saveToLocal(); scheduleRender(); return; }
  canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { document.body.classList.remove('ui-hidden'); if (drawingStroke) window.clearDraftStroke?.(); if (activeLaser) window.clearLaserRemote?.(); drawingStroke = null; activeLaser = null; draggingItem = null; isPinching = true; const pts = [...pointers.values()]; lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y); lastPanCenter = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }; return; }
  const w = screenToWorld(e.clientX, e.clientY);
  if (selectedId && cropMode && tool === 'pan' && !roomLocked) { const sel = items.find(i => i.id === selectedId); if (sel && !sel.anchored) { const handle = hitHandle(e.clientX, e.clientY, sel); if (handle) { pushHistory(); draggingItem = { id: sel.id, mode: 'handle', handle, startX: w.x, startY: w.y, orig: { x: sel.x, y: sel.y, w: sel.w, h: sel.h, fontSize: sel.fontSize } }; return; } } }
  if (tool === 'pan') {
    const hit = hitItem(w.x, w.y);
    if (!hit) { selectedId = null; cropMode = false; updateRightRail(); scheduleRender(); lastPanCenter = { x: e.clientX, y: e.clientY }; emojiHoldStart = { x: e.clientX, y: e.clientY, wx: w.x, wy: w.y, pointerId: e.pointerId }; emojiHoldTimer = setTimeout(() => { if (!emojiHoldStart || emojiHoldStart.pointerId !== e.pointerId) return; openEmojiWheel(emojiHoldStart.x, emojiHoldStart.y, emojiHoldStart.wx, emojiHoldStart.wy); lastPanCenter = null; clearEmojiHoldTimer(); }, HOLD_MS); return; }
    if (hit.anchored || roomLocked) { if (selectedId !== hit.id) { selectedId = null; cropMode = false; updateRightRail(); scheduleRender(); } lastPanCenter = { x: e.clientX, y: e.clientY }; if (!roomLocked) { holdStart = { x: e.clientX, y: e.clientY, id: hit.id, pointerId: e.pointerId }; holdTimer = setTimeout(() => { if (!holdStart || holdStart.pointerId !== e.pointerId) return; selectedId = holdStart.id; cropMode = false; lastPanCenter = null; holdTimer = null; holdStart = null; rightRail.classList.remove('minimized'); updateRightRail(); scheduleRender(); }, HOLD_MS); } return; }
    const now = Date.now(); if (hit.type === 'text' && lastTap.id === hit.id && now - lastTap.time < 320) { selectedId = hit.id; rightRail.classList.remove('minimized'); updateRightRail(); startEditingText(hit); lastTap = { time: 0, id: null }; return; }
    lastTap = { time: now, id: hit.id }; selectedId = hit.id; pushHistory(); draggingItem = { id: hit.id, mode: 'move', startX: w.x, startY: w.y, orig: { x: hit.x, y: hit.y, w: hit.w, h: hit.h, fontSize: hit.fontSize } }; rightRail.classList.remove('minimized'); updateRightRail(); scheduleRender(); return;
  }
  selectedId = null; cropMode = false; updateRightRail();
  if (tool === 'laser') { document.body.classList.add('ui-hidden'); activeLaser = { id: uid('l'), points: [{ x: w.x, y: w.y }], size: penSize / cam.zoom, born: performance.now(), _lastSync: 0 }; window.syncLaserRemote?.(activeLaser); ensureTransientLoop(); return; }
  if (roomLocked) { showToast('Room is locked (view-only)', 1200); return; }
  if (tool === 'pen' || tool === 'eraser') document.body.classList.add('ui-hidden');
  pushHistory();
  if (tool === 'pen') { drawingStroke = { id: uid('s'), points: [{ x: w.x, y: w.y, t: performance.now(), wScale: 1 }], color: penColor, size: penSize / cam.zoom, mode: lineMode }; strokes.push(drawingStroke); markActive(w.x, w.y); window.syncDraftStroke?.(drawingStroke); scheduleRender(); }
  else if (tool === 'eraser') eraseAt(w.x, w.y);
});

canvas.addEventListener('pointermove', e => {
  if (window.farmActive) { window.farmPointerMove?.(e); return; }
  if (window.slitherActive) { window.slitherPointerMove?.(e); return; }
  if (!pointers.has(e.pointerId)) return; pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (holdStart && holdStart.pointerId === e.pointerId && Math.hypot(e.clientX - holdStart.x, e.clientY - holdStart.y) > 10) clearHoldTimer();
  if (emojiHoldStart && emojiHoldStart.pointerId === e.pointerId && Math.hypot(e.clientX - emojiHoldStart.x, e.clientY - emojiHoldStart.y) > 10) clearEmojiHoldTimer();
  if (pointers.size === 2) { clearHoldTimer(); clearEmojiHoldTimer(); const pts = [...pointers.values()], dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), center = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 }; if (lastPanCenter) { cam.x -= (center.x - lastPanCenter.x) / cam.zoom; cam.y -= (center.y - lastPanCenter.y) / cam.zoom; } if (lastPinchDist > 0) setZoom(cam.zoom * (dist / lastPinchDist), center, false); lastPinchDist = dist; lastPanCenter = center; return; }
  const w = screenToWorld(e.clientX, e.clientY);
  if (activeLaser) { const now = performance.now(); activeLaser.points.push({ x: w.x, y: w.y }); if (activeLaser.points.length > LASER_MAX_PTS) activeLaser.points.shift(); activeLaser.born = now; if (!activeLaser._lastSync || now - activeLaser._lastSync > 60) { activeLaser._lastSync = now; window.syncLaserRemote?.(activeLaser); } ensureTransientLoop(); return; }
  if (draggingItem && !roomLocked) { const it = items.find(i => i.id === draggingItem.id); if (!it || it.anchored) return; const dx = w.x - draggingItem.startX, dy = w.y - draggingItem.startY, o = draggingItem.orig; if (draggingItem.mode === 'move') { it.x = o.x + dx; it.y = o.y + dy; } else { const h = draggingItem.handle; let nx = o.x, ny = o.y, nw = o.w, nh = o.h; const minSize = 36; if (h.includes('e')) nw = Math.max(minSize, o.w + dx); if (h.includes('s')) nh = Math.max(minSize, o.h + dy); if (h.includes('w') && o.w - dx >= minSize) { nx = o.x + dx; nw = o.w - dx; } if (h.includes('n') && o.h - dy >= minSize) { ny = o.y + dy; nh = o.h - dy; } it.x = nx; it.y = ny; it.w = nw; it.h = nh; if (it.type === 'text') { it.fontSize = o.fontSize || 20; fitTextToBox(it, Math.sqrt((nw * nh) / Math.max(1, o.w * o.h))); updateRightRail(); } } markActive(it.x + it.w / 2, it.y + it.h / 2); scheduleRender(); return; }
  if (tool === 'pan' && lastPanCenter) { cam.x -= (e.clientX - lastPanCenter.x) / cam.zoom; cam.y -= (e.clientY - lastPanCenter.y) / cam.zoom; lastPanCenter = { x: e.clientX, y: e.clientY }; scheduleRender(); }
  else if (tool === 'pen' && drawingStroke && !roomLocked) { const now = performance.now(), prev = drawingStroke.points[drawingStroke.points.length - 1], speed = Math.hypot(w.x - prev.x, w.y - prev.y) / Math.max(1, now - (prev.t || now)); const wScale = (prev.wScale || 1) * 0.65 + Math.max(0.72, Math.min(1.35, 1.28 - Math.min(0.56, speed * 0.45))) * 0.35; if (drawingStroke.mode === 'line') { if (drawingStroke.points.length === 1) drawingStroke.points.push({ x: w.x, y: w.y, t: now, wScale: 1 }); else drawingStroke.points[1] = { x: w.x, y: w.y, t: now, wScale: 1 }; } else drawingStroke.points.push({ x: w.x, y: w.y, t: now, wScale }); markActive(w.x, w.y); if (!drawingStroke._lastDraft || now - drawingStroke._lastDraft > 75) { drawingStroke._lastDraft = now; window.syncDraftStroke?.(drawingStroke); } scheduleRender(); }
  else if (tool === 'eraser' && !roomLocked) eraseAt(w.x, w.y);
});

function endPointer(e) {
  if (window.farmActive) { window.farmPointerUp?.(e); return; }
  if (window.slitherActive) { window.slitherPointerUp?.(e); return; }
  if (holdStart && holdStart.pointerId === e.pointerId) clearHoldTimer();
  if (emojiHoldStart && emojiHoldStart.pointerId === e.pointerId) clearEmojiHoldTimer();
  pointers.delete(e.pointerId);
  if (pointers.size < 2) { if (isPinching) { isPinching = false; setZoom(cam.zoom, null, true); saveToLocal(); updateRightRail(); } lastPinchDist = 0; }
  if (pointers.size === 0) { document.body.classList.remove('ui-hidden'); lastPanCenter = null; if (activeLaser) { activeLaser.born = performance.now(); laserTrails.push(activeLaser); window.syncLaserRemote?.(activeLaser); setTimeout(() => window.clearLaserRemote?.(), LASER_LIFE_MS); activeLaser = null; ensureTransientLoop(); } if (drawingStroke) { window.syncStroke?.(drawingStroke); window.clearDraftStroke?.(); if (vanishInk) scheduleVanishStroke(drawingStroke.id); saveToLocal(); } else if (draggingItem) { const moved = items.find(i => i.id === draggingItem.id); if (moved) { bumpItemRev(moved); window.syncItem?.(moved); } saveToLocal(); } drawingStroke = null; draggingItem = null; }
}
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);

function setTool(t) { clearHoldTimer(); clearEmojiHoldTimer(); closeEmojiWheel(); tool = t; document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === t)); if (t !== 'pan') { selectedId = null; cropMode = false; } rightRail.classList.remove('minimized'); updateRightRail(); scheduleRender(); }
document.querySelectorAll('[data-tool]').forEach(btn => { btn.onclick = () => { insertSubmenu.classList.remove('open'); const t = btn.dataset.tool; if (t === tool && !leftRail.classList.contains('minimized')) { rightRail.classList.toggle('minimized'); return; } setTool(t); }; });
document.getElementById('btnInsert').onclick = e => { if (roomLocked) { showToast('Room is locked', 1100); return; } e.stopPropagation(); insertSubmenu.classList.toggle('open'); };
document.getElementById('optInsertText').onclick = () => { insertSubmenu.classList.remove('open'); const it = { id: uid('t'), type: 'text', x: cam.x - 110, y: cam.y - 30, w: 220, h: 56, anchored: false, rev: 1, text: '', color: dark ? WHITE_INK : BLACK_INK, fontSize }; items.push(it); selectedId = it.id; markActive(cam.x, cam.y); setTool('pan'); startEditingText(it); };
document.getElementById('optInsertImage').onclick = () => { insertSubmenu.classList.remove('open'); imageInput.value = ''; imageInput.click(); };

function compressDataUrl(img, maxDim, quality) { let cw = img.width, ch = img.height; if (cw > ch && cw > maxDim) { ch = Math.round((ch / cw) * maxDim); cw = maxDim; } else if (ch > maxDim) { cw = Math.round((cw / ch) * maxDim); ch = maxDim; } const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = ch; tmp.getContext('2d').drawImage(img, 0, 0, cw, ch); return tmp.toDataURL('image/jpeg', quality); }
imageInput.addEventListener('change', e => { const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = ev => { const img = new Image(); img.onload = () => { const localSrc = compressDataUrl(img, MAX_LOCAL_IMAGE_DIM, 0.85); let syncSrc = compressDataUrl(img, roomActive ? 640 : 1200, roomActive ? 0.6 : 0.75); if (syncSrc.length > MAX_SYNC_IMAGE_CHARS) { syncSrc = compressDataUrl(img, 540, 0.55); if (roomActive) showToast('Image compressed for live sync', 1400); } const cachedImg = getCachedImage(localSrc), maxDim = 260; let w = img.width, h = img.height; if (w > h && w > maxDim) { h = (h / w) * maxDim; w = maxDim; } else if (h > maxDim) { w = (w / h) * maxDim; h = maxDim; } pushHistory(); const it = { id: uid('i'), type: 'image', x: cam.x - w / 2, y: cam.y - h / 2, w, h, anchored: false, rev: 1, src: localSrc, syncSrc, imgEl: cachedImg }; items.push(it); selectedId = it.id; cropMode = true; markActive(cam.x, cam.y); setTool('pan'); window.syncItem?.(it); saveToLocal(); scheduleRender(); }; img.src = ev.target.result; }; reader.readAsDataURL(file); });

btnUndo.onclick = () => { if (roomLocked) { showToast('Room is locked', 1200); return; } if (roomActive) { showToast('Undo disabled in live room', 1400); return; } if (!undoStack.length) return; redoStack.push(serializeState()); restoreState(undoStack.pop()); saveToLocal(); };
btnRedo.onclick = () => { if (roomLocked) { showToast('Room is locked', 1200); return; } if (roomActive) { showToast('Redo disabled in live room', 1400); return; } if (!redoStack.length) return; undoStack.push(serializeState()); restoreState(redoStack.pop()); saveToLocal(); };
document.getElementById('btnTheme').onclick = () => { dark = !dark; document.body.classList.toggle('dark', dark); localStorage.setItem('canvas_dark', dark ? '1' : '0'); interconvertBWInScene(); saveToLocal(); updateRightRail(); scheduleRender(); };
document.getElementById('btnToggleUI').onclick = () => { const isMin = leftRail.classList.toggle('minimized'); rightRail.classList.toggle('minimized', isMin); insertSubmenu.classList.remove('open'); closeEmojiWheel(); };
btnFullscreen.onclick = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.().catch(() => {}); };
document.addEventListener('fullscreenchange', () => { btnFullscreen.classList.toggle('active', !!document.fullscreenElement); });
btnFollowToggle.onclick = () => { followMode = !followMode; btnFollowToggle.textContent = `Follow: ${followMode ? 'On' : 'Off'}`; btnFollowToggle.classList.toggle('active-toggle', followMode); showToast(followMode ? 'Follow mode enabled' : 'Follow mode off', 1200); };
btnVanishToggle.onclick = () => { vanishInk = !vanishInk; btnVanishToggle.textContent = `Vanish Ink: ${vanishInk ? 'On' : 'Off'}`; btnVanishToggle.classList.toggle('active-toggle', vanishInk); if (!vanishInk) clearAllVanishTimers(); showToast(vanishInk ? 'New strokes vanish after 5s' : 'Vanish ink off', 1300); };
btnLockToggle.onclick = () => { roomLocked = !roomLocked; window.setRoomLockUI(roomLocked); window.syncLockRemote?.(roomLocked); showToast(roomLocked ? 'Room locked (view-only)' : 'Room unlocked', 1200); };
document.getElementById('btnCoinFlip').onclick = () => { emitPing(Math.random() < 0.5 ? '🪙H' : '🪙T', cam.x, cam.y); showToast('Flipped', 1100); modalOverlay.classList.remove('open'); };
document.getElementById('btnDiceRoll').onclick = () => { const faces = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣']; const n = Math.floor(Math.random()*6); emitPing(faces[n], cam.x, cam.y); showToast(`Rolled ${n+1}`, 1100); modalOverlay.classList.remove('open'); };
document.getElementById('btnPlaySlither').onclick = () => { modalOverlay.classList.remove('open'); window.startSlither?.(); };
document.getElementById('btnExitSlither').onclick = () => window.stopSlither?.();
document.getElementById('btnPlayFarm').onclick = () => { modalOverlay.classList.remove('open'); window.startFarm?.(); };
document.getElementById('btnExitFarm').onclick = () => window.stopFarm?.();
document.getElementById('btnJumpFriend').onclick = () => { const drafts = Object.values(remoteDrafts), lasers = Object.values(remoteLasers); if (drafts.length && drafts[drafts.length-1].points?.length) { const l = drafts[drafts.length-1].points.at(-1); cam.x = l.x; cam.y = l.y; } else if (lasers.length && lasers[lasers.length-1].points?.length) { const l = lasers[lasers.length-1].points.at(-1); cam.x = l.x; cam.y = l.y; } else if (lastActivePos) { cam.x = lastActivePos.x; cam.y = lastActivePos.y; } scheduleRender(); modalOverlay.classList.remove('open'); };
document.getElementById('btnMenu').onclick = () => modalOverlay.classList.add('open');
document.getElementById('btnCloseModal').onclick = () => modalOverlay.classList.remove('open');
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) modalOverlay.classList.remove('open'); });
document.getElementById('btnSaveLocal').onclick = () => { saveToLocal(); modalOverlay.classList.remove('open'); };
document.getElementById('btnClearCanvas').onclick = () => { if (roomLocked) { showToast('Room is locked', 1200); return; } pushHistory(); clearAllVanishTimers(); strokes = []; remoteDrafts = {}; remoteLasers = {}; items = []; selectedId = null; cropMode = false; lastActivePos = null; resetRoomCapWarnings(); window.clearRoomRemote?.(); saveToLocal(); updateRightRail(); scheduleRender(); modalOverlay.classList.remove('open'); };

function getExportBounds() {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes) { const half = (s.size || 2) / 2 + 2; for (const p of s.points || []) { minX = Math.min(minX, p.x - half); minY = Math.min(minY, p.y - half); maxX = Math.max(maxX, p.x + half); maxY = Math.max(maxY, p.y + half); } }
  for (const it of items) { minX = Math.min(minX, it.x); minY = Math.min(minY, it.y); maxX = Math.max(maxX, it.x + it.w); maxY = Math.max(maxY, it.h + it.y); }
  if (!isFinite(minX)) return { x: cam.x - 400, y: cam.y - 300, w: 800, h: 600 };
  const pad = 24; return { x: minX - pad, y: minY - pad, w: Math.max(100, maxX - minX + pad * 2), h: Math.max(100, maxY - minY + pad * 2) };
}
document.getElementById('btnExportPNG').onclick = () => {
  if (editingId) commitTextEdit();
  const b = getExportBounds(), maxSide = Math.max(b.w, b.h, 1), scale = Math.min(4 * Math.max(1, cam.zoom), 8192 / maxSide);
  const off = document.createElement('canvas'); off.width = Math.max(1, Math.round(b.w * scale)); off.height = Math.max(1, Math.round(b.h * scale));
  const octx = off.getContext('2d'); octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = 'high'; octx.setTransform(scale,0,0,scale,0,0);
  octx.fillStyle = dark ? '#111318' : '#f6f7f9'; octx.fillRect(0,0,b.w,b.h); octx.translate(-b.x, -b.y); drawSceneContent(octx, true, null);
  off.toBlob(blob => { if (!blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `canvas-${Date.now()}.webp`; a.click(); }, 'image/webp', 0.88);
  modalOverlay.classList.remove('open');
};

window.canvasState = {
  get CLIENT_ID() { return CLIENT_ID; },
  get myId() { return CLIENT_ID; },
  get roomActive() { return roomActive; },
  get followMode() { return followMode; },
  get cam() { return cam; },
  get strokes() { return strokes; }, set strokes(v) { strokes = v; },
  get remoteDrafts() { return remoteDrafts; }, set remoteDrafts(v) { remoteDrafts = v; },
  get remoteLasers() { return remoteLasers; }, set remoteLasers(v) { remoteLasers = v; },
  get items() { return items; }, set items(v) { items = v; },
  get selectedId() { return selectedId; }, set selectedId(v) { selectedId = v; },
  get cropMode() { return cropMode; }, set cropMode(v) { cropMode = v; },
  get editingId() { return editingId; },
  get dark() { return dark; },
  get textEditor() { return textEditor; },
  uid, showToast, getCachedImage, markActive, checkRoomCaps, updateRightRail, scheduleRender, ensureTransientLoop, spawnPingDOM, pings,
  setRemoteSnakes(v) { window.slitherRemoteSnakes = v || {}; },
  setSlitherPellets(v) { window.slitherPellets = v || {}; },
  setSlitherPowerups(v) { window.slitherPowerups = v || {}; },
  setRemoteFarmPlayers(v) {
    const clean = {};
    for (const [cid, p] of Object.entries(v || {})) {
      if (cid && cid !== CLIENT_ID && p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
        clean[cid] = p;
      }
    }
    window.farmRemotePlayers = clean;
  },
  setFarmTiles(v) { window.farmTiles = v || {}; },
  setFarmGold(v) { window.setFarmGoldRemote?.(v); }
};

loadFromLocal(); updateHistoryButtons(); updateRightRail(); resizeCanvas();
