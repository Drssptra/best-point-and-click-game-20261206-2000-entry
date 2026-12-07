// The painted lamp room: stone tower wall, storm window with the ferry,
// desk, oil barrel, and the great Fresnel lamp as the focal point.
// Everything is drawn in code — no image files, no network.
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function drawRoom(ctx, state) {
  const f = state.flags;
  const t = state.t;
  // Tower wall: warm stone against the cold storm.
  ctx.fillStyle = grad(ctx, 0, 56, 0, 604, [[0, '#3d3358'], [0.55, '#4a3a5e'], [1, '#33284a']]);
  ctx.fillRect(0, 56, 1280, 548);
  ctx.strokeStyle = 'rgba(20,14,38,0.35)'; ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = 92 + row * 58;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    for (let col = 0; col < 12; col++) {
      const x = col * 118 + (row % 2) * 56;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 58); ctx.stroke();
    }
  }
  // Warm pools of lamplight on the wall.
  for (const [lx, ly, lr] of [[250, 250, 300], [700, 300, 330], [1080, 260, f.lampLit ? 460 : 300]]) {
    const g = ctx.createRadialGradient(lx, ly, 10, lx, ly, lr);
    g.addColorStop(0, f.lampLit && lx > 900 ? 'rgba(255,190,80,0.42)' : 'rgba(255,170,90,0.16)');
    g.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
  }
  drawWindow(ctx, state);
  drawTelescope(ctx, t);
  drawShelf(ctx, state);
  drawChartAndClock(ctx, t);
  drawDesk(ctx, state);
  drawBarrel(ctx, t);
  drawKettleTable(ctx, state);
  drawCrate(ctx);
  drawArmchair(ctx);
  drawFloorAndRug(ctx);
  drawGreatLamp(ctx, state);
  drawHangingLanterns(ctx, t);
  // Vignette.
  const v = ctx.createRadialGradient(640, 330, 380, 640, 330, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,4,18,0.45)');
  ctx.fillStyle = v; ctx.fillRect(0, 56, 1280, 548);
}

