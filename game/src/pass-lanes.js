// Bromo Derby — pass lanes: the through-ball system. While the carrier holds
// the ball, the game shows the best passing lane — a dashed line to the
// teammate best aligned with the mouse — so a pass is a choice the player
// can see, not a guess. The target scoring is the same one the match module
// uses for its own passes: alignment with the aim, minus distance.
import { angleTo, distance } from './utils.js';
import { fieldPlayers } from './player.js';

/** The teammate best aligned with the mouse for a pass, or null. */
export function bestPassLaneTarget(world, passer) {
  const mates = fieldPlayers(world.players, passer.team).filter((p) => p !== passer);
  if (mates.length === 0) return null;
  const mouse = world.mouse;
  const aimAngle = angleTo(passer.x, passer.y, mouse.x, mouse.y);
  let best = mates[0];
  let bestScore = -Infinity;
  for (const mate of mates) {
    const mateAngle = angleTo(passer.x, passer.y, mate.x, mate.y);
    const align = Math.cos(mateAngle - aimAngle);
    const dist = distance(passer.x, passer.y, mate.x, mate.y);
    const score = align * 2 - dist / 900;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

/** Draw the lane from the carrier to the pass target, faint and dashed. */
export function drawPassLane(ctx, world) {
  if (world.screen !== 'play') return;
  const ball = world.ball;
  if (!ball.owner || ball.owner !== world.active) return;
  const target = bestPassLaneTarget(world, ball.owner);
  if (!target) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(127, 227, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(ball.owner.x, ball.owner.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  // A ring around the target so the eye finds the receiver.
  ctx.strokeStyle = 'rgba(127, 227, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(target.x, target.y, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
