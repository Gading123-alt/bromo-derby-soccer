// Bromo Derby — the Free-Kick Challenge: five set-piece attempts against a
// two-man wall and a diving keeper. The shooter aims with the mouse, charges
// with Space (or the mouse button) and bends the shot with aftertouch. A goal
// in a top or bottom corner is worth 15 points, anywhere else in the goal 10;
// a save, a block by the wall or a miss is worth nothing. The module reports
// its own phases and never touches the match state machine directly: it
// returns 'finished' when the fifth attempt is done and the match module
// closes the game.
import { GOAL, PITCH, TEAMS } from './config.js';
import { applyAftertouch, makeBall, shootBall, updateBallTrail, attachBallToOwner } from './ball.js';
import { fieldPlayers, goalkeeperOf } from './player.js';
import { decideGoalkeeper } from './ai.js';
import { keeperSaves } from './goalkeeper.js';
import { stepBall, stepPlayer } from './physics.js';
import { clamp, distance } from './utils.js';
import { playGoalCheer, playKick, playSave, playWhistle } from './audio.js';
import { addCommentary } from './commentary.js';
import { recordSave, recordShot } from './stats.js';
import { weatherBallFriction } from './weather.js';

const FREE_KICK_SPOT = { x: 880, y: 350 };
const CORNER_BAND = 52; // |y - centreY| above this counts as a corner: 15 points
const DONE_PAUSE = 1.4; // seconds the result lingers before the next attempt

/** A fresh challenge: five attempts, no points yet, aiming the first one. */
export function createFreeKick() {
  return { attempt: 1, maxAttempts: 5, points: 0, phase: 'aim', doneTimer: 0, lastResult: '' };
}

/** A small centre message, the same shape the match module uses. */
function flashMessage(world, text, colour, seconds) {
  world.message = text;
  world.messageColour = colour || '#ffffff';
  world.messageTimer = seconds || 1.6;
}

/** Place the shooter, the wall and the keeper for the next attempt. */
export function setupFreeKickAttempt(world) {
  const fk = world.freekick;
  fk.phase = 'aim';
  fk.lastResult = '';
  world.charge = 0;
  world.charging = false;
  world.chipArmed = false;
  world.message = '';
  world.messageTimer = 0;
  world.particles.length = 0;
  world.crowdExcite = 0;

  const lava = fieldPlayers(world.players, 0);
  const kawah = fieldPlayers(world.players, 1);
  const lavaGk = goalkeeperOf(world.players, 0);
  const kawahGk = goalkeeperOf(world.players, 1);
  const shooter = lava[0];
  const support = lava[1];

  // The shooter on the spot, a teammate lurking for a rebound.
  shooter.x = FREE_KICK_SPOT.x;
  shooter.y = FREE_KICK_SPOT.y;
  shooter.vx = 0;
  shooter.vy = 0;
  shooter.facing = 0;
  support.x = 700;
  support.y = 480;
  support.vx = 0;
  support.vy = 0;
  support.facing = 0;
  lavaGk.x = PITCH.left + 34;
  lavaGk.y = PITCH.centreY;
  lavaGk.vx = 0;
  lavaGk.vy = 0;

  // The wall: two Kawah field players between the ball and the goal.
  const wallSpots = [
    { x: 1030, y: 300 },
    { x: 1030, y: 420 },
  ];
  kawah.forEach((player, i) => {
    const spot = wallSpots[i] || { x: 1030, y: PITCH.centreY };
    player.x = spot.x;
    player.y = spot.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = Math.PI;
    player.kickCooldown = 0;
    player.tackleTimer = 0;
  });
  kawahGk.x = PITCH.right - 34;
  kawahGk.y = PITCH.centreY;
  kawahGk.vx = 0;
  kawahGk.vy = 0;
  kawahGk.diveTimer = 0;

  world.ball = makeBall();
  world.ball.owner = shooter;
  attachBallToOwner(world.ball, shooter);
  world.active = shooter;
  world.players.forEach((player) => {
    player.isActive = player === shooter;
  });
  world.score[0] = fk.points;
  flashMessage(world, `PERCOBAAN ${fk.attempt}/5`, '#ffd23e', 1.2);
  addCommentary(world, `Tendangan bebas ${fk.attempt} dari 5 — incar sudut gawang!`);
}

