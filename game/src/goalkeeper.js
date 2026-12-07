// Bromo Derby — goalkeeper behaviour: hold the angle between the ball and the
// goal, shuffle along the line, and dive when a shot is coming at the mouth.
import { GOAL, PITCH } from './config.js';
import { clamp, distance } from './utils.js';

/** Where the keeper should stand: on the line from the ball to the goal centre. */
export function keeperAnchorPosition(keeper, ball) {
  const goalX = keeper.team === 0 ? PITCH.left : PITCH.right;
  const goalY = PITCH.centreY;
  const t = 0.16; // stand a little way off the line, ready to spring
  const anchorX = goalX + (ball.x - goalX) * t;
  const anchorY = goalY + (ball.y - goalY) * t * 1.6;
  const range = GOAL.mouthHalf + 26;
  return {
    x: clamp(anchorX, Math.min(goalX - 30, goalX + 30), Math.max(goalX - 30, goalX + 30)),
    y: clamp(anchorY, goalY - range, goalY + range),
  };
}

/**
 * Decide the keeper's movement for this step. Returns {x, y} velocity.
 * A shot inside the mouth and closing fast triggers a dive toward its line.
 */
export function keeperMove(keeper, ball, dt) {
  if (keeper.diveTimer > 0) {
    keeper.diveTimer -= dt;
    return { x: keeper.diveX * 520, y: keeper.diveY * 520 };
  }
  const goalX = keeper.team === 0 ? PITCH.left : PITCH.right;
  const ballComing = ball.owner === null && ball.z < GOAL.crossbarZ;
  const closing = ballComing && ((keeper.team === 0 && ball.vx < -260) || (keeper.team === 1 && ball.vx > 260));
  const distToGoal = Math.abs(ball.x - goalX);
  if (closing && distToGoal < 420 && Math.abs(ball.y - PITCH.centreY) < GOAL.mouthHalf + 60) {
    // Dive: commit to the ball's line, a beat before it arrives.
    const arriveIn = Math.max(0.05, distToGoal / Math.max(200, Math.abs(ball.vx)));
    const futureY = ball.y + ball.vy * arriveIn;
    const dx = (goalX - keeper.x) * 0.2;
    const dy = futureY - keeper.y;
    const len = Math.hypot(dx, dy) || 1;
    keeper.diveX = dx / len;
    keeper.diveY = dy / len;
    keeper.diveTimer = 0.42;
    return { x: keeper.diveX * 520, y: keeper.diveY * 520 };
  }
  const anchor = keeperAnchorPosition(keeper, ball);
  const dx = anchor.x - keeper.x;
  const dy = anchor.y - keeper.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return { x: 0, y: 0 };
  const speed = Math.min(265, dist * 6);
  return { x: (dx / dist) * speed, y: (dy / dist) * speed };
}

/** True when the keeper's body is on the ball — a save. */
export function keeperSaves(keeper, ball) {
  // Only a ball travelling toward this keeper's goal (or nearly still) can be
  // saved; a ball already flying away from the goal is not a threat.
  const towardGoal = keeper.team === 0 ? ball.vx < 80 : ball.vx > -80;
  if (!towardGoal) return false;
  const reach = keeper.diveTimer > 0 ? 34 : 24;
  return distance(keeper.x, keeper.y, ball.x, ball.y) < reach && ball.z < 42;
}
