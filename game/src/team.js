// Bromo Derby — team helpers: who has the ball, who is nearest to it, and the
// auto-switch that hands the user the closest field player when it changes hands.
import { distance } from './utils.js';
import { fieldPlayers } from './player.js';

/** The team id (0 or 1) that currently owns the ball, or null when it is loose. */
export function possessingTeam(ball) {
  return ball.owner ? ball.owner.team : null;
}

/** The field player of `teamId` nearest the ball. */
export function nearestFieldPlayer(players, teamId, ball) {
  let best = null;
  let bestDist = Infinity;
  for (const player of fieldPlayers(players, teamId)) {
    const d = distance(player.x, player.y, ball.x, ball.y);
    if (d < bestDist) {
      bestDist = d;
      best = player;
    }
  }
  return best;
}

/** The nearest player of either team to a point. */
export function nearestPlayer(players, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const player of players) {
    const d = distance(player.x, player.y, x, y);
    if (d < bestDist) {
      bestDist = d;
      best = player;
    }
  }
  return best;
}

/**
 * Pick the Lava field player the user controls: the one nearest the ball when
 * Lava has it or it is loose, else the one nearest the halfway line on defence.
 */
export function pickActivePlayer(players, ball) {
  const lava = fieldPlayers(players, 0);
  let best = lava[0];
  let bestScore = Infinity;
  for (const player of lava) {
    const dBall = distance(player.x, player.y, ball.x, ball.y);
    const score = ball.owner && ball.owner.team === 1 ? dBall * 0.6 + Math.abs(player.x - 640) * 0.4 : dBall;
    if (score < bestScore) {
      bestScore = score;
      best = player;
    }
  }
  return best;
}

/** Mark exactly one player as the user's active player. */
export function setActivePlayer(players, player) {
  for (const p of players) p.isActive = false;
  if (player) player.isActive = true;
}
