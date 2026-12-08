// Bromo Derby — the ball: its state, the aftertouch curve that bends a shot in
// the air, and the trail it leaves behind for the renderer.
import { BALL, PITCH, SHOT } from './config.js';
import { clamp } from './utils.js';

export function makeBall() {
  return {
    x: PITCH.centreX, y: PITCH.centreY, z: 0,
    vx: 0, vy: 0, vz: 0,
    owner: null,            // the Player dribbling it, or null when loose
    lastTouchTeam: 0,
    noPickup: 0,            // grace after a kick: nobody may trap it yet
    saveCooldown: 0,        // grace after a save: the keeper may not save twice
    curveX: 0, curveY: 0,   // aftertouch target, set at the moment of the shot
    curving: false,         // true while a shot is still bending in the air
    spin: 0,
    trail: [],              // recent positions, drawn as a fading ribbon
    bounced: false,
  };
}

/** Stick the ball to its owner's feet, a step ahead of where they run. */
export function attachBallToOwner(ball, owner) {
  const dirX = Math.cos(owner.facing);
  const dirY = Math.sin(owner.facing);
  ball.x = owner.x + dirX * BALL.dribbleOffset;
  ball.y = owner.y + dirY * BALL.dribbleOffset;
  ball.z = 0;
  ball.vx = owner.vx;
  ball.vy = owner.vy;
  ball.vz = 0;
}

/**
 * Launch the ball toward `target` with `power` (0..1). A high shot lifts off the
 * ground; `curve` (a world point) bends it sideways while it flies — the
 * signature aftertouch of Bromo Derby.
 */
export function shootBall(ball, fromX, fromY, targetX, targetY, power, curve) {
  const angle = Math.atan2(targetY - fromY, targetX - fromX);
  const speed = SHOT.minSpeed + (SHOT.maxSpeed - SHOT.minSpeed) * power;
  ball.owner = null;
  ball.vx = Math.cos(angle) * speed;
  ball.vy = Math.sin(angle) * speed;
  ball.vz = SHOT.liftPerPower * power;
  ball.z = 1;
  ball.noPickup = 0.45;    // a shot must travel before anyone traps it
  ball.curving = power > 0.25;
  if (curve) {
    ball.curveX = curve.x;
    ball.curveY = curve.y;
  } else {
    ball.curveX = targetX;
    ball.curveY = targetY;
  }
  ball.trail.length = 0;
}

/** A ground pass toward a teammate, with a little lead on their run. */
export function passBall(ball, fromX, fromY, targetX, targetY) {
  const angle = Math.atan2(targetY - fromY, targetX - fromX);
  ball.owner = null;
  ball.vx = Math.cos(angle) * 560;
  ball.vy = Math.sin(angle) * 560;
  ball.vz = 0;
  ball.z = 0;
  ball.noPickup = 0.3;     // a pass must travel before anyone traps it
  ball.curving = false;
  ball.trail.length = 0;
}

/** Apply the aftertouch bend while the ball is airborne after a shot. */
export function applyAftertouch(ball, dt) {
  if (!ball.curving || ball.z <= 0) {
    ball.curving = false;
    return;
  }
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed < 60) {
    ball.curving = false;
    return;
  }
  // The bend is sideways to the flight, toward the curve target the shooter set.
  const dirX = ball.vx / speed;
  const dirY = ball.vy / speed;
  const toTargetX = ball.curveX - ball.x;
  const toTargetY = ball.curveY - ball.y;
  // Once the ball has flown past its target, the bend is spent: without this
  // a corner shot that crosses the line inside the posts keeps bending out
  // of the mouth before it reaches the net and bounces away as a miss.
  const along = toTargetX * dirX + toTargetY * dirY;
  if (along < 0) {
    ball.curving = false;
    return;
  }
  const side = toTargetX * -dirY + toTargetY * dirX; // signed lateral offset
  const bend = clamp(side / 220, -1, 1) * SHOT.curvePerSecond;
  ball.vx += -dirY * bend * dt;
  ball.vy += dirX * bend * dt;
}

/** Record the ball's trail and spin for the renderer. */
export function updateBallTrail(ball, dt) {
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.02;
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 14) ball.trail.shift();
}

/** The ball is dead (out, goal, or held) when it has no owner and barely moves. */
export function ballIsLoose(ball) {
  return ball.owner === null && Math.hypot(ball.vx, ball.vy) < 30 && ball.z === 0;
}
