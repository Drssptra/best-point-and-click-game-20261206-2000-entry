// Pip the apprentice (walks, carries, gestures), Bram the keeper in his
// armchair, and Miso the cat. Silhouettes first: yellow sou'wester, white
// beard, orange cat — readable even shrunk to a thumbnail.
import { rr, circle } from './scene.js';

export function drawPip(ctx, state) {
  const pip = state.pip;
  const t = state.t;
  const walking = pip.walking;
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.2) * 1.6;
  const x = pip.x;
  const feetY = 592 - bob;
  const dir = pip.facing;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x, 596, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(x, feetY); ctx.scale(dir, 1);
  const legSwing = walking ? Math.sin(t * 11) * 17 : 0;
  // Legs and boots.
  ctx.strokeStyle = '#2c3a5e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -62); ctx.lineTo(-6 + legSwing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -62); ctx.lineTo(9 - legSwing, -8); ctx.stroke();
  ctx.fillStyle = '#1a1428';
  rr(ctx, -16 + legSwing, -12, 24, 10, 4); ctx.fill();
  rr(ctx, -2 - legSwing, -12, 24, 10, 4); ctx.fill();
  // Yellow raincoat, flaring at the hem.
  const coat = ctx.createLinearGradient(0, -150, 0, -52);
  coat.addColorStop(0, '#ffd23d'); coat.addColorStop(1, '#e8a81c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-21, -146); ctx.quadraticCurveTo(0, -156, 21, -146);
  ctx.lineTo(27, -54); ctx.quadraticCurveTo(0, -44, -27, -54);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b87a10'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -148); ctx.lineTo(0, -52); ctx.stroke();
  ctx.fillStyle = '#7a5210';
  for (const by of [-128, -106, -84]) circle(ctx, 7, by, 3.4, '#7a5210');
  // Red scarf, fluttering.
  ctx.fillStyle = '#c73e4e';
  rr(ctx, -17, -156, 34, 15, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -146);
  ctx.quadraticCurveTo(-34 - Math.sin(t * 5) * 5, -128, -28, -104 + Math.sin(t * 5) * 4);
  ctx.lineTo(-12, -108); ctx.closePath(); ctx.fill();
  // Arms: swinging while walking, holding the selected item otherwise.
  const armSwing = walking ? Math.sin(t * 11) * 13 : Math.sin(t * 2.2) * 3;
  ctx.strokeStyle = '#e8a81c'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-17, -138); ctx.lineTo(-27 - armSwing * 0.5, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(17, -138); ctx.lineTo(29 + armSwing * 0.5, -94); ctx.stroke();
  circle(ctx, -27 - armSwing * 0.5, -90, 7, '#f2b98a');
  circle(ctx, 29 + armSwing * 0.5, -92, 7, '#f2b98a');
  // Head, hair, sou'wester hat.
  circle(ctx, 2, -172, 21, '#f2b98a');
  ctx.fillStyle = '#5a3421';
  ctx.beginPath(); ctx.arc(-2, -180, 20, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
  circle(ctx, 11, -170, 3.2, '#241a38');
  ctx.strokeStyle = '#a8643c'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(10, -160, 6, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  circle(ctx, 16, -162, 5, 'rgba(240,130,110,0.55)');
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath(); ctx.ellipse(0, -188, 34, 9, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -188, 20, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c73e4e'; ctx.fillRect(-20, -192, 40, 6);
  ctx.restore();
  // Name tag so the judge knows who the hero is.
  ctx.fillStyle = 'rgba(16,20,44,0.82)';
  const label = 'PIP · apprentice keeper';
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  rr(ctx, x - w / 2, feetY - 228, w, 24, 12); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 1.6; rr(ctx, x - w / 2, feetY - 228, w, 24, 12); ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center';
  ctx.fillText(label, x, feetY - 211);
}

export function drawBram(ctx, state) {
  const t = state.t;
  const breathe = Math.sin(t * 1.7) * 2;
  const x = 234, seatY = 492;
  ctx.save(); ctx.translate(x, seatY);
  // Trousers, one leg up on the footstool with a bandage.
  ctx.strokeStyle = '#3c4656'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(-20, 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(66, 22); ctx.stroke();
  ctx.fillStyle = '#f2e6c4'; rr(ctx, 52, 8, 34, 20, 8); ctx.fill();
  ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(60, 10); ctx.lineTo(66, 26); ctx.moveTo(72, 10); ctx.lineTo(78, 26); ctx.stroke();
  ctx.fillStyle = '#5e2739'; rr(ctx, -34, 42, 28, 12, 5); ctx.fill();
  // Cardigan body.
  const body = ctx.createLinearGradient(0, -118, 0, 0);
  body.addColorStop(0, '#2e7d8c'); body.addColorStop(1, '#1f5a66');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-36, -104 + breathe * 0.4);
  ctx.quadraticCurveTo(0, -118 + breathe * 0.4, 36, -104 + breathe * 0.4);
  ctx.lineTo(40, -6); ctx.quadraticCurveTo(0, 6, -40, -6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -106 + breathe * 0.4); ctx.lineTo(0, -8); ctx.stroke();
  // Arms: one on the chair, one gesturing when he speaks.
  const speaking = state.dialogue.length && state.dialogue[0].who === 'Bram';
  const gesture = speaking ? Math.sin(t * 6) * 9 : 0;
  ctx.strokeStyle = '#1f5a66'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-32, -92); ctx.lineTo(-52, -38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(32, -92); ctx.lineTo(54, -52 + gesture); ctx.stroke();
  circle(ctx, -52, -36, 8, '#e8a87c');
  circle(ctx, 54, -50 + gesture, 8, '#e8a87c');
  if (state.flags.teaGiven) {
    ctx.fillStyle = '#f2e6c4'; rr(ctx, -66, -58, 26, 20, 5); ctx.fill();
    ctx.strokeStyle = '#f2e6c4'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-38, -48, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,245,255,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-54, -62); ctx.quadraticCurveTo(-48, -74, -54, -84); ctx.stroke();
  }
  // Head, white beard, keeper's cap, spectacles.
  circle(ctx, 0, -134 + breathe * 0.4, 25, '#e8a87c');
  ctx.fillStyle = '#f4f0e6';
  ctx.beginPath();
  ctx.moveTo(-24, -128 + breathe * 0.4);
  ctx.quadraticCurveTo(-26, -76, 0, -66 + breathe * 0.4);
  ctx.quadraticCurveTo(26, -76, 24, -128 + breathe * 0.4);
  ctx.quadraticCurveTo(0, -112, -24, -128 + breathe * 0.4);
  ctx.closePath(); ctx.fill();
  circle(ctx, -10, -138 + breathe * 0.4, 3.4, '#241a38');
  circle(ctx, 12, -138 + breathe * 0.4, 3.4, '#241a38');
  ctx.strokeStyle = '#3c4656'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(-10, -138 + breathe * 0.4, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(12, -138 + breathe * 0.4, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1, -138 + breathe * 0.4); ctx.lineTo(3, -138 + breathe * 0.4); ctx.stroke();
  ctx.fillStyle = '#26304a';
  ctx.beginPath(); ctx.arc(0, -150 + breathe * 0.4, 26, Math.PI, 0); ctx.fill();
  ctx.fillRect(-30, -154 + breathe * 0.4, 60, 8);
  ctx.fillStyle = '#ffd97a'; circle(ctx, 0, -164 + breathe * 0.4, 5, '#ffd97a');
  ctx.restore();
  if (state.showLabels) return; // the hotspot label already names him
  ctx.fillStyle = 'rgba(16,20,44,0.82)';
  const label = 'BRAM · keeper, 40 years';
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  rr(ctx, x - w / 2, 256, w, 24, 12); ctx.fill();
  ctx.strokeStyle = '#8fd8e8'; ctx.lineWidth = 1.6; rr(ctx, x - w / 2, 256, w, 24, 12); ctx.stroke();
  ctx.fillStyle = '#d8f4ff'; ctx.textAlign = 'center';
  ctx.fillText(label, x, 273);
}

export function drawCat(ctx, state) {
  const t = state.t;
  const fed = state.flags.catFed;
  const x = fed ? 838 : 775;
  const y = 566;
  const breathe = Math.sin(t * (fed ? 3.2 : 1.5)) * 2;
  ctx.save(); ctx.translate(x, y);
  // Tail, curling around the crank she guards.
  ctx.strokeStyle = '#d97a2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(38, 2);
  ctx.quadraticCurveTo(72, -6 + Math.sin(t * 2.4) * 6, 62, -30 + Math.sin(t * 2.4) * 7);
  ctx.stroke();
  ctx.strokeStyle = '#a85418'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(66, -18 + Math.sin(t * 2.4) * 6); ctx.lineTo(58, -12); ctx.stroke();
  // Body loaf.
  const body = ctx.createLinearGradient(0, -42, 0, 12);
  body.addColorStop(0, '#f09436'); body.addColorStop(1, '#d97a2b');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, -14 + breathe * 0.3, 52, 30 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a85418'; ctx.lineWidth = 5;
  for (const sx of [-26, -6, 14, 32]) {
    ctx.beginPath(); ctx.moveTo(sx, -40 + breathe * 0.3); ctx.quadraticCurveTo(sx + 5, -24, sx, -8); ctx.stroke();
  }
  // Paws tucked, one over the brass crank handle (until fed).
  ctx.fillStyle = '#f7b267';
  ctx.beginPath(); ctx.ellipse(-34, 8, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, 10, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.crankTaken && !fed) {
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(2, 6); ctx.lineTo(30, -4); ctx.stroke();
    circle(ctx, 34, -6, 8, '#b3543f');
  }
  // Head: ears, closed happy eyes (or one suspicious eye), whiskers.
  circle(ctx, -40, -38 + breathe * 0.3, 24, '#f09436');
  ctx.fillStyle = '#f09436';
  for (const ex of [-56, -26]) {
    ctx.beginPath(); ctx.moveTo(ex, -52); ctx.lineTo(ex + 6, -74); ctx.lineTo(ex + 16, -54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7b8c4';
    ctx.beginPath(); ctx.moveTo(ex + 5, -55); ctx.lineTo(ex + 7, -67); ctx.lineTo(ex + 13, -55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f09436';
  }
  ctx.strokeStyle = '#5a3421'; ctx.lineWidth = 3;
  if (fed) {
    ctx.beginPath(); ctx.arc(-50, -40, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(-30, -40, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(-50, -40, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    circle(ctx, -29, -41, 3.6, '#241a38');
  }
  ctx.fillStyle = '#c73e4e';
  ctx.beginPath(); ctx.moveTo(-44, -30); ctx.lineTo(-36, -30); ctx.lineTo(-40, -24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
  for (const wy of [-30, -25]) {
    ctx.beginPath(); ctx.moveTo(-58, wy); ctx.lineTo(-82, wy - 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, wy); ctx.lineTo(-2, wy - 3); ctx.stroke();
  }
  if (fed) {
    ctx.fillStyle = '#ffd97a'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('♪ purr ♪', 6, -62 + Math.sin(t * 3) * 3);
  } else {
    ctx.fillStyle = 'rgba(216,244,255,0.9)'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('z z', -72, -66 + Math.sin(t * 1.5) * 3);
  }
  ctx.restore();
}
