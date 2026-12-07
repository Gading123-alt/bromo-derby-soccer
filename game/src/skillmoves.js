// Bromo Derby — skill moves: the tricks a ball carrier can pull off. A
// step-over (Q) bursts past a pressing defender, a roulette (E) spins through
// a tackle, and a chip shot (V while charging) lobs the keeper. Every move
// costs stamina and has a cooldown, so tricks are a decision, not a spam
// button — and the commentary lines name the move when it lands.
import { distance } from './utils.js';
import { fieldPlayers } from './player.js';
import { playKick, playPass } from './audio.js';
import { addCommentary } from './commentary.js';
import { pickLine, SKILL_LINES } from './commentary-lines.js';

export const SKILL_MOVES = {
  stepover: { key: 'KeyQ', cost: 18, cooldown: 2.5, name: 'STEP-OVER' },
  roulette: { key: 'KeyE', cost: 25, cooldown: 4, name: 'ROULETTE' },
  chip: { key: 'KeyV', name: 'CHIP SHOT' },
};

/** A small centre message, the same shape the match module uses. */
function flashMessage(world, text, colour, seconds) {
  world.message = text;
  world.messageColour = colour || '#ffffff';
  world.messageTimer = seconds || 1.2;
}

/** The nearest opponent to a player, within `radius` or null. */
function nearestOpponent(world, player, radius) {
  let best = null;
  let bestDist = Infinity;
  for (const other of world.players) {
    if (other.team === player.team) continue;
    const d = distance(player.x, player.y, other.x, other.y);
    if (d < radius && d < bestDist) {
      bestDist = d;
      best = other;
    }
  }
  return best;
}

/**
 * Try the named skill move for the active player. Returns true when the
 * move fired (stamina and cooldown were spent); false when it could not.
 */
export function trySkillMove(world, kind) {
  const move = SKILL_MOVES[kind];
  const player = world.active;
  if (!move || !player) return false;
  if (world.ball.owner !== player) return false; // tricks need the ball
  if (world.skillCooldowns[kind] > 0) {
    flashMessage(world, `${move.name} — TUNGGU ${world.skillCooldowns[kind].toFixed(1)} DETIK`, '#ffffff', 0.9);
    return false;
  }
  if (player.stamina < move.cost) {
    flashMessage(world, 'STAMINA TIDAK CUKUP!', '#ff5a3c', 1.0);
    return false;
  }
  player.stamina -= move.cost;
  world.skillCooldowns[kind] = move.cooldown;

  if (kind === 'stepover') {
    // A burst past the marker: the nearest defender is shoved off balance.
    const dirX = Math.cos(player.facing);
    const dirY = Math.sin(player.facing);
    player.vx += dirX * 300;
    player.vy += dirY * 300;
    const marker = nearestOpponent(world, player, 85);
    if (marker) {
      const away = Math.atan2(marker.y - player.y, marker.x - player.x);
      marker.vx += Math.cos(away) * 200;
      marker.vy += Math.sin(away) * 200;
      marker.tackleTimer = 0;
      marker.kickCooldown = 0.6;
    }
    playPass();
  } else if (kind === 'roulette') {
    // A full spin with the ball glued to the boot: untackleable while spinning.
    player.rouletteTimer = 0.45;
    const marker = nearestOpponent(world, player, 70);
    if (marker) {
      const away = Math.atan2(marker.y - player.y, marker.x - player.x);
      marker.vx += Math.cos(away) * 260;
      marker.vy += Math.sin(away) * 260;
      marker.tackleTimer = 0;
    }
    playKick(0.3);
  }
  flashMessage(world, `${move.name}!`, '#ffd23e', 1.0);
  addCommentary(world, pickLine(world.random, SKILL_LINES));
  return true;
}

/** Arm a chip shot: the next released shot lobs high and slow over the keeper. */
export function armChipShot(world) {
  if (!world.charging) return false;
  world.chipArmed = true;
  return true;
}

/** Apply the chip to a ball that has just been shot. */
export function applyChipShot(ball) {
  ball.vz *= 2.1; // high lob
  ball.vx *= 0.55; // slow, so it drops behind the keeper
  ball.vy *= 0.55;
}

/** Age the cooldowns and the roulette spin; called once per fixed step. */
export function updateSkillTimers(world, dt) {
  for (const kind of Object.keys(world.skillCooldowns)) {
    if (world.skillCooldowns[kind] > 0) {
      world.skillCooldowns[kind] = Math.max(0, world.skillCooldowns[kind] - dt);
    }
  }
  const active = world.active;
  if (active && active.rouletteTimer > 0) {
    active.rouletteTimer = Math.max(0, active.rouletteTimer - dt);
  }
}
