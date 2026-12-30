import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, set, remove, update, onChildAdded, onChildChanged, onChildRemoved, onValue, onDisconnect } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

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

// Generous skew window so device clock differences do not hide a live partner
const MAX_CLOCK_SKEW_MS = 120000;

function detachListeners() {
  for (const off of unsubs) {
    try { off(); } catch (_) {}
  }
  unsubs = [];
  for (const d of [activeDisconnect, slitherDisconnect, farmDisconnect]) {
    d?.cancel().catch(() => {});
  }
  activeDisconnect = null;
  slitherDisconnect = null;
  farmDisconnect = null;
}

function leaveRoom() {
  window.removeFarmPlayer?.();
  window.removeSlitherPlayer?.();
  window.clearDraftStroke?.();
  window.stopSlither?.();
  window.stopFarm?.();
  window.forceClearGhostRigs?.();
  window.resetFarmRemoteRigs?.();
  detachListeners();
  currentRoom = '';
  cs.setRemoteSnakes({});
  cs.setSlitherPellets({});
  cs.setSlitherPowerups({});
  cs.setRemoteFarmPlayers({});
  window.onSentGiftsUpdate?.({});
  window.setRoomModeUI?.(false);
  if (statusEl) statusEl.textContent = 'Offline (Local only)';
}

async function joinRoom(rawRoom) {
  const roomId = (rawRoom || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (roomId.length < 3) {
    if (statusEl) statusEl.textContent = 'Enter a room code (3+ chars)';
    return;
  }
  const token = ++joinToken;
  window.forceClearGhostRigs?.();
  window.resetFarmRemoteRigs?.();
  detachListeners();
  currentRoom = roomId;
  if (roomInput) roomInput.value = roomId;
  window.setRoomModeUI?.(true);
  if (statusEl) statusEl.textContent = `Live: canvas_rooms/${roomId}`;

  const myId = cs.CLIENT_ID || window.myPlayerId;
  activeDisconnect = onDisconnect(ref(db, `canvas_rooms/${roomId}/drafts/${myId}`));
  activeDisconnect.remove().catch(() => {});
  slitherDisconnect = onDisconnect(ref(db, `canvas_rooms/${roomId}/slither/players/${myId}`));
  slitherDisconnect.remove().catch(() => {});
  farmDisconnect = onDisconnect(ref(db, `canvas_rooms/${roomId}/farm/players/${myId}`));
  farmDisconnect.remove().catch(() => {});

  unsubs.push(
    onValue(ref(db, `canvas_rooms/${roomId}/farm/gold`), snap => {
      if (token === joinToken && Number.isFinite(snap.val())) cs.setFarmGold(snap.val());
    }),
    onValue(ref(db, `canvas_rooms/${roomId}/farm/tiles`), snap => {
      if (token === joinToken) cs.setFarmTiles(snap.val() || {});
    }),
    onValue(ref(db, `canvas_rooms/${roomId}/farm/players`), snap => {
      if (token !== joinToken) return;
      const val = snap.val() || {};
      const next = {};
      const nowPerf = performance.now();
      const nowEpoch = Date.now();
      const prevMap = window.farmRemotePlayers || {};

      for (const [cid, p] of Object.entries(val)) {
        if (!cid || cid === myId || !p) continue;
        const px = Number(p.x);
        const py = Number(p.y);
        if (!Number.isFinite(px) || !Number.isFinite(py)) continue;

        const ts = Number(p.updatedAt || p.ts || 0);
        // Only prune if timestamp is explicitly way past skew window
        if (ts > 0 && nowEpoch - ts > MAX_CLOCK_SKEW_MS) {
          remove(ref(db, `canvas_rooms/${roomId}/farm/players/${cid}`)).catch(() => {});
          continue;
        }

        const prev = prevMap[cid];
        const moved = !prev || Math.hypot(px - prev.x, py - prev.y) > 1.5;
        next[cid] = {
          x: px,
          y: py,
          tx: px,
          ty: py,
          angle: Number.isFinite(Number(p.angle)) ? Number(p.angle) : 0,
          paletteIdx: Number.isFinite(Number(p.paletteIdx)) ? Number(p.paletteIdx) : 0,
          tool: p.tool || 'hoe',
          wearingDress: !!p.wearingDress,
          poseType: p.poseType || null,
          swingSeat: p.swingSeat || null,
          updatedAt: ts || nowEpoch,
          walkPhase: moved ? (prev?.walkPhase || 0) + 0.35 : (prev?.walkPhase || 0),
          moving: typeof p.moving === 'boolean' ? p.moving : moved,
          lastSeen: nowPerf
        };
      }

      cs.setRemoteFarmPlayers(next);
      if (statusEl) {
        statusEl.textContent = `Live: ${roomId} (p:${Object.keys(next).length})`;
      }
    }),
    onChildAdded(ref(db, `canvas_rooms/${roomId}/farm/gifts/${myId}`), snap => {
      if (token !== joinToken) return;
      const g = snap.val();
      if (!g?.giftId) return;
      window.onIncomingGift?.(snap.key, g.giftId, g.status || 'sent');
    }),
    onChildChanged(ref(db, `canvas_rooms/${roomId}/farm/gifts/${myId}`), snap => {
      if (token !== joinToken) return;
      const g = snap.val();
      if (!g?.giftId) return;
      window.onIncomingGift?.(snap.key, g.giftId, g.status || 'sent');
    }),
    onValue(ref(db, `canvas_rooms/${roomId}/farm/sentGifts/${myId}`), snap => {
      if (token === joinToken) window.onSentGiftsUpdate?.(snap.val() || {});
    }),
    onValue(ref(db, `canvas_rooms/${roomId}/slither/players`), snap => {
      if (token !== joinToken) return;
      const val = snap.val() || {};
      const next = {};
      const nowEpoch = Date.now();
      const prevMap = window.slitherRemoteSnakes || {};

      for (const [cid, p] of Object.entries(val)) {
        if (cid === myId || !p || !Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y))) continue;
        const ts = Number(p.updatedAt || p.ts || 0);
        if (ts > 0 && nowEpoch - ts > MAX_CLOCK_SKEW_MS) {
          remove(ref(db, `canvas_rooms/${roomId}/slither/players/${cid}`)).catch(() => {});
          continue;
        }
        const prev = prevMap[cid];
        const incomingTrail = Array.isArray(p.trail) && p.trail.length ? p.trail : [{ x: Number(p.x), y: Number(p.y) }];
        const trail = prev?.trail?.length ? prev.trail.slice() : incomingTrail.slice();
        if (!prev?.trail?.length) trail[0] = { x: Number(p.x), y: Number(p.y) };
        const score = p.score || 0;
        const targetLen = window.desiredSegmentCount ? window.desiredSegmentCount(score) : 12;
        next[cid] = {
          color: p.color || '#ef4444',
          angle: prev?.angle ?? (Number(p.angle) || 0),
          targetAngle: Number(p.angle) || 0,
          tx: Number(p.x),
          ty: Number(p.y),
          boosting: !!p.boosting,
          score,
          shield: !!p.shield,
          trail,
          segs: window.resampleFromTrail ? window.resampleFromTrail(trail, 7, targetLen) : trail
        };
      }
      cs.setRemoteSnakes(next);
    }),
    onValue(ref(db, `canvas_rooms/${roomId}/slither/pellets`), snap => {
      if (token === joinToken) cs.setSlitherPellets(snap.val() || {});
    }),
    onValue(ref(db, `canvas_rooms/${roomId}/slither/powerups`), snap => {
      if (token === joinToken) cs.setSlitherPowerups(snap.val() || {});
    }),
    onChildAdded(ref(db, `canvas_rooms/${roomId}/strokes`), snap => {
      if (token !== joinToken) return;
      const s = snap.val();
      if (!s?.points?.length || cs.strokes.some(x => x.id === snap.key)) return;
      s.id = snap.key;
      cs.strokes.push(s);
      cs.scheduleRender();
    }),
    onChildRemoved(ref(db, `canvas_rooms/${roomId}/strokes`), snap => {
      if (token !== joinToken) return;
      cs.strokes = cs.strokes.filter(x => x.id !== snap.key);
      cs.scheduleRender();
    })
  );
}

