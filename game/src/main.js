// Boot, input and the frame loop for The Last Light.
// Click a hotspot and Pip walks there, then acts. Click the floor to walk.
// Verbs on keys 1-4, H toggles hotspot labels, M mutes, R restarts.
import { drawRoom } from './scene.js';
import { drawPip, drawBram, drawCat } from './characters.js';
import { drawHud, verbAt, slotAt, choiceAt, PANEL_Y } from './hud.js';
import { hotspotAt } from './hotspots.js';
import { freshFlags, applyAction, say, ITEMS } from './story.js';
import { stageShot } from './shots.js';
import { startAudio, playSfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;

function freshState() {
  return {
    t: 0, clicks: 0, endedAt: 0,
    flags: freshFlags(),
    inventory: ['key', 'matches'],
    verb: 'use', selected: null,
    pip: { x: 560, tx: 560, facing: 1, walking: false, hurry: false, pending: null, stepTimer: 0 },
    mouse: { x: -100, y: -100 }, hover: null,
    dialogue: [], choices: null, keepChoices: false,
    showLabels: false, sfx: [], walkMarker: null,
  };
}

let state = freshState();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  state.t = Math.max(state.t, 12.4);
}
if (!shot) {
  say(state, [
    ['Bram', 'Pip! Lamp is out, my ankle is twisted, and the Marigold is coming in blind. My hands shake too much — yours must do it.'],
    ['Pip', 'Oil, trim, light, crank. I know the order, Bram. Hold on, Marigold — we are coming.'],
  ]);
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

function walkTo(x, pending) {
  const pip = state.pip;
  pip.tx = Math.max(120, Math.min(980, x));
  pip.facing = pip.tx >= pip.x ? 1 : -1;
  pip.walking = Math.abs(pip.tx - pip.x) > 6;
  pip.hurry = Math.abs(pip.tx - pip.x) > 380; // long crossings: Pip breaks into a run, no dead waiting
  pip.pending = pending || null;
  if (!pip.walking && pending) { pip.pending = null; pending(); }
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(event);
  state.mouse = p;
  state.hover = p.y < PANEL_Y ? hotspotAt(p.x, p.y) : null;
  canvas.style.cursor = state.hover || p.y >= PANEL_Y ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  startAudio();
  const p = toGameCoords(event);
  state.mouse = p;

  // Dialogue choices first, then advancing dialogue.
  const choiceIndex = choiceAt(state, p.x, p.y);
  if (choiceIndex >= 0 && state.dialogue.length <= 1) {
    const choice = state.choices[choiceIndex];
    state.choices = null; state.dialogue = [];
    playSfx('talk');
    choice.run();
    return;
  }
  if (state.dialogue.length && p.y >= 472 && p.y <= 590 && p.x >= 110 && p.x <= 730) {
    state.dialogue.shift();
    playSfx('look');
    if (!state.dialogue.length && !state.keepChoices) state.choices = null;
    state.keepChoices = false;
    return;
  }
  if (state.dialogue.length > 1) { state.dialogue.shift(); return; }

  // Bottom panel: verbs and inventory.
  if (p.y >= PANEL_Y) {
    const verb = verbAt(p.x, p.y);
    if (verb) { state.verb = verb; state.selected = null; playSfx('look'); return; }
    const slot = slotAt(p.x, p.y);
    if (slot >= 0 && state.inventory[slot]) {
      const id = state.inventory[slot];
      if (state.selected === id) {
        say(state, [['Pip', ITEMS[id].name + '. ' + ITEMS[id].hint]]);
        state.selected = null;
      } else {
        state.selected = id; playSfx('pickup');
      }
      return;
    }
    return;
  }

  const spot = hotspotAt(p.x, p.y);
  if (!spot) {
    state.selected = null;
    state.walkMarker = { x: p.x, y: Math.max(500, Math.min(596, p.y)), t: state.t };
    walkTo(p.x, null);
    return;
  }
  const verb = state.selected ? 'use' : state.verb;
  const itemId = state.selected;
  if (verb === 'walk' && !itemId) {
    state.walkMarker = { x: spot.standX, y: 592, t: state.t };
    walkTo(spot.standX, null);
    return;
  }
  // Pip walks to the hotspot, then acts — responsive, never teleporting.
  walkTo(spot.standX, () => {
    state.pip.facing = spot.x + spot.w / 2 >= state.pip.x ? 1 : -1;
    applyAction(state, verb, spot, itemId);
  });
});

window.addEventListener('keydown', (event) => {
  startAudio();
  const key = event.key.toLowerCase();
  const verbs = { 1: 'walk', 2: 'look', 3: 'use', 4: 'talk' };
  if (verbs[key]) { state.verb = verbs[key]; state.selected = null; }
  else if (key === 'h') state.showLabels = !state.showLabels;
  else if (key === 'm') setMuted(!isMuted());
  else if (key === 'escape') { state.selected = null; state.choices = null; }
  else if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (state.dialogue.length) state.dialogue.shift();
  } else if (key === 'r') {
    const labels = state.showLabels;
    state = freshState();
    state.showLabels = labels;
    say(state, [['Pip', 'Again, then. Oil, trim, light, crank — and this time, faster.']]);
  } else if (key === 'arrowleft' || key === 'a') walkTo(state.pip.x - 130, null);
  else if (key === 'arrowright' || key === 'd') walkTo(state.pip.x + 130, null);
});

function update(dt) {
  state.t += dt;
  const pip = state.pip;
  if (pip.walking) {
    const dx = pip.tx - pip.x;
    const step = (pip.hurry ? 470 : 300) * dt;
    if (Math.abs(dx) <= step) {
      pip.x = pip.tx; pip.walking = false; pip.hurry = false;
      const pending = pip.pending; pip.pending = null;
      if (pending) pending();
    } else {
      pip.x += Math.sign(dx) * step;
      pip.facing = dx > 0 ? 1 : -1;
      pip.stepTimer -= dt;
      if (pip.stepTimer <= 0) { pip.stepTimer = 0.28; playSfx('step'); }
    }
  }
  while (state.sfx.length) playSfx(state.sfx.shift());
}

function draw() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW; canvas.height = targetH;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a0f22'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  drawRoom(ctx, state);
  drawBram(ctx, state);
  drawCat(ctx, state);
  if (state.walkMarker && state.t - state.walkMarker.t < 0.9) {
    const age = state.t - state.walkMarker.t;
    ctx.strokeStyle = 'rgba(255,217,122,' + (0.9 - age) + ')'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(state.walkMarker.x, state.walkMarker.y, 12 + age * 30, 4 + age * 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawPip(ctx, state);
  drawHud(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else { state.t += dt * 0.25; while (state.sfx.length) state.sfx.shift(); }
  draw();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for playtesting and screenshot staging checks.
window.lastLight = { get state() { return state; }, applyAction, hotspotAt };
