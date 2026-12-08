// Bromo Derby — deterministic screenshot scenes behind
// ?shot=cover|play|goal|shootout|end. Each scene sets the world to one exact,
// repeatable moment (fixed seed, fixed positions) so the same URL always
// renders the same frame.
import { GOAL, PITCH, TEAMS } from './config.js';
import { makeBall } from './ball.js';
import { fieldPlayers, goalkeeperOf, resetSquad } from './player.js';
import { setActivePlayer } from './team.js';
import { addCommentary } from './commentary.js';
import { advanceParticles, spawnGoalBurst } from './particles.js';
import { SCREEN_FULLTIME, SCREEN_GOAL, SCREEN_PLAY, showMessage } from './match.js';
import { stadiumById } from './stadiums.js';
import { createWeather } from './weather.js';
import { createShootout, setupShootoutKick } from './shootout.js';

/** Place a player exactly where the scene needs them. */
function place(player, x, y, facing) {
  player.x = x;
  player.y = y;
  player.vx = 0;
  player.vy = 0;
  player.facing = facing;
}

/** Stage `name` on `world` and return the screen to draw. */
export function stageShot(name, world) {
  resetSquad(world.players);
  world.particles.length = 0;
  world.commentary.length = 0;
  world.message = '';
  world.messageTimer = 0;
  world.crowdExcite = 0;
  world.charge = 0;
  world.charging = false;

  if (name === 'cover') return stageCover(world);
  if (name === 'play') return stagePlay(world);
  if (name === 'goal') return stageGoal(world);
  if (name === 'shootout') return stageShootout(world);
  if (name === 'end') return stageEnd(world);
  return stageCover(world);
}

/**
 * The cover: a Lava striker has just released a bending aftertouch shot at the
 * Kawah goal — the ball curves through the air, the keeper dives, the crowd
 * rises. Score 1-0, clock running. v3 moves the cover to Kawah Night: rain,
 * floodlights and spray make it the richest frame the game can stage.
 */
function stageCover(world) {
  world.stadium = stadiumById('kawah-night');
  world.weather = createWeather(world.stadium);
  world.screen = SCREEN_PLAY;
  world.score = [1, 0];
  world.clock = 47.3;
  world.stats = { shots: [4, 2], passes: [9, 6], possession: [31, 24], saves: [1, 1] };
  const lava = fieldPlayers(world.players, 0);
  const kawah = fieldPlayers(world.players, 1);
  const lavaGk = goalkeeperOf(world.players, 0);
  const kawahGk = goalkeeperOf(world.players, 1);
  place(lava[0], 872, 402, -0.35);
  place(lava[1], 700, 512, -0.5);
  place(kawah[0], 1008, 330, Math.PI);
  place(kawah[1], 940, 500, Math.PI - 0.4);
  place(lavaGk, PITCH.left + 34, PITCH.centreY, 0);
  place(kawahGk, 1152, 330, Math.PI);
  kawahGk.diveTimer = 0.3;
  kawahGk.diveX = -0.35;
  kawahGk.diveY = -0.9;

  const ball = makeBall();
  ball.x = 978;
  ball.y = 372;
  ball.z = 34;
  ball.vx = 760;
  ball.vy = -95;
  ball.vz = 42;
  ball.curving = true;
  ball.curveX = 1196;
  ball.curveY = 296;
  ball.trail = [
    { x: 872, y: 402, z: 2 }, { x: 886, y: 399, z: 6 }, { x: 898, y: 396, z: 10 },
    { x: 910, y: 393, z: 14 }, { x: 922, y: 390, z: 18 }, { x: 934, y: 386, z: 22 },
    { x: 946, y: 382, z: 26 }, { x: 962, y: 377, z: 31 },
  ];
  world.ball = ball;
  world.active = lava[0];
  setActivePlayer(world.players, lava[0]);
  world.crowdExcite = 0.85;
  // A breath of spray where the boot met the wet ball.
  spawnGoalBurst(world.particles, 884, 398, TEAMS[0].trim);
  advanceParticles(world.particles, 0.18);
  world.mouse = { x: 1196, y: 296 };
  showMessage(world, 'AFTERTOUCH CURVE SHOT!', '#ffd23e', 99);
  addCommentary(world, 'Tembakan melengkung! Kiper Kawah FC terbang menyelamatkan gawang!');
  return SCREEN_PLAY;
}

/** Open play: the ball loose at midfield, both teams converging on it. */
function stagePlay(world) {
  world.screen = SCREEN_PLAY;
  world.score = [0, 0];
  world.clock = 72.5;
  world.stats = { shots: [1, 1], passes: [4, 3], possession: [12, 10], saves: [0, 0] };
  const lava = fieldPlayers(world.players, 0);
  const kawah = fieldPlayers(world.players, 1);
  const lavaGk = goalkeeperOf(world.players, 0);
  const kawahGk = goalkeeperOf(world.players, 1);
  place(lava[0], 596, 330, 0.3);
  place(lava[1], 690, 452, -0.6);
  place(kawah[0], 700, 318, Math.PI - 0.3);
  place(kawah[1], 596, 448, Math.PI + 0.5);
  place(lavaGk, PITCH.left + 34, PITCH.centreY + 12, 0);
  place(kawahGk, PITCH.right - 34, PITCH.centreY - 10, Math.PI);

  const ball = makeBall();
  ball.x = 648;
  ball.y = 366;
  ball.z = 0;
  ball.vx = 60;
  ball.vy = -20;
  world.ball = ball;
  world.active = lava[0];
  setActivePlayer(world.players, lava[0]);
  world.mouse = { x: 648, y: 366 };
  addCommentary(world, 'Perebutan bola di tengah lapangan — kedua tim saling menekan.');
  return SCREEN_PLAY;
}

