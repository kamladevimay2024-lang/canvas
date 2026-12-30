const ARENA_SIZE = 1500, SEG_SPACING = 7, PELLET_TARGET = 32, POWERUP_TARGET = 5;
const SLITHER_COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];
const POWERUP_TYPES = ['boost', 'shield', 'magnet'];

window.slitherActive = false;
window.slitherRemoteSnakes = {};
window.slitherPellets = {};
window.slitherPowerups = {};

let slitherRAF = null, slitherLastTime = 0, slitherLastSync = 0;
let mySnake = null, steerAngle = 0;
let joystick = { active: false, pointerId: null, originX: 0, originY: 0, knobX: 0, knobY: 0, radius: 52 };
let buffs = { boostUntil: 0, shield: false, magnetUntil: 0 };

function desiredSegmentCount(score) { return Math.min(120, 14 + Math.floor((score || 0) * 0.8)); }
window.desiredSegmentCount = desiredSegmentCount;

function resampleFromTrail(trail, spacing, count) {
  if (!trail?.length) return [];
  const out = [{ x: trail[0].x, y: trail[0].y }];
  let idx = 0, start = trail[0], carry = 0;
  while (out.length < count && idx < trail.length - 1) {
    const end = trail[idx + 1], dx = end.x - start.x, dy = end.y - start.y, segLen = Math.hypot(dx, dy);
    if (segLen < 0.0001) { idx++; start = end; continue; }
    const need = spacing - carry;
    if (segLen >= need) { const t = need / segLen, nx = start.x + dx * t, ny = start.y + dy * t; out.push({ x: nx, y: ny }); start = { x: nx, y: ny }; carry = 0; }
    else { carry += segLen; idx++; start = end; }
  }
  while (out.length < count) { const last = out[out.length - 1]; out.push({ x: last.x, y: last.y }); }
  return out;
}
window.resampleFromTrail = resampleFromTrail;

function appendSubsteppedTrail(trail, prevHead, nextHead, maxPoints) {
  const dist = Math.hypot(nextHead.x - prevHead.x, nextHead.y - prevHead.y), steps = Math.max(1, Math.ceil(dist / 5));
  for (let k = 1; k <= steps; k++) { const t = k / steps; trail.unshift({ x: prevHead.x + (nextHead.x - prevHead.x) * t, y: prevHead.y + (nextHead.y - prevHead.y) * t }); }
  if (trail.length > maxPoints) trail.length = maxPoints;
}

function spawnSnake() {
  const m = 200, sx = Math.round(m + Math.random() * (ARENA_SIZE - m * 2)), sy = Math.round(m + Math.random() * (ARENA_SIZE - m * 2)), angle = Math.random() * Math.PI * 2;
  steerAngle = angle; const color = SLITHER_COLORS[Math.floor(Math.random() * SLITHER_COLORS.length)], trail = [];
  for (let i = 0; i < 32; i++) trail.push({ x: sx - Math.cos(angle) * i * 4, y: sy - Math.sin(angle) * i * 4 });
  buffs = { boostUntil: 0, shield: false, magnetUntil: 0 };
  const targetLen = desiredSegmentCount(0);
  mySnake = { id: window.canvasState.CLIENT_ID, color, angle, speed: 180, boosting: false, score: 0, targetLen, shield: false, trail, segs: resampleFromTrail(trail, SEG_SPACING, targetLen) };
  document.getElementById('slitherScore').textContent = '0';
  document.getElementById('slitherBuffs').textContent = '';
}

