const STORAGE_KEY = 'canvas_studio_v1';
const canvas = document.getElementById('canvas') || document.querySelector('canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const toastEl = document.getElementById('toast');
const modalOverlay = document.getElementById('modalOverlay');
const roomBadge = document.getElementById('roomBadge');

const btnModeCanvas = document.getElementById('btnModeCanvas') || document.querySelector('[data-mode="canvas"]');
const btnModeSlither = document.getElementById('btnModeSlither') || document.querySelector('[data-mode="slither"]');
const btnModeFarm = document.getElementById('btnModeFarm') || document.querySelector('[data-mode="farm"]');

const slitherHud = document.getElementById('slitherHud');
const farmHud = document.getElementById('farmHud');
const farmActionBtn = document.getElementById('farmActionBtn');
const btnOpenShop = document.getElementById('btnOpenShop');
const btnOpenGifts = document.getElementById('btnOpenGifts');
const dock = document.getElementById('dock');

// Ensure right-side / top-right mode & utility bar stays accessible even if HTML omitted or hid it
function ensureRightActionBar() {
  let bar = document.getElementById('canvasRightBar') || document.querySelector('.right-bar, .side-bar, #rightBar');
  if (bar) {
    bar.style.display = 'flex';
    bar.style.visibility = 'visible';
    bar.style.opacity = '1';
    bar.style.zIndex = '45';
    return bar;
  }

  // Only synthesize a compact fallback bar if the page has no mode buttons at all
  if (btnModeCanvas && btnModeSlither && btnModeFarm) return null;

  bar = document.createElement('div');
  bar.id = 'canvasRightBar';
  bar.style.cssText = [
    'position:fixed;right:10px;top:50%;transform:translateY(-50%);z-index:45;',
    'display:flex;flex-direction:column;gap:6px;padding:6px;border-radius:14px;',
    'background:rgba(2,6,23,0.9);border:1px solid rgba(255,255,255,0.18);',
    'box-shadow:0 8px 24px rgba(0,0,0,0.45);pointer-events:auto;'
  ].join('');

  const mkBtn = (id, label, onClick) => {
    const existing = document.getElementById(id);
    if (existing) {
      existing.onclick = onClick;
      return existing;
    }
    const b = document.createElement('button');
    b.id = id;
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'border:none;border-radius:10px;padding:7px 10px;font-weight:800;font-size:11px;cursor:pointer;background:#1e293b;color:#f8fafc;white-space:nowrap;';
    b.onclick = onClick;
    bar.appendChild(b);
    return b;
  };

  mkBtn('btnModeCanvas', '✏️ Draw', () => setMode('canvas'));
  mkBtn('btnModeSlither', '🐍 Snake', () => setMode('slither'));
  mkBtn('btnModeFarm', '🌾 Village', () => setMode('farm'));
  mkBtn('btnRoom', '🚪 Room', () => modalOverlay?.classList.add('open'));
  mkBtn('btnTheme', '🌓 Theme', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveLocal();
    scheduleRender();
  });

  document.body.appendChild(bar);
  return bar;
}

const CLIENT_ID = (() => {
  const k = 'canvas_client_id_v1';
  let id = '';
  try {
    id = sessionStorage.getItem(k) || '';
    if (!id) {
      id = 'c_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem(k, id);
    }
  } catch (_) {
    id = 'c_' + Math.random().toString(36).slice(2, 10);
  }
  return id;
})();

const state = {
  strokes: [],
  remoteDrafts: {},
  remoteSnakes: {},
  slitherPellets: {},
  slitherPowerups: {},
  remoteFarmPlayers: {},
  farmTiles: {},
  farmGold: 45,
  tool: 'pen',
  color: '#111827',
  size: 5,
  theme: 'light',
  locked: false,
  roomActive: false,
  view: { x: 0, y: 0, scale: 1 },
  drawing: false,
  currentStroke: null,
  panning: false,
  panStart: { x: 0, y: 0 },
  pointers: new Map(),
  pinchDist: 0,
  lastDraftSent: 0,
  rafPending: false,
  mode: 'canvas',
  myId: CLIENT_ID
};

window.myPlayerId = CLIENT_ID;
window.farmRemotePlayers = {};
window.slitherRemoteSnakes = {};
window.slitherPellets = {};
window.slitherPowerups = {};
window.farmTiles = {};

let toastTimer = null;
function showToast(msg, ms = 1400) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      strokes: state.strokes.slice(-500),
      theme: state.theme,
      view: state.view
    }));
  } catch (_) {}
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (Array.isArray(d.strokes)) state.strokes = d.strokes;
    if (d.theme === 'dark' || d.theme === 'light') state.theme = d.theme;
    if (d.view && Number.isFinite(d.view.scale)) state.view = d.view;
  } catch (_) {}
}

