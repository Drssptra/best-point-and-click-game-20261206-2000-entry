// Heads-up display: objective banner with stage pips, verb bar, inventory
// strip with drawn item icons, dialogue box with choices, hotspot labels
// and a cursor that always says what will answer back.
import { rr, circle, drawOilCan } from './scene.js';
import { ITEMS, nextObjective, stagePips } from './story.js';
import { HOTSPOTS, verbPhrase } from './hotspots.js';

export const VERBS = [
  { id: 'walk', label: 'WALK', key: '1' },
  { id: 'look', label: 'LOOK', key: '2' },
  { id: 'use', label: 'USE', key: '3' },
  { id: 'talk', label: 'TALK', key: '4' },
];
export const PANEL_Y = 604;
export const SLOT = { x: 430, y: 620, w: 96, h: 90, gap: 8, count: 7 };

export function verbAt(x, y) {
  for (let i = 0; i < VERBS.length; i++) {
    const bx = 18 + i * 98, by = 620;
    if (x >= bx && x <= bx + 90 && y >= by && y <= by + 52) return VERBS[i].id;
  }
  return null;
}
export function slotAt(x, y) {
  for (let i = 0; i < SLOT.count; i++) {
    const sx = SLOT.x + i * (SLOT.w + SLOT.gap);
    if (x >= sx && x <= sx + SLOT.w && y >= SLOT.y && y <= SLOT.y + SLOT.h) return i;
  }
  return -1;
}
export function choiceAt(state, x, y) {
  if (!state.choices) return -1;
  for (let i = 0; i < state.choices.length; i++) {
    const cy = 338 + i * 42;
    if (x >= 170 && x <= 690 && y >= cy && y <= cy + 36) return i;
  }
  return -1;
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawDialogue(ctx, state);
  drawBottomPanel(ctx, state);
  if (state.flags.beamOn) drawEndingBanner(ctx, state);
  drawCursor(ctx, state);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(13,17,40,0.94)'; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(0, 54, 1280, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('✦ THE LAST LIGHT', 18, 37);
  ctx.fillStyle = '#9fd8e8'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('a point & click rescue', 268, 37);
  // Objective, always visible, big enough to read shrunk.
  const objective = nextObjective(state.flags, state.inventory);
  ctx.fillStyle = 'rgba(255,217,122,0.14)';
  rr(ctx, 452, 7, 560, 42, 12); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 1.6; rr(ctx, 452, 7, 560, 42, 12); ctx.stroke();
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 17.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('⚑ ' + objective, 732, 35, 548);
  // Stage pips: Oil → Trim → Light → Crank → Beam.
  const pips = stagePips(state.flags);
  pips.forEach((pip, i) => {
    const px = 1042 + i * 46;
    circle(ctx, px, 21, 11, pip.done ? '#57c785' : 'rgba(255,255,255,0.16)');
    ctx.strokeStyle = pip.done ? '#b8ffd2' : 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px, 21, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = pip.done ? '#0d2b1a' : '#aab6d8';
    ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(pip.done ? '✓' : String(i + 1), px, 25);
    ctx.fillStyle = pip.done ? '#b8ffd2' : '#8c97b8'; ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(pip.label, px, 47);
    if (i < pips.length - 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + 13, 21); ctx.lineTo(px + 33, 21); ctx.stroke();
    }
  });
}

function drawHotspotMarkers(ctx, state) {
  const hover = state.hover;
  for (const spot of HOTSPOTS) {
    const isHover = hover && hover.id === spot.id;
    if (isHover) {
      ctx.strokeStyle = 'rgba(255,217,122,0.95)'; ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 7]);
      rr(ctx, spot.x, spot.y, spot.w, spot.h, 14); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (state.showLabels || isHover) {
      ctx.font = 'bold 16px Georgia, serif';
      const w = ctx.measureText(spot.name).width + 22;
      const lx = Math.min(1264 - w, Math.max(8, spot.x + spot.w / 2 - w / 2));
      const ly = Math.max(62, spot.labelY);
      ctx.fillStyle = isHover ? 'rgba(122,82,16,0.95)' : 'rgba(13,17,40,0.88)';
      rr(ctx, lx, ly, w, 27, 13); ctx.fill();
      ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 1.6; rr(ctx, lx, ly, w, 27, 13); ctx.stroke();
      ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center';
      ctx.fillText(spot.name, lx + w / 2, ly + 19);
    } else {
      // A gentle sparkle says "this answers back" without clutter.
      const pulse = 0.55 + Math.sin(state.t * 3 + spot.x) * 0.35;
      const sx = spot.x + spot.w / 2, sy = spot.y + 16;
      ctx.fillStyle = 'rgba(255,217,122,' + pulse + ')';
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4.5, -4.5, 9, 9); ctx.restore();
    }
  }
}

