// Bromo Derby — a player: position, velocity, facing, stamina and the kick
// cooldown that keeps one boot from machine-gunning the ball.
import { PLAYER, TEAMS, kickoffSpots } from './config.js';
import { clubAt, rosterEntry } from './clubs.js';

let nextId = 0;

/** Build one player of a team from its kickoff spot. */
export function makePlayer(teamId, spotIndex) {
  const spots = kickoffSpots(teamId);
  const spot = spots[spotIndex];
  const team = TEAMS[teamId];
  const id = nextId;
  nextId += 1;
  // The squad opens as Lava FC vs Kawah FC; applyClubs (match.js) re-names
  // and re-rates everyone when the player picks different clubs.
  const entry = rosterEntry(clubAt(teamId), spotIndex);
  return {
    id,
    team: teamId,
    role: spot.role,
    number: spot.number,
    name: entry.name,
    pace: entry.pace,
    power: entry.power,
    curve: entry.curve,
    keeperRating: entry.keeper || 70,
    x: spot.x, y: spot.y,
    vx: 0, vy: 0,
    facing: team.attackSign > 0 ? 0 : Math.PI,
    homeX: spot.x, homeY: spot.y,
    stamina: PLAYER.staminaMax,
    sprinting: false,
    kickCooldown: 0,
    tackleTimer: 0,      // how long this player has pressed the ball carrier
    diveTimer: 0,        // goalkeeper dive time left
    diveX: 0, diveY: 0,  // goalkeeper dive direction
    isActive: false,
    runPhase: (id * 1.7) % (Math.PI * 2), // fixed per player, so renders repeat
  };
}

export function makeSquad() {
  nextId = 0;
  const players = [];
  for (let team = 0; team < 2; team += 1) {
    for (let spot = 0; spot < 3; spot += 1) players.push(makePlayer(team, spot));
  }
  return players;
}

/** Move every player back to their kickoff spot (after a goal, or a restart). */
export function resetSquad(players) {
  for (const player of players) {
    const spot = kickoffSpots(player.team)[player.role === 'gk' ? 2 : player.number === 9 ? 0 : 1];
    player.x = spot.x;
    player.y = spot.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = TEAMS[player.team].attackSign > 0 ? 0 : Math.PI;
    player.kickCooldown = 0;
    player.tackleTimer = 0;
    player.diveTimer = 0;
    player.stamina = PLAYER.staminaMax;
  }
}

/** The field players (not goalkeepers) of one team. */
export function fieldPlayers(players, teamId) {
  return players.filter((p) => p.team === teamId && p.role === 'field');
}

/** The goalkeeper of one team. */
export function goalkeeperOf(players, teamId) {
  return players.find((p) => p.team === teamId && p.role === 'gk');
}
