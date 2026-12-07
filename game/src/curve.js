// Bromo Derby — the aftertouch curve: while a shot flies, the shooter's mouse
// steers the bend, and the dotted arc shows where the ball is heading.
import { SHOT } from './config.js';
import { clamp } from './utils.js';

/** While the ball bends, point its curve target at the mouse each frame. */
export function steerCurveWithMouse(ball, mouse) {
  if (!ball.curving) return;
  ball.curveX = mouse.x;
  ball.curveY = mouse.y;
}

/**
 * Sample the ball's flight forward (with the current bend) so the renderer can
 * draw the predicted arc. Returns an array of {x, y} points.
 */
export function predictCurvePath(ball, steps) {
  const points = [];
  let x = ball.x;
  let y = ball.y;
  let vx = ball.vx;
  let vy = ball.vy;
  const dt = 1 / 30;
  for (let i = 0; i < steps; i += 1) {
    const speed = Math.hypot(vx, vy);
    if (speed < 60) break;
    const dirX = vx / speed;
    const dirY = vy / speed;
    const toTargetX = ball.curveX - x;
    const toTargetY = ball.curveY - y;
    const side = toTargetX * -dirY + toTargetY * dirX;
    const bend = clamp(side / 220, -1, 1) * SHOT.curvePerSecond;
    vx += -dirY * bend * dt;
    vy += dirX * bend * dt;
    vx *= 0.996;
    vy *= 0.996;
    x += vx * dt;
    y += vy * dt;
    points.push({ x, y });
  }
  return points;
}

/** The straight aim line from the shooter to the mouse while charging a shot. */
export function aimPoint(ball, mouse) {
  return { x: mouse.x, y: mouse.y };
}
