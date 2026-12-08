// Bromo Derby — the Penalty Shootout: five kicks each way, then sudden death.
// The user bends their own penalties past the AI keeper with the same charge
// and aftertouch as a match shot; then the gloves change hands and the user
// guards their own goal, steering their keeper with the mouse and diving on
// the AI's shot. A kick is decided the moment it is scored, saved or dead —
// and the shootout ends the moment one side cannot be caught, so a 3-0 lead
// after three rounds is already the trophy. The module returns 'finished'
// when the winner is known and the match module closes the game.
import { GOAL, PITCH, TEAMS, VIEW } from './config.js';
import { applyAftertouch, attachBallToOwner, makeBall, shootBall, updateBallTrail } from './ball.js';
import { fieldPlayers, goalkeeperOf } from './player.js';
import { decideGoalkeeper } from './ai.js';
import { keeperSaves } from './goalkeeper.js';
import { stepBall, stepPlayer } from './physics.js';
import { clamp, distance } from './utils.js';
import { playGoalCheer, playKick, playSave, playWhistle } from './audio.js';
import { addCommentary } from './commentary.js';
import { recordSave, recordShot } from './stats.js';
import { weatherBallFriction } from './weather.js';
import { difficultyAt } from './difficulty.js';
import {
  PRESSURE_LINES, SHOOTOUT_GOAL_LINES, SHOOTOUT_MISS_LINES, SHOOTOUT_SAVE_LINES, pickLine,
} from './commentary-lines.js';

const SPOT_DISTANCE = 190; // the penalty spot, this far inside each goal line
const DONE_PAUSE = 1.5; // seconds a result lingers before the next kick
const AI_AIM_SECONDS = 0.9; // the AI's run-up pause before it strikes
const FLY_TIMEOUT = 4; // a kick that never resolves counts as a miss

/** A fresh shootout: round one, the user's club kicks first. */
export function createShootout() {
  return {
    round: 1,
    maxRounds: 5,
    taker: 0, // the team about to kick: 0 the user's club, 1 the visitors
    phase: 'aim', // 'aim' | 'flying' | 'done'
    doneTimer: 0,
    aimTimer: AI_AIM_SECONDS,
    flyTimer: 0,
    suddenDeath: false,
    history: [[], []], // per team: 'goal' | 'saved' | 'miss' per kick taken
  };
}

/** A small centre message, the same shape the match module uses. */
function flashMessage(world, text, colour, seconds) {
  world.message = text;
  world.messageColour = colour || '#ffffff';
  world.messageTimer = seconds || 1.6;
}

/** The penalty spot in front of the goal `taker` attacks. */
function spotFor(taker) {
  return taker === 0
    ? { x: PITCH.right - SPOT_DISTANCE, y: PITCH.centreY }
    : { x: PITCH.left + SPOT_DISTANCE, y: PITCH.centreY };
}