function ensureLocalPellets() {
  const pellets = window.slitherPellets, powerups = window.slitherPowerups;
  const pKeys = Object.keys(pellets);
  if (pKeys.length < PELLET_TARGET) for (let i = 0; i < Math.min(4, PELLET_TARGET - pKeys.length); i++) { const pid = window.canvasState.uid('f'), p = { id: pid, x: Math.round(60 + Math.random() * (ARENA_SIZE - 120)), y: Math.round(60 + Math.random() * (ARENA_SIZE - 120)), color: SLITHER_COLORS[Math.floor(Math.random() * SLITHER_COLORS.length)], r: 5 + Math.floor(Math.random() * 4) }; pellets[pid] = p; window.syncSlitherPellet?.(p); }
  if (Object.keys(powerups).length < POWERUP_TARGET) { const uidKey = window.canvasState.uid('u'), pu = { id: uidKey, type: POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)], x: Math.round(120 + Math.random() * (ARENA_SIZE - 240)), y: Math.round(120 + Math.random() * (ARENA_SIZE - 240)) }; powerups[uidKey] = pu; window.syncSlitherPowerup?.(pu); }
}

window.startSlither = () => {
  if (window.farmActive) window.stopFarm?.();
  if (window.slitherActive) return;
  window.slitherActive = true; document.body.classList.add('slither-active');
  spawnSnake(); ensureLocalPellets(); slitherLastTime = performance.now(); slitherLastSync = 0;
  window.syncSlitherPlayer?.(mySnake); slitherLoop(performance.now());
  window.canvasState.showToast('Drag anywhere for joystick!', 1600);
};

window.stopSlither = () => {
  if (!window.slitherActive) return;
  window.slitherActive = false; joystick.active = false; document.body.classList.remove('slither-active');
  if (slitherRAF) cancelAnimationFrame(slitherRAF); slitherRAF = null; mySnake = null;
  window.removeSlitherPlayer?.(); window.canvasState.scheduleRender();
};

function burstSnakeIntoPellets(snake) {
  if (!snake?.segs) return;
  const step = Math.max(2, Math.floor(snake.segs.length / 8));
  for (let i = 0; i < snake.segs.length; i += step) { const seg = snake.segs[i], pid = window.canvasState.uid('f'), p = { id: pid, x: Math.round(seg.x), y: Math.round(seg.y), color: snake.color, r: 7 }; window.slitherPellets[pid] = p; window.syncSlitherPellet?.(p); }
}

function updateBuffHUD(now) {
  const tags = [];
  if (buffs.boostUntil > now) tags.push(`⚡${Math.ceil((buffs.boostUntil - now) / 1000)}s`);
  if (buffs.shield) tags.push('🛡️');
  if (buffs.magnetUntil > now) tags.push(`🧲${Math.ceil((buffs.magnetUntil - now) / 1000)}s`);
  document.getElementById('slitherBuffs').textContent = tags.join(' ');
}

