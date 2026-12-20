// Night world renderer: aurora sky, frozen sea, snow islands with lit
// villages, lighthouses, mail drop rings, star charts and the ice runway.
// Everything is projected from world metres through one pinhole camera.

import { ISLANDS, LIGHTHOUSES, RUNWAY, scatter, islandHeight } from './config.js';

// Camera sits behind/above the plane (chase) or at the pilot's eyes (cockpit).
export function makeCamera(plane, mode, w, h) {
  const back = mode === 'cockpit' ? 0 : 46;
  const up = mode === 'cockpit' ? 2.2 : 13;
  const fx = Math.sin(plane.heading), fz = Math.cos(plane.heading);
  return {
    x: plane.x - fx * back, y: plane.y + up, z: plane.z - fz * back,
    heading: plane.heading, pitch: plane.pitch + (mode === 'cockpit' ? 0 : 0.045),
    bank: plane.bank, w, h, focal: h * 1.28,
  };
}

export function project(cam, x, y, z) {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const sh = Math.sin(cam.heading), ch = Math.cos(cam.heading);
  const sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch);
  // Camera axes: right, up, forward (forward pitched with the nose).
  const rx = ch, rz = -sh;
  const ux = -sh * sp, uy = cp, uz = -ch * sp;
  const fx = sh * cp, fy = sp, fz = ch * cp;
  let X = dx * rx + dz * rz;
  let Y = dx * ux + dy * uy + dz * uz;
  const Z = dx * fx + dy * fy + dz * fz;
  if (Z < 4) return null;
  // Roll the image opposite the bank so the horizon tilts as it should.
  const cb = Math.cos(cam.bank), sb = Math.sin(cam.bank);
  const Xr = X * cb - Y * sb, Yr = X * sb + Y * cb;
  return {
    x: cam.w / 2 + (Xr / Z) * cam.focal,
    y: cam.h / 2 - (Yr / Z) * cam.focal,
    z: Z, scale: cam.focal / Z,
  };
}

function poly(ctx, pts, fill) {
  if (pts.length < 3 || pts.some((p) => !p)) return false;
  if (pts.some((p) => p.x < -700 || p.x > 1980 || p.y < -500 || p.y > 1220)) return false;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  return true;
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function drawSky(ctx, cam, time) {
  const { w, h } = cam;
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, '#050a24');
  sky.addColorStop(0.45, '#0b1e42');
  sky.addColorStop(0.8, '#173a5e');
  sky.addColorStop(1, '#2a5a74');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars drift slowly against the heading for parallax.
  const shift = (-cam.heading * 180) % w;
  for (let i = 0; i < 240; i++) {
    const sx = ((scatter(7, i) * w * 1.4 + shift) % w + w) % w;
    const sy = scatter(9, i) * h * 0.58;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + i));
    ctx.fillStyle = `rgba(220,235,255,${0.75 * tw})`;
    const s = scatter(13, i) > 0.92 ? 2.2 : 1.2;
    ctx.fillRect(sx, sy, s, s);
  }

  drawAurora(ctx, cam, time);

  // Crescent moon, fixed in the north-east sky.
  const mx = w * 0.755 - Math.sin(cam.heading) * 90;
  const my = h * 0.13 + cam.pitch * 160;
  glow(ctx, mx, my, 90, 'rgba(190,220,255,0.20)');
  ctx.fillStyle = '#eef4ff';
  ctx.beginPath(); ctx.arc(mx, my, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a1a3c';
  ctx.beginPath(); ctx.arc(mx + 13, my - 6, 22, 0, Math.PI * 2); ctx.fill();
}