/** Place the shooter, the keeper and the watching squads for the next kick. */
export function setupShootoutKick(world) {
  const so = world.shootout;
  so.phase = 'aim';
  so.aimTimer = AI_AIM_SECONDS;
  so.flyTimer = 0;
  world.charge = 0;
  world.charging = false;
  world.chipArmed = false;
  world.message = '';
  world.messageTimer = 0;
  world.particles.length = 0;
  world.crowdExcite = 0;

  const taker = so.taker;
  const defending = 1 - taker;
  const spot = spotFor(taker);
  const shooter = fieldPlayers(world.players, taker)[0];
  const keeper = goalkeeperOf(world.players, defending);

  // The shooter on the spot, facing the goal he attacks.
  shooter.x = spot.x;
  shooter.y = spot.y;
  shooter.vx = 0;
  shooter.vy = 0;
  shooter.facing = taker === 0 ? 0 : Math.PI;
  // The keeper on his line, centred.
  keeper.x = defending === 0 ? PITCH.left + 34 : PITCH.right - 34;
  keeper.y = PITCH.centreY;
  keeper.vx = 0;
  keeper.vy = 0;
  keeper.facing = taker === 0 ? Math.PI : 0;
  keeper.diveTimer = 0;
  // Everyone else watches from the centre circle.
  const watchSpots = [
    { x: PITCH.centreX - 60, y: PITCH.centreY - 70 },
    { x: PITCH.centreX + 60, y: PITCH.centreY + 70 },
    { x: PITCH.centreX + 40, y: PITCH.centreY - 80 },
    { x: PITCH.centreX - 40, y: PITCH.centreY + 80 },
  ];
  let w = 0;
  for (const player of world.players) {
    if (player === shooter || player === keeper) continue;
    const spotW = watchSpots[w % watchSpots.length];
    w += 1;
    player.x = spotW.x;
    player.y = spotW.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = taker === 0 ? 0 : Math.PI;
  }

  world.ball = makeBall();
  world.ball.owner = shooter;
  attachBallToOwner(world.ball, shooter);
  // The user controls the shooter on their kick, the keeper on the AI's.
  world.active = taker === 0 ? shooter : goalkeeperOf(world.players, 0);
  world.players.forEach((player) => {
    player.isActive = player === world.active;
  });

  const label = so.suddenDeath ? 'SUDDEN DEATH' : `PENALTI ${so.round}/${so.maxRounds}`;
  flashMessage(world, `${label} — ${TEAMS[taker].name}`, TEAMS[taker].colour, 1.3);
  if (isDecider(world)) {
    addCommentary(world, pickLine(world.random, PRESSURE_LINES));
  } else {
    addCommentary(world, so.taker === 0
      ? `${shooter.name} bersiap mengambil penalti untuk ${TEAMS[0].name}.`
      : `${shooter.name} melangkah maju untuk ${TEAMS[1].name} — jaga gawangmu!`);
  }
}

/** True when the kick about to be taken can settle the shootout. */
function isDecider(world) {
  const so = world.shootout;
  if (so.suddenDeath) return true;
  const [a, b] = world.score;
  const leftA = so.maxRounds - so.history[0].length - (so.taker === 0 ? 1 : 0);
  const leftB = so.maxRounds - so.history[1].length - (so.taker === 1 ? 1 : 0);
  if (so.taker === 0) return a + 1 > b + leftB || b > a + 1 + leftA;
  return b + 1 > a + leftA || a > b + 1 + leftB;
}

/** Has the shootout already been won on kicks taken? */
function decided(world) {
  const so = world.shootout;
  const [a, b] = world.score;
  const leftA = so.maxRounds - so.history[0].length;
  const leftB = so.maxRounds - so.history[1].length;
  if (so.suddenDeath) {
    // In sudden death a round only settles it once both sides have kicked.
    if (so.history[0].length === so.history[1].length && a !== b) return true;
    return false;
  }
  if (a > b + leftB) return true;
  if (b > a + leftA) return true;
  return false;
}

/** One fixed step of the shootout; returns 'finished' when it is won. */
export function stepShootout(world, input, dt) {
  const so = world.shootout;
  world.time += dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (world.crowdExcite > 0) world.crowdExcite = Math.max(0, world.crowdExcite - dt * 0.25);
  if (so.phase === 'aim') return so.taker === 0 ? aimUserKick(world, input, dt) : aimAiKick(world, input, dt);
  if (so.phase === 'flying') return flyKick(world, input, dt);
  // 'done': let the ball settle, then the next kick — or the trophy.
  so.doneTimer -= dt;
  if (!world.ball.owner) {
    applyAftertouch(world.ball, dt);
    stepBall(world.ball, dt, weatherBallFriction(world.stadium));
    updateBallTrail(world.ball, dt);
  }
  if (so.doneTimer <= 0) {
    if (decided(world)) return 'finished';
    advanceTurn(world);
    setupShootoutKick(world);
  }
  return 'playing';
}

/** The next kick: the other side, or the next round, or sudden death. */
function advanceTurn(world) {
  const so = world.shootout;
  if (so.taker === 0) {
    so.taker = 1;
    return;
  }
  so.taker = 0;
  if (so.round >= so.maxRounds) {
    so.suddenDeath = true;
  } else {
    so.round += 1;
  }
}

