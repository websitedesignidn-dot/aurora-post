// Aurora Post — Night Mail over the Ice Isles.
// Game state, input, mission logic (five timed mail drops, star charts,
// ice-runway landing) and the render loop tying world/aircraft/HUD together.

import { DROPS, CHARTS, RUNWAY, WORLD } from './config.js';
import { newPlane, stepFlight, groundAt, judgeTouchdown } from './physics.js';
import { makeCamera, drawWorld, drawSnow } from './world.js';
import { drawChasePlane, drawCockpit } from './aircraft.js';
import { drawHud, drawTitle, drawEnd, drawPause } from './hud.js';
import { PostAudio } from './audio.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const audio = new PostAudio();

const game = {
  state: 'title', // title | flying | paused | ended
  mode: 'chase', // chase | cockpit
  plane: newPlane(),
  drops: DROPS,
  dropIndex: 0,
  charts: CHARTS.map((c) => ({ ...c, taken: false })),
  chartsTaken: 0,
  score: 0,
  elapsed: 0,
  legTime: 0,
  message: '',
  messageT: 0,
  satchel: null, // falling mail {x,y,z,vy}
  won: false,
  endNote: '',
  target: null,
  stallBeep: 0,
};

function refreshTarget() {
  if (game.dropIndex < DROPS.length) {
    const d = DROPS[game.dropIndex];
    game.target = {
      kind: 'drop', x: d.x, y: 150, z: d.z,
      label: `Deliver to ${d.island}`, short: d.island,
    };
  } else {
    game.target = {
      kind: 'runway', x: RUNWAY.x, y: 20, z: RUNWAY.z + 180,
      label: 'Land on the Lastlight ice strip', short: 'ICE STRIP',
    };
  }
}

function say(text, seconds = 3.4) {
  game.message = text;
  game.messageT = seconds;
}

function reset() {
  game.plane = newPlane();
  game.dropIndex = 0;
  game.charts = CHARTS.map((c) => ({ ...c, taken: false }));
  game.chartsTaken = 0;
  game.score = 0;
  game.elapsed = 0;
  game.legTime = 0;
  game.satchel = null;
  game.won = false;
  game.endNote = '';
  refreshTarget();
}

function startRun() {
  reset();
  game.state = 'flying';
  audio.ensure();
  say('Brinewick is waiting — follow the gold diamond north-west', 4.2);
}

// ---- Input ---------------------------------------------------------------
const keys = new Set();
let mouseSteer = null;

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  keys.add(k);
  audio.ensure();
  if (game.state === 'title' && (k === 'enter' || k === ' ')) startRun();
  else if (game.state === 'ended' && (k === 'r' || k === 'enter')) startRun();
  else if (k === 'r' && game.state !== 'title') startRun();
  else if (k === 'p' && (game.state === 'flying' || game.state === 'paused')) {
    game.state = game.state === 'flying' ? 'paused' : 'flying';
  } else if (k === 'c') {
    game.mode = game.mode === 'chase' ? 'cockpit' : 'chase';
    say(game.mode === 'cockpit' ? 'Cockpit view — mind the gauges' : 'Chase view', 1.8);
  } else if (k === 'g' && game.state === 'flying') {
    game.plane.gear = !game.plane.gear;
    say(game.plane.gear ? 'Skis down' : 'Skis up — cleaner, faster', 1.8);
    audio.tone(game.plane.gear ? 330 : 440, 0.16, 'triangle', 0.08);
  } else if (k === 'm') {
    say(audio.toggleMute() ? 'Sound off' : 'Sound on', 1.6);
  } else if (k === ' ' && game.state === 'flying') {
    dropMail();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', (e) => {
  audio.ensure();
  mouseSteer = { x: e.clientX, y: e.clientY, bank: 0, pitch: 0 };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!mouseSteer) return;
  mouseSteer.bank = Math.max(-1, Math.min(1, (e.clientX - mouseSteer.x) / 130));
  mouseSteer.pitch = Math.max(-1, Math.min(1, (mouseSteer.y - e.clientY) / 110));
});
canvas.addEventListener('pointerup', () => { mouseSteer = null; });
canvas.addEventListener('pointercancel', () => { mouseSteer = null; });

function readControls(dt) {
  const bank = (keys.has('d') || keys.has('arrowright') ? 1 : 0)
    - (keys.has('a') || keys.has('arrowleft') ? 1 : 0)
    + (mouseSteer ? mouseSteer.bank : 0);
  const pitch = (keys.has('arrowup') ? 1 : 0) - (keys.has('arrowdown') ? 1 : 0)
    + (mouseSteer ? mouseSteer.pitch : 0);
  const throttleDelta = ((keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0)) * 0.55;
  return {
    bank: Math.max(-1, Math.min(1, bank)),
    pitch: Math.max(-1, Math.min(1, pitch)),
    throttleDelta,
    boost: keys.has('shift'),
    dt,
  };
}

