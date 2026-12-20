// Flight model: throttle, bank, pitch, stall, wind gusts, fuel and damage.
// Pure step function over the plane state so it can be reasoned about alone.

import { WORLD, islandHeight } from './config.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const KNOT = 0.514; // knots -> m/s

export function newPlane() {
  return {
    x: 0, y: 190, z: -900,
    heading: 0, pitch: 0.02, bank: 0,
    speed: 116, throttle: 0.62,
    fuel: 100, hull: 100, gear: false, boost: false,
    vspeed: 0, stalled: false, windX: 0, windZ: 0, gust: 0,
  };
}

// controls: {bank:-1..1, pitch:-1..1, throttleDelta, boost}
export function stepFlight(p, controls, dt, time) {
  p.throttle = clamp(p.throttle + controls.throttleDelta * dt, 0, 1);
  p.boost = controls.boost && p.fuel > 0;

  // Bank rolls toward the stick, then self-levels when released.
  const targetBank = controls.bank * 0.92;
  p.bank += (targetBank - p.bank) * Math.min(1, dt * (controls.bank ? 3.2 : 1.7));
  // Pitch follows the stick with a gentle return to level.
  const targetPitch = controls.pitch * 0.42;
  p.pitch += (targetPitch - p.pitch) * Math.min(1, dt * 2.4);

  // Turn rate comes from bank and fades at very low speed.
  const authority = clamp(p.speed / 90, 0.25, 1.15);
  p.heading += Math.tan(p.bank) * 0.42 * authority * dt;

  // Energy: thrust vs drag, climbing bleeds speed, diving gains it.
  const thrust = p.throttle * 46 + (p.boost ? 26 : 0);
  const drag = 0.0016 * p.speed * p.speed + Math.abs(p.bank) * 4.5 + (p.gear ? 5 : 0);
  p.speed = clamp(p.speed + (thrust - drag - Math.sin(p.pitch) * 58) * dt, 0, WORLD.maxSpeed);

  // Stall: below stall speed the wing lets go, nose drops, sink builds.
  p.stalled = p.speed < WORLD.stallSpeed;
  if (p.stalled) p.pitch += (-0.34 - p.pitch) * Math.min(1, dt * 1.8);

  // Wind: a slow veering breeze plus gusts that strengthen near the isles.
  p.gust = Math.sin(time * 0.37) * 0.5 + Math.sin(time * 1.13 + 2.1) * 0.5;
  const gustAmp = 3.2 + Math.max(0, p.gust) * 5.5;
  p.windX = Math.sin(time * 0.05) * 4 + p.gust * gustAmp;
  p.windZ = Math.cos(time * 0.043) * 2.5;

  const v = p.speed * KNOT;
  p.vspeed = Math.sin(p.pitch) * v * 1.94 - (p.stalled ? 420 : 0); // ft/min-ish readout
  p.x += (Math.sin(p.heading) * Math.cos(p.pitch) * v + p.windX) * dt;
  p.z += (Math.cos(p.heading) * Math.cos(p.pitch) * v + p.windZ) * dt;
  p.y += Math.sin(p.pitch) * v * dt - (p.stalled ? 7.5 * dt : 0);
  p.y = Math.min(p.y, WORLD.ceiling);

  // Fuel burn grows with throttle and boost; empty tanks mean a glider.
  if (p.fuel > 0) p.fuel = Math.max(0, p.fuel - dt * (0.16 + p.throttle * 0.5 + (p.boost ? 0.85 : 0)));
  if (p.fuel <= 0) p.throttle = 0;

  return p;
}

// What the ground is doing under the plane: island snow, ice runway, sea ice.
export function groundAt(p, runway) {
  const onRunway =
    Math.abs(p.x - runway.x) < runway.halfWidth + 14 &&
    p.z > runway.z - 30 && p.z < runway.z + runway.len;
  return { height: onRunway ? 6 : islandHeight(p.x, p.z), onRunway };
}

// Judge a touchdown: returns {kind:'landed'|'rough'|'crash', damage, note}
export function judgeTouchdown(p, ground) {
  const sink = -p.vspeed; // positive = descending fast
  if (!ground.onRunway) {
    return p.speed < 62 && sink < 260
      ? { kind: 'rough', damage: 34, note: 'Belly landing on the snow — the mail survives, the skis do not.' }
      : { kind: 'crash', damage: 100, note: 'You hit the ice far too hard.' };
  }
  if (!p.gear) return { kind: 'rough', damage: 42, note: 'Gear-up arrival on the ice strip. Sparks, then silence.' };
  if (sink > 620 || p.speed > 128) return { kind: 'crash', damage: 100, note: 'Too fast, too steep — the strip ran out.' };
  if (sink > 340 || p.speed > 108) return { kind: 'rough', damage: 26, note: 'A heavy arrival; the airframe complains but holds.' };
  return { kind: 'landed', damage: 0, note: 'Feather-light on the ice. The Lastlight postmaster is waiting.' };
}