function applyTheme() {
  document.body.classList.toggle('dark', state.theme === 'dark');
  const btn = document.getElementById('btnTheme');
  if (btn && btn.textContent.length <= 2) {
    btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }
}

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scheduleRender();
}

function screenToWorld(sx, sy) {
  return {
    x: (sx - state.view.x) / state.view.scale,
    y: (sy - state.view.y) / state.view.scale
  };
}

function drawStroke(targetCtx, s) {
  if (!targetCtx || !s?.points?.length) return;
  targetCtx.save();
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';
  targetCtx.lineWidth = s.size || 4;
  targetCtx.strokeStyle = s.tool === 'eraser'
    ? (state.theme === 'dark' ? '#0b1020' : '#f8fafc')
    : (s.color || '#111827');
  targetCtx.beginPath();
  targetCtx.moveTo(s.points[0].x, s.points[0].y);
  for (let i = 1; i < s.points.length; i++) {
    targetCtx.lineTo(s.points[i].x, s.points[i].y);
  }
  targetCtx.stroke();
  targetCtx.restore();
}

function renderCanvas() {
  state.rafPending = false;
  if (window.farmActive) { window.renderFarm?.(); return; }
  if (window.slitherActive) { window.renderSlither?.(); return; }
  if (!ctx) return;

  const vw = window.innerWidth, vh = window.innerHeight;
  ctx.clearRect(0, 0, vw, vh);
  ctx.fillStyle = state.theme === 'dark' ? '#0b1020' : '#f8fafc';
  ctx.fillRect(0, 0, vw, vh);

  ctx.save();
  ctx.translate(state.view.x, state.view.y);
  ctx.scale(state.view.scale, state.view.scale);

  const step = 48;
  ctx.strokeStyle = state.theme === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.06)';
  ctx.lineWidth = 1;
  const startX = Math.floor((-state.view.x / state.view.scale) / step) * step;
  const startY = Math.floor((-state.view.y / state.view.scale) / step) * step;
  ctx.beginPath();
  for (let x = startX; x < startX + vw / state.view.scale + step * 2; x += step) {
    ctx.moveTo(x, startY - step);
    ctx.lineTo(x, startY + vh / state.view.scale + step * 2);
  }
  for (let y = startY; y < startY + vh / state.view.scale + step * 2; y += step) {
    ctx.moveTo(startX - step, y);
    ctx.lineTo(startX + vw / state.view.scale + step * 2, y);
  }
  ctx.stroke();

  for (const s of state.strokes) drawStroke(ctx, s);
  if (state.currentStroke) drawStroke(ctx, state.currentStroke);
  for (const d of Object.values(state.remoteDrafts)) drawStroke(ctx, d);
  ctx.restore();
}

function scheduleRender() {
  if (state.rafPending) return;
  state.rafPending = true;
  requestAnimationFrame(renderCanvas);
}

function setMode(nextMode) {
  state.mode = nextMode;
  document.getElementById('btnModeCanvas')?.classList.toggle('active', nextMode === 'canvas');
  document.getElementById('btnModeSlither')?.classList.toggle('active', nextMode === 'slither');
  document.getElementById('btnModeFarm')?.classList.toggle('active', nextMode === 'farm');

  slitherHud?.classList.toggle('active', nextMode === 'slither');
  farmHud?.classList.toggle('active', nextMode === 'farm');
  if (farmActionBtn) farmActionBtn.style.display = nextMode === 'farm' ? 'flex' : 'none';
  if (btnOpenShop) btnOpenShop.style.display = nextMode === 'farm' ? 'inline-flex' : 'none';
  if (btnOpenGifts) btnOpenGifts.style.display = nextMode === 'farm' ? 'inline-flex' : 'none';
  if (dock) dock.style.display = nextMode === 'canvas' ? 'flex' : 'none';

  ensureRightActionBar();

  if (nextMode === 'farm') {
    document.body.classList.remove('slither-active');
    window.stopSlither?.();
    window.startFarm?.();
  } else if (nextMode === 'slither') {
    document.body.classList.remove('farm-active');
    window.stopFarm?.();
    window.startSlither?.();
  } else {
    document.body.classList.remove('farm-active', 'slither-active');
    window.stopFarm?.();
    window.stopSlither?.();
    scheduleRender();
  }
}

window.setCanvasMode = setMode;