function stepSlither(dt, now) {
  const remoteSnakes = window.slitherRemoteSnakes, pellets = window.slitherPellets, powerups = window.slitherPowerups;
  for (const rs of Object.values(remoteSnakes)) {
    if (!rs?.trail?.length) continue;
    let diff = (rs.targetAngle ?? rs.angle) - rs.angle; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
    rs.angle += diff * Math.min(1, dt * 12);
    const speed = rs.boosting ? 290 : 180, prevHead = rs.trail[0];
    let nx = prevHead.x + Math.cos(rs.angle) * speed * dt, ny = prevHead.y + Math.sin(rs.angle) * speed * dt;
    if (Number.isFinite(rs.tx) && Number.isFinite(rs.ty)) { const b = Math.min(0.35, dt * 6); nx += (rs.tx - nx) * b; ny += (rs.ty - ny) * b; }
    const targetLen = desiredSegmentCount(rs.score);
    appendSubsteppedTrail(rs.trail, prevHead, { x: nx, y: ny }, targetLen * 4 + 24);
    rs.targetLen = targetLen; rs.segs = resampleFromTrail(rs.trail, SEG_SPACING, targetLen);
  }
  if (!mySnake) return;
  updateBuffHUD(now);
  let diff = steerAngle - mySnake.angle; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
  mySnake.angle += Math.sign(diff) * Math.min(Math.abs(diff), 6.2 * dt);
  const boosting = buffs.boostUntil > now; mySnake.boosting = boosting; const speed = boosting ? 290 : 180; mySnake.speed = speed;
  const head = mySnake.trail[0], nx = head.x + Math.cos(mySnake.angle) * speed * dt, ny = head.y + Math.sin(mySnake.angle) * speed * dt;
  const handleCrash = reason => { if (buffs.shield) { buffs.shield = false; mySnake.shield = false; mySnake.angle = Math.atan2(ARENA_SIZE / 2 - head.y, ARENA_SIZE / 2 - head.x); window.canvasState.showToast('Shield absorbed crash!', 1300); return false; } burstSnakeIntoPellets(mySnake); window.canvasState.showToast(`${reason}! Respawning...`, 1200); spawnSnake(); return true; };
  if (nx < 16 || ny < 16 || nx > ARENA_SIZE - 16 || ny > ARENA_SIZE - 16) if (handleCrash('Hit the wall')) return;
  for (const rs of Object.values(remoteSnakes)) { if (!rs?.segs) continue; for (let i = 1; i < rs.segs.length; i++) if (Math.hypot(nx - rs.segs[i].x, ny - rs.segs[i].y) < 14) { if (handleCrash('Crashed')) return; break; } }
  const targetLen = desiredSegmentCount(mySnake.score);
  appendSubsteppedTrail(mySnake.trail, head, { x: nx, y: ny }, targetLen * 4 + 24);
  mySnake.targetLen = targetLen; mySnake.segs = resampleFromTrail(mySnake.trail, SEG_SPACING, targetLen);
  for (const [uidKey, pu] of Object.entries(powerups)) if (Math.hypot(nx - pu.x, ny - pu.y) < 24) { delete powerups[uidKey]; window.removeSlitherPowerup?.(uidKey); if (pu.type === 'boost') buffs.boostUntil = now + 5000; else if (pu.type === 'shield') { buffs.shield = true; mySnake.shield = true; } else if (pu.type === 'magnet') buffs.magnetUntil = now + 6000; }
  const magnetActive = buffs.magnetUntil > now;
  for (const [pid, p] of Object.entries(pellets)) { const dx = nx - p.x, dy = ny - p.y, d = Math.hypot(dx, dy); if (magnetActive && d < 190 && d > 1) { p.x += (dx / d) * 340 * dt; p.y += (dy / d) * 340 * dt; } if (d < 17 + (p.r || 5)) { delete pellets[pid]; window.removeSlitherPellet?.(pid); mySnake.score += (p.r || 5) >= 7 ? 2 : 1; mySnake.targetLen = desiredSegmentCount(mySnake.score); document.getElementById('slitherScore').textContent = String(mySnake.score); } }
  ensureLocalPellets();
}

function drawSnake(c, snake, isMe) {
  const segs = snake.segs; if (!segs?.length) return; c.save();
  for (let i = segs.length - 1; i >= 0; i--) { const s = segs[i], rad = i === 0 ? 11 : Math.max(6, 9.5 - (i / segs.length) * 2.5); c.fillStyle = snake.color || '#3b82f6'; c.beginPath(); c.arc(s.x, s.y, rad, 0, Math.PI * 2); c.fill(); if (i === 0) { if (snake.shield) { c.strokeStyle = '#38bdf8'; c.lineWidth = 3.5; c.beginPath(); c.arc(s.x, s.y, rad + 5, 0, Math.PI * 2); c.stroke(); } c.strokeStyle = isMe ? '#ffffff' : 'rgba(255,255,255,0.65)'; c.lineWidth = 2; c.beginPath(); c.arc(s.x, s.y, rad, 0, Math.PI * 2); c.stroke(); } }
  c.restore();
}

