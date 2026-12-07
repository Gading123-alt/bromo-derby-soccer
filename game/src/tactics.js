// Bromo Derby — team shape: where each player should be when their team has
// the ball (spread out, offer a lane) and when it does not (press and cover).
import { PITCH, TEAMS } from './config.js';
import { clamp } from './utils.js';

/**
 * The spot a supporting field player runs to. Attackers push up the wings and
 * stay goal-side of the ball; defenders drop between the ball and their goal.
 */
export function supportSpot(player, ball, hasPossession) {
  const attackSign = TEAMS[player.team].attackSign;
  const ownGoalX = player.team === 0 ? PITCH.left : PITCH.right;
  if (hasPossession) {
    const ahead = ball.x + attackSign * 190;
    const wing = player.number === 7 ? PITCH.centreY + 150 : PITCH.centreY - 150;
    return {
      x: clamp(ahead, PITCH.left + 60, PITCH.right - 60),
      y: clamp(ball.y * 0.35 + wing * 0.65, PITCH.top + 50, PITCH.bottom - 50),
    };
  }
  // Defending: goal-side of the ball, between it and our goal.
  const between = ball.x * 0.55 + ownGoalX * 0.45;
  const lane = player.number === 7 ? PITCH.centreY + 130 : PITCH.centreY - 130;
  return {
    x: clamp(between, PITCH.left + 60, PITCH.right - 60),
    y: clamp(ball.y * 0.5 + lane * 0.5, PITCH.top + 50, PITCH.bottom - 50),
  };
}

/** How far a player may stray from their home spot while chasing the ball. */
export function chaseLimit(player) {
  return player.role === 'gk' ? 120 : 460;
}
