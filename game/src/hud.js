// Heads-up display: compass strip, speed/altitude tapes, artificial horizon,
// throttle/fuel/hull bars, mission card, isles chart, target marker, overlays.

import { ISLANDS, RUNWAY } from './config.js';
import { project } from './world.js';

const INK = '#eaf6ff';
const DIM = '#9fc6da';
const GOLD = '#ffd166';

function panel(ctx, x, y, w, h, alpha = 0.62) {
  ctx.fillStyle = `rgba(7,18,30,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(140,200,230,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
}

function bar(ctx, x, y, w, label, frac, colour) {
  ctx.fillStyle = DIM;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 5);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 11, 5); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(4, w * Math.max(0, Math.min(1, frac))), 11, 5); ctx.fill();
}

function compass(ctx, game, w) {
  const plane = game.plane;
  const heading = ((plane.heading * 180 / Math.PI) % 360 + 360) % 360;
  const cw = 460, x0 = w / 2 - cw / 2, y0 = 14;
  panel(ctx, x0, y0, cw, 52, 0.58);
  const pxPerDeg = 3.4;
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x0 + 4, y0 + 4, cw - 8, 44, 9); ctx.clip();
  for (let d = -80; d <= 80; d += 5) {
    const deg = ((Math.round(heading / 5) * 5 + d) % 360 + 360) % 360;
    const x = w / 2 + (Math.round(heading / 5) * 5 + d - heading) * pxPerDeg;
    if (x < x0 + 8 || x > x0 + cw - 8) continue;
    ctx.strokeStyle = deg % 45 === 0 ? INK : 'rgba(159,198,218,0.65)';
    ctx.lineWidth = deg % 45 === 0 ? 2.4 : 1.3;
    ctx.beginPath(); ctx.moveTo(x, y0 + 34); ctx.lineTo(x, y0 + (deg % 45 === 0 ? 20 : 27)); ctx.stroke();
    if (names[deg]) {
      ctx.fillStyle = deg === 0 ? GOLD : INK;
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(names[deg], x, y0 + 19);
    }
  }
  // Target diamond on the strip.
  if (game.target) {
    const bearing = ((Math.atan2(game.target.x - plane.x, game.target.z - plane.z) * 180 / Math.PI) + 360) % 360;
    let rel = bearing - heading;
    if (rel > 180) rel -= 360;
    if (rel < -180) rel += 360;
    const x = w / 2 + Math.max(-cw / 2 + 16, Math.min(cw / 2 - 16, rel * pxPerDeg));
    ctx.fillStyle = GOLD;
    ctx.save();
    ctx.translate(x, y0 + 42);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
  ctx.restore();
  // Centre lubber line and digital heading.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 8, y0 + 52); ctx.lineTo(w / 2 + 8, y0 + 52); ctx.lineTo(w / 2, y0 + 40);
  ctx.closePath(); ctx.fill();
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${String(Math.round(heading)).padStart(3, '0')}°`, w / 2, y0 + 72);
}