function drawPlayerDirectionArrows(c, vw, vh, head) {
  const pad = 48, dark = window.canvasState.dark;
  for (const rs of Object.values(window.slitherRemoteSnakes)) { if (!rs?.segs?.length) continue; const dx = rs.segs[0].x - head.x, dy = rs.segs[0].y - head.y, dist = Math.hypot(dx, dy); if (Math.abs(dx) < vw * 0.44 && Math.abs(dy) < vh * 0.44) continue; const angle = Math.atan2(dy, dx), t = Math.min(Math.abs(dx) > 0.001 ? (vw / 2 - pad) / Math.abs(dx) : Infinity, Math.abs(dy) > 0.001 ? (vh / 2 - pad) / Math.abs(dy) : Infinity); const ax = vw / 2 + dx * t, ay = vh / 2 + dy * t; c.save(); c.translate(ax, ay); c.rotate(angle); c.fillStyle = rs.color || '#ef4444'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-9, -9); c.lineTo(-5, 0); c.lineTo(-9, 9); c.closePath(); c.fill(); c.restore(); c.save(); c.font = '700 11px sans-serif'; c.textAlign = 'center'; c.fillStyle = dark ? '#f1f5f9' : '#18181b'; c.fillText(`${Math.round(dist / 10)}m`, ax, ay + 22); c.restore(); }
}

window.renderSlither = () => {
  const dpr = window.devicePixelRatio || 1, vw = window.innerWidth, vh = window.innerHeight, dark = window.canvasState.dark;
  const head = mySnake ? mySnake.segs[0] : { x: ARENA_SIZE / 2, y: ARENA_SIZE / 2 };
  ctx.save(); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle = dark ? '#0d1016' : '#eef2f6'; ctx.fillRect(0,0,vw,vh); ctx.translate(vw/2 - head.x, vh/2 - head.y);
  ctx.fillStyle = dark ? '#141821' : '#f8fafc'; ctx.fillRect(0,0,ARENA_SIZE,ARENA_SIZE); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 6; ctx.strokeRect(0,0,ARENA_SIZE,ARENA_SIZE);
  for (const p of Object.values(window.slitherPellets)) { ctx.fillStyle = p.color || '#f59e0b'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r || 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const pu of Object.values(window.slitherPowerups)) ctx.fillText(pu.type === 'boost' ? '⚡' : (pu.type === 'shield' ? '🛡️' : '🧲'), pu.x, pu.y + 1);
  for (const rs of Object.values(window.slitherRemoteSnakes)) drawSnake(ctx, rs, false);
  if (mySnake) drawSnake(ctx, mySnake, true);
  ctx.restore();
  ctx.save(); ctx.setTransform(dpr,0,0,dpr,0,0); drawPlayerDirectionArrows(ctx, vw, vh, head);
  if (joystick.active) { ctx.strokeStyle = 'rgba(59,130,246,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(joystick.originX, joystick.originY, joystick.radius, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(59,130,246,0.8)'; ctx.beginPath(); ctx.arc(joystick.knobX, joystick.knobY, 20, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  document.getElementById('slitherPlayers').textContent = String(1 + Object.keys(window.slitherRemoteSnakes).length);
};

function slitherLoop(now) {
  if (!window.slitherActive) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - slitherLastTime) / 1000)); slitherLastTime = now;
  stepSlither(dt, now); window.renderSlither();
  if (now - slitherLastSync > 110) { slitherLastSync = now; window.syncSlitherPlayer?.(mySnake); }
  slitherRAF = requestAnimationFrame(slitherLoop);
}

function updateJoystick(sx, sy) { const dx = sx - joystick.originX, dy = sy - joystick.originY, dist = Math.hypot(dx, dy); if (dist > 6) { steerAngle = Math.atan2(dy, dx); const c = Math.min(dist, joystick.radius); joystick.knobX = joystick.originX + (dx/dist)*c; joystick.knobY = joystick.originY + (dy/dist)*c; } }
window.slitherPointerDown = e => { canvas.setPointerCapture(e.pointerId); joystick = { active: true, pointerId: e.pointerId, originX: e.clientX, originY: e.clientY, knobX: e.clientX, knobY: e.clientY, radius: 52 }; };
window.slitherPointerMove = e => { if (joystick.active && joystick.pointerId === e.pointerId) updateJoystick(e.clientX, e.clientY); };
window.slitherPointerUp = e => { if (joystick.pointerId === e.pointerId) joystick.active = false; };