/** The goal scene: confetti in the air, the scorer's colour flashing, 1-0. */
function stageGoal(world) {
  world.screen = SCREEN_GOAL;
  world.score = [1, 0];
  world.clock = 58.0;
  world.lastScorer = 0;
  world.goalTimer = 2.0;
  world.stats = { shots: [3, 1], passes: [7, 5], possession: [22, 18], saves: [0, 1] };
  const lava = fieldPlayers(world.players, 0);
  const kawah = fieldPlayers(world.players, 1);
  const lavaGk = goalkeeperOf(world.players, 0);
  const kawahGk = goalkeeperOf(world.players, 1);
  place(lava[0], 1020, 300, -0.4);
  place(lava[1], 900, 470, -0.8);
  place(kawah[0], 1080, 420, Math.PI);
  place(kawah[1], 980, 250, Math.PI + 0.5);
  place(lavaGk, PITCH.left + 34, PITCH.centreY, 0);
  place(kawahGk, 1160, 420, Math.PI);
  kawahGk.diveTimer = 0.25;
  kawahGk.diveX = -0.4;
  kawahGk.diveY = -0.8;

  const ball = makeBall();
  ball.x = 1204;
  ball.y = 330;
  ball.z = 12;
  ball.vx = 120;
  ball.vy = -40;
  world.ball = ball;
  world.active = lava[0];
  setActivePlayer(world.players, lava[0]);
  world.crowdExcite = 1;
  world.mouse = { x: 1204, y: 330 };
  spawnGoalBurst(world.particles, 1180, 330, TEAMS[0].colour);
  spawnGoalBurst(world.particles, 1120, 280, TEAMS[0].trim);
  advanceParticles(world.particles, 0.5); // scatter the burst into mid-flight
  showMessage(world, 'GOOOL!', TEAMS[0].colour, 99);
  addCommentary(world, 'GOOOL! Lava FC mencetak gol! Skor 1-0.');
  return SCREEN_GOAL;
}

/**
 * The shootout scene (v3): the fifth and deciding penalty. Three kicks apiece
 * are in, the score is 3-3, and the last Lava kick is already bending toward
 * the top corner while the Kawah keeper hangs in the air a fingertip away.
 */
function stageShootout(world) {
  world.mode = 'shootout';
  world.shootout = createShootout();
  world.shootout.round = 5;
  world.shootout.history = [
    ['goal', 'goal', 'miss', 'goal'],
    ['goal', 'miss', 'goal', 'goal'],
  ];
  world.score = [3, 3];
  setupShootoutKick(world);
  const so = world.shootout;
  so.phase = 'flying';

  const kawahGk = goalkeeperOf(world.players, 1);
  kawahGk.x = 1158;
  kawahGk.y = 322;
  kawahGk.diveTimer = 0.3;
  kawahGk.diveX = -0.3;
  kawahGk.diveY = -0.88;

  const ball = makeBall();
  ball.x = 1108;
  ball.y = 326;
  ball.z = 27;
  ball.vx = 780;
  ball.vy = -118;
  ball.vz = 30;
  ball.curving = true;
  ball.curveX = 1204;
  ball.curveY = 282;
  ball.trail = [
    { x: 1020, y: 360, z: 2 }, { x: 1042, y: 354, z: 9 }, { x: 1064, y: 347, z: 16 },
    { x: 1086, y: 338, z: 22 }, { x: 1098, y: 331, z: 25 },
  ];
  world.ball = ball;
  world.crowdExcite = 0.9;
  world.mouse = { x: 1204, y: 282 };
  showMessage(world, 'PENALTI PENENTU!', '#ffd23e', 99);
  addCommentary(world, 'Tendangan penentu — seluruh stadion menahan napas!');
  return SCREEN_PLAY;
}

/** The final whistle: full-time screen, Lava FC wins 2-1. */
function stageEnd(world) {
  world.screen = SCREEN_FULLTIME;
  world.score = [2, 1];
  world.clock = 0;
  world.winner = 0;
  world.lastScorer = 0;
  world.stats = { shots: [7, 5], passes: [14, 11], possession: [48, 39], saves: [2, 1] };
  const lava = fieldPlayers(world.players, 0);
  const kawah = fieldPlayers(world.players, 1);
  place(lava[0], 700, 300, 0);
  place(lava[1], 560, 430, 0.5);
  place(kawah[0], 760, 420, Math.PI);
  place(kawah[1], 620, 260, Math.PI);
  const ball = makeBall();
  ball.x = PITCH.centreX;
  ball.y = PITCH.centreY;
  ball.z = 0;
  world.ball = ball;
  world.active = lava[0];
  setActivePlayer(world.players, lava[0]);
  world.mouse = { x: 640, y: 360 };
  addCommentary(world, 'Lava FC memenangkan Bromo Derby 2-1!');
  return SCREEN_FULLTIME;
}