function tape(ctx, x, y, h, label, value, unit, step, colour) {
  panel(ctx, x, y, 86, h, 0.58);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x + 3, y + 3, 80, h - 6, 9); ctx.clip();
  const pxPerUnit = h / (step * 6);
  const base = Math.round(value / step) * step;
  for (let i = -4; i <= 4; i++) {
    const v = base + i * step;
    if (v < 0) continue;
    const yy = y + h / 2 - (v - value) * pxPerUnit;
    ctx.strokeStyle = 'rgba(159,198,218,0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 8, yy); ctx.lineTo(x + 24, yy); ctx.stroke();
    ctx.fillStyle = DIM;
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(v), x + 28, yy + 4);
  }
  ctx.restore();
  // Current value box.
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x + 6, y + h / 2 - 17, 74, 34, 8); ctx.fill();
  ctx.fillStyle = '#08131f';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(value)}`, x + 43, y + h / 2 + 7);
  ctx.fillStyle = DIM;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(`${label} ${unit}`, x + 43, y - 7);
}

function horizon(ctx, plane, x, y, r) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(-plane.bank);
  const off = plane.pitch * 110;
  ctx.fillStyle = '#1d5f8a'; ctx.fillRect(-r - 6, -r - 6 + off, (r + 6) * 2, r + 6);
  ctx.fillStyle = '#4c3d2c'; ctx.fillRect(-r - 6, off, (r + 6) * 2, r + 6);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-r, off); ctx.lineTo(r, off); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.4;
  for (const d of [-24, 24]) {
    ctx.beginPath(); ctx.moveTo(-16, off + d); ctx.lineTo(16, off + d); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(140,200,230,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y); ctx.lineTo(x, y + 7); ctx.lineTo(x + 8, y); ctx.lineTo(x + 26, y);
  ctx.stroke();
}

function missionCard(ctx, game) {
  const x = 18, y = 18, w = 292, h = 128;
  panel(ctx, x, y, w, h, 0.66);
  ctx.fillStyle = GOLD;
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('✉  NIGHT MAIL RUN', x + 16, y + 26);
  ctx.fillStyle = INK;
  ctx.font = '800 20px system-ui, sans-serif';
  const label = game.target ? game.target.label : 'Route complete';
  ctx.fillText(label, x + 16, y + 54);
  ctx.fillStyle = DIM;
  ctx.font = '600 14px system-ui, sans-serif';
  if (game.target) {
    const dist = Math.hypot(game.target.x - game.plane.x, game.target.z - game.plane.z);
    const altNote = game.target.kind === 'drop'
      ? (game.plane.y > 260 ? 'descend below 850 ft to drop' : 'in the drop window — SPACE!')
      : 'gear down, slow to 85 kt, flare gently';
    ctx.fillText(`${(dist / 1000).toFixed(2)} km  ·  ${altNote}`, x + 16, y + 78);
  }
  // Drop pips: filled gold = delivered, ring = next, dim = waiting.
  game.drops.forEach((drop, i) => {
    const px = x + 24 + i * 34, py = y + 104;
    if (i < game.dropIndex) {
      ctx.fillStyle = '#46e6c8';
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#07332a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(px - 4.5, py); ctx.lineTo(px - 1, py + 4); ctx.lineTo(px + 5, py - 4.5); ctx.stroke();
    } else {
      ctx.strokeStyle = i === game.dropIndex ? GOLD : 'rgba(159,198,218,0.55)';
      ctx.lineWidth = i === game.dropIndex ? 3 : 2;
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.stroke();
      if (i === game.dropIndex) {
        ctx.fillStyle = GOLD;
        ctx.beginPath(); ctx.arc(px, py, 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  });
  ctx.fillStyle = DIM;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(`★ charts ${game.chartsTaken}/6`, x + 196, y + 109);
}

function scoreCard(ctx, game, w) {
  const x = w - 238, y = 18;
  panel(ctx, x, y, 220, 96, 0.66);
  ctx.textAlign = 'left';
  ctx.fillStyle = DIM;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('SCORE', x + 16, y + 24);
  ctx.fillText('TIME', x + 122, y + 24);
  ctx.fillStyle = INK;
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(String(game.score).padStart(5, '0'), x + 16, y + 54);
  const t = Math.max(0, Math.floor(game.elapsed));
  ctx.fillText(`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, x + 122, y + 54);
  ctx.fillStyle = game.plane.fuel < 22 ? '#ff8a7a' : DIM;
  ctx.font = '700 13px system-ui, sans-serif';
  const windKt = Math.round(Math.hypot(game.plane.windX, game.plane.windZ) * 1.94);
  ctx.fillText(`wind ${windKt} kt ${game.plane.gust > 0.55 ? '· GUSTING' : ''}`, x + 16, y + 80);
  ctx.fillStyle = DIM;
  ctx.fillText(game.mode === 'cockpit' ? 'COCKPIT · C' : 'CHASE · C', x + 122, y + 80);
}

