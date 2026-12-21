// Effetti visivi: particelle, testi fluttuanti, screen shake.
// Tutto vive in state.particles / state.floaters / state.shake.

export function burst(state, x, y, color, n = 10, o = {}) {
  const speed = o.speed ?? 180;
  const up = o.up ?? 0;
  for (let i = 0; i < n; i++) {
    const a = o.angle !== undefined
      ? o.angle + (Math.random() - 0.5) * (o.spread ?? 1)
      : Math.random() * Math.PI * 2;
    const s = speed * (0.35 + Math.random() * 0.65);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - up,
      life: 0,
      max: (o.life ?? 0.6) * (0.7 + Math.random() * 0.6),
      r: (o.r ?? 3) * (0.6 + Math.random() * 0.8),
      color: Array.isArray(color) ? color[(Math.random() * color.length) | 0] : color,
      g: o.g ?? 520,
      shape: o.shape || 'circle',
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 12
    });
  }
}

export function dust(state, x, y, dir = 0) {
  burst(state, x, y, 'rgba(255,255,255,0.55)', 7, {
    speed: 90, r: 3.2, life: 0.45, g: -20, up: 20,
    angle: dir === 0 ? -Math.PI / 2 : (dir > 0 ? Math.PI : 0) - 0.3, spread: dir === 0 ? 2.8 : 0.9
  });
}

export function confetti(state, x, y, n = 36) {
  burst(state, x, y, ['#f472b6', '#38bdf8', '#fde047', '#4ade80', '#fb923c', '#a78bfa'], n, {
    speed: 360, up: 260, r: 4.2, life: 1.5, g: 620, shape: 'rect'
  });
}

export function floatText(state, x, y, text, color = '#fde047') {
  state.floaters.push({ x, y, text, color, life: 0, max: 0.9 });
}

export function updateFx(state, dt) {
  for (const p of state.particles) {
    p.life += dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }
  state.particles = state.particles.filter((p) => p.life < p.max);
  if (state.particles.length > 400) state.particles.splice(0, state.particles.length - 400);

  for (const f of state.floaters) { f.life += dt; f.y -= 46 * dt; }
  state.floaters = state.floaters.filter((f) => f.life < f.max);

  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 1.8);
}
