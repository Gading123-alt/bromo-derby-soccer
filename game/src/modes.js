// Bromo Derby — game modes: four ways to play, each with its own stakes.
// Quick Match is the classic 90-second derby; Derby Cup is a two-round
// knockout (semifinal, then a rainy night final); Free-Kick Challenge is a
// five-attempt set-piece shootout against a wall and a keeper; Penalty
// Shootout is five kicks each way — bend yours past the keeper, then guard
// your own goal with the mouse.
export const MODES = [
  {
    id: 'quick',
    name: 'QUICK MATCH',
    tagline: 'Lava FC vs Kawah FC · 90 detik',
    hint: 'Satu pertandingan cepat — siapa mencetak gol terbanyak, dia juara.',
  },
  {
    id: 'cup',
    name: 'DERBY CUP',
    tagline: 'Semifinal + final · malam hujan',
    hint: 'Menangkan semifinal, lalu final di Stadion Kawah yang licin dan hujan.',
  },
  {
    id: 'freekick',
    name: 'FREE-KICK CHALLENGE',
    tagline: '5 tendangan bebas · kejar poin',
    hint: 'Tembak melewati pagar betis: sudut atas 15 poin, sudut bawah 10 poin.',
  },
  {
    id: 'shootout',
    name: 'PENALTY SHOOTOUT',
    tagline: '5 penalti · adu mental vs kiper',
    hint: 'Bergantian menembak dan menjaga: bengkokkan penaltimu melewati kiper, lalu tepis tendangan lawan dengan mouse.',
  },
];

/** The mode for an id, or Quick Match when the id is unknown. */
export function modeById(id) {
  return MODES.find((mode) => mode.id === id) || MODES[0];
}