function chart(ctx, game, w, h) {
  const mw = 168, mh = 196, x = w - mw - 18, y = h - mh - 18;
  panel(ctx, x, y, mw, mh, 0.66);
  ctx.fillStyle = DIM;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ICE ISLES CHART', x + 12, y + 18);
  const mapX = (wx) => x + mw / 2 + wx * 0.052;
  const mapY = (wz) => y + mh - 12 - (wz + 1100) * 0.0195;
  for (const isl of ISLANDS) {
    ctx.fillStyle = 'rgba(169,201,222,0.85)';
    ctx.beginPath();
    ctx.ellipse(mapX(isl.x), mapY(isl.z), isl.r * 0.052, isl.r * 0.0195, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.arc(mapX(isl.x), mapY(isl.z), 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // Runway tick and route line.
  ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mapX(RUNWAY.x), mapY(RUNWAY.z));
  ctx.lineTo(mapX(RUNWAY.x), mapY(RUNWAY.z + RUNWAY.len));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  game.drops.forEach((drop, i) => {
    if (i === 0) ctx.moveTo(mapX(drop.x), mapY(drop.z));
    else ctx.lineTo(mapX(drop.x), mapY(drop.z));
  });
  ctx.stroke();
  ctx.setLineDash([]);
  game.drops.forEach((drop, i) => {
    ctx.fillStyle = i < game.dropIndex ? '#46e6c8' : i === game.dropIndex ? GOLD : 'rgba(234,246,255,0.7)';
    ctx.beginPath(); ctx.arc(mapX(drop.x), mapY(drop.z), i === game.dropIndex ? 5 : 3.6, 0, Math.PI * 2); ctx.fill();
  });
  // Plane arrow.
  const px = mapX(game.plane.x), py = mapY(game.plane.z);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(game.plane.heading);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = DIM;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText('N ↑', x + mw - 34, y + 18);
}

function targetMarker(ctx, game, cam) {
  if (!game.target) return;
  const p = project(cam, game.target.x, game.target.y, game.target.z);
  const w = cam.w, h = cam.h;
  let mx, my, off = false;
  if (p && p.x > 70 && p.x < w - 70 && p.y > 90 && p.y < h - 90) {
    mx = p.x; my = p.y;
  } else {
    off = true;
    const bearing = Math.atan2(game.target.x - game.plane.x, game.target.z - game.plane.z);
    let rel = bearing - game.plane.heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    mx = w / 2 + Math.sin(rel) * (w * 0.38);
    my = h * 0.42 - Math.cos(rel) * 40 + (p ? Math.max(-120, Math.min(160, p.y - h * 0.42)) : 60);
    mx = Math.max(80, Math.min(w - 80, mx));
    my = Math.max(110, Math.min(h - 130, my));
  }
  const dist = Math.hypot(game.target.x - game.plane.x, game.target.z - game.plane.z);
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.2;
  ctx.strokeRect(-15, -15, 30, 30);
  ctx.restore();
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(mx, my, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(7,18,30,0.72)';
  const text = `${game.target.short} ${(dist / 1000).toFixed(1)} km`;
  const tw = ctx.measureText(text).width + 18;
  ctx.beginPath(); ctx.roundRect(mx - tw / 2, my + 24, tw, 24, 7); ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.fillText(text, mx, my + 41);
  if (off) {
    ctx.fillStyle = GOLD;
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText('›', mx + (mx > w / 2 ? 30 : -30), my + 6);
  }
}

export function drawHud(ctx, game, cam, time) {
  const { w, h } = cam;
  const plane = game.plane;
  // Vignette to seat the scene.
  const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,6,16,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  compass(ctx, game, w);
  missionCard(ctx, game);
  scoreCard(ctx, game, w);
  if (game.mode !== 'cockpit') {
    tape(ctx, 18, h * 0.34, 232, 'SPEED', plane.speed, 'kt', 20, plane.stalled ? '#ff6b5e' : GOLD);
    tape(ctx, w - 104, h * 0.34, 232, 'ALT', plane.y * 3.28, 'ft', 200, '#aef3ff');
    horizon(ctx, plane, 112, h - 118, 52);
  }
  // Vertical speed readout under the horizon.
  ctx.fillStyle = DIM;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  if (game.mode !== 'cockpit') ctx.fillText(`V/S ${plane.vspeed >= 0 ? '+' : ''}${Math.round(plane.vspeed)}`, 112, h - 50);

  // Throttle / fuel / hull stack.
  const bx = 196, bw = 196;
  if (game.mode !== 'cockpit') {
  panel(ctx, bx - 14, h - 150, bw + 28, 112, 0.62);
  bar(ctx, bx, h - 118, bw, `THROTTLE ${Math.round(plane.throttle * 100)}%${plane.boost ? ' · BOOST' : ''}`,
    plane.throttle, plane.boost ? '#39c6ff' : '#57ffb0');
  bar(ctx, bx, h - 84, bw, `FUEL ${Math.round(plane.fuel)}%`, plane.fuel / 100,
    plane.fuel < 22 ? '#ff6b5e' : '#ffb84d');
  bar(ctx, bx, h - 50, bw, `HULL ${Math.round(plane.hull)}% · GEAR ${plane.gear ? 'DOWN' : 'UP'}`,
    plane.hull / 100, plane.hull < 45 ? '#ff6b5e' : '#46e6c8');
  }
  if (game.mode !== 'cockpit') chart(ctx, game, w, h);
  targetMarker(ctx, game, cam);

  // Warnings and toast messages.
  if (plane.stalled && game.state === 'flying') {
    const blink = Math.floor(time * 3) % 2 === 0;
    if (blink) {
      ctx.fillStyle = 'rgba(160,26,18,0.88)';
      ctx.beginPath(); ctx.roundRect(w / 2 - 130, 104, 260, 42, 10); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 21px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ STALL — NOSE DOWN', w / 2, 132);
    }
  } else if (plane.fuel <= 0 && game.state === 'flying') {
    ctx.fillStyle = 'rgba(160,90,10,0.88)';
    ctx.beginPath(); ctx.roundRect(w / 2 - 150, 104, 300, 42, 10); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TANKS DRY — GLIDE HOME', w / 2, 132);
  }
  if (game.message && game.messageT > 0) {
    ctx.globalAlpha = Math.min(1, game.messageT);
    ctx.fillStyle = 'rgba(7,24,36,0.86)';
    const tw = Math.max(320, game.message.length * 11.5);
    const toastY = game.mode === 'cockpit' ? h - 272 : 148;
    ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, toastY, tw, 46, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, toastY, tw, 46, 12); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.message, w / 2, toastY + 29);
    ctx.globalAlpha = 1;
  }

  // Controls footer (hidden in cockpit, where the panel owns the bottom).
  if (game.mode === 'cockpit') return;
  ctx.fillStyle = 'rgba(7,18,30,0.55)';
  ctx.beginPath(); ctx.roundRect(w / 2 - 430, h - 34, 860, 26, 8); ctx.fill();
  ctx.fillStyle = DIM;
  ctx.font = '600 13.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A/D bank · ↑/↓ pitch · W/S throttle · SPACE drop mail · SHIFT boost · G gear · C cockpit · P pause · M mute · R restart',
    w / 2, h - 16);
}