function drawWindow(ctx, state) {
  const f = state.flags; const t = state.t;
  const x = 368, y = 100, w = 234, h = 284;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#101c44'], [0.55, '#1d3468'], [1, '#0d2b4a']]);
  ctx.fillRect(x, y, w, h);
  circle(ctx, x + 178, y + 52, 27, '#f4ecd2');
  circle(ctx, x + 166, y + 44, 24, 'rgba(16,28,68,0.55)');
  for (let i = 0; i < 26; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 41) % 130);
    circle(ctx, sx, sy, 1.6, 'rgba(255,255,255,0.8)');
  }
  // Sea with moving wave crests.
  ctx.fillStyle = '#123a5e'; ctx.fillRect(x, y + 188, w, h - 188);
  ctx.strokeStyle = 'rgba(170,220,255,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 5; i++) {
      const wx = x + 12 + i * 48 + Math.sin(t * 1.7 + row * 2 + i) * 7;
      const wy = y + 202 + row * 22;
      ctx.beginPath(); ctx.arc(wx, wy, 13, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
  }
  // Reef rocks, white water at their feet.
  ctx.fillStyle = '#0a1226';
  for (const [rx, rw, rh] of [[x + 8, 62, 52], [x + 150, 78, 64], [x + 86, 44, 34]]) {
    ctx.beginPath(); ctx.moveTo(rx, y + h); ctx.lineTo(rx + rw * 0.4, y + h - rh);
    ctx.lineTo(rx + rw * 0.75, y + h - rh * 0.55); ctx.lineTo(rx + rw, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,255,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(rx - 4, y + h - 4); ctx.quadraticCurveTo(rx + rw / 2, y + h - 16, rx + rw + 4, y + h - 4); ctx.stroke();
  }
  drawFerry(ctx, state, x, y);
  if (f.beamOn) {
    const sweep = Math.sin(t * 0.85) * 0.5 + 0.5;
    const bx = x + 30 + sweep * (w - 60);
    const g = ctx.createLinearGradient(bx - 46, y, bx + 46, y);
    g.addColorStop(0, 'rgba(255,220,130,0)'); g.addColorStop(0.5, 'rgba(255,226,150,0.5)'); g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(bx - 14, y); ctx.lineTo(bx + 14, y); ctx.lineTo(bx + 52, y + h); ctx.lineTo(bx - 52, y + h); ctx.closePath(); ctx.fill();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(190,225,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const rx = x + ((i * 53 + Math.floor(t * 190)) % (w + 40)) - 20;
    const ry = y + ((i * 97 + Math.floor(t * 330)) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 24); ctx.stroke();
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#241a38'; ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 168); ctx.lineTo(x + w - 4, y + 168); ctx.stroke();
  ctx.fillStyle = '#5a3d2b'; rr(ctx, x - 16, y + h, w + 32, 16, 5); ctx.fill();
  // Plant on the sill.
  ctx.fillStyle = '#b3543f'; ctx.beginPath();
  ctx.moveTo(x + 18, y + h); ctx.lineTo(x + 24, y + h - 30); ctx.lineTo(x + 58, y + h - 30); ctx.lineTo(x + 64, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f9e63'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const sway = Math.sin(t * 1.4 + i) * 3;
    ctx.beginPath(); ctx.moveTo(x + 41, y + h - 28);
    ctx.quadraticCurveTo(x + 41 + (i - 2.5) * 12, y + h - 58, x + 41 + (i - 2.5) * 17 + sway, y + h - 74 + Math.abs(i - 2.5) * 7); ctx.stroke();
  }
}

function drawFerry(ctx, state, x, y) {
  const f = state.flags; const t = state.t;
  const progress = f.beamOn ? 0.82 : Math.min(0.62, 0.34 + state.t / 900);
  const fx = x + 26 + progress * 120;
  const fy = y + 196 + Math.sin(t * 1.9) * 4;
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 1.9) * 0.035);
  ctx.fillStyle = '#0b1024';
  ctx.beginPath(); ctx.moveTo(-52, 18); ctx.lineTo(58, 18); ctx.lineTo(42, 38); ctx.lineTo(-36, 38); ctx.closePath(); ctx.fill();
  ctx.fillRect(-34, -8, 66, 27);
  ctx.fillRect(2, -34, 13, 30);
  ctx.fillStyle = 'rgba(200,210,230,0.5)';
  for (let i = 0; i < 3; i++) circle(ctx, 10 + i * 9, -42 - i * 9, 6 + i * 3, 'rgba(200,210,230,0.35)');
  for (let i = 0; i < 5; i++) circle(ctx, -24 + i * 14, 5, 4.4, '#ffd97a');
  circle(ctx, 52, 12, 4, '#ff6b5e');
  ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MARIGOLD', 2, 32);
  ctx.restore();
}

function drawTelescope(ctx, t) {
  // Brass telescope on a tripod, aimed through the storm window at the ferry.
  ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(618, 428); ctx.lineTo(584, 512); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(618, 428); ctx.lineTo(652, 512); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(618, 428); ctx.lineTo(618, 516); ctx.stroke();
  ctx.save(); ctx.translate(618, 420); ctx.rotate(-0.62 + Math.sin(t * 0.8) * 0.015);
  const tube = ctx.createLinearGradient(0, -16, 0, 16);
  tube.addColorStop(0, '#e8b34d'); tube.addColorStop(0.5, '#b87a10'); tube.addColorStop(1, '#7a5210');
  ctx.fillStyle = tube; rr(ctx, -86, -15, 150, 30, 12); ctx.fill();
  ctx.fillStyle = '#8a5a10'; rr(ctx, -96, -19, 26, 38, 8); ctx.fill();
  ctx.fillStyle = 'rgba(190,225,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-94, 0, 6, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3d2b'; rr(ctx, 58, -9, 34, 18, 7); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 4;
  for (const bx of [-58, -18, 24]) { ctx.beginPath(); ctx.moveTo(bx, -15); ctx.lineTo(bx, 15); ctx.stroke(); }
  ctx.restore();
  circle(ctx, 618, 428, 11, '#d9a441');
}

