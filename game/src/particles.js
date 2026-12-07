// Bromo Derby — particles: goal confetti bursts in the scorer's colours, plus
// little puffs of turf dust when a shot is struck.
import { makeSeededRandom } from './seed.js';

const CONFETTI_COLOURS = ['#ffd23e', '#ffffff', '#ff5a3c', '#37d67a', '#7fe3ff'];

/** Burst ~90 confetti pieces from a goal, in the scoring team's colour first. */
export function spawnGoalBurst(particles, x, y, teamColour) {
  const random = makeSeededRandom(4242 + Math.floor(x));
  for (let i = 0; i < 90; i += 1) {
    const angle = random() * Math.PI * 2;
    const speed = 120 + random() * 420;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 220,
      life: 1.4 + random() * 1.2,
      maxLife: 2.6,
      size: 3 + random() * 5,
      colour: i % 3 === 0 ? teamColour : CONFETTI_COLOURS[Math.floor(random() * CONFETTI_COLOURS.length)],
      spin: random() * 10,
    });
  }
}

/** A small puff of dust at a kick. */
export function spawnKickDust(particles, x, y) {
  for (let i = 0; i < 8; i += 1) {
    particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 90,
      vy: -20 - Math.random() * 50,
      life: 0.5 + Math.random() * 0.3,
      maxLife: 0.8,
      size: 2 + Math.random() * 3,
      colour: 'rgba(200, 220, 180, 0.8)',
      spin: 0,
    });
  }
}

/** Advance particles forward in time without rendering (used to scatter a burst
 *  into its mid-flight shape for a deterministic screenshot scene). */
export function advanceParticles(particles, seconds) {
  const step = 1 / 60;
  for (let t = 0; t < seconds; t += step) {
    for (const p of particles) {
      p.vy += 300 * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
    }
  }
}

/** Draw every live particle as a small spinning rectangle. */
export function drawParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.colour;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin * p.life);
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  }
  ctx.restore();
}