function drawAurora(ctx, cam, time) {
  const { w, h } = cam;
  const bands = [
    { y: 0.10, amp: 34, hue: '80,255,190', a: 0.34, speed: 0.16 },
    { y: 0.17, amp: 46, hue: '60,220,255', a: 0.26, speed: 0.11 },
    { y: 0.25, amp: 30, hue: '170,120,255', a: 0.10, speed: 0.08 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const b of bands) {
    ctx.beginPath();
    const top = [], bot = [];
    for (let x = -40; x <= w + 40; x += 32) {
      const wave = Math.sin(x * 0.004 + time * b.speed * 4) * b.amp
        + Math.sin(x * 0.011 - time * b.speed * 2.3) * b.amp * 0.4;
      const yy = h * b.y + wave + cam.pitch * 220;
      top.push([x, yy]);
      bot.push([x, yy + 74 + Math.sin(x * 0.006 + time * b.speed * 3) * 22]);
    }
    ctx.moveTo(top[0][0], top[0][1]);
    top.forEach(([x, y]) => ctx.lineTo(x, y));
    bot.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    const g = ctx.createLinearGradient(0, h * b.y - 30, 0, h * b.y + 130);
    g.addColorStop(0, `rgba(${b.hue},0)`);
    g.addColorStop(0.35, `rgba(${b.hue},${b.a})`);
    g.addColorStop(1, `rgba(${b.hue},0)`);
    ctx.fillStyle = g;
    ctx.fill();
    // Vertical rays shimmering inside the curtain.
    ctx.strokeStyle = `rgba(${b.hue},0.055)`;
    ctx.lineWidth = 3;
    for (let x = 0; x < w; x += 34) {
      const wave = Math.sin(x * 0.004 + time * b.speed * 4) * b.amp;
      const yy = h * b.y + wave + cam.pitch * 220;
      ctx.beginPath(); ctx.moveTo(x, yy + 6); ctx.lineTo(x + 8, yy + 84); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawSeaIce(ctx, cam, time) {
  const fx = Math.sin(cam.heading), fz = Math.cos(cam.heading);
  const rx = Math.cos(cam.heading), rz = -Math.sin(cam.heading);
  // Sea fill below the horizon line, tilted by bank (screen-space, so the
  // near corners never wrap around the camera).
  const horizonPt = project(cam, cam.x + fx * 9000, 0, cam.z + fz * 9000);
  const horizonY = horizonPt ? horizonPt.y : cam.h * 0.52;
  const slope = Math.tan(cam.bank);
  const corners = [
    { x: -60, y: horizonY - slope * (cam.w / 2 + 60) },
    { x: cam.w + 60, y: horizonY + slope * (cam.w / 2 + 60) },
    { x: cam.w + 60, y: cam.h + 60 },
    { x: -60, y: cam.h + 60 },
  ];
  const g = ctx.createLinearGradient(0, Math.max(0, horizonY - 40), 0, cam.h);
  g.addColorStop(0, '#1d4a63');
  g.addColorStop(0.35, '#14384f');
  g.addColorStop(1, '#0a2438');
  poly(ctx, corners, g);
  void rx; void rz;

  // Ice floes on a deterministic grid around the camera.
  const cell = 300, range = 3300;
  const cx0 = Math.floor((cam.x - range) / cell), cx1 = Math.floor((cam.x + range) / cell);
  const cz0 = Math.floor((cam.z - range) / cell), cz1 = Math.floor((cam.z + range) / cell);
  const floes = [];
  for (let gx = cx0; gx <= cx1; gx++) {
    for (let gz = cz0; gz <= cz1; gz++) {
      const id = (gx * 73856093) ^ (gz * 19349663);
      const r0 = scatter(id & 0xffff, 1), r1 = scatter(id & 0xffff, 2), r2 = scatter(id & 0xffff, 3);
      if (r0 < 0.34) continue;
      const x = gx * cell + r1 * cell, z = gz * cell + r2 * cell;
      const c = project(cam, x, 0.6, z);
      if (c && c.scale < 1.9 && c.x > -260 && c.x < cam.w + 260 && c.y < cam.h + 120) floes.push({ x, z, id, c });
    }
  }
  floes.sort((a, b) => b.c.z - a.c.z);
  for (const f of floes) {
    const rad = 55 + scatter(f.id & 0xffff, 4) * 95;
    const pts = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + scatter(f.id & 0xffff, 5 + i) * 0.5;
      const rr = rad * (0.7 + scatter(f.id & 0xffff, 12 + i) * 0.5);
      pts.push(project(cam, f.x + Math.cos(a) * rr, 0.8, f.z + Math.sin(a) * rr));
    }
    poly(ctx, pts, 'rgba(196,226,240,0.82)');
    const inner = pts.map((p) => p && { x: f.c.x + (p.x - f.c.x) * 0.62, y: f.c.y + (p.y - f.c.y) * 0.62 });
    poly(ctx, inner, 'rgba(226,242,250,0.75)');
  }

  // Aurora shimmer streaks on open water between the floes.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 42; i++) {
    const gx = cx0 + Math.floor(scatter(31, i) * (cx1 - cx0));
    const gz = cz0 + Math.floor(scatter(37, i) * (cz1 - cz0));
    const p = project(cam, gx * cell + scatter(41, i) * cell, 0.4, gz * cell + scatter(43, i) * cell);
    if (!p || p.y > cam.h) continue;
    const len = Math.min(90, 900 * p.scale) * (0.6 + 0.4 * Math.sin(time * 2 + i * 1.7));
    ctx.strokeStyle = i % 3 ? 'rgba(90,255,205,0.13)' : 'rgba(120,200,255,0.13)';
    ctx.lineWidth = Math.max(1, 26 * p.scale);
    ctx.beginPath(); ctx.moveTo(p.x - len / 2, p.y); ctx.lineTo(p.x + len / 2, p.y); ctx.stroke();
  }
  ctx.restore();
}

function drawIsland(ctx, cam, isl, time) {
  const centre = project(cam, isl.x, isl.peak * 0.4, isl.z);
  if (!centre || centre.z > 9000) return;
  const rings = [1, 0.8, 0.6, 0.42, 0.25, 0.1];
  const shades = ['#7fa8c4', '#93b9d2', '#a9c9de', '#bfd9ea', '#d6e9f4', '#eef7fc'];
  rings.forEach((t, ri) => {
    const pts = [];
    const hgt = isl.peak * Math.pow(1 - t * t, 1.35);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      const wobble = 1 + (scatter(isl.seed, i) - 0.5) * 0.16;
      pts.push(project(cam, isl.x + Math.cos(a) * isl.r * t * wobble, hgt, isl.z + Math.sin(a) * isl.r * t * wobble));
    }
    poly(ctx, pts, shades[ri]);
  });

  // Pine forest speckle on the slopes.
  for (let i = 0; i < 90; i++) {
    const a = scatter(isl.seed + 1, i) * Math.PI * 2;
    const rr = isl.r * (0.34 + scatter(isl.seed + 2, i) * 0.52);
    const x = isl.x + Math.cos(a) * rr, z = isl.z + Math.sin(a) * rr;
    const p = project(cam, x, islandHeight(x, z) + 2, z);
    if (!p || p.scale < 0.012) continue;
    const s = Math.min(26, 15 * p.scale);
    ctx.fillStyle = 'rgba(16,52,52,0.9)';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x - s * 0.36, p.y); ctx.lineTo(p.x + s * 0.36, p.y);
    ctx.closePath(); ctx.fill();
  }

  drawVillage(ctx, cam, isl, time);
}

