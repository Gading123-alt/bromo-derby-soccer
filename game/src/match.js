// Bromo Derby — the match state machine: menu, play, goal celebration, throw-in
// freeze, pause and full time, plus kickoffs, goals, tackles and pickups.
import { GOAL_PAUSE_SECONDS, MATCH_SECONDS, PITCH, PLAYER, SHOT, TEAMS, THROWIN_PAUSE_SECONDS } from './config.js';
import { makeSeededRandom } from './seed.js';
import { angleTo, clamp, distance } from './utils.js';
import { attachBallToOwner, makeBall, passBall, shootBall } from './ball.js';
import { applyAftertouch, updateBallTrail } from './ball.js';
import { decideFieldPlayer, decideGoalkeeper } from './ai.js';
import { fieldPlayers, goalkeeperOf as keeperOf, makeSquad, resetSquad } from './player.js';
import { nearestFieldPlayer, pickActivePlayer, setActivePlayer } from './team.js';
import { keeperSaves } from './goalkeeper.js';
import { stepBall, stepPlayer } from './physics.js';
import { updateStamina } from './stamina.js';
import { steerCurveWithMouse } from './curve.js';
import { playBounce, playCheer, playGoalCheer, playKick, playPass, playSave, playWhistle } from './audio.js';
import { addCommentary } from './commentary.js';
import { recordGoal, recordPass, recordPossession, recordSave, recordShot } from './stats.js';
import { spawnGoalBurst } from './particles.js';

export const SCREEN_MENU = 'menu';
export const SCREEN_PLAY = 'play';
export const SCREEN_GOAL = 'goal';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_FULLTIME = 'fulltime';

/** A fresh match world, ready for the menu screen. */
export function createWorld(seed = 20261207) {
  const random = makeSeededRandom(seed);
  const players = makeSquad();
  const ball = makeBall();
  const world = {
    screen: SCREEN_MENU,
    clock: MATCH_SECONDS,
    score: [0, 0],
    players,
    ball,
    active: players[0],
    random,
    charge: 0,
    charging: false,
    freezeTimer: 0,
    goalTimer: 0,
    lastScorer: -1,
    message: '',
    messageTimer: 0,
    messageColour: '#ffffff',
    commentary: [],
    particles: [],
    crowdExcite: 0,
    time: 0,
    stats: { shots: [0, 0], passes: [0, 0], possession: [0, 0], saves: [0, 0] },
    winner: -1,
    kickoffTeam: 0,
    onShot(team, power) {
      recordShot(world, team);
    },
    onPass(team) {
      recordPass(world, team);
    },
  };
  setActivePlayer(players, world.active);
  return world;
}

/** Start a fresh 90-second match from the menu. */
export function startMatch(world) {
  world.screen = SCREEN_PLAY;
  world.clock = MATCH_SECONDS;
  world.score = [0, 0];
  world.stats = { shots: [0, 0], passes: [0, 0], possession: [0, 0], saves: [0, 0] };
  world.winner = -1;
  world.kickoffTeam = 0;
  world.message = '';
  world.messageTimer = 0;
  world.particles.length = 0;
  resetSquad(world.players);
  world.ball = makeBall();
  world.ball.owner = fieldPlayers(world.players, 0)[0];
  attachBallToOwner(world.ball, world.ball.owner);
  world.active = pickActivePlayer(world.players, world.ball);
  setActivePlayer(world.players, world.active);
  playWhistle('single');
  addCommentary(world, 'Kick-off! Lava FC memulai pertandingan.');
  showMessage(world, 'KICK-OFF!', '#ffd23e', 1.4);
}

/** Put the ball back at the centre after a goal; the conceding team kicks off. */
export function kickoffAfterGoal(world) {
  resetSquad(world.players);
  world.ball = makeBall();
  const team = 1 - world.lastScorer;
  world.kickoffTeam = team;
  world.ball.owner = fieldPlayers(world.players, team)[0];
  attachBallToOwner(world.ball, world.ball.owner);
  world.active = pickActivePlayer(world.players, world.ball);
  setActivePlayer(world.players, world.active);
  world.screen = SCREEN_PLAY;
  playWhistle('single');
  addCommentary(world, `${TEAMS[team].name} memulai kembali dari tengah.`);
}