// ---- Mission logic -------------------------------------------------------
function dropMail() {
  if (game.dropIndex >= DROPS.length || game.satchel) return;
  const p = game.plane;
  game.satchel = { x: p.x, y: p.y - 4, z: p.z, vy: 0 };
  audio.tone(520, 0.2, 'triangle', 0.08);
  say('Satchel away…', 1.6);
}

function landSatchel() {
  const s = game.satchel;
  game.satchel = null;
  const drop = DROPS[game.dropIndex];
  if (!drop) return;
  const dist = Math.hypot(s.x - drop.x, s.z - drop.z);
  if (dist <= WORLD.dropRadius) {
    const perfect = dist <= 55;
    const timeBonus = Math.max(0, Math.round((drop.par - game.legTime) * 6));
    const points = (perfect ? 900 : 600) + timeBonus;
    game.score += points;
    game.dropIndex += 1;
    game.legTime = 0;
    audio.dropChime(perfect);
    if (game.dropIndex < DROPS.length) {
      say(`${perfect ? 'Perfect drop!' : 'Delivered!'} ${drop.island} +${points} — next: ${DROPS[game.dropIndex].island}`, 4);
    } else {
      say(`All five villages served +${points} — bring her home to the ice strip`, 4.6);
    }
    refreshTarget();
  } else {
    game.score = Math.max(0, game.score - 120);
    audio.tone(220, 0.4, 'sine', 0.1);
    say(`Missed ${drop.island} by ${Math.round(dist)} m — circle back and drop lower`, 3.6);
  }
}

function checkCharts() {
  const p = game.plane;
  for (const chart of game.charts) {
    if (chart.taken) continue;
    const d = Math.hypot(p.x - chart.x, p.y - chart.y, p.z - chart.z);
    if (d < WORLD.chartRadius) {
      chart.taken = true;
      game.chartsTaken += 1;
      game.score += 350;
      p.fuel = Math.min(100, p.fuel + 9);
      audio.chartChime();
      say(`Star chart recovered +350 · fuel +9% (${game.chartsTaken}/6)`, 3.2);
    }
  }
}

function endRun(won, note) {
  game.state = 'ended';
  game.won = won;
  game.endNote = note;
  if (won) {
    const fuelBonus = Math.round(game.plane.fuel * 8);
    const hullBonus = Math.round(game.plane.hull * 6);
    const timeBonus = Math.max(0, Math.round((WORLD.missionSeconds - game.elapsed) * 3));
    game.score += fuelBonus + hullBonus + timeBonus;
    game.endNote = `${note} Bonuses: fuel +${fuelBonus}, hull +${hullBonus}, time +${timeBonus}.`;
    audio.fanfare();
  }
}

function checkGround() {
  const p = game.plane;
  const ground = groundAt(p, RUNWAY);
  if (p.y > ground.height + 2.5) return;
  p.y = ground.height + 2.5;
  const verdict = judgeTouchdown(p, ground);
  p.hull = Math.max(0, p.hull - verdict.damage);
  audio.thud(verdict.kind === 'crash');
  if (verdict.kind === 'landed' && game.dropIndex >= DROPS.length) {
    endRun(true, verdict.note);
  } else if (verdict.kind === 'landed') {
    // Touch-and-go on the strip before the route is done: bounce back up.
    p.y = ground.height + 26;
    p.pitch = 0.16;
    p.speed = Math.max(p.speed, 88);
    say('Touch-and-go! The mail still has villages to reach', 3.4);
  } else if (verdict.kind === 'rough' && p.hull > 0 && game.dropIndex >= DROPS.length) {
    endRun(true, verdict.note);
  } else if (verdict.kind === 'rough' && p.hull > 0) {
    p.y = ground.height + 30;
    p.pitch = 0.18;
    p.speed = Math.max(p.speed, 92);
    p.hull = Math.max(1, p.hull);
    say(`${verdict.note} Hull ${Math.round(p.hull)}% — climb away!`, 4);
  } else {
    endRun(false, verdict.note);
  }
}

function update(dt, time) {
  if (game.messageT > 0) game.messageT -= dt;
  if (game.state !== 'flying') {
    audio.update(game.plane, false);
    return;
  }
  game.elapsed += dt;
  game.legTime += dt;
  const controls = readControls(dt);
  stepFlight(game.plane, controls, dt, time);

  if (game.satchel) {
    const s = game.satchel;
    s.vy -= 26 * dt;
    s.y += s.vy * dt;
    s.x += Math.sin(game.plane.heading) * game.plane.speed * 0.514 * dt * 0.55;
    s.z += Math.cos(game.plane.heading) * game.plane.speed * 0.514 * dt * 0.55;
    if (s.y <= 8) landSatchel();
  }
  checkCharts();
  checkGround();

  if (game.plane.stalled) {
    game.stallBeep -= dt;
    if (game.stallBeep <= 0) { audio.stallHorn(); game.stallBeep = 0.65; }
  }
  if (game.plane.hull <= 0 && game.state === 'flying') {
    endRun(false, 'The airframe gave up over the ice.');
  }
  audio.update(game.plane, true);
}

