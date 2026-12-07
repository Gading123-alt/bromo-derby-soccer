// Bromo Derby — formations: the starting shape of the two field players.
// 2-1 pushes both attackers high, 1-2 keeps one striker with a deeper
// midfielder, and Diamond staggers them across the pitch. The shape is set
// at kick-off (see applyFormation) and shows on the mode-select screen.
import { PITCH } from './config.js';
import { fieldPlayers } from './player.js';

export const FORMATIONS = [
  {
    id: '2-1',
    name: '2-1 SERANG',
    blurb: 'Dua penyerang di depan, satu gelandang.',
  },
  {
    id: '1-2',
    name: '1-2 SEIMBANG',
    blurb: 'Satu penyerang, dua gelandang menutup ruang.',
  },
  {
    id: 'diamond',
    name: 'DIAMOND',
    blurb: 'Satu di depan, satu di belakang, satu sayap.',
  },
];

/** The formation for an id, or the attacking shape when unknown. */
export function formationById(id) {
  return FORMATIONS.find((formation) => formation.id === id) || FORMATIONS[0];
}

/** The next formation in the list, wrapping around to the first. */
export function nextFormationId(id) {
  const index = FORMATIONS.findIndex((formation) => formation.id === id);
  return FORMATIONS[(index + 1) % FORMATIONS.length].id;
}

/**
 * The two field-player spots for a formation and a team, mirrored for the
 * team that attacks left. Spots are {x, y} in pitch coordinates, striker
 * first (number 9) then midfielder (number 7).
 */
export function formationSpots(formationId, teamId) {
  const c = PITCH.centreX;
  const cy = PITCH.centreY;
  const base = {
    '2-1': [
      { x: c - 120, y: cy - 130 },
      { x: c - 120, y: cy + 130 },
    ],
    '1-2': [
      { x: c - 60, y: cy },
      { x: c - 280, y: cy + 90 },
    ],
    diamond: [
      { x: c - 80, y: cy - 140 },
      { x: c - 220, y: cy + 140 },
    ],
  }[formationId] || [
    { x: c - 120, y: cy - 130 },
    { x: c - 120, y: cy + 130 },
  ];
  if (teamId === 0) return base;
  return base.map((spot) => ({ x: 2 * c - spot.x, y: spot.y }));
}

/** Move both teams' field players onto their formation spots. */
export function applyFormation(world, formationId) {
  for (let team = 0; team < 2; team += 1) {
    const spots = formationSpots(formationId, team);
    const players = fieldPlayers(world.players, team);
    players.forEach((player, i) => {
      const spot = spots[i] || spots[0];
      player.x = spot.x;
      player.y = spot.y;
      player.homeX = spot.x;
      player.homeY = spot.y;
      player.vx = 0;
      player.vy = 0;
    });
  }
}
