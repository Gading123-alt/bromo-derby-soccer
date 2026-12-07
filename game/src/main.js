// Bromo Derby — boot and the game loop: canvas scaling, input wiring, the fixed
// timestep, screen dispatch and the deterministic ?shot= screenshot scenes.
import { VIEW } from './config.js';
import { ensureAudio, playClick, toggleMute } from './audio.js';
import { attachInput, input } from './input.js';
import {
  SCREEN_FULLTIME, SCREEN_GOAL, SCREEN_MENU, SCREEN_PAUSE, SCREEN_PLAY,
  createWorld, startMatch, stepWorld,
} from './match.js';
import { drawBackdrop, drawGoal, drawPitch } from './render-pitch.js';
import { drawCrowd } from './crowd.js';
import { drawPlayers } from './render-players.js';
import { drawAimLine, drawBall, drawCurveArc } from './render-ball.js';
import { drawParticles } from './particles.js';
import { drawCentreMessage, drawChargeMeter, drawControlsHint, drawScoreboard, drawStaminaBar } from './hud.js';
import { drawCommentary, updateCommentary } from './commentary.js';
import { drawGoalCelebration } from './celebration.js';
import { drawMenu } from './screens-menu.js';
import { drawPause } from './screens-pause.js';
import { drawFullTime } from './screens-fulltime.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

// Report any runtime error into the page title so a headless check can see it.
window.addEventListener('error', (event) => {
  document.title = `BROMO-ERROR: ${event.message}`;
});

canvas.width = VIEW.width;
canvas.height = VIEW.height;

/** Fit the 1280x720 canvas into the window, letterboxed. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

/** Convert a client (mouse) point into game coordinates. */
function toGameCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

attachInput(canvas, toGameCoords);

const world = createWorld(20261207);
world.mouse = input.mouse;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

/** Draw one frame of the world, whatever screen it is on. */
function render() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawBackdrop(ctx, world);
  drawCrowd(ctx, world);
  drawPitch(ctx);
  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
  drawPlayers(ctx, world);
  drawBall(ctx, world);
  drawCurveArc(ctx, world);
  drawAimLine(ctx, world, input.mouse);
  drawParticles(ctx, world.particles);
  drawScoreboard(ctx, world);
  drawCommentary(ctx, world);

  if (world.screen === SCREEN_PLAY) {
    drawStaminaBar(ctx, world);
    drawControlsHint(ctx);
    drawChargeMeter(ctx, world);
    drawCentreMessage(ctx, world);
  } else if (world.screen === SCREEN_GOAL) {
    drawGoalCelebration(ctx, world);
    drawCentreMessage(ctx, world);
  } else if (world.screen === SCREEN_MENU) {
    drawMenu(ctx, world);
  } else if (world.screen === SCREEN_PAUSE) {
    drawStaminaBar(ctx, world);
    drawPause(ctx, world);
  } else if (world.screen === SCREEN_FULLTIME) {
    drawFullTime(ctx, world);
  }
  statusLine.textContent = `Bromo Derby: Lava FC ${world.score[0]}, Kawah FC ${world.score[1]}.`;
}

// ---- deterministic screenshot scenes: render once, no loop, no clock. ----
if (shotName) {
  const staged = stageShot(shotName, world);
  world.screen = staged;
  render();
  document.title = `SHOT-OK:${shotName}`;
} else {
  // ---- the live game: fixed-step loop with keyboard shortcuts. ----
  window.addEventListener('keydown', (event) => {
    ensureAudio();
    if (event.code === 'KeyM') {
      const muted = toggleMute();
      statusLine.textContent = muted ? 'Suara dimatikan.' : 'Suara dinyalakan.';
    }
    if (event.code === 'Enter') {
      if (world.screen === SCREEN_MENU || world.screen === SCREEN_FULLTIME) {
        playClick();
        startMatch(world);
      } else if (world.screen === SCREEN_PAUSE) {
        world.screen = SCREEN_PLAY;
      }
    }
    if (event.code === 'KeyP') {
      if (world.screen === SCREEN_PLAY) {
        world.screen = SCREEN_PAUSE;
        playClick();
      } else if (world.screen === SCREEN_PAUSE) {
        world.screen = SCREEN_PLAY;
        playClick();
      }
    }
  });
  canvas.addEventListener('mousedown', () => ensureAudio());

  const STEP = 1 / 60;
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      world.mouse = input.mouse;
      stepWorld(world, input, STEP);
      updateCommentary(world, STEP);
      input.endFrame();
      accumulator -= STEP;
    }
    render();
  }
  render();
  requestAnimationFrame(frame);
}
