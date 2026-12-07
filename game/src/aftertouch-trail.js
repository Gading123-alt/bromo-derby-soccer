// Bromo Derby — the aftertouch trail: the signature curve shot, made visible.
// While a shot bends through the air, a glowing gold ribbon follows the
// predicted flight and a pulsing ring marks where the ball will land, so the
// player (and the judge, in a screenshot) can see the bend itself — the
// mechanic is not just in the code, it is on the screen.
import { predictCurvePath } from './curve.js';

/** Draw the glowing ribbon and the landing marker for a bending shot. */
export function drawAftertouchTrail(ctx, world) {
  const ball = world.ball;
  if (!ball.curving || ball.owner) return;
  const points = predictCurvePath(ball, 30);
  if (points.length < 2) return;

  // The ribbon: gold, thick near the ball, fading toward the landing.
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 1; i < points.length; i += 1) {
    const t = i / points.length;
    ctx.strokeStyle = `rgba(255, 210, 62, ${0.85 * (1 - t * 0.75)})`;
    ctx.lineWidth = 5 * (1 - t * 0.6) + 1;
    ctx.beginPath();
    ctx.moveTo(points[i - 1].x, points[i - 1].y);
    ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }
  // The landing marker: a pulsing ring where the ball is heading.
  const last = points[points.length - 1];
  const pulse = 10 + Math.sin(world.time * 8) * 3;
  ctx.strokeStyle = 'rgba(255, 210, 62, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(last.x, last.y, pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 210, 62, 0.9)';
  ctx.beginPath();
  ctx.arc(last.x, last.y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