function drawVillage(ctx, cam, isl, time) {
  const centre = project(cam, isl.x, islandHeight(isl.x, isl.z) + 10, isl.z);
  if (centre) glow(ctx, centre.x, centre.y, Math.min(150, 24000 * centre.scale), 'rgba(255,176,84,0.13)');
  const houses = [];
  for (let i = 0; i < isl.village; i++) {
    const a = scatter(isl.seed + 5, i) * Math.PI * 2;
    const rr = isl.r * (0.18 + scatter(isl.seed + 6, i) * 0.5);
    const x = isl.x + Math.cos(a) * rr, z = isl.z + Math.sin(a) * rr;
    const p = project(cam, x, islandHeight(x, z), z);
    if (p) houses.push({ p, i });
  }
  houses.sort((a, b) => b.p.z - a.p.z);
  for (const { p, i } of houses) {
    const s = Math.max(1.8, Math.min(36, 23 * p.scale));
    // Warm timber body, snow roof, one amber window.
    ctx.fillStyle = i % 4 === 0 ? '#5d3d2c' : '#46332a';
    ctx.fillRect(p.x - s * 0.55, p.y - s * 0.62, s * 1.1, s * 0.62);
    ctx.fillStyle = '#e8f2f8';
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.68, p.y - s * 0.62);
    ctx.lineTo(p.x, p.y - s * 1.12);
    ctx.lineTo(p.x + s * 0.68, p.y - s * 0.62);
    ctx.closePath(); ctx.fill();
    const flicker = 0.82 + 0.18 * Math.sin(time * 3 + i * 2.4);
    ctx.fillStyle = `rgba(255,190,92,${flicker})`;
    ctx.fillRect(p.x - s * 0.16, p.y - s * 0.46, s * 0.32, s * 0.3);
    if (s > 7) glow(ctx, p.x, p.y - s * 0.3, s * 1.5, 'rgba(255,176,84,0.16)');
  }
}