/** One fixed step of the challenge; returns 'finished' after the last one. */
export function stepFreeKick(world, input, dt) {
  const fk = world.freekick;
  const ball = world.ball;
  const shooter = world.active;
  world.time += dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (world.crowdExcite > 0) world.crowdExcite = Math.max(0, world.crowdExcite - dt * 0.25);

  if (fk.phase === 'aim') {
    if (input.shootingHeld() && !world.charging) {
      world.charging = true;
      world.charge = 0;
    }
    if (world.charging) {
      world.charge = clamp(world.charge + dt / 0.85, 0, 1);
      if (input.shootingReleased() || world.charge >= 1) {
        const power = Math.max(0.15, world.charge);
        shootBall(ball, ball.x, ball.y, input.mouse.x, input.mouse.y, power, { x: input.mouse.x, y: input.mouse.y });
        ball.lastTouchTeam = 0;
        playKick(power);
        recordShot(world, 0);
        fk.phase = 'flying';
        world.charging = false;
        world.charge = 0;
        shooter.kickCooldown = 0.3;
      }
    }
    return 'playing';
  }

  if (fk.phase === 'flying') {
    // The keeper is the only one who moves once the shot is away.
    const keeper = goalkeeperOf(world.players, 1);
    const velocity = decideGoalkeeper(keeper, world, dt);
    keeper.vx = velocity.x;
    keeper.vy = velocity.y;
    stepPlayer(keeper, dt);

    if (ball.owner) {
      // The wall trapped it: the attempt is over, no points.
      resolveAttempt(world, 0, 'PAGAR BETIS MENAHAN!', '#ffffff');
      return 'playing';
    }
    if (ball.saveCooldown > 0) ball.saveCooldown -= dt;
    // Steer the bend with the mouse, exactly like a match shot.
    if (ball.curving) {
      ball.curveX = input.mouse.x;
      ball.curveY = input.mouse.y;
    }
    applyAftertouch(ball, dt);
    const event = stepBall(ball, dt, weatherBallFriction(world.stadium));
    updateBallTrail(ball, dt);
    if (event === 'goal-right') {
      const corner = Math.abs(ball.y - PITCH.centreY) > CORNER_BAND;
      const points = corner ? 15 : 10;
      fk.points += points;
      world.score[0] = fk.points;
      playGoalCheer();
      world.crowdExcite = 1;
      resolveAttempt(world, points, corner ? `GOOOL! SUDUT ATAS — +${points} POIN` : `GOOOL! +${points} POIN`, TEAMS[0].colour);
      addCommentary(world, corner ? 'Tembakan sempurna ke sudut gawang! 15 poin!' : 'Gol! 10 poin untuk Lava FC.');
      return 'playing';
    }
    if (event === 'touch') {
      resolveAttempt(world, 0, 'BOLA KELUAR!', '#ffffff');
      return 'playing';
    }
    if (keeperSaves(keeper, ball)) {
      const away = ball.vx > 0 ? -1 : 1;
      ball.vx = away * (260 + world.random() * 160);
      ball.vy = (world.random() - 0.5) * 420;
      ball.vz = 120;
      ball.z = 2;
      ball.curving = false;
      ball.saveCooldown = 0.6;
      recordSave(world, 1);
      playSave();
      resolveAttempt(world, 0, 'KIPER MENYELAMATKAN!', '#7fe3ff');
      addCommentary(world, 'Penyelamatan gemilang kiper Kawah FC!');
      return 'playing';
    }
    if (ballIsDead(ball)) {
      resolveAttempt(world, 0, 'TENDANGAN GAGAL!', '#ffffff');
      return 'playing';
    }
    return 'playing';
  }

  // 'done': let the ball settle, then the next attempt — or the results.
  fk.doneTimer -= dt;
  if (!ball.owner) {
    applyAftertouch(ball, dt);
    stepBall(ball, dt, weatherBallFriction(world.stadium));
    updateBallTrail(ball, dt);
  }
  if (fk.doneTimer <= 0) {
    if (fk.attempt >= fk.maxAttempts) return 'finished';
    fk.attempt += 1;
    setupFreeKickAttempt(world);
  }
  return 'playing';
}

/** The ball has stopped rolling with nobody holding it. */
function ballIsDead(ball) {
  return !ball.owner && ball.z === 0 && Math.hypot(ball.vx, ball.vy) < 40;
}

/** Bank the points (if any) and open the pause before the next attempt. */
function resolveAttempt(world, points, text, colour) {
  const fk = world.freekick;
  fk.lastResult = text;
  fk.phase = 'done';
  fk.doneTimer = DONE_PAUSE;
  flashMessage(world, text, colour, DONE_PAUSE);
  playWhistle('single');
}
