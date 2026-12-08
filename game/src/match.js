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
import { stadiumById } from './stadiums.js';
import { createWeather, updateWeather, weatherBallFriction } from './weather.js';
import { advanceCup, createCup, cupMatchSetup, cupRoundLabel } from './tournament.js';
import { createFreeKick, setupFreeKickAttempt, stepFreeKick } from './setpiece.js';
import { createShootout, setupShootoutKick, stepShootout } from './shootout.js';
import { clubAt, rosterEntry } from './clubs.js';
import { difficultyAt } from './difficulty.js';
import { applyChipShot, armChipShot, trySkillMove, updateSkillTimers } from './skillmoves.js';
import { createReplay, recordReplayFrame, startReplay, stepReplay } from './replay.js';
import { applyFormation } from './formations.js';
import { loadSeasonStats, recordSeasonResult } from './season-stats.js';
import { CUP_LINES, DUSK_LINES, GOAL_LINES, RAIN_LINES, pickLine } from './commentary-lines.js';
import { playChant } from './chants.js';

export const SCREEN_MENU = 'menu';
export const SCREEN_PLAY = 'play';
export const SCREEN_GOAL = 'goal';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_FULLTIME = 'fulltime';
export const SCREEN_MODES = 'modes';
export const SCREEN_CUP = 'cup';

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
    // Polish (v2): modes, stadiums, cup, free kicks, replay, season.
    mode: 'quick', // 'quick' | 'cup' | 'freekick' | 'shootout'
    menuModeIndex: 0, // the mode highlighted on the mode-select screen
    // Depth (v3): the league's clubs, the difficulty level, the shootout.
    clubHome: 0, // index into clubs.js CLUBS for the user's slot
    clubAway: 1, // index into clubs.js CLUBS for the visitors' slot
    difficultyIndex: 1, // 0 Santai, 1 Derby, 2 Legenda (difficulty.js)
    shootout: null, // the shootout state, only in shootout mode
    lastShooter: null, // who struck the ball last, for named commentary
    stadium: stadiumById('bromo-day'),
    weather: createWeather(stadiumById('bromo-day')),
    formationId: '2-1',
    cup: null, // the Derby Cup bracket, only in cup mode
    cupBoost: 0, // AI speed boost for the cup final
    freekick: null, // the challenge state, only in freekick mode
    replay: createReplay(), // the last eight seconds, for instant replay
    season: loadSeasonStats(), // wins and goals across matches
    skillCooldowns: { stepover: 0, roulette: 0 },
    chipArmed: false, // V while charging: the next shot is a chip
    matchSeconds: MATCH_SECONDS,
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

/**
 * Copy the world's two chosen clubs into the TEAMS slots and re-name and
 * re-rate both squads, so the scoreboard, the chants, the commentary and the
 * name labels over the players all speak the clubs that are actually playing.
 */
export function applyClubs(world) {
  for (let slot = 0; slot < 2; slot += 1) {
    const club = clubAt(slot === 0 ? world.clubHome : world.clubAway);
    const target = TEAMS[slot];
    target.name = club.name;
    target.short = club.short;
    target.colour = club.colour;
    target.dark = club.dark;
    target.trim = club.trim;
    target.chant = club.chant;
    for (const player of world.players) {
      if (player.team !== slot) continue;
      const slotIndex = player.role === 'gk' ? 2 : player.number === 9 ? 0 : 1;
      const entry = rosterEntry(club, slotIndex);
      player.name = entry.name;
      player.pace = entry.pace;
      player.power = entry.power;
      player.curve = entry.curve;
      player.keeperRating = entry.keeper || 70;
    }
  }
}

/**
 * Start a fresh match in the chosen mode. `options` may name the mode, the
 * stadium and the formation (from the mode-select screen); without them the
 * world keeps whatever it already holds. A cup match takes its setup — the
 * stadium, the length and the AI boost — from the cup's current round.
 */
