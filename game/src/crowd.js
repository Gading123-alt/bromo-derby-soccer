// Bromo Derby — the crowd: seeded dots in the stands that bob with excitement,
// wave when a goal goes in, and chant their team's colours.
import { VIEW } from './config.js';
import { makeSeededRandom } from './seed.js';

const CROWD_COLOURS = ['#e8442e', '#2e7fe8', '#ffd23e', '#f2f2f2', '#37d67a', '#ff9d5c'];

let crowdDots = null;

/** Build the crowd once, deterministically, from a fixed seed. */
export function buildCrowd() {
  if (crowdDots) return crowdDots;
  const random = makeSeededRandom(777);
  crowdDots = [];
  for (let row = 0; row < 2; row += 1) {
    for (let i = 0; i < 260; i += 1) {
      crowdDots.push({
        x: 12 + random() * (VIEW.width - 24),
        y: 70 + row * 16 + random() * 8,
        colour: CROWD_COLOURS[Math.floor(random() * CROWD_COLOURS.length)],
        phase: random() * Math.PI * 2,
        size: 2.5 + random() * 2,
      });
    }
  }
  return crowdDots;
}

/** Draw the crowd; excitement makes them jump and wave. */
export function drawCrowd(ctx, world) {
  const dots = buildCrowd();
  const excitement = world.crowdExcite;
  ctx.save();
  for (const dot of dots) {
    const jump = excitement > 0 ? Math.abs(Math.sin(world.time * 9 + dot.phase)) * 7 * excitement : Math.sin(world.time * 2 + dot.phase) * 1.2;
    ctx.fillStyle = dot.colour;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y - jump, dot.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A short chant line for the commentary ticker after a goal. */
export function chantFor(teamId) {
  return teamId === 0 ? 'LAVA! LAVA! LAVA!' : 'KAWAH! KAWAH! KAWAH!';
}
