// The mail plane "AP-07": a detailed chase-view airframe with skis and nav
// lights, plus a lit cockpit with working gauges for the pilot's-eye view.

function wing(ctx, side, tipY) {
  // One tapered wing with a red tip, aileron line and rivet row.
  const g = ctx.createLinearGradient(0, -18, 0, 34);
  g.addColorStop(0, '#2e7f86');
  g.addColorStop(0.55, '#1d5f6b');
  g.addColorStop(1, '#123f4c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(side * 26, -14);
  ctx.lineTo(side * 268, tipY - 16);
  ctx.lineTo(side * 292, tipY + 2);
  ctx.lineTo(side * 268, tipY + 20);
  ctx.lineTo(side * 34, 30);
  ctx.closePath(); ctx.fill();
  // Red tip cap.
  ctx.fillStyle = '#c8433c';
  ctx.beginPath();
  ctx.moveTo(side * 232, tipY - 12);
  ctx.lineTo(side * 268, tipY - 16);
  ctx.lineTo(side * 292, tipY + 2);
  ctx.lineTo(side * 268, tipY + 20);
  ctx.lineTo(side * 232, tipY + 16);
  ctx.closePath(); ctx.fill();
  // Snow dusting along the leading edge.
  ctx.strokeStyle = 'rgba(238,248,255,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(side * 30, -13);
  ctx.lineTo(side * 264, tipY - 15);
  ctx.stroke();
  // Aileron hinge + rivets.
  ctx.strokeStyle = 'rgba(8,30,40,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(side * 70, 22);
  ctx.lineTo(side * 258, tipY + 13);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220,240,250,0.5)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(side * (58 + i * 24), 12 + (tipY - 4) * (i / 9), 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawChasePlane(ctx, plane, w, h, time) {
  const cx = w / 2;
  const cy = h * 0.655 - plane.pitch * 90;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(plane.bank * 0.88);
  const bob = Math.sin(time * 7.3) * 1.6 + plane.gust * 2.2;
  ctx.translate(0, bob);

  // Soft shadow-glow of exhaust and prop wash behind the tail.
  const wash = ctx.createRadialGradient(0, 26, 4, 0, 26, 150);
  wash.addColorStop(0, 'rgba(160,220,240,0.14)');
  wash.addColorStop(1, 'rgba(160,220,240,0)');
  ctx.fillStyle = wash;
  ctx.beginPath(); ctx.ellipse(0, 26, 210, 66, 0, 0, Math.PI * 2); ctx.fill();

  const tipY = -Math.abs(plane.bank) * 10;
  wing(ctx, -1, tipY);
  wing(ctx, 1, tipY);

  // Tailplane and fin with the aurora stripe and mail roundel.
  ctx.fillStyle = '#1d5f6b';
  ctx.beginPath();
  ctx.moveTo(-96, 74); ctx.lineTo(-30, 58); ctx.lineTo(30, 58); ctx.lineTo(96, 74);
  ctx.lineTo(88, 90); ctx.lineTo(-88, 90);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8433c';
  ctx.fillRect(-96, 74, 18, 14); ctx.fillRect(78, 74, 18, 14);
  const fin = ctx.createLinearGradient(0, -96, 0, 62);
  fin.addColorStop(0, '#2e7f86'); fin.addColorStop(1, '#16424f');
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-7, 62); ctx.lineTo(-5, -58); ctx.quadraticCurveTo(0, -98, 16, -92);
  ctx.lineTo(30, 30); ctx.lineTo(22, 62);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-7, 62); ctx.lineTo(-5, -58); ctx.quadraticCurveTo(0, -98, 16, -92);
  ctx.lineTo(30, 30); ctx.lineTo(22, 62);
  ctx.closePath(); ctx.clip();
  const stripe = ctx.createLinearGradient(-10, -90, 34, 40);
  stripe.addColorStop(0, '#57ffb0'); stripe.addColorStop(0.5, '#39c6ff'); stripe.addColorStop(1, '#9a6bff');
  ctx.fillStyle = stripe;
  ctx.beginPath();
  ctx.moveTo(-12, -38); ctx.quadraticCurveTo(12, -58, 36, -30);
  ctx.lineTo(36, -8); ctx.quadraticCurveTo(12, -34, -12, -14);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath(); ctx.arc(9, 6, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c98a2d'; ctx.lineWidth = 2;
  ctx.strokeRect(0, -1, 18, 13);
  ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(9, 7); ctx.lineTo(18, -1); ctx.stroke();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AP-07', 10, 44);

  // Fuselage: rounded body tapering to the tail, warm cabin windows.
  const body = ctx.createLinearGradient(-46, 0, 46, 0);
  body.addColorStop(0, '#123f4c');
  body.addColorStop(0.32, '#2e8b94');
  body.addColorStop(0.52, '#57b6ba');
  body.addColorStop(0.74, '#226b76');
  body.addColorStop(1, '#0f3542');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(44, -104, 47, -40);
  ctx.quadraticCurveTo(46, 34, 26, 76);
  ctx.quadraticCurveTo(12, 96, 0, 96);
  ctx.quadraticCurveTo(-12, 96, -26, 76);
  ctx.quadraticCurveTo(-46, 34, -47, -40);
  ctx.quadraticCurveTo(-44, -104, 0, -118);
  ctx.closePath(); ctx.fill();
  // Cream cheatline and snow on the spine.
  ctx.strokeStyle = '#f4e3bb'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-45, 6); ctx.quadraticCurveTo(0, 22, 45, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,250,255,0.9)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-16, -108); ctx.quadraticCurveTo(0, -118, 16, -108); ctx.stroke();

  // Canopy glass with aurora reflection and the pilot's silhouette.
  const glass = ctx.createLinearGradient(-30, -104, 30, -44);
  glass.addColorStop(0, '#bfe9ff');
  glass.addColorStop(0.45, '#3d7ea6');
  glass.addColorStop(1, '#14334d');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(0, -106);
  ctx.quadraticCurveTo(31, -98, 32, -62);
  ctx.quadraticCurveTo(30, -40, 0, -38);
  ctx.quadraticCurveTo(-30, -40, -32, -62);
  ctx.quadraticCurveTo(-31, -98, 0, -106);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(87,255,176,0.35)';
  ctx.beginPath();
  ctx.moveTo(-24, -92); ctx.quadraticCurveTo(0, -104, 24, -90);
  ctx.quadraticCurveTo(0, -80, -24, -80);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(10,24,38,0.85)';
  ctx.beginPath(); ctx.arc(0, -66, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-13, -58, 26, 18);
  ctx.strokeStyle = 'rgba(230,246,255,0.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-30, -66); ctx.quadraticCurveTo(0, -56, 30, -66); ctx.stroke();

  // Cabin windows glowing amber, mail satchel strapped under the belly.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ffbe5c';
    ctx.beginPath(); ctx.ellipse(side * 38, -16, 6.5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,92,0.28)';
    ctx.beginPath(); ctx.ellipse(side * 38, -16, 13, 17, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.roundRect(-19, 34, 38, 27, 7);
  ctx.fill();
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 3;
  ctx.strokeRect(-19, 34, 38, 27);
  ctx.beginPath(); ctx.moveTo(-19, 41); ctx.lineTo(0, 55); ctx.lineTo(19, 41); ctx.stroke();
  ctx.fillStyle = '#c8433c';
  ctx.beginPath(); ctx.arc(0, 52, 4.6, 0, Math.PI * 2); ctx.fill();

  // Tail fin rising toward the camera, aurora stripe and registration.
  const finGrad = ctx.createLinearGradient(0, 34, 0, 108);
  finGrad.addColorStop(0, '#2e8b94'); finGrad.addColorStop(1, '#16424f');
  ctx.fillStyle = finGrad;
  ctx.beginPath();
  ctx.moveTo(-9, 108); ctx.lineTo(-6, 52); ctx.quadraticCurveTo(0, 34, 10, 40);
  ctx.lineTo(20, 78); ctx.lineTo(16, 108);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-9, 108); ctx.lineTo(-6, 52); ctx.quadraticCurveTo(0, 34, 10, 40);
  ctx.lineTo(20, 78); ctx.lineTo(16, 108);
  ctx.closePath(); ctx.clip();
  const finStripe = ctx.createLinearGradient(-10, 44, 22, 92);
  finStripe.addColorStop(0, '#57ffb0'); finStripe.addColorStop(0.55, '#39c6ff'); finStripe.addColorStop(1, '#9a6bff');
  ctx.fillStyle = finStripe;
  ctx.beginPath();
  ctx.moveTo(-12, 66); ctx.quadraticCurveTo(6, 52, 24, 68);
  ctx.lineTo(24, 84); ctx.quadraticCurveTo(6, 70, -12, 82);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AP-07', 4, 102);

  // Gear: skis when down, tucked fairings when up.
  if (plane.gear) {
    ctx.strokeStyle = '#20313d'; ctx.lineWidth = 6;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 26, 52); ctx.lineTo(side * 52, 104); ctx.stroke();
      ctx.strokeStyle = '#d9e8f2'; ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(side * 52 - 44, 112); ctx.lineTo(side * 52 + 40, 112);
      ctx.quadraticCurveTo(side * 52 + 56, 112, side * 52 + 58, 100);
      ctx.stroke();
      ctx.strokeStyle = '#20313d'; ctx.lineWidth = 6;
    }
  }

  // Nav lights: red port, green starboard, white tail strobe.
  const strobe = (time * 1.4) % 1 < 0.09;
  const light = (x, y, colour, r) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  light(-288, tipY + 2, '#ff5040', 5);
  light(288, tipY + 2, '#3dff7a', 5);
  if (strobe) light(0, 96, '#ffffff', 6);
  // Landing lamp beam cone when the gear is down.
  if (plane.gear) {
    const beam = ctx.createLinearGradient(0, -60, 0, -330);
    beam.addColorStop(0, 'rgba(255,240,190,0.20)');
    beam.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-16, -70); ctx.lineTo(16, -70); ctx.lineTo(120, -330); ctx.lineTo(-120, -330);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function gauge(ctx, x, y, r, label, value, min, max, unit, dangerFrom) {
  ctx.fillStyle = '#0c1622';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8fb6c9'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  for (let i = 0; i <= 10; i++) {
    const a = a0 + (a1 - a0) * (i / 10);
    const inner = i % 5 === 0 ? r * 0.72 : r * 0.82;
    ctx.strokeStyle = dangerFrom !== undefined && min + (max - min) * (i / 10) >= dangerFrom ? '#ff6b5e' : '#cfe6f2';
    ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const na = a0 + (a1 - a0) * frac;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x - Math.cos(na) * r * 0.16, y - Math.sin(na) * r * 0.16);
  ctx.lineTo(x + Math.cos(na) * r * 0.8, y + Math.sin(na) * r * 0.8);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9fc6da';
  ctx.font = `700 ${Math.max(10, r * 0.3)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y + r * 0.52);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = `700 ${Math.max(11, r * 0.34)}px system-ui, sans-serif`;
  ctx.fillText(`${Math.round(value)}${unit}`, x, y + r * 0.8);
}

export function drawCockpit(ctx, plane, w, h, time) {
  // Nose and prop blur ahead, low in the frame.
  const cx = w / 2, horizonY = h * 0.615 - plane.pitch * 160;
  ctx.save();
  ctx.translate(cx, horizonY);
  ctx.rotate(plane.bank * 0.55);
  const nose = ctx.createLinearGradient(-90, 0, 90, 0);
  nose.addColorStop(0, '#123f4c'); nose.addColorStop(0.5, '#2e8b94'); nose.addColorStop(1, '#0f3542');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(-72, 130); ctx.quadraticCurveTo(-52, 26, -20, 4);
  ctx.quadraticCurveTo(0, -4, 20, 4);
  ctx.quadraticCurveTo(52, 26, 72, 130);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,250,255,0.8)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, 12); ctx.quadraticCurveTo(0, 0, 30, 12); ctx.stroke();
  // Prop disc.
  const propR = 88;
  const disc = ctx.createRadialGradient(0, 2, 8, 0, 2, propR);
  disc.addColorStop(0, 'rgba(200,230,245,0.05)');
  disc.addColorStop(0.85, 'rgba(200,230,245,0.13)');
  disc.addColorStop(1, 'rgba(200,230,245,0)');
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.ellipse(0, 2, propR, propR * 0.94, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(30,45,58,0.55)'; ctx.lineWidth = 9;
  for (let i = 0; i < 3; i++) {
    const a = time * 46 + (i / 3) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(Math.cos(a) * propR * 0.92, 2 + Math.sin(a) * propR * 0.86);
    ctx.stroke();
  }
  ctx.fillStyle = '#c8433c';
  ctx.beginPath(); ctx.arc(0, 2, 13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Canopy pillars and header.
  ctx.fillStyle = '#101c28';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(88, h); ctx.lineTo(0, h);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w, 0); ctx.lineTo(w - 150, 0); ctx.lineTo(w - 88, h); ctx.lineTo(w, h);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#1b2c3c';
  ctx.fillRect(0, 34, w, 5);
  // Frost creeping in at the corners.
  for (const side of [0, 1]) {
    const fx = side ? w : 0;
    const frost = ctx.createRadialGradient(fx, h, 10, fx, h, 300);
    frost.addColorStop(0, 'rgba(225,242,252,0.5)');
    frost.addColorStop(1, 'rgba(225,242,252,0)');
    ctx.fillStyle = frost;
    ctx.fillRect(side ? w - 320 : 0, h - 320, 320, 320);
  }

  // Instrument panel: dark slab, amber backlight, five live gauges.
  const panelY = h - 196;
  const panel = ctx.createLinearGradient(0, panelY, 0, h);
  panel.addColorStop(0, '#1c2b3a');
  panel.addColorStop(1, '#0b141f');
  ctx.fillStyle = panel;
  ctx.beginPath();
  ctx.moveTo(70, h); ctx.lineTo(120, panelY + 26);
  ctx.quadraticCurveTo(w / 2, panelY - 34, w - 120, panelY + 26);
  ctx.lineTo(w - 70, h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,92,0.5)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(120, panelY + 26);
  ctx.quadraticCurveTo(w / 2, panelY - 34, w - 120, panelY + 26);
  ctx.stroke();

  const gy = panelY + 92, gr = 54;
  gauge(ctx, cx - 330, gy, gr, 'AIRSPEED', plane.speed, 0, 200, ' kt', 175);
  gauge(ctx, cx - 165, gy, gr, 'ALTITUDE', plane.y * 3.28, 0, 3000, ' ft');
  // Artificial horizon in the middle.
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, gy, gr + 4, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, gy);
  ctx.rotate(-plane.bank);
  ctx.fillStyle = '#1d5f8a'; ctx.fillRect(-gr - 8, -gr - 8 + plane.pitch * 90, (gr + 8) * 2, gr + 8);
  ctx.fillStyle = '#5a4632'; ctx.fillRect(-gr - 8, plane.pitch * 90, (gr + 8) * 2, gr + 8);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-gr, plane.pitch * 90); ctx.lineTo(gr, plane.pitch * 90); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#8fb6c9'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(cx, gy, gr + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 34, gy); ctx.lineTo(cx - 10, gy); ctx.lineTo(cx, gy + 8); ctx.lineTo(cx + 10, gy); ctx.lineTo(cx + 34, gy);
  ctx.stroke();
  const headingDeg = ((plane.heading * 180 / Math.PI) % 360 + 360) % 360;
  gauge(ctx, cx + 165, gy, gr, 'HEADING', headingDeg, 0, 360, '°');
  gauge(ctx, cx + 330, gy, gr, 'FUEL', plane.fuel, 0, 100, '%');

  // Warning lamps row.
  const lamps = [
    ['STALL', plane.stalled, '#ff5040'],
    ['GEAR', plane.gear, '#3dff7a'],
    ['BOOST', plane.boost, '#39c6ff'],
    ['LOW FUEL', plane.fuel < 22, '#ffb84d'],
  ];
  lamps.forEach(([label, on, colour], i) => {
    const x = cx - 198 + i * 132, y = panelY + 176;
    ctx.fillStyle = on ? colour : 'rgba(70,90,105,0.55)';
    ctx.beginPath(); ctx.arc(x - 34, y - 4, 6, 0, Math.PI * 2); ctx.fill();
    if (on) {
      const g = ctx.createRadialGradient(x - 34, y - 4, 0, x - 34, y - 4, 26);
      g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x - 34, y - 4, 26, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = on ? '#eaf6ff' : '#6d8798';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x - 22, y);
  });

  // Yoke in front of the pilot.
  ctx.save();
  ctx.translate(cx, h - 34);
  ctx.rotate(plane.bank * 0.7);
  ctx.strokeStyle = '#0a121c'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(0, 26, 74, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = '#2a3f52'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 26, 74, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.fillStyle = '#16242f';
  ctx.beginPath(); ctx.arc(0, 26, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AP', 0, 30);
  ctx.restore();
}