const PORTRAITS = {
  Pip: { bg: '#e8a81c', face: '#f2b98a', mark: 'P' },
  Bram: { bg: '#2e7d8c', face: '#e8a87c', mark: 'B' },
  Radio: { bg: '#3c2a4a', face: '#8fd8e8', mark: '♪' },
  Logbook: { bg: '#8a6d3b', face: '#f2e6c4', mark: '§' },
};

function drawDialogue(ctx, state) {
  if (state.choices && state.dialogue.length === 0) return;
  if (!state.dialogue.length && !state.choices) return;
  const x = 110, y = 472, w = 620, h = 118;
  ctx.fillStyle = 'rgba(10,13,34,0.93)';
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.5; rr(ctx, x, y, w, h, 18); ctx.stroke();
  if (state.dialogue.length) {
    const line = state.dialogue[0];
    const p = PORTRAITS[line.who] || PORTRAITS.Pip;
    circle(ctx, x + 52, y + 59, 36, p.bg);
    circle(ctx, x + 52, y + 56, 21, p.face);
    if (line.who === 'Bram') {
      ctx.fillStyle = '#f4f0e6';
      ctx.beginPath(); ctx.moveTo(x + 32, y + 56); ctx.quadraticCurveTo(x + 52, y + 92, x + 72, y + 56);
      ctx.quadraticCurveTo(x + 52, y + 68, x + 32, y + 56); ctx.fill();
    }
    if (line.who === 'Pip') {
      ctx.fillStyle = '#ffd23d';
      ctx.beginPath(); ctx.ellipse(x + 52, y + 40, 27, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 52, y + 40, 15, Math.PI, 0); ctx.fill();
      circle(ctx, x + 59, y + 56, 2.6, '#241a38');
    }
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(line.who.toUpperCase(), x + 104, y + 32);
    ctx.fillStyle = '#fff8e6'; ctx.font = '20px Georgia, serif';
    wrapText(ctx, '“' + line.text + '”', x + 104, y + 60, w - 128, 25, 3);
    ctx.fillStyle = '#9fd8e8'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'right';
    const more = state.dialogue.length > 1 ? 'click ▸' : (state.choices ? 'choose below ▾' : 'click to close');
    ctx.fillText(more, x + w - 18, y + h - 14);
  }
  if (state.choices && state.dialogue.length <= 1) {
    state.choices.forEach((choice, i) => {
      const cy = 338 + i * 42;
      const hovered = state.mouse.x >= 170 && state.mouse.x <= 690 && state.mouse.y >= cy && state.mouse.y <= cy + 36;
      ctx.fillStyle = hovered ? 'rgba(122,82,16,0.97)' : 'rgba(20,26,56,0.95)';
      rr(ctx, 170, cy, 520, 36, 18); ctx.fill();
      ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2; rr(ctx, 170, cy, 520, 36, 18); ctx.stroke();
      ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(choice.label, 430, cy + 25);
    });
  }
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1; line = word;
      if (lines >= maxLines) return;
    } else line = trial;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function drawBottomPanel(ctx, state) {
  ctx.fillStyle = 'rgba(13,17,40,0.97)'; ctx.fillRect(0, PANEL_Y, 1280, 720 - PANEL_Y);
  ctx.fillStyle = '#ffd97a'; ctx.fillRect(0, PANEL_Y, 1280, 2);
  // Verb bar.
  ctx.fillStyle = '#8c97b8'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('VERB  (keys 1–4)', 18, 616);
  VERBS.forEach((verb, i) => {
    const bx = 18 + i * 98, by = 620;
    const active = state.verb === verb.id && !state.selected;
    ctx.fillStyle = active ? '#7a5210' : 'rgba(255,255,255,0.08)';
    rr(ctx, bx, by, 90, 52, 12); ctx.fill();
    ctx.strokeStyle = active ? '#ffd97a' : 'rgba(255,255,255,0.3)'; ctx.lineWidth = active ? 2.5 : 1.5;
    rr(ctx, bx, by, 90, 52, 12); ctx.stroke();
    ctx.fillStyle = active ? '#fff3d6' : '#c8d2ee';
    ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(verb.label, bx + 45, by + 34);
  });
  ctx.fillStyle = '#8c97b8'; ctx.font = '14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('H: labels · M: sound', 18, 696);
  ctx.fillText('click floor to walk', 18, 714);
  // Inventory strip.
  ctx.fillStyle = '#8c97b8'; ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(state.selected ? 'USING: ' + ITEMS[state.selected].name + ' — click a hotspot (Esc cancels)' : 'INVENTORY — click an item, then a hotspot', SLOT.x, 616);
  for (let i = 0; i < SLOT.count; i++) {
    const sx = SLOT.x + i * (SLOT.w + SLOT.gap);
    const id = state.inventory[i];
    const selected = id && state.selected === id;
    ctx.fillStyle = selected ? 'rgba(122,82,16,0.95)' : 'rgba(255,255,255,0.07)';
    rr(ctx, sx, SLOT.y + 4, SLOT.w, SLOT.h - 6, 12); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97a' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, SLOT.y + 4, SLOT.w, SLOT.h - 6, 12); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, sx + SLOT.w / 2, SLOT.y + 40);
      ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'center';
      wrapText(ctx, ITEMS[id].name, sx + SLOT.w / 2, SLOT.y + 76, SLOT.w - 8, 15, 2);
      ctx.textAlign = 'left';
    }
  }
}