window.canvasState = {
  CLIENT_ID,
  myId: CLIENT_ID,
  get strokes() { return state.strokes; },
  set strokes(v) { state.strokes = v; },
  get roomActive() { return state.roomActive; },
  uid,
  showToast,
  scheduleRender,
  setRemoteSnakes(v) {
    state.remoteSnakes = v || {};
    window.slitherRemoteSnakes = state.remoteSnakes;
  },
  setSlitherPellets(v) {
    state.slitherPellets = v || {};
    window.slitherPellets = state.slitherPellets;
  },
  setSlitherPowerups(v) {
    state.slitherPowerups = v || {};
    window.slitherPowerups = state.slitherPowerups;
  },
  setRemoteFarmPlayers(next) {
    const clean = {};
    for (const [cid, p] of Object.entries(next || {})) {
      if (cid && cid !== CLIENT_ID && p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
        clean[cid] = p;
      }
    }
    state.remoteFarmPlayers = clean;
    window.farmRemotePlayers = clean;
  },
  setFarmTiles(v) {
    state.farmTiles = v || {};
    window.farmTiles = state.farmTiles;
  },
  setFarmGold(g) {
    state.farmGold = g;
    window.setFarmGoldRemote?.(g);
  }
};

window.setRoomModeUI = active => {
  state.roomActive = !!active;
  if (roomBadge) roomBadge.style.display = active ? 'inline-flex' : 'none';
};

if (canvas) {
  canvas.addEventListener('pointerdown', e => {
    if (window.farmActive) { window.farmPointerDown?.(e); return; }
    if (window.slitherActive) { window.slitherPointerDown?.(e); return; }
    if (state.locked) return;
    state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      state.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      state.drawing = false;
      state.currentStroke = null;
      return;
    }
    if (e.button === 1 || e.shiftKey || state.tool === 'pan') {
      state.panning = true;
      state.panStart = { x: e.clientX - state.view.x, y: e.clientY - state.view.y };
      return;
    }
    const wp = screenToWorld(e.clientX, e.clientY);
    state.drawing = true;
    state.currentStroke = { id: uid('s'), tool: state.tool, color: state.color, size: state.size, points: [wp] };
    scheduleRender();
  });

  canvas.addEventListener('pointermove', e => {
    if (window.farmActive) { window.farmPointerMove?.(e); return; }
    if (window.slitherActive) { window.slitherPointerMove?.(e); return; }
    if (state.pointers.has(e.pointerId)) state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (state.pinchDist > 0) {
        state.view.scale = Math.max(0.4, Math.min(3.0, state.view.scale * (d / state.pinchDist)));
        scheduleRender();
      }
      state.pinchDist = d;
      return;
    }
    if (state.panning) {
      state.view.x = e.clientX - state.panStart.x;
      state.view.y = e.clientY - state.panStart.y;
      scheduleRender();
      return;
    }
    if (!state.drawing || !state.currentStroke) return;
    state.currentStroke.points.push(screenToWorld(e.clientX, e.clientY));
    const now = performance.now();
    if (now - state.lastDraftSent > 70) {
      state.lastDraftSent = now;
      window.syncDraftStroke?.(state.currentStroke);
    }
    scheduleRender();
  });

  const finishPointer = e => {
    if (window.farmActive) { window.farmPointerUp?.(e); return; }
    if (window.slitherActive) { window.slitherPointerUp?.(e); return; }
    state.pointers.delete(e.pointerId);
    if (state.pointers.size < 2) state.pinchDist = 0;
    if (state.panning) { state.panning = false; return; }
    if (state.drawing && state.currentStroke?.points?.length) {
      const s = state.currentStroke;
      state.strokes.push(s);
      saveLocal();
      window.syncStroke?.(s);
      window.clearDraftStroke?.();
    }
    state.drawing = false;
    state.currentStroke = null;
    scheduleRender();
  };
  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', finishPointer);

  canvas.addEventListener('wheel', e => {
    if (window.farmActive || window.slitherActive) return;
    e.preventDefault();
    state.view.scale = Math.max(0.25, Math.min(4, state.view.scale * (e.deltaY < 0 ? 1.1 : 0.9)));
    scheduleRender();
  }, { passive: false });
}

btnModeCanvas?.addEventListener('click', () => setMode('canvas'));
btnModeSlither?.addEventListener('click', () => setMode('slither'));
btnModeFarm?.addEventListener('click', () => setMode('farm'));

document.getElementById('btnRoom')?.addEventListener('click', () => modalOverlay?.classList.add('open'));
document.getElementById('btnCloseModal')?.addEventListener('click', () => modalOverlay?.classList.remove('open'));
document.getElementById('btnTheme')?.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(); saveLocal(); scheduleRender();
});
document.getElementById('btnUndo')?.addEventListener('click', () => {
  state.strokes.pop(); saveLocal(); scheduleRender();
});
document.getElementById('btnClear')?.addEventListener('click', () => {
  state.strokes = []; saveLocal(); window.clearRoomRemote?.(); scheduleRender();
});
document.querySelectorAll('[data-tool]').forEach(b => {
  b.addEventListener('click', () => {
    state.tool = b.dataset.tool;
    document.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('active', x === b));
  });
});

window.addEventListener('resize', resizeCanvas);
loadLocal();
applyTheme();
ensureRightActionBar();
resizeCanvas();