/** The user's kick: charge with the mouse or Space, bend it in the air. */
function aimUserKick(world, input, dt) {
  const so = world.shootout;
  if (input.shootingHeld() && !world.charging) {
    world.charging = true;
    world.charge = 0;
  }
  if (world.charging) {
    world.charge = clamp(world.charge + dt / 0.85, 0, 1);
    if (input.shootingReleased() || world.charge >= 1) {
      const power = Math.max(0.2, world.charge);
      const ball = world.ball;
      shootBall(ball, ball.x, ball.y, input.mouse.x, input.mouse.y, power, { x: input.mouse.x, y: input.mouse.y });
      ball.lastTouchTeam = 0;
      world.lastShooter = world.active;
      playKick(power);
      recordShot(world, 0);
      so.phase = 'flying';
      so.flyTimer = 0;
      world.charging = false;
      world.charge = 0;
    }
  }
  return 'playing';
}

/** The AI's kick: the user's keeper follows the mouse, then the shot comes. */
function aimAiKick(world, input, dt) {
  const so = world.shootout;
  const keeper = goalkeeperOf(world.players, 0);
  steerUserKeeper(world, keeper, input, dt, false);
  so.aimTimer -= dt;
  if (so.aimTimer <= 0) {
    const shooter = fieldPlayers(world.players, 1)[0];
    const difficulty = difficultyAt(world.difficultyIndex);
    // The AI picks a side and a height; Legenda narrows the spread and
    // almost never misses the frame of the goal.
    const spread = (GOAL.mouthHalf - 16) * difficulty.aiAimSpread;
    let aimY = PITCH.centreY + (world.random() - 0.5) * 2 * spread;
    if (world.random() < 0.08 * difficulty.aiAimSpread) {
      aimY = PITCH.centreY + (world.random() < 0.5 ? -1 : 1) * (GOAL.mouthHalf + 34); // a miss
    }
    const ball = world.ball;
    shootBall(ball, ball.x, ball.y, PITCH.left, aimY, 0.82, { x: PITCH.left, y: aimY });
    ball.lastTouchTeam = 1;
    world.lastShooter = shooter;
    playKick(0.8);
    recordShot(world, 1);
    so.phase = 'flying';
    so.flyTimer = 0;
  }
  return 'playing';
}

/** Move the user's keeper along his line toward the mouse; dive on a press. */
function steerUserKeeper(world, keeper, input, dt, flying) {
  const difficulty = difficultyAt(world.difficultyIndex);
  const reach = GOAL.mouthHalf + 34;
  if (flying && input.shootingHeld() && keeper.diveTimer <= 0) {
    const dy = input.mouse.y - keeper.y;
    keeper.diveY = clamp(dy / 60, -1, 1) || (dy >= 0 ? 1 : -1);
    keeper.diveX = -0.25;
    keeper.diveTimer = 0.42;
    playWhistle('single');
  }
  if (keeper.diveTimer > 0) {
    keeper.diveTimer -= dt;
    keeper.vx = keeper.diveX * 520 * difficulty.keeperSpeed;
    keeper.vy = keeper.diveY * 520 * difficulty.keeperSpeed;
  } else {
    const targetY = clamp(input.mouse.y, PITCH.centreY - reach, PITCH.centreY + reach);
    const dy = targetY - keeper.y;
    const speed = Math.min(430 * difficulty.keeperSpeed, Math.abs(dy) * 9);
    keeper.vy = Math.abs(dy) < 3 ? 0 : Math.sign(dy) * speed;
    keeper.vx = 0;
  }
  stepPlayer(keeper, dt);
}