/** Show a big centre message for a few seconds. */
export function showMessage(world, text, colour, seconds) {
  world.message = text;
  world.messageColour = colour || '#ffffff';
  world.messageTimer = seconds || 1.6;
}

/** A goal was scored by `teamId` (0 Lava, 1 Kawah). */
export function onGoal(world, teamId) {
  world.score[teamId] += 1;
  world.lastScorer = teamId;
  recordGoal(world, teamId);
  world.screen = SCREEN_GOAL;
  world.goalTimer = GOAL_PAUSE_SECONDS;
  world.crowdExcite = 1;
  spawnGoalBurst(world.particles, world.ball.x, world.ball.y, TEAMS[teamId].colour);
  playGoalCheer();
  playWhistle('double');
  showMessage(world, 'GOOOL!', TEAMS[teamId].colour, GOAL_PAUSE_SECONDS);
  addCommentary(world, `GOOOL! ${TEAMS[teamId].name} mencetak gol! Skor ${world.score[0]}-${world.score[1]}.`);
}

/** The full-time whistle: decide the winner and open the final screen. */
export function endMatch(world) {
  world.screen = SCREEN_FULLTIME;
  world.winner = world.score[0] === world.score[1] ? -1 : world.score[0] > world.score[1] ? 0 : 1;
  playWhistle('fulltime');
  playCheer();
  addCommentary(world, world.winner === -1 ? 'Pertandingan berakhir imbang!' : `${TEAMS[world.winner].name} memenangkan Bromo Derby!`);
}

