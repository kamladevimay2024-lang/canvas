import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, set, remove, update, onChildAdded, onChildChanged, onValue, onDisconnect } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBibygEc5Bq5FT811qroQdxMYVTV2kdc0E",
  authDomain: "studynotesapp-cd6e4.firebaseapp.com",
  databaseURL: "https://studynotesapp-cd6e4-default-rtdb.firebaseio.com",
  projectId: "studynotesapp-cd6e4",
  storageBucket: "studynotesapp-cd6e4.firebasestorage.app",
  messagingSenderId: "134563347931",
  appId: "1:134563347931:web:d6f1346ab7a17c11e83bfe",
  measurementId: "G-BXZT13G9ZY"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const statusEl = document.getElementById('syncStatus');
const roomInput = document.getElementById('roomInput');
const modalOverlay = document.getElementById('modalOverlay');
const cs = window.canvasState;

let currentRoom = '', joinToken = 0, unsubs = [];
let activeDisconnect = null, slitherDisconnect = null, farmDisconnect = null;

function detachListeners() { for (const off of unsubs) off(); unsubs = []; for (const d of [activeDisconnect, slitherDisconnect, farmDisconnect]) d?.cancel().catch(() => {}); }
function leaveRoom() { window.stopSlither?.(); window.stopFarm?.(); detachListeners(); currentRoom = ''; cs.setRemoteSnakes({}); cs.setSlitherPellets({}); cs.setSlitherPowerups({}); cs.setRemoteFarmPlayers({}); window.onSentGiftsUpdate?.({}); window.setRoomModeUI?.(false); statusEl.textContent = 'Offline (Local only)'; }