/** The ball is away: keepers dive, the bend steers, the kick resolves. */
function flyKick(world, input, dt) {
  const so = world.shootout;
  const ball = world.ball;
  const defending = 1 - so.taker;
  const keeper = goalkeeperOf(world.players, defending);
  so.flyTimer += dt;

  if (so.taker === 0) {
    // The AI keeper reads the shot the way he does in a match, bent by the
    // difficulty level and his own rating.
    const difficulty = difficultyAt(world.difficultyIndex);
    const velocity = decideGoalkeeper(keeper, world, dt);
    const scale = difficulty.keeperSpeed * ((keeper.keeperRating || 85) / 85);
    keeper.vx = velocity.x * scale;
    keeper.vy = velocity.y * scale;
    stepPlayer(keeper, dt);
    // Aftertouch: the bend still answers the mouse while the ball flies.
    if (ball.curving) {
      ball.curveX = input.mouse.x;
      ball.curveY = input.mouse.y;
    }
  } else {
    steerUserKeeper(world, keeper, input, dt, true);
  }

  if (ball.saveCooldown > 0) ball.saveCooldown -= dt;
  applyAftertouch(ball, dt);
  const event = stepBall(ball, dt, weatherBallFriction(world.stadium));
  updateBallTrail(ball, dt);

  const goalEvent = so.taker === 0 ? 'goal-right' : 'goal-left';
  if (event === goalEvent) {
    world.score[so.taker] += 1;
    world.crowdExcite = 1;
    playGoalCheer();
    so.history[so.taker].push('goal');
    resolveKick(world, pickLine(world.random, SHOOTOUT_GOAL_LINES), TEAMS[so.taker].colour);
    return 'playing';
  }
  // A diving keeper's reach is his body plus both arms: from the penalty
  // spot the ball arrives in a fifth of a second, so the dive's fixed speed
  // overshoots the line — the parry zone below is what his gloves cover.
  const towardGoal = keeper.team === 0 ? ball.vx < 80 : ball.vx > -80;
  const parryReach = keeper.diveTimer > 0 ? 54 : 24;
  const parried = towardGoal && ball.z < 42 && ball.saveCooldown <= 0
    && distance(keeper.x, keeper.y, ball.x, ball.y) < parryReach;
  if (keeperSaves(keeper, ball) || parried) {
    const away = ball.vx > 0 ? -1 : 1;
    ball.vx = away * (260 + world.random() * 160);
    ball.vy = (world.random() - 0.5) * 420;
    ball.vz = 120;
    ball.z = 2;
    ball.curving = false;
    ball.saveCooldown = 0.6;
    recordSave(world, defending);
    playSave();
    so.history[so.taker].push('saved');
    resolveKick(world, pickLine(world.random, SHOOTOUT_SAVE_LINES), '#7fe3ff');
    return 'playing';
  }
  if (event === 'touch' || ballIsDead(ball) || so.flyTimer > FLY_TIMEOUT) {
    so.history[so.taker].push('miss');
    resolveKick(world, pickLine(world.random, SHOOTOUT_MISS_LINES), '#ffffff');
    return 'playing';
  }
  return 'playing';
}

/** The ball has stopped with nobody holding it: the kick came to nothing. */
function ballIsDead(ball) {
  return !ball.owner && ball.z === 0 && Math.hypot(ball.vx, ball.vy) < 40;
}

/** Bank the result and open the pause before the next kick. */
function resolveKick(world, text, colour) {
  const so = world.shootout;
  so.phase = 'done';
  so.doneTimer = DONE_PAUSE;
  flashMessage(world, text, colour, DONE_PAUSE);
  addCommentary(world, text);
  playWhistle('single');
}

/**
 * The shootout panel: two rows of kick dots under the scoreboard, one per
 * kick taken or to come, and the round label. Drawn by main.js over play.
 */
export function drawShootoutHud(ctx, world) {
  const so = world.shootout;
  if (!so) return;
  const cx = VIEW.width / 2;
  const y = 118;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(so.suddenDeath ? 'SUDDEN DEATH' : `ADU PENALTI · RONDE ${so.round}/${so.maxRounds}`, cx, y);
  const colours = { goal: '#51cf66', saved: '#ff6b6b', miss: '#adb5bd' };
  for (let team = 0; team < 2; team += 1) {
    const rowY = y + 22 + team * 20;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = TEAMS[team].colour;
    ctx.textAlign = 'right';
    ctx.fillText(TEAMS[team].short, cx - 66, rowY);
    ctx.textAlign = 'left';
    const kicks = Math.max(so.maxRounds, so.history[team].length);
    for (let i = 0; i < kicks; i += 1) {
      const result = so.history[team][i];
      ctx.beginPath();
      ctx.arc(cx - 52 + i * 24, rowY, 7, 0, Math.PI * 2);
      if (result) {
        ctx.fillStyle = colours[result];
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