/** Pick the teammate best aligned with the mouse for a pass. */
export function bestPassTarget(world, passer) {
  const mates = fieldPlayers(world.players, passer.team).filter((p) => p !== passer);
  if (mates.length === 0) return null;
  const mouse = world.mouse;
  const aimAngle = angleTo(passer.x, passer.y, mouse.x, mouse.y);
  let best = mates[0];
  let bestScore = -Infinity;
  for (const mate of mates) {
    const mateAngle = angleTo(passer.x, passer.y, mate.x, mate.y);
    const align = Math.cos(mateAngle - aimAngle);
    const dist = distance(passer.x, passer.y, mate.x, mate.y);
    const score = align * 2 - dist / 900;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

/** One fixed step of the whole match, driven by the input state. */
export function stepWorld(world, input, dt) {
  world.time += dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (world.crowdExcite > 0) world.crowdExcite = Math.max(0, world.crowdExcite - dt * 0.25);
  updateParticles(world, dt);

  if (world.screen === SCREEN_MENU) {
    idleMenuScene(world, dt);
    return;
  }
  if (world.screen === SCREEN_FULLTIME) return;
  if (world.screen === SCREEN_PAUSE) return;

  if (world.screen === SCREEN_GOAL) {
    world.goalTimer -= dt;
    stepBallOnly(world, dt);
    if (world.goalTimer <= 0) kickoffAfterGoal(world);
    return;
  }

  // SCREEN_PLAY
  world.clock -= dt;
  if (world.clock <= 0) {
    world.clock = 0;
    endMatch(world);
    return;
  }
  if (world.freezeTimer > 0) {
    world.freezeTimer -= dt;
    stepBallOnly(world, dt);
    return;
  }

  const ball = world.ball;
  const active = world.active;

  // --- the user's player: move, sprint, charge and release a shot, or pass.
  const move = input.moveVector();
  const wantSprint = input.sprinting();
  const speed = PLAYER.walkSpeed * (updateStamina(active, wantSprint, dt) && wantSprint ? PLAYER.sprintSpeed / PLAYER.walkSpeed : 1);
  active.vx += move.x * PLAYER.accel * dt;
  active.vy += move.y * PLAYER.accel * dt;
  const activeSpeed = Math.hypot(active.vx, active.vy);
  if (activeSpeed > speed) {
    active.vx = (active.vx / activeSpeed) * speed;
    active.vy = (active.vy / activeSpeed) * speed;
  }
  if (move.x !== 0 || move.y !== 0) active.facing = Math.atan2(move.y, move.x);
  active.runPhase += activeSpeed * dt * 0.04;

  if (ball.owner === active) {
    if (input.shootingHeld() && !world.charging) {
      world.charging = true;
      world.charge = 0;
    }
    if (world.charging) {
      world.charge = clamp(world.charge + dt / SHOT.chargeSeconds, 0, 1);
      if (input.shootingReleased() || world.charge >= 1) {
        const power = Math.max(0.15, world.charge);
        shootBall(ball, ball.x, ball.y, input.mouse.x, input.mouse.y, power, { x: input.mouse.x, y: input.mouse.y });
        ball.lastTouchTeam = 0;
        playKick(power);
        recordShot(world, 0);
        addCommentary(world, power > 0.75 ? 'Tembakan keras melengkung dari Lava FC!' : 'Lava FC melepaskan tembakan.');
        world.charging = false;
        world.charge = 0;
        active.kickCooldown = 0.3;
      }
    }
    if (input.pressed('KeyZ', 'KeyC') && active.kickCooldown <= 0) {
      const target = bestPassTarget(world, active);
      if (target) {
        passBall(ball, ball.x, ball.y, target.x + target.vx * 0.22, target.y + target.vy * 0.22);
        ball.lastTouchTeam = 0;
        playPass();
        recordPass(world, 0);
        active.kickCooldown = 0.35;
      }
    }
  } else if (world.charging) {
    world.charging = false;
    world.charge = 0;
  }
  if (active.kickCooldown > 0) active.kickCooldown -= dt;

  // --- everyone else thinks, then everyone moves.
  for (const player of world.players) {
    if (player === active) continue;
    let velocity;
    if (player.role === 'gk') velocity = decideGoalkeeper(player, world, dt);
    else velocity = decideFieldPlayer(player, world, dt);
    player.vx = velocity.x;
    player.vy = velocity.y;
    if (player.kickCooldown > 0) player.kickCooldown -= dt;
    player.runPhase += Math.hypot(player.vx, player.vy) * dt * 0.04;
  }
  for (const player of world.players) stepPlayer(player, dt);

  // --- the ball: owner dribbles it, otherwise it flies, bends and bounces.
  if (ball.owner) {
    attachBallToOwner(ball, ball.owner);
    recordPossession(world, ball.owner.team, dt);
  } else {
    if (ball.noPickup > 0) ball.noPickup -= dt;
    if (ball.saveCooldown > 0) ball.saveCooldown -= dt;
    steerCurveWithMouse(ball, input.mouse);
    applyAftertouch(ball, dt);
    const event = stepBall(ball, dt);
    if (ball.bounced) {
      playBounce(Math.min(1, Math.hypot(ball.vx, ball.vy) / 700));
      ball.bounced = false;
    }
    updateBallTrail(ball, dt);
    if (event === 'goal-left') {
      // The left goal is Kawah's target: Kawah scores.
      onGoal(world, 1);
      return;
    }
    if (event === 'goal-right') {
      // The right goal is Lava's target: Lava scores.
      onGoal(world, 0);
      return;
    }
    if (event === 'touch') {
      handleThrowIn(world);
      return;
    }
    tryPickup(world);
    tryKeeperSave(world);
  }

  // --- tackles: a defender pressing the carrier long enough wins the ball.
  tryTackles(world, dt);

  // --- auto-switch: the user gets the Lava player nearest the ball.
  const nextActive = pickActivePlayer(world.players, ball);
  if (nextActive !== active && (ball.owner === null || ball.owner.team === 0 || ball.owner === nextActive)) {
    world.active = nextActive;
    setActivePlayer(world.players, nextActive);
  }
}

/** A loose ball is picked up by the nearest player who reaches it first. */
function tryPickup(world) {
  const ball = world.ball;
  if (ball.owner || ball.z > 24 || ball.noPickup > 0) return;
  let best = null;
  let bestDist = Infinity;
  for (const player of world.players) {
    if (player.role === 'gk') continue;
    const d = distance(player.x, player.y, ball.x, ball.y);
    if (d < PLAYER.radius + 14 && d < bestDist) {
      bestDist = d;
      best = player;
    }
  }
  if (best) {
    ball.owner = best;
    ball.lastTouchTeam = best.team;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    ball.trail.length = 0;
    if (best.team === 0) {
      world.active = best;
      setActivePlayer(world.players, best);
    }
  }
}

/** A goalkeeper who gets a body on a shot parries it away. */
function tryKeeperSave(world) {
  const ball = world.ball;
  if (ball.owner || ball.saveCooldown > 0) return;
  for (let team = 0; team < 2; team += 1) {
    const keeper = keeperOf(world.players, team);
    if (!keeper) continue;
    if (keeperSaves(keeper, ball)) {
      const away = ball.vx > 0 ? -1 : 1;
      ball.vx = away * (260 + Math.random() * 160);
      ball.vy = (Math.random() - 0.5) * 420;
      ball.vz = 120;
      ball.z = 2;
      ball.curving = false;
      ball.saveCooldown = 0.6;
      recordSave(world, team);
      playSave();
      addCommentary(world, `Penyelamatan gemilang kiper ${TEAMS[team].name}!`);
      break;
    }
  }
}

/** Defenders win the ball by staying tight on the carrier. */
function tryTackles(world, dt) {
  const ball = world.ball;
  if (!ball.owner) return;
  const carrier = ball.owner;
  for (const player of world.players) {
    if (player.team === carrier.team || player.role === 'gk') continue;
    const d = distance(player.x, player.y, ball.x, ball.y);
    if (d < PLAYER.tackleRadius) {
      player.tackleTimer += dt;
      if (player.tackleTimer > PLAYER.tackleHoldSeconds) {
        player.tackleTimer = 0;
        ball.owner = null;
        ball.vx = (Math.random() - 0.5) * 320;
        ball.vy = (Math.random() - 0.5) * 320;
        ball.vz = 60;
        ball.z = 1;
        ball.lastTouchTeam = player.team;
        playKick(0.25);
        addCommentary(world, `${TEAMS[player.team].name} merebut bola!`);
      }
    } else {
      player.tackleTimer = Math.max(0, player.tackleTimer - dt * 2);
    }
  }
}

/** The ball crossed a touchline: quick restart to the team that did not touch it. */
function handleThrowIn(world) {
  const ball = world.ball;
  const otherTeam = 1 - ball.lastTouchTeam;
  ball.y = clamp(ball.y, PITCH.top + 24, PITCH.bottom - 24);
  ball.x = clamp(ball.x, PITCH.left + 24, PITCH.right - 24);
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.z = 0;
  const taker = nearestFieldPlayer(world.players, otherTeam, ball);
  if (taker) {
    taker.x = ball.x;
    taker.y = ball.y;
    ball.owner = taker;
    if (otherTeam === 0) {
      world.active = taker;
      setActivePlayer(world.players, taker);
    }
  }
  world.freezeTimer = THROWIN_PAUSE_SECONDS;
  playWhistle('single');
  showMessage(world, 'LEMPARAN KE DALAM', '#ffffff', 0.9);
  addCommentary(world, `Lemparan ke dalam untuk ${TEAMS[otherTeam].name}.`);
}

/** Only the ball moves (goal freeze, throw-in freeze, menu background). */
function stepBallOnly(world, dt) {
  const ball = world.ball;
  if (!ball.owner) {
    applyAftertouch(ball, dt);
    stepBall(ball, dt);
    updateBallTrail(ball, dt);
  }
}

/** The menu's living backdrop: players idle near the centre, ball bobbing. */
function idleMenuScene(world, dt) {
  const t = world.time;
  for (const player of world.players) {
    const wobble = Math.sin(t * 1.4 + player.id) * 6;
    player.x = player.homeX + wobble;
    player.y = player.homeY + Math.cos(t * 1.1 + player.id * 2) * 5;
    player.facing = Math.sin(t * 0.7 + player.id) * 0.6 + (player.team === 0 ? 0 : Math.PI);
  }
  world.ball.x = PITCH.centreX + Math.sin(t * 0.9) * 8;
  world.ball.y = PITCH.centreY + Math.cos(t * 0.9) * 8;
  world.ball.z = Math.abs(Math.sin(t * 1.6)) * 10;
}

function updateParticles(world, dt) {
  const parts = world.particles;
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) {
      parts.splice(i, 1);
      continue;
    }
    p.vy += 300 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}