function drawLighthouse(ctx, cam, lh, time, index) {
  const base = project(cam, lh.x, 0, lh.z);
  if (!base || base.z > 7000) return;
  const top = project(cam, lh.x, 86, lh.z);
  if (!top) return;
  const wBase = Math.max(2, 26 * base.scale), wTop = Math.max(1.4, 15 * top.scale);
  // Rock, then red-white bands.
  poly(ctx, [
    project(cam, lh.x - 46, 0, lh.z), project(cam, lh.x + 46, 0, lh.z),
    project(cam, lh.x + 20, 14, lh.z), project(cam, lh.x - 20, 14, lh.z),
  ], '#33506a');
  for (let i = 0; i < 4; i++) {
    const y0 = 12 + i * 18, y1 = y0 + 18;
    const a = project(cam, lh.x, y0, lh.z), b = project(cam, lh.x, y1, lh.z);
    if (!a || !b) continue;
    const wa = wBase + (wTop - wBase) * (i / 4), wb = wBase + (wTop - wBase) * ((i + 1) / 4);
    ctx.fillStyle = i % 2 ? '#e9eef2' : '#c8433c';
    ctx.beginPath();
    ctx.moveTo(a.x - wa / 2, a.y); ctx.lineTo(a.x + wa / 2, a.y);
    ctx.lineTo(b.x + wb / 2, b.y); ctx.lineTo(b.x - wb / 2, b.y);
    ctx.closePath(); ctx.fill();
  }
  // Rotating beam sweeping the channel.
  const ang = time * 0.55 + index * 1.9;
  const beamEnd = project(cam, lh.x + Math.sin(ang) * 620, 40, lh.z + Math.cos(ang) * 620);
  if (beamEnd && base.z > 420 && beamEnd.scale < 1.6 && Math.abs(top.x - cam.w / 2) < cam.w * 0.75) {
    const g = ctx.createLinearGradient(top.x, top.y, beamEnd.x, beamEnd.y);
    g.addColorStop(0, 'rgba(255,236,170,0.06)');
    g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(beamEnd.x, beamEnd.y - Math.min(46, 90 * beamEnd.scale));
    ctx.lineTo(beamEnd.x, beamEnd.y + Math.min(46, 90 * beamEnd.scale));
    ctx.closePath(); ctx.fill();
  }
  glow(ctx, top.x, top.y, Math.min(90, Math.max(14, 900 * top.scale)), 'rgba(255,232,160,0.45)');
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(top.x, top.y, Math.max(2, 7 * top.scale), 0, Math.PI * 2); ctx.fill();
}