export function startMatch(world, options = {}) {
  const mode = options.mode || world.mode || 'quick';
  world.mode = mode;
  if (Number.isInteger(options.clubHome)) world.clubHome = options.clubHome;
  if (Number.isInteger(options.clubAway)) world.clubAway = options.clubAway;
  if (Number.isInteger(options.difficultyIndex)) world.difficultyIndex = options.difficultyIndex;
  applyClubs(world);
  world.lastShooter = null;
  if (options.stadiumId) world.stadium = stadiumById(options.stadiumId);
  if (options.formationId) world.formationId = options.formationId;
  world.weather = createWeather(world.stadium);
  world.matchSeconds = MATCH_SECONDS;
  world.cupBoost = 0;
  world.chipArmed = false;
  world.skillCooldowns = { stepover: 0, roulette: 0 };
  world.replay = createReplay();
  if (mode === 'cup') {
    if (!world.cup || world.cup.champion || world.cup.out) world.cup = createCup();
    const setup = cupMatchSetup(world.cup);
    world.stadium = stadiumById(setup.stadiumId);
    world.weather = createWeather(world.stadium);
    world.matchSeconds = setup.matchSeconds;
    world.cupBoost = setup.aiBoost;
  }

  world.screen = SCREEN_PLAY;
  world.clock = world.matchSeconds;
  world.score = [0, 0];
  world.stats = { shots: [0, 0], passes: [0, 0], possession: [0, 0], saves: [0, 0] };
  world.winner = -1;
  world.kickoffTeam = 0;
  world.message = '';
  world.messageTimer = 0;
  world.particles.length = 0;
  world.commentary.length = 0;
  resetSquad(world.players);
  applyFormation(world, world.formationId);

  if (mode === 'freekick') {
    // The challenge sets its own scene: shooter, wall and keeper.
    world.freekick = createFreeKick();
    setupFreeKickAttempt(world);
    playWhistle('single');
    addCommentary(world, 'Tantangan tendangan bebas! Lima percobaan, kejar poin terbanyak.');
    showMessage(world, 'FREE-KICK CHALLENGE', '#ffd23e', 1.6);
    return;
  }

  if (mode === 'shootout') {
    // The shootout sets its own scene: a penalty spot, a keeper, five kicks.
    world.shootout = createShootout();
    setupShootoutKick(world);
    playWhistle('single');
    addCommentary(world, `Adu penalti! ${TEAMS[0].name} melawan ${TEAMS[1].name} — lima tendangan, lalu sudden death.`);
    showMessage(world, 'PENALTY SHOOTOUT', '#ffd23e', 1.6);
    return;
  }

  world.ball = makeBall();
  world.ball.owner = fieldPlayers(world.players, 0)[0];
  attachBallToOwner(world.ball, world.ball.owner);
  world.active = pickActivePlayer(world.players, world.ball);
  setActivePlayer(world.players, world.active);
  playWhistle('single');
  if (mode === 'cup') {
    addCommentary(world, `${cupRoundLabel(world.cup)} Derby Cup! ${TEAMS[0].name} memulai pertandingan.`);
    showMessage(world, `${cupRoundLabel(world.cup)}!`, '#ffd23e', 1.4);
  } else {
    addCommentary(world, `Kick-off! ${TEAMS[0].name} melawan ${TEAMS[1].name}.`);
    showMessage(world, 'KICK-OFF!', '#ffd23e', 1.4);
  }
  if (world.stadium.rain) addCommentary(world, pickLine(world.random, RAIN_LINES));
  if (world.stadium.dusk) addCommentary(world, pickLine(world.random, DUSK_LINES));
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
  world.replay.ready = true; // the last eight seconds can now be replayed (R)
  spawnGoalBurst(world.particles, world.ball.x, world.ball.y, TEAMS[teamId].colour);
  playGoalCheer();
  playChant(teamId);
  playWhistle('double');
  showMessage(world, 'GOOOL!', TEAMS[teamId].colour, GOAL_PAUSE_SECONDS);
  // Name the scorer when we know whose boot it came off.
  if (world.lastShooter && world.lastShooter.team === teamId && world.lastShooter.name) {
    addCommentary(world, `GOOOL! ${world.lastShooter.name} mencetak gol untuk ${TEAMS[teamId].name}!`);
  } else {
    addCommentary(world, pickLine(world.random, GOAL_LINES));
  }
}

/** The full-time whistle: decide the winner and open the final screen. */
export function endMatch(world) {
  world.screen = SCREEN_FULLTIME;
  world.winner = world.score[0] === world.score[1] ? -1 : world.score[0] > world.score[1] ? 0 : 1;
  playWhistle('fulltime');
  playCheer();
  addCommentary(world, world.winner === -1 ? 'Pertandingan berakhir imbang!' : `${TEAMS[world.winner].name} memenangkan Bromo Derby!`);

  // The season record counts quick matches and cup rounds, never the
  // set-piece challenges (free kicks or the shootout).
  if (world.mode !== 'freekick' && world.mode !== 'shootout') {
    const result = world.winner === -1 ? 'draw' : world.winner === 0 ? 'win' : 'loss';
    recordSeasonResult(world.season, result, world.score[0], world.score[1]);
  }
  // The cup moves on: a semifinal win opens the cup screen with the final
  // ahead, a final win opens it with the trophy.
  if (world.mode === 'cup' && world.cup) {
    const outcome = advanceCup(world);
    if (outcome === 'final') {
      world.screen = SCREEN_CUP;
      addCommentary(world, pickLine(world.random, CUP_LINES));
    } else if (outcome === 'champion') {
      world.screen = SCREEN_CUP;
      playChant(0);
      addCommentary(world, `${TEAMS[0].name} JUARA DERBY CUP!`);
    }
  }
}