window.syncFarmPlayer = (p, currentTool) => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (!currentRoom || !p || !myId) return;
  set(ref(db, `canvas_rooms/${currentRoom}/farm/players/${myId}`), {
    x: Math.round(p.x),
    y: Math.round(p.y),
    angle: Number((p.angle || 0).toFixed(2)),
    paletteIdx: p.paletteIdx || 0,
    tool: currentTool,
    wearingDress: !!window.farmWearingDress,
    poseType: p.poseType || null,
    swingSeat: p.swingSeat || null,
    moving: !!p.moving,
    updatedAt: Date.now()
  }).catch(() => {});
};
window.removeFarmPlayer = () => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (currentRoom && myId) remove(ref(db, `canvas_rooms/${currentRoom}/farm/players/${myId}`)).catch(() => {});
};
window.syncFarmTile = (key, tile) => {
  if (currentRoom && key) set(ref(db, `canvas_rooms/${currentRoom}/farm/tiles/${key}`), tile).catch(() => {});
};
window.syncFarmGold = g => {
  if (currentRoom && Number.isFinite(g)) set(ref(db, `canvas_rooms/${currentRoom}/farm/gold`), g).catch(() => {});
};
window.sendGiftToPlayer = (targetId, giftId) => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (!currentRoom || !targetId) return;
  const gKey = cs.uid('g'), now = Date.now();
  set(ref(db, `canvas_rooms/${currentRoom}/farm/gifts/${targetId}/${gKey}`), { giftId, from: myId, status: 'sent', at: now }).catch(() => {});
  set(ref(db, `canvas_rooms/${currentRoom}/farm/sentGifts/${myId}/${gKey}`), { giftId, to: targetId, status: 'sent', at: now }).catch(() => {});
};
window.updateGiftReceiptStatus = (giftKey, status) => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (!currentRoom || !giftKey) return;
  update(ref(db, `canvas_rooms/${currentRoom}/farm/gifts/${myId}/${giftKey}`), { status }).catch(() => {});
  onValue(ref(db, `canvas_rooms/${currentRoom}/farm/sentGifts`), snap => {
    const all = snap.val() || {};
    for (const [senderId, map] of Object.entries(all)) {
      if (map && map[giftKey]) update(ref(db, `canvas_rooms/${currentRoom}/farm/sentGifts/${senderId}/${giftKey}`), { status }).catch(() => {});
    }
  }, { onlyOnce: true });
};