export function drawTitle(ctx, w, h, time) {
  ctx.fillStyle = 'rgba(3,8,20,0.34)';
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText('✉  THE ICE ISLES NIGHT MAIL  ✉', cx, 104);
  const title = ctx.createLinearGradient(0, 140, 0, 230);
  title.addColorStop(0, '#ffffff');
  title.addColorStop(0.55, '#aef3ff');
  title.addColorStop(1, '#57ffb0');
  ctx.fillStyle = title;
  ctx.font = '900 92px Georgia, "Times New Roman", serif';
  ctx.shadowColor = 'rgba(87,255,176,0.55)';
  ctx.shadowBlur = 26;
  ctx.fillText('AURORA POST', cx, 198);
  ctx.shadowBlur = 0;
  ctx.fillStyle = INK;
  ctx.font = '600 21px Georgia, serif';
  ctx.fillText('Five villages are waiting for their letters. The aurora is your runway light.', cx, 236);

  panel(ctx, cx - 330, 262, 660, 146, 0.72);
  ctx.fillStyle = INK;
  ctx.font = '600 17px system-ui, sans-serif';
  const lines = [
    'Fly the gold rings in order and press SPACE low over each village',
    'to drop its mail satchel. Star charts (★) refill a little fuel.',
    'Mind the gusts, the stall and your tanks — then land on the',
    'ice strip at Lastlight, gear down and gentle, to finish the run.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, cx, 298 + i * 28));

  panel(ctx, cx - 240, 424, 480, 74, 0.78);
  const pulse = 0.72 + 0.28 * Math.sin(time * 3.2);
  ctx.fillStyle = `rgba(255,209,102,${pulse})`;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('Press ENTER to take off', cx, 452);
  ctx.fillStyle = DIM;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('A/D bank · ↑/↓ pitch · W/S throttle · SPACE drop · SHIFT boost · G gear · C cockpit/chase', cx, 484);
}

export function drawEnd(ctx, game, w, h) {
  ctx.fillStyle = 'rgba(3,8,20,0.52)';
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  panel(ctx, cx - 330, 150, 660, 380, 0.88);
  ctx.textAlign = 'center';
  ctx.fillStyle = game.won ? '#57ffb0' : '#ff8a7a';
  ctx.font = '900 46px Georgia, serif';
  ctx.fillText(game.won ? 'MAIL DELIVERED' : 'RUN OVER', cx, 222);
  ctx.fillStyle = INK;
  ctx.font = '600 18px system-ui, sans-serif';
  wrapText(ctx, game.endNote, cx, 262, 560, 26);
  const rows = [
    ['Villages served', `${game.dropIndex} / 5`],
    ['Star charts', `${game.chartsTaken} / 6`],
    ['Time', `${Math.floor(game.elapsed / 60)}:${String(Math.floor(game.elapsed % 60)).padStart(2, '0')}`],
    ['Fuel left', `${Math.round(game.plane.fuel)}%`],
    ['Hull', `${Math.round(game.plane.hull)}%`],
    ['FINAL SCORE', String(game.score)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 338 + i * 30;
    ctx.fillStyle = i === rows.length - 1 ? GOLD : DIM;
    ctx.font = `${i === rows.length - 1 ? '800' : '600'} 17px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(label, cx - 190, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = i === rows.length - 1 ? GOLD : INK;
    ctx.fillText(value, cx + 190, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('Press R to fly the route again', cx, 566 - 62);
}

function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, cx, yy);
      line = word; yy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, cx, yy);
}

export function drawPause(ctx, w, h) {
  ctx.fillStyle = 'rgba(3,8,20,0.55)';
  ctx.fillRect(0, 0, w, h);
  panel(ctx, w / 2 - 230, h / 2 - 110, 460, 220, 0.9);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText('PAUSED', w / 2, h / 2 - 34);
  ctx.fillStyle = DIM;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('The aurora waits. Press P to fly on.', w / 2, h / 2 + 6);
  ctx.fillText('A/D bank · ↑/↓ pitch · W/S throttle · SPACE drop', w / 2, h / 2 + 40);
  ctx.fillText('SHIFT boost · G gear · C camera · M mute · R restart', w / 2, h / 2 + 66);
}