/** Open the instant replay of the goal just scored (R during the celebration). */
export function openReplay(world) {
  return startReplay(world);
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
  updateWeather(world.weather, dt);
  updateSkillTimers(world, dt);

  if (world.screen === SCREEN_MENU) {
    idleMenuScene(world, dt);
    return;
  }
  if (world.screen === SCREEN_FULLTIME) return;
  if (world.screen === SCREEN_PAUSE) return;
  if (world.screen === SCREEN_MODES || world.screen === SCREEN_CUP) return;

  // The replay records every live frame, so a goal can be watched back.
  recordReplayFrame(world);

  if (world.screen === SCREEN_GOAL) {
    if (world.replay.playing) {
      // The clip plays at half speed; the kick-off waits for it.
      stepReplay(world, dt);
      return;
    }
    world.goalTimer -= dt;
    stepBallOnly(world, dt);
    if (world.goalTimer <= 0) kickoffAfterGoal(world);
    return;
  }

  // The free-kick challenge runs its own step (no clock, no kick-offs).
  if (world.mode === 'freekick') {
    if (stepFreeKick(world, input, dt) === 'finished') endMatch(world);
    return;
  }

  // The penalty shootout runs its own step too (turns, not a clock).
  if (world.mode === 'shootout') {
    if (stepShootout(world, input, dt) === 'finished') endMatch(world);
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
  // A roulette spin carries the carrier faster while it lasts.
  const rouletteBoost = active.rouletteTimer > 0 ? 1.35 : 1;
  const speed = PLAYER.walkSpeed * rouletteBoost * (updateStamina(active, wantSprint, dt) && wantSprint ? PLAYER.sprintSpeed / PLAYER.walkSpeed : 1);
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
        world.lastShooter = active;
        if (world.chipArmed) {
          applyChipShot(ball);
          showMessage(world, 'CHIP SHOT!', '#7fe3ff', 1.0);
          world.chipArmed = false;
        }
        ball.lastTouchTeam = 0;
        playKick(power);
        recordShot(world, 0);
        addCommentary(world, power > 0.75 ? 'Tembakan keras melengkung dari Lava FC!' : 'Lava FC melepaskan tembakan.');
        world.charging = false;
        world.charge = 0;
        active.kickCooldown = 0.3;
      }
    }
    // Skill moves: Q step-over, E roulette, V arms a chip shot while charging.
    if (input.pressed('KeyQ')) trySkillMove(world, 'stepover');
    if (input.pressed('KeyE')) trySkillMove(world, 'roulette');
    if (input.pressed('KeyV')) armChipShot(world);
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
  const difficulty = difficultyAt(world.difficultyIndex);
  for (const player of world.players) {
    if (player === active) continue;
    let velocity;
    if (player.role === 'gk') {
      // Difficulty and the keeper's own rating bend how fast he can react.
      velocity = decideGoalkeeper(player, world, dt);
      const keeperScale = difficulty.keeperSpeed * ((player.keeperRating || 85) / 85);
      velocity = { x: velocity.x * keeperScale, y: velocity.y * keeperScale };
    } else {
      // Difficulty and the player's pace rating bend how fast he moves.
      velocity = decideFieldPlayer(player, world, dt);
      const paceScale = difficulty.aiSpeed * ((player.pace || 85) / 85);
      velocity = { x: velocity.x * paceScale, y: velocity.y * paceScale };
    }
    // The cup final's Kawah FC plays faster (see cupMatchSetup).
    const boost = player.team === 1 ? 1 + world.cupBoost : 1;
    player.vx = velocity.x * boost;
    player.vy = velocity.y * boost;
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
    // Rain makes the pitch slick: the ball keeps more of its speed.
    const event = stepBall(ball, dt, weatherBallFriction(world.stadium));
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
  if (carrier.rouletteTimer > 0) return; // spinning through the tackle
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
    stepBall(ball, dt, weatherBallFriction(world.stadium));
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