export function drawRunway(ctx, cam, time, active) {
  const r = RUNWAY, y = 6;
  const quad = [
    project(cam, r.x - r.halfWidth, y, r.z), project(cam, r.x + r.halfWidth, y, r.z),
    project(cam, r.x + r.halfWidth, y, r.z + r.len), project(cam, r.x - r.halfWidth, y, r.z + r.len),
  ];
  if (!poly(ctx, quad, '#16344a')) return;
  // Polished ice sheen down the middle.
  poly(ctx, [
    project(cam, r.x - 12, y + 0.4, r.z), project(cam, r.x + 12, y + 0.4, r.z),
    project(cam, r.x + 12, y + 0.4, r.z + r.len), project(cam, r.x - 12, y + 0.4, r.z + r.len),
  ], 'rgba(170,220,240,0.35)');
  // Threshold stripes and centreline dashes.
  ctx.fillStyle = '#f2f8fc';
  for (let i = -2; i <= 2; i++) {
    poly(ctx, [
      project(cam, r.x + i * 12 - 3.4, y + 0.6, r.z + 14), project(cam, r.x + i * 12 + 3.4, y + 0.6, r.z + 14),
      project(cam, r.x + i * 12 + 3.4, y + 0.6, r.z + 66), project(cam, r.x + i * 12 - 3.4, y + 0.6, r.z + 66),
    ], '#f2f8fc');
  }
  for (let z = r.z + 110; z < r.z + r.len - 60; z += 92) {
    poly(ctx, [
      project(cam, r.x - 2.2, y + 0.6, z), project(cam, r.x + 2.2, y + 0.6, z),
      project(cam, r.x + 2.2, y + 0.6, z + 44), project(cam, r.x - 2.2, y + 0.6, z + 44),
    ], 'rgba(242,248,252,0.9)');
  }
  // Edge lights and approach strobes.
  for (let z = r.z - 160; z <= r.z + r.len; z += 76) {
    for (const side of [-1, 1]) {
      const p = project(cam, r.x + side * (r.halfWidth + 7), y + 3, z);
      if (!p) continue;
      const on = z < r.z ? (Math.floor(time * 2.4 - z / 76) % 3 === 0) : true;
      ctx.fillStyle = on ? (active ? '#ffd166' : '#ffb84d') : 'rgba(255,184,77,0.25)';
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.min(6, Math.max(1.4, 5.5 * p.scale)), 0, Math.PI * 2); ctx.fill();
      if (on && p.scale > 0.05) glow(ctx, p.x, p.y, Math.min(34, 60 * p.scale), 'rgba(255,190,90,0.35)');
    }
  }
  // PAPI glidepath lights beside the threshold.
  for (let i = 0; i < 4; i++) {
    const p = project(cam, r.x - r.halfWidth - 22 - i * 9, y + 4, r.z + 120);
    if (!p) continue;
    ctx.fillStyle = i < 2 ? '#ffffff' : '#ff4d4d';
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, 6 * p.scale), 0, Math.PI * 2); ctx.fill();
  }
  const num = project(cam, r.x, y + 1, r.z + 120);
  if (num && num.scale > 0.09) {
    ctx.save();
    ctx.translate(num.x, num.y);
    ctx.scale(1, 0.42);
    ctx.fillStyle = 'rgba(242,248,252,0.92)';
    ctx.font = `700 ${Math.min(64, 300 * num.scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('36', 0, 0);
    ctx.restore();
  }
}

export function drawDropRing(ctx, cam, drop, state, time) {
  // state: 'active' | 'done' | 'waiting'
  const gy = islandHeight(drop.x, drop.z) + 5;
  const centre = project(cam, drop.x, gy, drop.z);
  if (!centre || centre.z > 8000) return;
  const colour = state === 'done' ? '70,230,200' : state === 'active' ? '255,209,102' : '150,180,210';
  if (state === 'active') {
    // Light pillar so the ring reads from kilometres out.
    const top = project(cam, drop.x, gy + 330, drop.z);
    if (top) {
      const wdt = Math.min(30, Math.max(3, 130 * centre.scale));
      const g = ctx.createLinearGradient(0, top.y, 0, centre.y);
      g.addColorStop(0, `rgba(${colour},0)`);
      g.addColorStop(1, `rgba(${colour},0.20)`);
      ctx.fillStyle = g;
      ctx.fillRect(centre.x - wdt / 2, top.y, wdt, centre.y - top.y);
    }
    glow(ctx, centre.x, centre.y, Math.min(125, 9000 * centre.scale), `rgba(${colour},0.22)`);
  }
  for (const [rad, width, alpha] of [[150, 7, 0.95], [112, 3.5, 0.6]]) {
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      const p = project(cam, drop.x + Math.cos(a) * rad, gy + 2, drop.z + Math.sin(a) * rad);
      if (!p) { started = false; continue; }
      if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(${colour},${state === 'waiting' ? alpha * 0.4 : state === 'done' ? alpha * 0.4 : alpha})`;
    ctx.lineWidth = Math.min(state === 'done' ? 4 : 8, Math.max(1.4, width * centre.scale * 1.6));
    ctx.stroke();
  }
  if (state === 'active') {
    // Bobbing envelope marker over the ring.
    const bob = Math.sin(time * 2.2) * 9;
    const p = project(cam, drop.x, gy + 118 + bob, drop.z);
    if (p) {
      const s = Math.max(8, Math.min(30, 1500 * p.scale));
      glow(ctx, p.x, p.y, s * 2.1, `rgba(${colour},0.4)`);
      ctx.fillStyle = '#fff7e0';
      ctx.fillRect(p.x - s * 0.62, p.y - s * 0.4, s * 1.24, s * 0.8);
      ctx.strokeStyle = '#c98a2d'; ctx.lineWidth = Math.max(1.2, s * 0.06);
      ctx.strokeRect(p.x - s * 0.62, p.y - s * 0.4, s * 1.24, s * 0.8);
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.62, p.y - s * 0.4);
      ctx.lineTo(p.x, p.y + s * 0.12);
      ctx.lineTo(p.x + s * 0.62, p.y - s * 0.4);
      ctx.stroke();
      ctx.fillStyle = '#c8433c';
      ctx.beginPath(); ctx.arc(p.x, p.y + s * 0.08, s * 0.13, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawChart(ctx, cam, chart, time) {
  const p = project(cam, chart.x, chart.y + Math.sin(time * 1.6 + chart.z) * 7, chart.z);
  if (!p || p.z > 3800) return;
  const s = Math.max(6, Math.min(20, 1100 * p.scale));
  glow(ctx, p.x, p.y, s * 2.4, 'rgba(140,240,255,0.38)');
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(time * 0.9 + chart.z * 0.01);
  ctx.fillStyle = '#aef3ff';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? s * 0.42 : s;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(174,243,255,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(p.x, p.y, s * 1.45, 0, Math.PI * 2); ctx.stroke();
}

// Falling snow streaks rushing past the canopy.
export function drawSnow(ctx, cam, plane, time) {
  ctx.strokeStyle = 'rgba(235,245,255,0.5)';
  ctx.lineWidth = 1.4;
  const speedK = plane.speed / 120;
  for (let i = 0; i < 90; i++) {
    const x = ((scatter(51, i) * cam.w + time * (30 + scatter(53, i) * 60)) % cam.w);
    const y = ((scatter(57, i) * cam.h + time * (140 + scatter(59, i) * 220) * speedK) % cam.h);
    const len = 5 + scatter(61, i) * 13 * speedK;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.sin(plane.bank) * len * 0.6, y + len);
    ctx.stroke();
  }
}

export function drawWorld(ctx, cam, game, time) {
  drawSky(ctx, cam, time);
  drawSeaIce(ctx, cam, time);
  const sorted = [...ISLANDS].sort((a, b) =>
    Math.hypot(b.x - cam.x, b.z - cam.z) - Math.hypot(a.x - cam.x, a.z - cam.z));
  for (const isl of sorted) drawIsland(ctx, cam, isl, time);
  LIGHTHOUSES.forEach((lh, i) => drawLighthouse(ctx, cam, lh, time, i));
  drawRunway(ctx, cam, time, game.dropIndex >= game.drops.length);
  game.drops.forEach((drop, i) => {
    drawDropRing(ctx, cam, drop, i < game.dropIndex ? 'done' : i === game.dropIndex ? 'active' : 'waiting', time);
  });
  game.charts.forEach((chart) => { if (!chart.taken) drawChart(ctx, cam, chart, time); });
}
