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

export function stepPhysics(state, input, dt, sound, onWin, onGameOver) {
  const p = state.player;
  const lvl = state.level;

  // Timers
  if (p.coyote > 0) p.coyote -= dt;
  if (p.jumpBuffer > 0) p.jumpBuffer -= dt;
  if (p.invuln > 0) p.invuln -= dt;

  // Horizontal movement
  let targetVx = 0;
  if (state.autoRun) {
    targetVx = MOVE_SPEED * 0.92;
    p.facing = 1;
  } else {
    if (input.left) { targetVx -= MOVE_SPEED; p.facing = -1; }
    if (input.right) { targetVx += MOVE_SPEED; p.facing = 1; }
  }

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

  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = p.hasSpring ? SPRING_JUMP_VEL : JUMP_VEL;
    p.grounded = false;
    p.coyote = 0;
    p.jumpBuffer = 0;
    p.squash = 0.28;
    sound.jump(p.hasSpring);
  }

  // Variable jump height (short tap vs long tap)
  if (!input.jumpHeld && p.vy < -220) {
    p.vy += GRAVITY * 1.45 * dt;
  }

  // Gravity
  p.vy = Math.min(MAX_FALL, p.vy + GRAVITY * dt);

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
          sound.bounce(!!plat.isBell);
        } else {
          if (p.vy > 220) p.squash = -0.22;
          p.vy = 0;
          p.grounded = true;
          p.coyote = 0.12;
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
      sound.button();
    }
  }

  // Collectibles: Golden Batteries
  for (const bat of state.batteries) {
    if (!bat.collected && aabb(p, { x: bat.x - 14, y: bat.y - 18, w: 28, h: 36 })) {
      bat.collected = true;
      state.scoreBatteries++;
      sound.battery();
    }
  }

  // Power-ups: Spring
  for (const pw of state.powerups) {
    if (!pw.collected && aabb(p, { x: pw.x - 14, y: pw.y - 16, w: 28, h: 32 })) {
      pw.collected = true;
      p.hasSpring = true;
      sound.battery();
    }
  }

  // Checkpoint
  if (!state.checkpointReached) {
    const cp = lvl.checkpoint;
    if (Math.abs(p.x - cp.x) < 42 && Math.abs(p.y - cp.y) < 70) {
      state.checkpointReached = true;
      state.respawnPos = { x: cp.x, y: cp.y - 30 };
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
      const stomping = p.vy > 0 && (prevY + p.h) <= (e.y + 18) && e.type !== 'car' && e.type !== 'train';
      if (stomping) {
        e.alive = false;
        p.vy = -420;
        p.squash = 0.25;
        sound.stomp();
      } else if (p.invuln <= 0) {
        damagePlayer(state, sound, onGameOver, false);
      }
    }
  }

  // Goal
  const g = lvl.goal;
  if (aabb(p, { x: g.x - 24, y: g.y - 60, w: 72, h: 120 })) {
    sound.win(!!lvl.isChristmas);
    onWin();
  }
}

function damagePlayer(state, sound, onGameOver, fellInPit) {
  const p = state.player;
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