// ---- Screenshot presets (?shot=start|play|end|title) --------------------
function applyShot(name) {
  reset();
  const p = game.plane;
  if (name === 'start') {
    game.state = 'flying';
    game.mode = 'chase';
    Object.assign(p, { x: -430, y: 178, z: 590, heading: -0.015, pitch: 0.015, bank: -0.14, speed: 124, throttle: 0.68, fuel: 96, hull: 100, gear: false });
    game.elapsed = 21; game.legTime = 21; game.score = 0;
    say('Brinewick ahead — descend into the gold ring and drop', 99);
  } else if (name === 'play') {
    game.state = 'flying';
    game.mode = 'cockpit';
    game.dropIndex = 2;
    game.charts[0].taken = true; game.charts[1].taken = true; game.chartsTaken = 2;
    Object.assign(p, { x: -150, y: 295, z: 3120, heading: -0.16, pitch: 0.04, bank: -0.46, speed: 146, throttle: 0.8, fuel: 71, hull: 94, gear: false, boost: true });
    game.elapsed = 149; game.legTime = 38; game.score = 2480;
    say('Gust off Gullspire — Ternfall ring ahead, hold her steady', 99);
  } else if (name === 'end') {
    game.state = 'flying';
    game.mode = 'chase';
    game.dropIndex = 5;
    game.charts.forEach((c, i) => { c.taken = i < 4; });
    game.chartsTaken = 4;
    Object.assign(p, { x: 235, y: 196, z: 6320, heading: -0.13, pitch: -0.11, bank: 0.05, speed: 86, throttle: 0.36, fuel: 38, hull: 96, gear: true });
    game.elapsed = 287; game.legTime = 41; game.score = 5240;
    say('Final approach — skis down, 86 kt, flare over the threshold', 99);
  } else if (name === 'title') {
    game.state = 'title';
    game.mode = 'chase';
    Object.assign(p, { x: -430, y: 205, z: 560, heading: -0.015, pitch: 0.02, bank: -0.1, speed: 118, throttle: 0.62, fuel: 100, hull: 100, gear: false });
    game.elapsed = 0; game.score = 0;
  }
  refreshTarget();
  // One physics tick so wind/vspeed readouts are alive in the still.
  stepFlight(p, { bank: 0, pitch: 0, throttleDelta: 0, boost: p.boost }, 0.016, 12);
  p.bank = name === 'play' ? -0.46 : p.bank;
}

// ---- Render loop ---------------------------------------------------------
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);
else { reset(); game.state = 'title'; }

let last = performance.now();
let clock = 12; // start mid-aurora so stills and first frames look alive
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += dt;
  // In shot mode the scene is held for the camera; live play always updates.
  if (!shot) update(dt, clock);
  else if (game.messageT > 0 && game.messageT < 90) game.messageT -= dt;

  const cam = makeCamera(game.plane, game.mode, W, H);
  drawWorld(ctx, cam, game, clock);
  if (game.satchel) drawSatchel(cam);
  if (game.mode === 'cockpit') drawCockpit(ctx, game.plane, W, H, clock);
  else drawChasePlane(ctx, game.plane, W, H, clock);
  drawSnow(ctx, cam, game.plane, clock);
  drawHud(ctx, game, cam, clock);
  if (game.state === 'title') drawTitle(ctx, W, H, clock);
  else if (game.state === 'paused') drawPause(ctx, W, H);
  else if (game.state === 'ended') drawEnd(ctx, game, W, H);
  requestAnimationFrame(frame);
}

function drawSatchel(cam) {
  const s = game.satchel;
  const dx = s.x - cam.x, dz = s.z - cam.z;
  const sh = Math.sin(cam.heading), ch = Math.cos(cam.heading);
  const Z = dx * sh + dz * ch;
  if (Z < 6) return;
  const X = dx * ch - dz * sh;
  const x = W / 2 + (X / Z) * cam.focal;
  const y = H / 2 - ((s.y - cam.y) / Z) * cam.focal;
  const size = Math.max(6, Math.min(30, 1400 / Z));
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.roundRect(x - size / 2, y - size * 0.36, size, size * 0.72, 3); ctx.fill();
  ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - size / 2, y - size * 0.36); ctx.lineTo(x, y + size * 0.1); ctx.lineTo(x + size / 2, y - size * 0.36); ctx.stroke();
  // Little parachute canopy.
  ctx.fillStyle = 'rgba(255,209,102,0.92)';
  ctx.beginPath(); ctx.arc(x, y - size * 0.72, size * 0.72, Math.PI, 0); ctx.fill();
}

requestAnimationFrame(frame);

// Exposed for local playtest automation; harmless in the browser.
window.__auroraPost = game;