function drawShelf(ctx, state) {
  ctx.fillStyle = '#4a2f22'; rr(ctx, 22, 112, 122, 246, 8); ctx.fill();
  ctx.fillStyle = '#33200f'; rr(ctx, 32, 122, 102, 226, 5); ctx.fill();
  const bookColors = ['#b3543f', '#2e7d8c', '#d9a441', '#5b7a4a', '#7a4a8c', '#c46a8a'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 178 + shelf * 66;
    ctx.fillStyle = '#5a3d2b'; ctx.fillRect(30, sy, 106, 9);
    for (let i = 0; i < 6; i++) {
      if (shelf === 1 && i > 2) continue;
      ctx.fillStyle = bookColors[(i + shelf * 2) % bookColors.length];
      const bh = 40 + ((i * 13 + shelf * 7) % 12);
      rr(ctx, 38 + i * 16, sy - bh, 13, bh, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.75)'; ctx.fillRect(40 + i * 16, sy - bh + 7, 9, 3);
    }
  }
  // The oil can lives on the middle shelf until taken.
  if (!state.flags.canTaken) drawOilCan(ctx, 104, 196, 1, false);
  circle(ctx, 62, 322, 17, 'rgba(190,225,255,0.35)');
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(62, 322, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('1887', 62, 327);
}

export function drawOilCan(ctx, cx, cy, scale, full) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.fillStyle = full ? '#d98a2b' : '#8c97a8';
  rr(ctx, -17, -8, 34, 40, 6); ctx.fill();
  ctx.fillStyle = full ? '#a8641a' : '#66727f';
  ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(14, -30); ctx.lineTo(22, -24); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = full ? '#a8641a' : '#66727f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-18, 10, 11, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#fff3d6'; rr(ctx, -12, 6, 24, 17, 3); ctx.fill();
  ctx.fillStyle = '#7a3b12'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 19);
  ctx.restore();
}