window.syncSlitherPlayer = snake => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (!currentRoom || !snake?.trail?.length || !myId) return;
  const head = snake.trail[0];
  set(ref(db, `canvas_rooms/${currentRoom}/slither/players/${myId}`), {
    x: Math.round(head.x),
    y: Math.round(head.y),
    angle: Number(snake.angle.toFixed(2)),
    boosting: !!snake.boosting,
    color: snake.color,
    score: snake.score,
    shield: !!snake.shield,
    moving: true,
    updatedAt: Date.now(),
    trail: snake.trail.slice(0, (window.desiredSegmentCount ? window.desiredSegmentCount(snake.score) : 12) * 2 + 12).map(pt => ({ x: Math.round(pt.x), y: Math.round(pt.y) }))
  }).catch(() => {});
};
window.removeSlitherPlayer = () => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (currentRoom && myId) remove(ref(db, `canvas_rooms/${currentRoom}/slither/players/${myId}`)).catch(() => {});
};
window.syncSlitherPellet = p => {
  if (currentRoom && p) set(ref(db, `canvas_rooms/${currentRoom}/slither/pellets/${p.id}`), p).catch(() => {});
};
window.removeSlitherPellet = pid => {
  if (currentRoom && pid) remove(ref(db, `canvas_rooms/${currentRoom}/slither/pellets/${pid}`)).catch(() => {});
};
window.syncSlitherPowerup = pu => {
  if (currentRoom && pu) set(ref(db, `canvas_rooms/${currentRoom}/slither/powerups/${pu.id}`), pu).catch(() => {});
};
window.removeSlitherPowerup = uidKey => {
  if (currentRoom && uidKey) remove(ref(db, `canvas_rooms/${currentRoom}/slither/powerups/${uidKey}`)).catch(() => {});
};

window.syncLockRemote = locked => {
  if (currentRoom) set(ref(db, `canvas_rooms/${currentRoom}/locked`), !!locked).catch(() => {});
};
window.syncDraftStroke = s => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (currentRoom && s?.points?.length) set(ref(db, `canvas_rooms/${currentRoom}/drafts/${myId}`), s).catch(() => {});
};
window.clearDraftStroke = () => {
  const myId = cs.CLIENT_ID || window.myPlayerId;
  if (currentRoom && myId) remove(ref(db, `canvas_rooms/${currentRoom}/drafts/${myId}`)).catch(() => {});
};
window.syncStroke = s => {
  if (currentRoom && s?.points?.length) {
    s.id = s.id || cs.uid('s');
    set(ref(db, `canvas_rooms/${currentRoom}/strokes/${s.id}`), s).catch(() => {});
  }
};
window.clearRoomRemote = () => {
  if (currentRoom) remove(ref(db, `canvas_rooms/${currentRoom}`)).catch(() => {});
};

document.getElementById('btnJoinRoom')?.addEventListener('click', () => { joinRoom(roomInput?.value); modalOverlay?.classList.remove('open'); });
document.getElementById('btnLeaveRoom')?.addEventListener('click', () => { leaveRoom(); modalOverlay?.classList.remove('open'); });
document.getElementById('btnCopyInvite')?.addEventListener('click', async () => {
  const code = (roomInput?.value || currentRoom || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (code.length < 3) return;
  if (!currentRoom) await joinRoom(code);
  const u = new URL(location.href);
  u.searchParams.set('room', code);
  try { await navigator.clipboard.writeText(u.toString()); if (statusEl) statusEl.textContent = 'Room link copied'; } catch (e) {}
});

const initialRoom = new URLSearchParams(location.search).get('room');
if (initialRoom) { if (roomInput) roomInput.value = initialRoom; joinRoom(initialRoom); }
