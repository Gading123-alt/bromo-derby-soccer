// Bromo Derby — the brains for everyone the user does not control: chase the
// loose ball, press the carrier, support the attack, shoot when in range.
import { PITCH, TEAMS } from './config.js';
import { angleTo, clamp, distance } from './utils.js';
import { keeperMove } from './goalkeeper.js';
import { nearestFieldPlayer } from './team.js';
import { supportSpot } from './tactics.js';
import { passBall, shootBall } from './ball.js';
import { difficultyAt } from './difficulty.js';

const SHOOT_RANGE = 380;
const PASS_RANGE = 320;

/** Steer `player` toward `target` at `speed`; returns the velocity to apply. */
export function steerToward(player, target, speed) {
  const dx = target.x - player.x;
  const dy = target.y - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) return { x: 0, y: 0 };
  return { x: (dx / dist) * speed, y: (dy / dist) * speed };
}

/**
 * Decide one AI field player's move and kicks for this step.
 * `world` carries players, ball, random and the match callbacks.
 */
export function decideFieldPlayer(player, world, dt) {
  const { ball, players, random } = world;
  const myTeam = player.team;
  const hasBall = ball.owner === player;
  const myTeamHasBall = ball.owner && ball.owner.team === myTeam;
  const goalX = TEAMS[myTeam].goalX;
  const goalY = PITCH.centreY;
  const distToBall = distance(player.x, player.y, ball.x, ball.y);
  const distToGoal = distance(player.x, player.y, goalX, goalY);

  if (player.kickCooldown > 0) player.kickCooldown -= dt;

  // With the ball: dribble upfield, pass if pressed, shoot when in range.
  if (hasBall) {
    const presser = nearestFieldPlayer(players, 1 - myTeam, ball);
    const pressed = presser && distance(presser.x, presser.y, ball.x, ball.y) < 70;
    if (distToGoal < SHOOT_RANGE && player.kickCooldown <= 0 && random() < 0.8) {
      // The difficulty level widens or narrows the AI's aim spread.
      const spread = difficultyAt(world.difficultyIndex ?? 1).aiAimSpread;
      const aimY = goalY + (random() - 0.5) * 110 * spread;
      const power = clamp(1 - distToGoal / 620, 0.55, 0.95);
      const curve = { x: goalX, y: aimY + (random() - 0.5) * 160 * spread };
      shootBall(ball, ball.x, ball.y, goalX, aimY, power, curve);
      world.lastShooter = player;
      player.kickCooldown = 0.8;
      world.onShot(myTeam, power);
      return { x: 0, y: 0 };
    }
    if (pressed && player.kickCooldown <= 0) {
      const mate = fieldPlayersOfTeam(players, myTeam).find((p) => p !== player);
      if (mate) {
        passBall(ball, ball.x, ball.y, mate.x + mate.vx * 0.22, mate.y + mate.vy * 0.22);
        player.kickCooldown = 0.4;
        world.onPass(myTeam);
        return { x: 0, y: 0 };
      }
    }
    // Dribble toward goal, veering away from the nearest opponent.
    const away = presser ? angleTo(presser.x, presser.y, player.x, player.y) : 0;
    const goalAngle = angleTo(player.x, player.y, goalX, goalY);
    const dribbleAngle = pressed ? goalAngle * 0.6 + away * 0.4 : goalAngle;
    player.facing = dribbleAngle;
    return { x: Math.cos(dribbleAngle) * 225, y: Math.sin(dribbleAngle) * 225 };
  }

  // Loose ball: the nearest of my team chases it, the other holds shape.
  if (!ball.owner) {
    const chaser = nearestFieldPlayer(players, myTeam, ball);
    if (chaser === player) {
      player.facing = angleTo(player.x, player.y, ball.x, ball.y);
      return steerToward(player, ball, 262);
    }
    const spot = supportSpot(player, ball, false);
    player.facing = angleTo(player.x, player.y, ball.x, ball.y);
    return steerToward(player, spot, 200);
  }

  // Opponents have it: the nearest presses, the other covers.
  if (!myTeamHasBall) {
    const presser = nearestFieldPlayer(players, myTeam, ball);
    if (presser === player) {
      player.facing = angleTo(player.x, player.y, ball.x, ball.y);
      return steerToward(player, ball, 258);
    }
    const spot = supportSpot(player, ball, false);
    return steerToward(player, spot, 205);
  }

  // My team has it and I don't: run to a supporting lane.
  const spot = supportSpot(player, ball, true);
  player.facing = angleTo(player.x, player.y, goalX, goalY);
  return steerToward(player, spot, 215);
}

function fieldPlayersOfTeam(players, teamId) {
  return players.filter((p) => p.team === teamId && p.role === 'field');
}

/** Decide a goalkeeper's move for this step. */
export function decideGoalkeeper(keeper, world, dt) {
  return keeperMove(keeper, world.ball, dt);
}
