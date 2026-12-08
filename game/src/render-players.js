// Bromo Derby — drawing the players: jersey, number, running bob, direction
// tick, stamina ring for the active player and the goalkeeper's gloves.
import { PLAYER, TEAMS } from './config.js';

/** Draw every player, keepers first so field players overlap them. */
export function drawPlayers(ctx, world) {
  const sorted = [...world.players].sort((a, b) => a.y - b.y);
  for (const player of sorted) drawPlayer(ctx, player, world);
}

/** One player: shadow, body, jersey stripes, number and facing tick. */
export function drawPlayer(ctx, player, world) {
  const team = TEAMS[player.team];
  const bob = Math.abs(Math.sin(player.runPhase)) * 2;
  const diving = player.diveTimer > 0;
  ctx.save();
  ctx.translate(player.x, player.y);
  if (diving) ctx.rotate(player.diveX > 0 ? 0.5 : -0.5);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(2, PLAYER.radius - 2, PLAYER.radius, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Active-player ring.
  if (player.isActive) {
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, PLAYER.radius + 7 + Math.sin(world.time * 5) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    // Little arrow above the active player.
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(0, -PLAYER.radius - 16);
    ctx.lineTo(-6, -PLAYER.radius - 26);
    ctx.lineTo(6, -PLAYER.radius - 26);
    ctx.closePath();
    ctx.fill();
  }

  // Body: jersey circle with a darker trim ring.
  ctx.fillStyle = team.dark;
  ctx.beginPath();
  ctx.arc(0, -bob, PLAYER.radius + 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = team.colour;
  ctx.beginPath();
  ctx.arc(0, -bob, PLAYER.radius, 0, Math.PI * 2);
  ctx.fill();
  // Chest stripe in the trim colour.
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -bob, PLAYER.radius - 5, -0.6, 0.6);
  ctx.stroke();

  // Head: skin circle on top, so the player reads as a person at speed.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -bob - 4, 8, 0, Math.PI * 2);
  ctx.fill();
  // Hair cap in the team colour.
  ctx.fillStyle = team.dark;
  ctx.beginPath();
  ctx.arc(0, -bob - 6, 8, Math.PI, Math.PI * 2);
  ctx.fill();

  // Number on the chest.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), 0, -bob + 7);

  // Facing tick: a short nose in the direction of travel.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(Math.cos(player.facing) * (PLAYER.radius - 2), -bob + Math.sin(player.facing) * (PLAYER.radius - 2));
  ctx.lineTo(Math.cos(player.facing) * (PLAYER.radius + 6), -bob + Math.sin(player.facing) * (PLAYER.radius + 6));
  ctx.stroke();

  // Goalkeeper gloves: two white dots at the hands.
  if (player.role === 'gk') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(Math.cos(player.facing) * 14 - 5, -bob + Math.sin(player.facing) * 14, 3.5, 0, Math.PI * 2);
    ctx.arc(Math.cos(player.facing) * 14 + 5, -bob + Math.sin(player.facing) * 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // The name label: the surname under the boots, so a screenshot shows
  // named footballers, not anonymous dots (v3 — the league's 24 players).
  if (player.name) {
    const surname = player.name.split(' ').slice(-1)[0].toUpperCase();
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(6, 10, 16, 0.75)';
    ctx.strokeText(surname, 0, PLAYER.radius + 4);
    ctx.fillStyle = player.isActive ? '#ffd23e' : 'rgba(255,255,255,0.92)';
    ctx.fillText(surname, 0, PLAYER.radius + 4);
  }
  ctx.restore();
}
