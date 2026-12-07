// Bromo Derby — drawing the ball: its shadow on the grass (which shrinks as it
// rises), the spinning pentagon pattern, the motion trail and the curve arc.
import { BALL } from './config.js';
import { predictCurvePath } from './curve.js';

/** Draw the ball's fading trail, then the ball itself. */
export function drawBall(ctx, world) {
  const ball = world.ball;
  // Trail ribbon.
  if (ball.trail.length > 1) {
    ctx.save();
    for (let i = 1; i < ball.trail.length; i += 1) {
      const p = ball.trail[i];
      const alpha = (i / ball.trail.length) * 0.35;
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ball.trail[i - 1].x, ball.trail[i - 1].y - ball.trail[i - 1].z);
      ctx.lineTo(p.x, p.y - p.z);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Shadow: smaller and fainter the higher the ball flies.
  const heightFactor = Math.max(0.35, 1 - ball.z / 160);
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${0.35 * heightFactor})`;
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, BALL.radius * heightFactor, (BALL.radius * 0.55) * heightFactor, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The ball itself, lifted by its height above the ground.
  const cy = ball.y - ball.z;
  ctx.save();
  ctx.translate(ball.x, cy);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, BALL.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222831';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Spinning pentagon + seams.
  ctx.rotate(ball.spin);
  ctx.fillStyle = '#222831';
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(4.8, -1.5);
  ctx.lineTo(3, 4);
  ctx.lineTo(-3, 4);
  ctx.lineTo(-4.8, -1.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,40,49,0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
    ctx.lineTo(Math.cos(a) * BALL.radius, Math.sin(a) * BALL.radius);
    ctx.stroke();
  }
  ctx.restore();
}

/** The dotted predicted arc of a curving shot, drawn while it bends. */
export function drawCurveArc(ctx, world) {
  const ball = world.ball;
  if (!ball.curving || ball.owner) return;
  const points = predictCurvePath(ball, 26);
  if (points.length < 2) return;
  ctx.save();
  ctx.fillStyle = '#ffd23e';
  for (let i = 0; i < points.length; i += 3) {
    const p = points[i];
    ctx.globalAlpha = 0.9 - (i / points.length) * 0.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The aim line from the ball carrier to the mouse while charging a shot. */
export function drawAimLine(ctx, world, mouse) {
  if (!world.charging || !world.ball.owner) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,210,62,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(world.ball.x, world.ball.y);
  ctx.lineTo(mouse.x, mouse.y);
  ctx.stroke();
  ctx.setLineDash([]);
  // Target reticle at the mouse.
  ctx.strokeStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(mouse.x - 18, mouse.y);
  ctx.lineTo(mouse.x - 6, mouse.y);
  ctx.moveTo(mouse.x + 6, mouse.y);
  ctx.lineTo(mouse.x + 18, mouse.y);
  ctx.moveTo(mouse.x, mouse.y - 18);
  ctx.lineTo(mouse.x, mouse.y - 6);
  ctx.moveTo(mouse.x, mouse.y + 6);
  ctx.lineTo(mouse.x, mouse.y + 18);
  ctx.stroke();
  ctx.restore();
}
