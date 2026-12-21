import { burst, dust, confetti, floatText } from './fx.js';

export const GRAVITY = 1580;
export const MAX_FALL = 780;
export const MOVE_SPEED = 290;
export const JUMP_VEL = -585;
export const SPRING_JUMP_VEL = -715;
export const BOUNCE_VEL = -790;

export function aabb(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export const UNSTOMPABLE = new Set(['car', 'train', 'spark']);

// Fiamma: attiva per `on` secondi ogni `period`. Pressa: scende dal soffitto.
export function crusherLen(h, clock) {
  const ph = (((clock + (h.offset || 0)) % h.period) + h.period) % h.period / h.period;
  const min = 36;
  if (ph < 0.5) return min;
  if (ph < 0.58) return min + (h.maxH - min) * ((ph - 0.5) / 0.08);
  if (ph < 0.76) return h.maxH;
  return h.maxH - (h.maxH - min) * ((ph - 0.76) / 0.24);
}
export function crusherPhase(h, clock) {
  return (((clock + (h.offset || 0)) % h.period) + h.period) % h.period / h.period;
}
export function flameT(h, clock) {
  return (((clock + (h.offset || 0)) % h.period) + h.period) % h.period;
}
export function hazardRect(h, clock) {
  if (h.type === 'flame') {
    if (flameT(h, clock) >= h.on) return null;
    return { x: h.x + 6, y: h.y + 8, w: h.w - 12, h: h.h - 8 };
  }
  if (h.type === 'crusher') {
    const L = crusherLen(h, clock);
    if (L < 60) return null;
    return { x: h.x + 4, y: 0, w: h.w - 8, h: L };
  }
  return null;
}

export function stepPhysics(state, input, dt, sound, onWin, onGameOver) {
  const p = state.player;
  const lvl = state.level;
  state.clock = (state.clock || 0) + dt;

  // Timers
  if (p.coyote > 0) p.coyote -= dt;
  if (p.jumpBuffer > 0) p.jumpBuffer -= dt;
  if (p.invuln > 0) p.invuln -= dt;
  if (p.swimCd > 0) p.swimCd -= dt;

  // Piattaforme mobili (trenini, ascensori): si muovono e trasportano il robot
  for (const plat of state.platforms) {
    if (plat.type !== 'moving') continue;
    if (plat.ox === undefined) { plat.ox = plat.x; plat.oy = plat.y; }
    const s = Math.sin(state.clock * plat.speed + (plat.phase || 0));
    const nx = plat.axis === 'x' ? plat.ox + s * plat.range : plat.x;
    const ny = plat.axis === 'y' ? plat.oy + s * plat.range : plat.y;
    plat.dx = nx - plat.x;
    plat.dy = ny - plat.y;
    plat.x = nx;
    plat.y = ny;
    if (p.standingOn === plat) { p.x += plat.dx; p.y += plat.dy; }
  }

  // Zone speciali: acqua, correnti d'aria calda, vento
  let inWater = false;
  let inUp = false;
  let windX = 0;
  const pcx = p.x + p.w / 2;
  const pcy = p.y + p.h / 2;
  for (const z of lvl.zones || []) {
    if (pcx < z.x || pcx > z.x + z.w || pcy < z.y || pcy > z.y + z.h) continue;
    if (z.type === 'water') inWater = true;
    else if (z.type === 'updraft') inUp = true;
    else if (z.type === 'wind') windX += z.dir * z.force;
  }
  if (inWater !== !!p.inWater) {
    burst(state, pcx, inWater ? pcy - 10 : pcy + 10, ['#e0f2fe', '#7dd3fc', '#fff'], 12, { speed: 170, up: 100, r: 2.6, life: 0.55, g: 500 });
  }
  p.inWater = inWater;
  p.inUp = inUp;

  // Horizontal movement
  let targetVx = 0;
  if (state.autoRun) {
    targetVx = MOVE_SPEED * 0.92;
    p.facing = 1;
  } else {
    if (input.left) { targetVx -= MOVE_SPEED; p.facing = -1; }
    if (input.right) { targetVx += MOVE_SPEED; p.facing = 1; }
  }
  if (inWater) targetVx *= 0.72;
  if (windX) p.x += windX * dt;

  const accel = p.onSlippery ? 4.5 : (p.grounded ? 18 : 11);
  p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
  if (Math.abs(p.vx) < 4 && targetVx === 0) p.vx = 0;

  // Conveyor belt push
  if (p.conveyorDir !== 0) {
    p.x += p.conveyorDir * 115 * dt;
  }

  // Jump buffering & Coyote time
  if (input.jumpPressed) {
    p.jumpBuffer = 0.13;
    input.jumpPressed = false;
  }

  // Nuoto: ogni tocco è una bracciata
  if (inWater && p.jumpBuffer > 0 && !(p.swimCd > 0)) {
    p.vy = -330;
    p.jumpBuffer = 0;
    p.swimCd = 0.16;
    p.grounded = false;
    p.squash = 0.12;
    burst(state, pcx, p.y + p.h, ['#e0f2fe', '#fff'], 4, { speed: 60, r: 2.4, life: 0.8, g: -90, up: 20 });
    sound.jump(false);
  }

  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = p.hasSpring ? SPRING_JUMP_VEL : JUMP_VEL;
    p.grounded = false;
    p.coyote = 0;
    p.jumpBuffer = 0;
    p.squash = 0.28;
    dust(state, p.x + p.w / 2, p.y + p.h);
    sound.jump(p.hasSpring);
  }

  // Variable jump height (short tap vs long tap)
  if (!input.jumpHeld && p.vy < -220 && !inWater && !inUp) {
    p.vy += GRAVITY * 1.45 * dt;
  }

  // Gravity (ridotta in acqua; annullata dalle correnti ascensionali)
  const grav = inWater ? GRAVITY * 0.32 : GRAVITY;
  p.vy = Math.min(inWater ? 170 : MAX_FALL, p.vy + grav * dt);
  if (inUp && p.vy > -400) p.vy = Math.max(-400, p.vy - 3200 * dt);

  // Move X & collide
  p.x += p.vx * dt;
  if (p.x < 0) { p.x = 0; p.vx = 0; }
  if (p.x + p.w > lvl.length) { p.x = lvl.length - p.w; p.vx = 0; }

  for (const plat of state.platforms) {
    if (plat.broken) continue;
    if (plat.type === 'slippery') continue;
    if (aabb(p, plat)) {
      if (p.vx > 0) p.x = plat.x - p.w;
      else if (p.vx < 0) p.x = plat.x + plat.w;
      p.vx = 0;
    }
  }

  // Move Y & collide
  const prevY = p.y;
  p.y += p.vy * dt;
  p.grounded = false;
  p.onSlippery = false;
  p.conveyorDir = 0;
  p.standingOn = null;

  for (const plat of state.platforms) {
    if (plat.broken) continue;
    if (aabb(p, plat)) {
      if (plat.type === 'slippery') {
        p.onSlippery = true;
        continue;
      }
      if (p.vy >= 0 && prevY + p.h <= plat.y + 18) {
        p.y = plat.y - p.h;
        if (plat.type === 'bounce') {
          p.vy = BOUNCE_VEL;
          p.grounded = false;
          p.squash = 0.35;
          plat.bounceAnim = 1;
          burst(state, p.x + p.w / 2, plat.y, plat.isBell ? ['#fde047', '#fff'] : ['#fda4af', '#fff'], 10, { speed: 170, up: 120, r: 3, life: 0.5, angle: -Math.PI / 2, spread: 2.2 });
          sound.bounce(!!plat.isBell);
        } else {
          if (p.vy > 220) { p.squash = -0.22; dust(state, p.x + p.w / 2, plat.y); }
          p.vy = 0;
          p.grounded = true;
          p.coyote = 0.12;
          p.standingOn = plat;
          if (plat.type === 'conveyor') p.conveyorDir = plat.dir || 1;
          if (plat.type === 'bubble' && plat.timer === undefined) {
            plat.timer = 0.85;
          }
        }
      } else if (p.vy < 0 && plat.type !== 'bubble') {
        p.y = plat.y + plat.h;
        p.vy = 0;
      }
    }
  }

  // Update bubble platforms & bounce animations
  for (const plat of state.platforms) {
    if (plat.bounceAnim > 0) plat.bounceAnim = Math.max(0, plat.bounceAnim - dt * 4);
    if (plat.type === 'bubble' && plat.timer !== undefined && !plat.broken) {
      plat.timer -= dt;
      if (plat.timer <= 0) {
        plat.broken = true;
        plat.respawn = 2.6;
      }
    } else if (plat.broken) {
      plat.respawn -= dt;
      if (plat.respawn <= 0) {
        plat.broken = false;
        plat.timer = undefined;
      }
    }
  }

  // Squash & stretch recovery
  p.squash += (0 - p.squash) * Math.min(1, 14 * dt);

  // Fall into pit
  if (p.y > 680) {
    damagePlayer(state, sound, onGameOver, true);
    return;
  }

  // Collectibles: Buttons
  for (const b of state.buttons) {
    if (!b.collected && aabb(p, { x: b.x - 12, y: b.y - 12, w: 24, h: 24 })) {
      b.collected = true;
      state.scoreButtons++;
      burst(state, b.x, b.y, ['#f472b6', '#fbcfe8', '#fff'], 8, { speed: 150, r: 2.6, life: 0.45, g: 200 });
      floatText(state, b.x, b.y - 14, '+1', '#f9a8d4');
      sound.button();
    }
  }

  // Collectibles: Golden Batteries
  for (const bat of state.batteries) {
    if (!bat.collected && aabb(p, { x: bat.x - 14, y: bat.y - 18, w: 28, h: 36 })) {
      bat.collected = true;
      state.scoreBatteries++;
      burst(state, bat.x, bat.y, ['#facc15', '#fde047', '#fff'], 22, { speed: 260, r: 3.4, life: 0.8, g: 260, shape: 'star' });
      floatText(state, bat.x, bat.y - 20, `🔋 ${state.scoreBatteries}/3`, '#fde047');
      sound.battery();
    }
  }

  // Power-ups: Spring
  for (const pw of state.powerups) {
    if (!pw.collected && aabb(p, { x: pw.x - 14, y: pw.y - 16, w: 28, h: 32 })) {
      pw.collected = true;
      p.hasSpring = true;
      burst(state, pw.x, pw.y, ['#38bdf8', '#bae6fd', '#fff'], 18, { speed: 220, r: 3, life: 0.7, g: 120 });
      floatText(state, pw.x, pw.y - 20, 'Super Molla!', '#7dd3fc');
      sound.battery();
    }
  }

  // Checkpoint
  if (!state.checkpointReached) {
    const cp = lvl.checkpoint;
    if (Math.abs(p.x - cp.x) < 42 && Math.abs(p.y - cp.y) < 70) {
      state.checkpointReached = true;
      state.respawnPos = { x: cp.x, y: cp.y - 30 };
      confetti(state, cp.x, cp.y - 48, 26);
      floatText(state, cp.x, cp.y - 80, 'Checkpoint!', '#fde047');
      sound.checkpoint();
    }
  }

  // Enemies
  for (const e of state.enemies) {
    if (!e.alive) continue;
    e.x += e.vx * dt;
    if (e.x < e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
    if (e.x > e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }

    if (aabb(p, e)) {
      const stomping = p.vy > 0 && (prevY + p.h) <= (e.y + 18) && !UNSTOMPABLE.has(e.type);
      if (stomping) {
        e.alive = false;
        p.vy = -420;
        p.squash = 0.25;
        burst(state, e.x + e.w / 2, e.y + e.h / 2, ['#e2e8f0', '#94a3b8', '#fff'], 14, { speed: 220, up: 80, r: 3.4, life: 0.5 });
        floatText(state, e.x + e.w / 2, e.y - 6, 'Splat!', '#e2e8f0');
        sound.stomp();
      } else if (p.invuln <= 0) {
        damagePlayer(state, sound, onGameOver, false);
      }
    }
  }

  // Pericoli: fiamme e presse
  if (p.invuln <= 0) {
    for (const h of lvl.hazards || []) {
      const r = hazardRect(h, state.clock);
      if (r && aabb(p, r)) { damagePlayer(state, sound, onGameOver, false); break; }
    }
  }

  // Goal
  const g = lvl.goal;
  if (aabb(p, { x: g.x - 24, y: g.y - 60, w: 72, h: 120 })) {
    confetti(state, g.x + 14, g.y - 20, 70);
    sound.win(!!lvl.isChristmas);
    onWin();
  }
}

function damagePlayer(state, sound, onGameOver, fellInPit) {
  const p = state.player;
  state.shake = 0.45;
  burst(state, p.x + p.w / 2, Math.min(p.y + p.h / 2, 580), ['#f87171', '#fbbf24', '#fff'], 16, { speed: 260, up: 120, r: 3.4, life: 0.6 });
  if (!fellInPit && p.hasSpring) {
    p.hasSpring = false;
    p.invuln = 1.6;
    p.vy = -340;
    sound.hurt();
    return;
  }
  state.lives--;
  sound.hurt();
  if (state.lives <= 0) {
    onGameOver();
  } else {
    p.x = state.respawnPos.x;
    p.y = state.respawnPos.y;
    p.vx = 0;
    p.vy = 0;
    p.invuln = 1.6;
  }
}

