// Bromo Derby — the physics step: players accelerate and slide, the ball rolls,
// flies, bounces off the posts and the touchlines, and goals are detected here.
import { BALL, GOAL, PITCH } from './config.js';
import { clamp, distance } from './utils.js';

/** Keep a player inside the pitch (goalkeepers stay nearer their own box). */
export function clampPlayerToPitch(player) {
  const margin = player.role === 'gk' ? 90 : 0;
  const minX = player.team === 0 ? PITCH.left - margin : PITCH.left;
  const maxX = player.team === 1 ? PITCH.right + margin : PITCH.right;
  player.x = clamp(player.x, Math.min(minX, PITCH.left + 4), Math.max(maxX, PITCH.right - 4));
  player.x = clamp(player.x, PITCH.left, PITCH.right);
  player.y = clamp(player.y, PITCH.top, PITCH.bottom);
}

/** Integrate one player's velocity and apply ground friction. */
export function stepPlayer(player, dt) {
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  const keep = Math.pow(0.0015, dt); // strong damping when nobody steers
  player.vx *= keep;
  player.vy *= keep;
  if (Math.abs(player.vx) < 4) player.vx = 0;
  if (Math.abs(player.vy) < 4) player.vy = 0;
  clampPlayerToPitch(player);
}

/**
 * Move the ball one step. Returns 'goal-left' | 'goal-right' | 'touch' | 'bounce' | null.
 * The ball only crosses the goal line inside the mouth and below the crossbar.
 * `groundFriction` is the keep factor while the ball rolls (a rainy stadium
 * passes a slicker one, so the ball slides further); it defaults to the
 * dry-pitch value.
 */
export function stepBall(ball, dt, groundFriction = BALL.friction) {
  if (ball.owner) return null;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  if (ball.z > 0 || ball.vz !== 0) {
    ball.vz -= BALL.gravity * dt;
    ball.z += ball.vz * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      if (Math.abs(ball.vz) > 140) {
        ball.vz = -ball.vz * 0.42;
        ball.bounced = true;
      } else {
        ball.vz = 0;
        ball.bounced = true;
      }
    }
  }
  const drag = ball.z > 0 ? BALL.airDrag : groundFriction;
  const keep = Math.pow(drag, dt * 60);
  ball.vx *= keep;
  ball.vy *= keep;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx = (ball.vx / speed) * BALL.maxSpeed;
    ball.vy = (ball.vy / speed) * BALL.maxSpeed;
  }

  // Goal mouths: the ball may cross the line only between the posts.
  const inMouth = Math.abs(ball.y - PITCH.centreY) < GOAL.mouthHalf;
  if (ball.x < PITCH.left - GOAL.netDepth) {
    if (inMouth && ball.z < GOAL.crossbarZ) return 'goal-left';
    ball.x = PITCH.left - GOAL.netDepth;
    ball.vx = Math.abs(ball.vx) * 0.4;
    return 'bounce';
  }
  if (ball.x > PITCH.right + GOAL.netDepth) {
    if (inMouth && ball.z < GOAL.crossbarZ) return 'goal-right';
    ball.x = PITCH.right + GOAL.netDepth;
    ball.vx = -Math.abs(ball.vx) * 0.4;
    return 'bounce';
  }
  // Behind the goal but outside the mouth: the post and the net stop the ball.
  if (ball.x < PITCH.left || ball.x > PITCH.right) {
    if (!inMouth) {
      ball.x = clamp(ball.x, PITCH.left, PITCH.right);
      ball.vx = -ball.vx * 0.45;
      return 'bounce';
    }
  }
  // Touchlines: the ball goes out; the match module restarts it.
  if (ball.y < PITCH.top - 6 || ball.y > PITCH.bottom + 6) return 'touch';
  return null;
}

/** True when two circles overlap; used for tackles and ball pickups. */
export function circlesOverlap(a, b) {
  return distance(a.x, a.y, b.x, b.y) < a.radius + b.radius;
}