export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-12, -8, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(20, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(22, 8); ctx.moveTo(18, 18); ctx.lineTo(27, 14); ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#b3543f'; rr(ctx, -24, -6, 48, 28, 5); ctx.fill();
    ctx.fillStyle = '#fff3d6'; rr(ctx, -24, 2, 48, 12, 3); ctx.fill();
    ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(dx, -4); ctx.lineTo(dx + 4, -22); ctx.stroke(); circle(ctx, dx + 4, -24, 5, '#ff6b5e'); }
  } else if (id === 'canEmpty' || id === 'canFull') {
    drawOilCan(ctx, 0, -14, 0.92, id === 'canFull');
  } else if (id === 'scissors') {
    ctx.strokeStyle = '#cfd8e6'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 16); ctx.lineTo(20, -20); ctx.moveTo(16, 16); ctx.lineTo(-20, -20); ctx.stroke();
    ctx.strokeStyle = '#c73e4e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-19, 20, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(19, 20, 8, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'sardine') {
    ctx.fillStyle = '#2e7d8c'; rr(ctx, -26, -14, 52, 32, 7); ctx.fill();
    ctx.fillStyle = '#fff3d6'; rr(ctx, -26, -4, 52, 14, 3); ctx.fill();
    ctx.fillStyle = '#1f5a66'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('SARDINE', 0, 7);
    ctx.fillStyle = '#cfd8e6';
    ctx.beginPath(); ctx.ellipse(0, -8, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(20, -13); ctx.lineTo(20, -3); ctx.closePath(); ctx.fill();
  } else if (id === 'crank') {
    ctx.strokeStyle = '#cfd8e6'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 16); ctx.lineTo(8, -8); ctx.lineTo(8, -22); ctx.stroke();
    circle(ctx, -20, 16, 8, '#8c97a8');
    ctx.fillStyle = '#b3543f'; rr(ctx, -2, -30, 20, 13, 6); ctx.fill();
  } else if (id === 'tea') {
    ctx.fillStyle = '#f2e6c4'; rr(ctx, -18, -12, 36, 30, 6); ctx.fill();
    ctx.strokeStyle = '#f2e6c4'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(22, 3, 10, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(0, -12, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,255,0.9)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-6, -20); ctx.quadraticCurveTo(0, -30, -6, -38); ctx.stroke();
  }
  ctx.restore();
}

function drawEndingBanner(ctx, state) {
  const pulse = 0.92 + Math.sin(state.t * 3) * 0.08;
  ctx.save(); ctx.translate(560, 116); ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(13,43,26,0.94)';
  rr(ctx, -310, -42, 620, 84, 20); ctx.fill();
  ctx.strokeStyle = '#57c785'; ctx.lineWidth = 3; rr(ctx, -310, -42, 620, 84, 20); ctx.stroke();
  ctx.fillStyle = '#d8ffe6'; ctx.font = 'bold 32px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('✦ THE FERRY PASSES SAFE ✦', 0, -4);
  ctx.fillStyle = '#b8ffd2'; ctx.font = 'bold 17px Georgia, serif';
  const seconds = Math.max(1, Math.round(state.endedAt || state.t));
  ctx.fillText('Oil → trim → light → crank → beam · ' + seconds + 's · ' + state.clicks + ' clicks · press R to play again', 0, 28);
  ctx.restore();
}

function drawCursor(ctx, state) {
  const { x, y } = state.mouse;
  if (x < 0) return;
  const hover = state.hover;
  const itemName = state.selected ? ITEMS[state.selected].name : null;
  let label = null;
  if (hover && y < PANEL_Y && choiceAt(state, x, y) < 0) label = verbPhrase(state.verb, hover, itemName);
  else if (y >= PANEL_Y) label = null;
  else if (itemName) label = 'Use ' + itemName + ' on…';
  // Lantern cursor.
  ctx.save(); ctx.translate(x, y);
  circle(ctx, 0, 6, 17, 'rgba(255,205,100,0.25)');
  ctx.fillStyle = '#2c3444'; rr(ctx, -8, -8, 16, 22, 5); ctx.fill();
  ctx.fillStyle = hover ? '#ffe9a0' : '#ffd97a'; rr(ctx, -5, -4, 10, 14, 3); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -10, 6, Math.PI, 0); ctx.stroke();
  ctx.restore();
  if (label) {
    ctx.font = 'bold 17px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const lx = Math.min(1272 - w, x + 20);
    const ly = Math.max(62, y - 44);
    ctx.fillStyle = 'rgba(13,17,40,0.95)';
    rr(ctx, lx, ly, w, 32, 16); ctx.fill();
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2; rr(ctx, lx, ly, w, 32, 16); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, ly + 22);
  }
}