function drawChartAndClock(ctx, t) {
  ctx.fillStyle = '#e8d9ae'; rr(ctx, 644, 122, 142, 158, 6); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 4; rr(ctx, 644, 122, 142, 158, 6); ctx.stroke();
  ctx.strokeStyle = '#2e6d8c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(656, 258);
  ctx.bezierCurveTo(690, 210, 676, 176, 716, 150);
  ctx.bezierCurveTo(738, 136, 756, 150, 772, 140); ctx.stroke();
  ctx.setLineDash([6, 6]); ctx.strokeStyle = '#b3543f';
  ctx.beginPath(); ctx.moveTo(660, 246); ctx.quadraticCurveTo(712, 196, 768, 156); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#3a2c18'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('THE REEF', 715, 146);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Widow Rock', 688, 226); ctx.fillText('the Teeth', 742, 196);
  for (const [rx, ry] of [[676, 238], [730, 204], [756, 176]]) {
    ctx.fillStyle = '#5a5148';
    ctx.beginPath(); ctx.moveTo(rx - 11, ry + 8); ctx.lineTo(rx, ry - 10); ctx.lineTo(rx + 12, ry + 8); ctx.closePath(); ctx.fill();
  }
  // Wall clock, hands creeping toward the ferry's arrival.
  circle(ctx, 828, 168, 42, '#e8d9ae');
  ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(828, 168, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const minute = -Math.PI / 2 + (t % 60) / 60 * Math.PI * 2;
  ctx.beginPath(); ctx.moveTo(828, 168); ctx.lineTo(828 + Math.cos(minute) * 30, 168 + Math.sin(minute) * 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(828, 168); ctx.lineTo(828 - 14, 168 - 20); ctx.stroke();
  circle(ctx, 828, 168, 5, '#b3543f');
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MIDNIGHT', 828, 232);
}

function drawDesk(ctx, state) {
  const f = state.flags;
  ctx.fillStyle = '#5a3d2b'; rr(ctx, 642, 420, 196, 20, 5); ctx.fill();
  ctx.fillStyle = '#4a2f22'; ctx.fillRect(654, 440, 18, 92); ctx.fillRect(806, 440, 18, 92);
  // Drawer front, sliding open when unlocked.
  const open = f.drawerOpen ? 26 : 0;
  ctx.fillStyle = '#6d4a33'; rr(ctx, 662, 444 + open * 0.25, 146, 74, 6); ctx.fill();
  ctx.strokeStyle = '#33200f'; ctx.lineWidth = 3; rr(ctx, 662, 444 + open * 0.25, 146, 74, 6); ctx.stroke();
  if (f.drawerOpen) {
    ctx.fillStyle = '#2c1c10'; rr(ctx, 668, 436, 134, 20, 4); ctx.fill();
    if (!f.tookScissors) { ctx.strokeStyle = '#cfd8e6'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(700, 446); ctx.lineTo(726, 438); ctx.moveTo(700, 438); ctx.lineTo(726, 446); ctx.stroke(); }
    if (!f.tookSardine) { ctx.fillStyle = '#2e7d8c'; rr(ctx, 748, 436, 36, 15, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('FISH', 766, 447); }
  }
  circle(ctx, 735, 480 + open * 0.25, 8, '#d9a441');
  circle(ctx, 735, 480 + open * 0.25, 3.5, '#7a5210');
  // Logbook, open, with Bram's underlined rule.
  ctx.fillStyle = '#f2e6c4';
  ctx.beginPath(); ctx.moveTo(660, 418); ctx.quadraticCurveTo(692, 404, 716, 416);
  ctx.quadraticCurveTo(740, 404, 766, 418); ctx.lineTo(766, 386); ctx.quadraticCurveTo(740, 374, 716, 386);
  ctx.quadraticCurveTo(692, 374, 660, 386); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(716, 386); ctx.lineTo(716, 416); ctx.stroke();
  ctx.fillStyle = '#5a4632'; ctx.font = 'italic bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Oil, trim,', 688, 398); ctx.fillText('light, crank.', 742, 398);
  ctx.strokeStyle = '#b3543f'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(664, 406); ctx.lineTo(762, 406); ctx.stroke();
  // Radio with blinking lamp and sound arcs.
  ctx.fillStyle = '#3c2a4a'; rr(ctx, 770, 356, 88, 64, 9); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; rr(ctx, 770, 356, 88, 64, 9); ctx.stroke();
  circle(ctx, 792, 388, 17, '#241a38');
  ctx.strokeStyle = '#8c97a8'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(778, 388 + i * 6); ctx.lineTo(806, 388 + i * 6); ctx.stroke(); }
  const blink = Math.sin(state.t * 4) > 0;
  circle(ctx, 838, 372, 6, blink ? '#ff6b5e' : '#7a2c26');
  ctx.strokeStyle = '#cfd8e6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(846, 356); ctx.lineTo(884, 300); ctx.stroke();
  circle(ctx, 884, 300, 4, '#ffd97a');
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('RADIO', 814, 414);
  // Desk candle.
  ctx.fillStyle = '#f2e6c4'; rr(ctx, 634, 392, 14, 28, 3); ctx.fill();
  const flick = Math.sin(state.t * 11) * 2;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(641, 382 + flick * 0.3, 6, 11 + flick, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 641, 386, 22, 'rgba(255,180,80,0.18)');
}

function drawBarrel(ctx, t) {
  ctx.fillStyle = '#6d4a33';
  ctx.beginPath();
  ctx.moveTo(874, 404); ctx.quadraticCurveTo(862, 472, 874, 540);
  ctx.lineTo(954, 540); ctx.quadraticCurveTo(966, 472, 954, 404); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33200f'; ctx.lineWidth = 3;
  for (const y of [428, 472, 516]) {
    ctx.beginPath(); ctx.moveTo(866, y); ctx.quadraticCurveTo(914, y + 12, 962, y); ctx.stroke();
  }
  ctx.fillStyle = '#8a623f'; ctx.beginPath(); ctx.ellipse(914, 404, 42, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c18'; ctx.beginPath(); ctx.ellipse(914, 404, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Funnel resting in the bung hole.
  ctx.fillStyle = '#d98a2b';
  ctx.beginPath(); ctx.moveTo(884, 366); ctx.lineTo(944, 366); ctx.lineTo(920, 398); ctx.lineTo(908, 398); ctx.closePath(); ctx.fill();
  ctx.fillRect(908, 398, 12, 14);
  ctx.fillStyle = '#fff3d6'; rr(ctx, 884, 452, 60, 34, 5); ctx.fill();
  ctx.fillStyle = '#7a3b12'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP', 914, 468); ctx.fillText('OIL', 914, 484);
  // Drip.
  const drip = (t * 0.7) % 1;
  if (drip < 0.7) circle(ctx, 914, 414 + drip * 34, 3.5, 'rgba(255,190,90,0.9)');
}

function drawKettleTable(ctx, state) {
  ctx.fillStyle = '#4a2f22'; rr(ctx, 326, 492, 92, 14, 5); ctx.fill();
  ctx.fillRect(338, 506, 12, 34); ctx.fillRect(394, 506, 12, 34);
  ctx.fillStyle = '#2c3444'; rr(ctx, 344, 466, 56, 28, 6); ctx.fill();
  circle(ctx, 372, 480, 8, Math.sin(state.t * 6) > 0 ? '#ff8a5e' : '#b3543f');
  // Kettle body, spout, handle, steam.
  ctx.fillStyle = '#8c97a8';
  ctx.beginPath(); ctx.ellipse(372, 448, 30, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#66727f';
  ctx.beginPath(); ctx.moveTo(396, 442); ctx.lineTo(420, 424); ctx.lineTo(426, 434); ctx.lineTo(402, 454); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3c4656'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(372, 434, 20, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  circle(ctx, 372, 424, 6, '#3c4656');
  ctx.strokeStyle = 'rgba(230,245,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const rise = ((state.t * 0.55 + i * 0.5) % 1);
    ctx.beginPath();
    ctx.moveTo(424, 428 - rise * 34);
    ctx.quadraticCurveTo(432 + Math.sin(state.t * 3 + i) * 5, 414 - rise * 34, 424, 400 - rise * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TEA', 372, 524);
}

function drawCrate(ctx) {
  ctx.fillStyle = '#7a5638'; rr(ctx, 428, 512, 126, 80, 6); ctx.fill();
  ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 4;
  rr(ctx, 428, 512, 126, 80, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(428, 552); ctx.lineTo(554, 552); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(491, 512); ctx.lineTo(491, 592); ctx.stroke();
  ctx.strokeStyle = '#d9c49a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(491, 508, 34, 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(491, 500, 24, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SPARES', 491, 578);
}

function drawArmchair(ctx) {
  ctx.fillStyle = '#7a3348';
  rr(ctx, 168, 330, 132, 150, 34); ctx.fill();
  ctx.fillStyle = '#8f4159'; rr(ctx, 186, 348, 96, 112, 26); ctx.fill();
  ctx.fillStyle = '#7a3348';
  rr(ctx, 150, 420, 44, 96, 20); ctx.fill();
  rr(ctx, 274, 420, 44, 96, 20); ctx.fill();
  ctx.fillStyle = '#5e2739'; rr(ctx, 182, 486, 104, 42, 14); ctx.fill();
  ctx.fillStyle = '#d9a441';
  for (const [bx, by] of [[210, 382], [234, 382], [258, 382], [210, 420], [234, 420], [258, 420]]) circle(ctx, bx, by, 4, '#d9a441');
  // Footstool with Bram's bandaged ankle resting on it (leg drawn with Bram).
  ctx.fillStyle = '#5e2739'; rr(ctx, 286, 512, 74, 34, 12); ctx.fill();
  ctx.fillStyle = '#4a2f22'; ctx.fillRect(296, 546, 10, 22); ctx.fillRect(338, 546, 10, 22);
}

function drawFloorAndRug(ctx) {
  ctx.fillStyle = grad(ctx, 0, 532, 0, 604, [[0, '#4a3428'], [1, '#332216']]);
  ctx.fillRect(0, 532, 1280, 72);
  ctx.strokeStyle = 'rgba(20,12,6,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 98, 532); ctx.lineTo(i * 98 - 26, 604); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 568); ctx.lineTo(1280, 568); ctx.stroke();
  // Rug: deep red with a gold border and diamond pattern.
  ctx.fillStyle = '#7a2c3a';
  ctx.beginPath(); ctx.ellipse(640, 578, 330, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(640, 578, 312, 22, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  for (let i = 0; i < 7; i++) {
    const dx = 400 + i * 80;
    ctx.beginPath(); ctx.moveTo(dx, 566); ctx.lineTo(dx + 13, 578); ctx.lineTo(dx, 590); ctx.lineTo(dx - 13, 578); ctx.closePath(); ctx.fill();
  }
  // Cat cushion.
  ctx.fillStyle = '#2e7d8c';
  ctx.beginPath(); ctx.ellipse(775, 574, 74, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(775, 574, 60, 15, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawGreatLamp(ctx, state) {
  const f = state.flags; const t = state.t;
  const cx = 1106;
  // Iron pedestal and gear housing.
  ctx.fillStyle = '#26304a';
  ctx.beginPath(); ctx.moveTo(cx - 92, 540); ctx.lineTo(cx - 44, 408); ctx.lineTo(cx + 44, 408); ctx.lineTo(cx + 92, 540); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a2238'; rr(ctx, cx - 104, 532, 208, 20, 8); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 66, 540); ctx.lineTo(cx - 30, 416); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 66, 540); ctx.lineTo(cx + 30, 416); ctx.stroke();
  // Gear wheel, turning when the beam is on.
  const gearAngle = f.beamOn ? t * 0.9 : 0.4;
  ctx.save(); ctx.translate(cx - 58, 472); ctx.rotate(gearAngle);
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -38); ctx.stroke();
  }
  ctx.restore();
  circle(ctx, cx - 58, 472, 9, '#7a5210');
  // Crank handle, fitted or missing.
  if (f.crankFitted) {
    const a = f.beamOn ? t * 2.2 : 0.8;
    const hx = cx - 58 + Math.cos(a) * 44, hy = 472 + Math.sin(a) * 44;
    ctx.strokeStyle = '#cfd8e6'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 58, 472); ctx.lineTo(hx, hy); ctx.stroke();
    circle(ctx, hx, hy, 11, '#b3543f');
  } else {
    ctx.strokeStyle = 'rgba(255,217,122,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(cx - 58, 472, 46, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('CRANK?', cx - 58, 536);
  }
  // Reservoir with visible oil level.
  ctx.fillStyle = '#8a623f'; rr(ctx, cx - 58, 372, 116, 44, 12); ctx.fill();
  ctx.strokeStyle = '#4a2f22'; ctx.lineWidth = 3; rr(ctx, cx - 58, 372, 116, 44, 12); ctx.stroke();
  if (f.oilPoured) { ctx.fillStyle = '#ffb347'; rr(ctx, cx - 50, 386, 100, 22, 8); ctx.fill(); }
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(f.oilPoured ? 'OIL ✓' : 'OIL EMPTY', cx, 401);
  // Fresnel lens: stacked prism rings around the flame.
  const lensY = 128, lensH = 238;
  const glow = f.lampLit ? 0.55 + Math.sin(t * 9) * 0.08 : 0;
  if (f.lampLit) {
    const g = ctx.createRadialGradient(cx, lensY + lensH / 2, 8, cx, lensY + lensH / 2, 250);
    g.addColorStop(0, 'rgba(255,214,120,' + (0.75 * glow + 0.3) + ')');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - 250, lensY - 60, 500, 380);
  }
  for (let i = 0; i < 7; i++) {
    const y = lensY + i * (lensH / 7);
    const bulge = Math.sin((i + 0.5) / 7 * Math.PI) * 26;
    const wHalf = 74 + bulge;
    ctx.fillStyle = f.lampLit
      ? 'rgba(255,' + (196 - Math.abs(i - 3) * 14) + ',90,0.92)'
      : 'rgba(140,175,205,0.5)';
    ctx.beginPath();
    ctx.moveTo(cx - wHalf, y + lensH / 7 - 3);
    ctx.quadraticCurveTo(cx, y - 8, cx + wHalf, y + lensH / 7 - 3);
    ctx.quadraticCurveTo(cx, y + lensH / 7 + 10, cx - wHalf, y + lensH / 7 - 3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = f.lampLit ? 'rgba(255,240,190,0.9)' : 'rgba(220,240,255,0.65)';
    ctx.lineWidth = 2.5; ctx.stroke();
  }
  // Wick and flame at the heart of the lens.
  ctx.fillStyle = '#3a2c18'; rr(ctx, cx - 7, lensY + lensH - 34, 14, 34, 4); ctx.fill();
  if (f.lampLit) {
    const flick = Math.sin(t * 13) * 4;
    ctx.fillStyle = '#ff8a3d';
    ctx.beginPath();
    ctx.moveTo(cx - 19, lensY + lensH - 30);
    ctx.quadraticCurveTo(cx - 22, lensY + lensH - 78, cx + flick, lensY + lensH - 112 - flick);
    ctx.quadraticCurveTo(cx + 22, lensY + lensH - 78, cx + 19, lensY + lensH - 30);
    ctx.quadraticCurveTo(cx, lensY + lensH - 20, cx - 19, lensY + lensH - 30);
    ctx.fill();
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath();
    ctx.moveTo(cx - 10, lensY + lensH - 30);
    ctx.quadraticCurveTo(cx - 11, lensY + lensH - 62, cx + flick * 0.6, lensY + lensH - 84);
    ctx.quadraticCurveTo(cx + 11, lensY + lensH - 62, cx + 10, lensY + lensH - 30);
    ctx.quadraticCurveTo(cx, lensY + lensH - 24, cx - 10, lensY + lensH - 30);
    ctx.fill();
  } else {
    ctx.strokeStyle = f.wickTrimmed ? '#e8d9ae' : '#14100c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, lensY + lensH - 30); ctx.quadraticCurveTo(cx + 6, lensY + lensH - 52, cx + 2, lensY + lensH - 66); ctx.stroke();
    if (f.wickTrimmed) {
      ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('WICK ✓', cx + 62, lensY + lensH - 52);
    }
  }
  // Brass cap and finial.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.moveTo(cx - 104, lensY + 6); ctx.quadraticCurveTo(cx, lensY - 52, cx + 104, lensY + 6); ctx.closePath(); ctx.fill();
  ctx.fillRect(cx - 104, lensY + 2, 208, 12);
  circle(ctx, cx, lensY - 44, 11, '#d9a441');
  ctx.strokeStyle = '#7a5210'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - 96, lensY + 14); ctx.lineTo(cx - 96, lensY + lensH); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 96, lensY + 14); ctx.lineTo(cx + 96, lensY + lensH); ctx.stroke();
  if (f.beamOn) drawBeam(ctx, state, cx, lensY + lensH / 2);
}

function drawBeam(ctx, state, cx, cy) {
  const t = state.t;
  const angle = Math.sin(t * 0.85) * 0.42;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI + angle);
  const g = ctx.createLinearGradient(0, 0, 820, 0);
  g.addColorStop(0, 'rgba(255,236,175,0.72)');
  g.addColorStop(0.55, 'rgba(255,232,160,0.34)');
  g.addColorStop(1, 'rgba(255,232,160,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(820, -150); ctx.lineTo(820, 150); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawHangingLanterns(ctx, t) {
  for (const [lx, phase] of [[250, 0], [640, 2], [900, 4]]) {
    const sway = Math.sin(t * 1.1 + phase) * 7;
    ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 56); ctx.lineTo(lx + sway, 104); ctx.stroke();
    circle(ctx, lx + sway, 122, 30, 'rgba(255,190,100,0.20)');
    ctx.fillStyle = '#2c3444'; rr(ctx, lx + sway - 14, 104, 28, 36, 7); ctx.fill();
    ctx.fillStyle = '#ffd97a'; rr(ctx, lx + sway - 9, 110, 18, 24, 5); ctx.fill();
  }
}
