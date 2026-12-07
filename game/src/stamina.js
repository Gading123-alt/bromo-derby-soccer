// Bromo Derby — sprint stamina: Shift drains it, easing off refills it, and an
// empty tank means walking until it recovers a little.
import { PLAYER } from './config.js';

/** Update one player's stamina for a step; returns whether they may sprint. */
export function updateStamina(player, wantsSprint, dt) {
  const moving = Math.hypot(player.vx, player.vy) > 40;
  if (wantsSprint && moving && player.stamina > 1) {
    player.stamina -= PLAYER.staminaDrainPerSecond * dt;
    player.sprinting = true;
  } else {
    player.stamina += PLAYER.staminaRegenPerSecond * dt;
    player.sprinting = false;
  }
  if (player.stamina < 0) player.stamina = 0;
  if (player.stamina > PLAYER.staminaMax) player.stamina = PLAYER.staminaMax;
  return player.stamina > 1;
}

/** Speed multiplier while sprinting with stamina left. */
export function sprintMultiplier(player) {
  return player.sprinting ? PLAYER.sprintSpeed / PLAYER.walkSpeed : 1;
}

/** Fraction of the stamina bar to fill (0..1). */
export function staminaFraction(player) {
  return player.stamina / PLAYER.staminaMax;
}