async function joinRoom(rawRoom) {
  const roomId = (rawRoom || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (roomId.length < 3) { statusEl.textContent = 'Enter a room code (3+ chars)'; return; }
  const token = ++joinToken; detachListeners(); currentRoom = roomId; roomInput.value = roomId;
  window.setRoomModeUI?.(true); statusEl.textContent = `Live: canvas_rooms/${roomId}`;

  activeDisconnect = onDisconnect(ref(db, `canvas_rooms/${roomId}/drafts/${cs.CLIENT_ID}`)); activeDisconnect.remove().catch(() => {});
  slitherDisconnect = onDisconnect(ref(db, `canvas_rooms/${roomId}/slither/players/${cs.CLIENT_ID}`)); slitherDisconnect.remove().catch(() => {});
  farmDisconnect = onDisconnect(ref(db, `canvas_rooms/${roomId}/farm/players/${cs.CLIENT_ID}`)); farmDisconnect.remove().catch(() => {});

  unsubs.push(
    onValue(ref(db, `canvas_rooms/${roomId}/farm/gold`), snap => { if (token === joinToken && Number.isFinite(snap.val())) cs.setFarmGold(snap.val()); }),
    onValue(ref(db, `canvas_rooms/${roomId}/farm/tiles`), snap => { if (token === joinToken) cs.setFarmTiles(snap.val() || {}); }),
    onValue(ref(db, `canvas_rooms/${roomId}/farm/players`), snap => {
      if (token !== joinToken) return; const val = snap.val() || {}, next = {}, now = performance.now(), prevMap = window.farmRemotePlayers || {};
      for (const [cid, p] of Object.entries(val)) {
        if (cid !== cs.CLIENT_ID && p && Number.isFinite(p.x)) {
          const prev = prevMap[cid];
          next[cid] = { x: prev ? prev.x : p.x, y: prev ? prev.y : p.y, tx: p.x, ty: p.y, angle: p.angle || 0, paletteIdx: p.paletteIdx || 0, tool: p.tool || 'hoe', wearingDress: !!p.wearingDress, walkPhase: prev?.walkPhase || 0, moving: false, lastSeen: now };
        }
      }
      cs.setRemoteFarmPlayers(next);
    }),
    onChildAdded(ref(db, `canvas_rooms/${roomId}/farm/gifts/${cs.CLIENT_ID}`), snap => { if (token !== joinToken) return; const g = snap.val(); if (!g?.giftId) return; window.onIncomingGift?.(snap.key, g.giftId, g.status || 'sent'); }),
    onChildChanged(ref(db, `canvas_rooms/${roomId}/farm/gifts/${cs.CLIENT_ID}`), snap => { if (token !== joinToken) return; const g = snap.val(); if (!g?.giftId) return; window.onIncomingGift?.(snap.key, g.giftId, g.status || 'sent'); }),
    onValue(ref(db, `canvas_rooms/${roomId}/farm/sentGifts/${cs.CLIENT_ID}`), snap => { if (token === joinToken) window.onSentGiftsUpdate?.(snap.val() || {}); }),
    onValue(ref(db, `canvas_rooms/${roomId}/slither/players`), snap => {
      if (token !== joinToken) return; const val = snap.val() || {}, next = {}, prevMap = window.slitherRemoteSnakes || {};
      for (const [cid, p] of Object.entries(val)) {
        if (cid === cs.CLIENT_ID || !p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
        const prev = prevMap[cid];
        const incomingTrail = Array.isArray(p.trail) && p.trail.length ? p.trail : [{ x: p.x, y: p.y }];
        const trail = prev?.trail?.length ? prev.trail.slice() : incomingTrail.slice();
        if (!prev?.trail?.length) trail[0] = { x: p.x, y: p.y };
        const score = p.score || 0, targetLen = window.desiredSegmentCount(score);
        next[cid] = { color: p.color || '#ef4444', angle: prev?.angle ?? (p.angle || 0), targetAngle: p.angle || 0, tx: p.x, ty: p.y, boosting: !!p.boosting, score, shield: !!p.shield, trail, segs: window.resampleFromTrail(trail, 7, targetLen) };
      }
      cs.setRemoteSnakes(next);
    }),
    onValue(ref(db, `canvas_rooms/${roomId}/slither/pellets`), snap => { if (token === joinToken) cs.setSlitherPellets(snap.val() || {}); }),
    onValue(ref(db, `canvas_rooms/${roomId}/slither/powerups`), snap => { if (token === joinToken) cs.setSlitherPowerups(snap.val() || {}); }),
    onChildAdded(ref(db, `canvas_rooms/${roomId}/strokes`), snap => { if (token !== joinToken) return; const s = snap.val(); if (!s?.points?.length || cs.strokes.some(x => x.id === snap.key)) return; s.id = snap.key; cs.strokes.push(s); cs.scheduleRender(); }),
    onChildRemoved(ref(db, `canvas_rooms/${roomId}/strokes`), snap => { if (token === joinToken) { cs.strokes = cs.strokes.filter(x => x.id !== snap.key); cs.scheduleRender(); } })
  );
}

window.syncFarmPlayer = (p, currentTool) => { if (!currentRoom || !p) return; set(ref(db, `canvas_rooms/${currentRoom}/farm/players/${cs.CLIENT_ID}`), { x: Math.round(p.x), y: Math.round(p.y), angle: Number((p.angle || 0).toFixed(2)), paletteIdx: p.paletteIdx || 0, tool: currentTool, wearingDress: !!window.farmWearingDress }).catch(() => {}); };
window.removeFarmPlayer = () => { if (currentRoom) remove(ref(db, `canvas_rooms/${currentRoom}/farm/players/${cs.CLIENT_ID}`)).catch(() => {}); };
window.syncFarmTile = (key, tile) => { if (currentRoom && key) set(ref(db, `canvas_rooms/${currentRoom}/farm/tiles/${key}`), tile).catch(() => {}); };
window.syncFarmGold = g => { if (currentRoom && Number.isFinite(g)) set(ref(db, `canvas_rooms/${currentRoom}/farm/gold`), g).catch(() => {}); };
window.sendGiftToPlayer = (targetId, giftId) => { if (!currentRoom || !targetId) return; const gKey = cs.uid('g'), now = Date.now(); set(ref(db, `canvas_rooms/${currentRoom}/farm/gifts/${targetId}/${gKey}`), { giftId, from: cs.CLIENT_ID, status: 'sent', at: now }).catch(() => {}); set(ref(db, `canvas_rooms/${currentRoom}/farm/sentGifts/${cs.CLIENT_ID}/${gKey}`), { giftId, to: targetId, status: 'sent', at: now }).catch(() => {}); };
window.updateGiftReceiptStatus = (giftKey, status) => { if (!currentRoom || !giftKey) return; update(ref(db, `canvas_rooms/${currentRoom}/farm/gifts/${cs.CLIENT_ID}/${giftKey}`), { status }).catch(() => {}); onValue(ref(db, `canvas_rooms/${currentRoom}/farm/sentGifts`), snap => { const all = snap.val() || {}; for (const [senderId, map] of Object.entries(all)) if (map && map[giftKey]) update(ref(db, `canvas_rooms/${currentRoom}/farm/sentGifts/${senderId}/${giftKey}`), { status }).catch(() => {}); }, { onlyOnce: true }); };

window.syncSlitherPlayer = snake => { if (!currentRoom || !snake?.trail?.length) return; const head = snake.trail[0]; set(ref(db, `canvas_rooms/${currentRoom}/slither/players/${cs.CLIENT_ID}`), { x: Math.round(head.x), y: Math.round(head.y), angle: Number(snake.angle.toFixed(2)), boosting: !!snake.boosting, color: snake.color, score: snake.score, shield: !!snake.shield, trail: snake.trail.slice(0, window.desiredSegmentCount(snake.score) * 2 + 12).map(pt => ({ x: Math.round(pt.x), y: Math.round(pt.y) })) }).catch(() => {}); };
window.removeSlitherPlayer = () => { if (currentRoom) remove(ref(db, `canvas_rooms/${currentRoom}/slither/players/${cs.CLIENT_ID}`)).catch(() => {}); };
window.syncSlitherPellet = p => { if (currentRoom && p) set(ref(db, `canvas_rooms/${currentRoom}/slither/pellets/${p.id}`), p).catch(() => {}); };
window.removeSlitherPellet = pid => { if (currentRoom && pid) remove(ref(db, `canvas_rooms/${currentRoom}/slither/pellets/${pid}`)).catch(() => {}); };
window.syncSlitherPowerup = pu => { if (currentRoom && pu) set(ref(db, `canvas_rooms/${currentRoom}/slither/powerups/${pu.id}`), pu).catch(() => {}); };
window.removeSlitherPowerup = uidKey => { if (currentRoom && uidKey) remove(ref(db, `canvas_rooms/${currentRoom}/slither/powerups/${uidKey}`)).catch(() => {}); };

window.syncLockRemote = locked => { if (currentRoom) set(ref(db, `canvas_rooms/${currentRoom}/locked`), !!locked).catch(() => {}); };
window.syncDraftStroke = s => { if (currentRoom && s?.points?.length) set(ref(db, `canvas_rooms/${currentRoom}/drafts/${cs.CLIENT_ID}`), s).catch(() => {}); };
window.clearDraftStroke = () => { if (currentRoom) remove(ref(db, `canvas_rooms/${currentRoom}/drafts/${cs.CLIENT_ID}`)).catch(() => {}); };
window.syncStroke = s => { if (currentRoom && s?.points?.length) { s.id = s.id || cs.uid('s'); set(ref(db, `canvas_rooms/${currentRoom}/strokes/${s.id}`), s).catch(() => {}); } };
window.clearRoomRemote = () => { if (currentRoom) remove(ref(db, `canvas_rooms/${currentRoom}`)).catch(() => {}); };

document.getElementById('btnJoinRoom').onclick = () => { joinRoom(roomInput.value); modalOverlay.classList.remove('open'); };
document.getElementById('btnLeaveRoom').onclick = () => { leaveRoom(); modalOverlay.classList.remove('open'); };
document.getElementById('btnCopyInvite').onclick = async () => { const code = (roomInput.value || currentRoom || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, ''); if (code.length < 3) return; if (!currentRoom) await joinRoom(code); const u = new URL(location.href); u.searchParams.set('room', code); try { await navigator.clipboard.writeText(u.toString()); statusEl.textContent = 'Room link copied'; } catch (e) {} };

const initialRoom = new URLSearchParams(location.search).get('room');
if (initialRoom) { roomInput.value = initialRoom; joinRoom(initialRoom); }
